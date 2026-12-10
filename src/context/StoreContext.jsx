import React, { createContext, useContext, useEffect, useState } from "react";
import { DOCTORS as INITIAL_DOCTORS, PRODUCTS as INITIAL_PRODUCTS } from "../data/catalog";

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  cart: "medicare_cart",
  wishlist: "medicare_wishlist",
  appointments: "medicare_appointments",
  prescriptions: "medicare_prescriptions",
  orders: "medicare_orders",
  contacts: "medicare_contacts",
  newsletter: "medicare_newsletter",
  reviews: "medicare_reviews",
  users: "medicare_users",
  userSession: "medicare_user_session",
  productStock: "medicare_product_stock",
  doctors: "medicare_doctors",
  products: "medicare_products",
  ownerCreds: "medicare_owner_creds",
  ownerSession: "medicare_owner_session",
};

function hashCredential(input) {
  const str = `mcplus::v2::${String(input)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x01000193);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}-${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

const DEFAULT_OWNER_CREDS = {
  emails: ["owner@medicareplus.in", "admin@medicareplus.in"],
  passwordHash: hashCredential("MediCareOwner@2026"),
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Ignore quota or private-mode errors */
  }
}

function readSessionThenLocal(key) {
  try {
    const s = window.sessionStorage.getItem(key);
    if (s) return JSON.parse(s);
    const l = window.localStorage.getItem(key);
    if (l) return JSON.parse(l);
  } catch {
    /* Ignore storage errors */
  }
  return null;
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "item";
}

export function StoreProvider({ children }) {
  const [doctors, setDoctors] = useState(() => readStorage(STORAGE_KEYS.doctors, INITIAL_DOCTORS));
  const [products, setProducts] = useState(() => readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS));

  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.wishlist, []));
  const [appointments, setAppointments] = useState(() => readStorage(STORAGE_KEYS.appointments, []));
  const [prescriptions, setPrescriptions] = useState(() => readStorage(STORAGE_KEYS.prescriptions, []));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, []));
  const [contacts, setContacts] = useState(() => readStorage(STORAGE_KEYS.contacts, []));
  const [newsletterSubs, setNewsletterSubs] = useState(() => readStorage(STORAGE_KEYS.newsletter, []));
  const [productReviews, setProductReviews] = useState(() => readStorage(STORAGE_KEYS.reviews, []));
  const [productStock, setProductStock] = useState(() => readStorage(STORAGE_KEYS.productStock, {}));

  const [users, setUsers] = useState(() => readStorage(STORAGE_KEYS.users, []));
  const [userSession, setUserSession] = useState(() => readSessionThenLocal(STORAGE_KEYS.userSession));

  const [ownerCreds, setOwnerCreds] = useState(() => readStorage(STORAGE_KEYS.ownerCreds, DEFAULT_OWNER_CREDS));
  const [ownerSession, setOwnerSession] = useState(() => readSessionThenLocal(STORAGE_KEYS.ownerSession));

  const [activeModal, setActiveModal] = useState(null);
  const [authPromptReason, setAuthPromptReason] = useState("");
  const [toasts, setToasts] = useState([]);

  useEffect(() => writeStorage(STORAGE_KEYS.doctors, doctors), [doctors]);
  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.appointments, appointments), [appointments]);
  useEffect(() => writeStorage(STORAGE_KEYS.prescriptions, prescriptions), [prescriptions]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.contacts, contacts), [contacts]);
  useEffect(() => writeStorage(STORAGE_KEYS.newsletter, newsletterSubs), [newsletterSubs]);
  useEffect(() => writeStorage(STORAGE_KEYS.reviews, productReviews), [productReviews]);
  useEffect(() => writeStorage(STORAGE_KEYS.productStock, productStock), [productStock]);
  useEffect(() => writeStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => writeStorage(STORAGE_KEYS.ownerCreds, ownerCreds), [ownerCreds]);

  const showToast = (message) => {
    if (!message) return;
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  /* Resolve active logged-in user object from users registry */
  const currentUser = userSession
    ? users.find((u) => u.id === userSession.userId) || null
    : null;
  const isUserAuthenticated = Boolean(currentUser);

  const persistUserSession = (user, remember = true) => {
    const sess = {
      userId: user.id,
      username: user.username,
      loggedInAt: new Date().toISOString(),
    };
    try {
      window.sessionStorage.setItem(STORAGE_KEYS.userSession, JSON.stringify(sess));
      if (remember) {
        window.localStorage.setItem(STORAGE_KEYS.userSession, JSON.stringify(sess));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.userSession);
      }
    } catch {
      /* Ignore storage errors */
    }
    setUserSession(sess);
  };

  const registerUser = ({ username, password, fullName = "", remember = true }) => {
    const cleanUser = String(username || "").trim();
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(cleanUser)) {
      return { ok: false, error: "Username must be 3–30 characters (letters, numbers, ., _, or -)." };
    }
    if (String(password || "").length < 6) {
      return { ok: false, error: "Password must be at least 6 characters long." };
    }
    const exists = users.some((u) => u.username.toLowerCase() === cleanUser.toLowerCase());
    if (exists) {
      return { ok: false, error: "This username is already taken. Please sign in or choose another." };
    }

    const newUser = {
      id: makeId("USR"),
      username: cleanUser,
      fullName: String(fullName || "").trim(),
      passwordHash: hashCredential(password),
      phone: "",
      email: "",
      age: "",
      gender: "Male",
      address: "",
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    persistUserSession(newUser, remember);
    showToast(`Account @${newUser.username} created and signed in.`);
    return { ok: true, user: newUser };
  };

  const loginUser = ({ username, password, remember = true }) => {
    const cleanUser = String(username || "").trim().toLowerCase();
    const matched = users.find((u) => u.username.toLowerCase() === cleanUser);
    if (!matched || hashCredential(password) !== matched.passwordHash) {
      return { ok: false, error: "Invalid username or password." };
    }
    persistUserSession(matched, remember);
    showToast(`Welcome back, @${matched.username}.`);
    return { ok: true, user: matched };
  };

  const logoutUser = () => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEYS.userSession);
      window.localStorage.removeItem(STORAGE_KEYS.userSession);
    } catch {
      /* Ignore storage errors */
    }
    setUserSession(null);
    showToast("Signed out of your user account.");
  };

  const saveUserProfile = (profileData) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              fullName: profileData.fullName ?? u.fullName,
              phone: profileData.phone ?? u.phone,
              email: profileData.email ?? u.email,
              age: profileData.age ?? u.age,
              gender: profileData.gender ?? u.gender,
              address: profileData.address ?? u.address,
            }
          : u
      )
    );
    showToast("Profile details saved to your account.");
  };

  /* Store Owner / Admin Authentication (/admin only) */
  const isOwnerAuthenticated = Boolean(ownerSession && ownerSession.role === "store_owner");

  const loginOwner = ({ email, password, remember = false }) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const allowedEmails = ownerCreds.emails || DEFAULT_OWNER_CREDS.emails;
    const validEmail = allowedEmails.includes(cleanEmail);
    const validPass = hashCredential(password) === ownerCreds.passwordHash;

    if (!validEmail || !validPass) {
      return { ok: false, error: "Invalid Admin email or password. Access denied." };
    }

    const session = {
      email: cleanEmail,
      name: "MediCare Plus Store Admin",
      role: "store_owner",
      loggedInAt: new Date().toISOString(),
    };

    try {
      window.sessionStorage.setItem(STORAGE_KEYS.ownerSession, JSON.stringify(session));
      if (remember) {
        window.localStorage.setItem(STORAGE_KEYS.ownerSession, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.ownerSession);
      }
    } catch {
      /* Ignore storage errors */
    }

    setOwnerSession(session);
    showToast("Signed in to Admin Dashboard.");
    return { ok: true, session };
  };

  const logoutOwner = () => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEYS.ownerSession);
      window.localStorage.removeItem(STORAGE_KEYS.ownerSession);
    } catch {
      /* Ignore storage errors */
    }
    setOwnerSession(null);
    showToast("Signed out of Admin Dashboard.");
  };

  const changeOwnerPassword = ({ currentPassword, newPassword }) => {
    if (hashCredential(currentPassword) !== ownerCreds.passwordHash) {
      return { ok: false, error: "Current password is incorrect." };
    }
    if (String(newPassword || "").length < 8) {
      return { ok: false, error: "New password must be at least 8 characters long." };
    }
    setOwnerCreds((prev) => ({
      ...prev,
      passwordHash: hashCredential(newPassword),
    }));
    showToast("Admin password updated.");
    return { ok: true };
  };

  /* Admin Catalog Management (Add Doctor, Add Product, Delete Product) */
  const addDoctor = (docInput) => {
    if (!isOwnerAuthenticated) return { ok: false, error: "Admin login required." };
    const cleanName = String(docInput.name || "").trim();
    const cleanSpec = String(docInput.specialty || "").trim();
    if (cleanName.length < 3) return { ok: false, error: "Please enter the doctor's full name." };
    if (!cleanSpec) return { ok: false, error: "Please enter a specialization." };

    const rawSlots = String(docInput.slots || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const newDoctor = {
      id: `${slugify(cleanName)}-${Date.now().toString(36).slice(-4)}`,
      name: cleanName,
      specialty: cleanSpec,
      qualification: String(docInput.qualification || "MBBS, MD").trim(),
      experience: String(docInput.experience || "5+ Years Experience").trim(),
      days: String(docInput.days || "Mon – Fri").trim(),
      time: String(docInput.time || "10:00 AM – 1:00 PM").trim(),
      fee: Number(docInput.fee) > 0 ? Number(docInput.fee) : 450,
      languages: String(docInput.languages || "English, Bengali, Hindi").trim(),
      image: docInput.image || "/assets/images/doctor-default.svg",
      bio: String(docInput.bio || `Specialist consultant in ${cleanSpec} at MediCare Plus clinic.`).trim(),
      slots: rawSlots.length ? rawSlots : ["10:00 AM – 11:00 AM", "11:00 AM – 12:00 PM"],
    };

    setDoctors((prev) => [...prev, newDoctor]);
    showToast(`Added ${newDoctor.name} (${newDoctor.specialty}) to Visiting Doctors.`);
    return { ok: true, doctor: newDoctor };
  };

  const deleteDoctor = (doctorId) => {
    if (!isOwnerAuthenticated) return;
    const target = doctors.find((d) => d.id === doctorId);
    setDoctors((prev) => prev.filter((d) => d.id !== doctorId));
    showToast(`Removed ${target?.name || "doctor"} from Visiting Doctors.`);
  };

  const addProduct = (prodInput) => {
    if (!isOwnerAuthenticated) return { ok: false, error: "Admin login required." };
    const cleanName = String(prodInput.name || "").trim();
    const price = Number(prodInput.price);
    if (cleanName.length < 2) return { ok: false, error: "Please enter a valid product name." };
    if (!Number.isFinite(price) || price <= 0) return { ok: false, error: "Please enter a valid price greater than 0." };

    const mrpVal = Number(prodInput.mrp);
    const mrp = Number.isFinite(mrpVal) && mrpVal >= price ? mrpVal : price;
    const benefitsList = String(prodInput.keyBenefits || "")
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const newProduct = {
      id: `${slugify(cleanName)}-${Date.now().toString(36).slice(-4)}`,
      name: cleanName,
      price,
      mrp,
      category: String(prodInput.category || "Supplements").trim(),
      popular: Boolean(prodInput.popular),
      prescriptionRequired: Boolean(prodInput.prescriptionRequired),
      manufacturer: String(prodInput.manufacturer || "MediCare Formulations").trim(),
      packSize: String(prodInput.packSize || "1 Pack").trim(),
      composition: String(prodInput.composition || cleanName).trim(),
      description: String(prodInput.description || `${cleanName} — genuine pharmacy formulation.`).trim(),
      longDescription: String(
        prodInput.longDescription || prodInput.description || `${cleanName} sourced from authorized distributors.`
      ).trim(),
      keyBenefits: benefitsList.length
        ? benefitsList
        : ["Batch-verified genuine pharmacy product", "Quality sealed retail packaging"],
      usageInstructions: String(prodInput.usageInstructions || "Use as directed on the label or as advised by your physician.").trim(),
      safetyInfo: String(prodInput.safetyInfo || "Keep out of reach of children. Read label carefully before use.").trim(),
      storage: String(prodInput.storage || "Store in a cool, dry place below 25°C.").trim(),
      image: prodInput.image || "/assets/images/product-multivitamin.svg",
      reviews: [],
    };

    setProducts((prev) => [newProduct, ...prev]);
    setProductStock((prev) => ({ ...prev, [newProduct.id]: "In Stock" }));
    showToast(`Added "${newProduct.name}" to Store Catalog.`);
    return { ok: true, product: newProduct };
  };

  const deleteProduct = (productId) => {
    if (!isOwnerAuthenticated) return;
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
    setCart((prev) => prev.filter((item) => item.id !== productId));
    setProductStock((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    showToast(`Deleted "${target?.name || productId}" from Store Catalog.`);
  };

  const resetCatalogDefaults = () => {
    if (!isOwnerAuthenticated) return;
    setDoctors(INITIAL_DOCTORS);
    setProducts(INITIAL_PRODUCTS);
    setProductStock({});
    showToast("Restored default doctors and medicine catalog.");
  };

  /* Cart Actions */
  const addToCart = (product, quantity = 1) => {
    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + qtyToAdd } : item));
      }
      return [
        ...prev,
        { id: product.id, name: product.name, price: Number(product.price), image: product.image, qty: qtyToAdd },
      ];
    });
    showToast(`Added ${qtyToAdd > 1 ? `${qtyToAdd} × ` : ""}"${product.name}" to your cart.`);
  };

  const reorderItems = (items) => {
    if (!items || !items.length) return;
    setCart((prev) => {
      const next = [...prev];
      items.forEach((orderItem) => {
        const idx = next.findIndex((c) => c.id === orderItem.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + orderItem.qty };
        } else {
          next.push({ ...orderItem });
        }
      });
      return next;
    });
    showToast("Previous order items added back to your cart.");
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    const target = cart.find((item) => item.id === id);
    setCart((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      showToast(`Removed "${target.name}" from your cart.`);
    }
  };

  const clearCart = () => {
    setCart([]);
    showToast("Cart cleared.");
  };

  const placeOrder = ({
    customerName,
    phone,
    address,
    paymentMethod = "Cash on Delivery",
    paymentSummary = "",
  }) => {
    if (!currentUser || !cart.length) return null;
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const entry = {
      id: makeId("ORD"),
      userId: currentUser.id,
      username: currentUser.username,
      customerName,
      phone,
      address,
      paymentMethod,
      paymentSummary,
      items: cart.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      total,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [entry, ...prev]);
    setCart([]);
    showToast(`Order ${entry.id} placed for @${currentUser.username}.`);
    return entry;
  };

  /* Wishlist */
  const toggleWishlist = (product) => {
    const exists = wishlist.includes(product.id);
    setWishlist((prev) => (exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]));
    showToast(exists ? `Removed "${product.name}" from wishlist.` : `Saved "${product.name}" to wishlist.`);
  };

  /* Appointments */
  const addAppointment = (data) => {
    if (!currentUser) return null;
    const entry = {
      id: makeId("APT"),
      userId: currentUser.id,
      username: currentUser.username,
      ...data,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };
    setAppointments((prev) => [entry, ...prev]);
    showToast(`Appointment ${entry.id} booked for ${data.doctor}.`);
    return entry;
  };

  const cancelUserAppointment = (id) => {
    if (!currentUser) return;
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id && apt.userId === currentUser.id ? { ...apt, status: "Cancelled" } : apt))
    );
    showToast(`Appointment ${id} marked as Cancelled.`);
  };

  /* Prescriptions */
  const addPrescription = (data) => {
    if (!currentUser) return null;
    const entry = {
      id: makeId("RX"),
      userId: currentUser.id,
      username: currentUser.username,
      ...data,
      pharmacistNote: "",
      status: "Pending Review",
      createdAt: new Date().toISOString(),
    };
    setPrescriptions((prev) => [entry, ...prev]);
    showToast(`Prescription ${entry.id} uploaded for @${currentUser.username}.`);
    return entry;
  };

  const updatePrescriptionNote = (id, pharmacistNote) => {
    if (!isOwnerAuthenticated) return;
    setPrescriptions((prev) =>
      prev.map((rx) => (rx.id === id ? { ...rx, pharmacistNote } : rx))
    );
    showToast(`Saved pharmacist note for ${id}.`);
  };

  /* Contact & Health Checkup Inquiries */
  const addContactInquiry = (data) => {
    const entry = {
      id: makeId("INQ"),
      userId: currentUser?.id || "",
      username: currentUser?.username || "Guest",
      ...data,
      status: "New",
      createdAt: new Date().toISOString(),
    };
    setContacts((prev) => [entry, ...prev]);
    showToast(`Inquiry ${entry.id} submitted successfully.`);
    return entry;
  };

  /* Product Reviews */
  const addProductReview = ({ productId, productName, reviewer, rating, title, comment }) => {
    const entry = {
      id: makeId("REV"),
      userId: currentUser?.id || "",
      username: currentUser?.username || "Guest",
      productId,
      productName,
      reviewer,
      rating: Number(rating),
      title,
      comment,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      verified: true,
      createdAt: new Date().toISOString(),
    };
    setProductReviews((prev) => [entry, ...prev]);
    showToast(`Thank you! Review ${entry.id} saved for ${productName}.`);
    return entry;
  };

  /* Newsletter */
  const addNewsletterSub = (email) => {
    const normalized = email.trim().toLowerCase();
    const already = newsletterSubs.some((s) => s.email.toLowerCase() === normalized);
    if (already) {
      showToast(`${normalized} is already subscribed.`);
      return { duplicate: true };
    }
    const entry = {
      id: makeId("SUB"),
      email: normalized,
      createdAt: new Date().toISOString(),
    };
    setNewsletterSubs((prev) => [entry, ...prev]);
    showToast("Subscribed to MediCare Plus health updates.");
    return { duplicate: false, entry };
  };

  /* Admin Mutations (Protected by Admin Auth) */
  const updateRecordStatus = (collection, id, status) => {
    if (!isOwnerAuthenticated) return;
    const updater = (prev) => prev.map((item) => (item.id === id ? { ...item, status } : item));
    if (collection === "appointments") setAppointments(updater);
    if (collection === "prescriptions") setPrescriptions(updater);
    if (collection === "orders") setOrders(updater);
    if (collection === "contacts") setContacts(updater);
    showToast(`Updated ${id} status to "${status}".`);
  };

  const deleteRecord = (collection, id) => {
    if (!isOwnerAuthenticated) return;
    const remover = (prev) => prev.filter((item) => item.id !== id);
    if (collection === "appointments") setAppointments(remover);
    if (collection === "prescriptions") setPrescriptions(remover);
    if (collection === "orders") setOrders(remover);
    if (collection === "contacts") setContacts(remover);
    if (collection === "newsletter") setNewsletterSubs(remover);
    if (collection === "reviews") setProductReviews(remover);
    showToast(`Deleted record ${id}.`);
  };

  const updateProductStock = (productId, status) => {
    if (!isOwnerAuthenticated) return;
    setProductStock((prev) => ({ ...prev, [productId]: status }));
    showToast(`Updated inventory status to "${status}".`);
  };

  const loadSampleBackendData = () => {
    if (!isOwnerAuthenticated) return;
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    if (appointments.length === 0) {
      setAppointments([
        {
          id: "APT-SAMPLE-101",
          userId: "USR-SAMPLE-01",
          username: "soumya.m",
          doctor: doctors[0]?.name || "Dr. Arindam Sen",
          preferredDate: tomorrow,
          timeSlot: "10:00 AM – 11:00 AM",
          patientName: "Soumya Mukherjee",
          phoneNumber: "9830123456",
          age: "42",
          gender: "Male",
          visitReason: "Seasonal fever and checkup",
          status: "Confirmed",
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    if (prescriptions.length === 0) {
      setPrescriptions([
        {
          id: "RX-SAMPLE-201",
          userId: "USR-SAMPLE-02",
          username: "rituparna.g",
          patientName: "Rituparna Ghosh",
          phone: "9874112233",
          fileName: "prescription_dr_sen.pdf",
          fileType: "application/pdf",
          fileSizeLabel: "184 KB",
          previewUrl: "",
          notes: "Monthly diabetes & BP refill",
          pharmacistNote: "Verified by Chief Pharmacist. Ready for afternoon dispatch.",
          address: "45B Amherst Street, Kolkata – 700009",
          status: "Verified",
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    if (orders.length === 0) {
      setOrders([
        {
          id: "ORD-SAMPLE-301",
          userId: "USR-SAMPLE-03",
          username: "debashish.b",
          customerName: "Debashish Bose",
          phone: "9831098765",
          address: "18 College Square, Kolkata – 700073",
          paymentMethod: "UPI",
          paymentSummary: "UPI: debashish@okicici",
          items: [
            { id: "paracetamol-500", name: "Paracetamol 500 mg Tablets (10's)", price: 28, qty: 2 },
            { id: "ors-powder", name: "ORS Electrolyte Powder (21.8 g)", price: 20, qty: 3 },
          ],
          total: 116,
          status: "Packed",
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    if (contacts.length === 0) {
      setContacts([
        {
          id: "INQ-SAMPLE-401",
          username: "anindita.s",
          type: "Health Checkup",
          name: "Anindita Sen",
          phone: "9836554433",
          email: "anindita@example.com",
          subject: "Basic Family Wellness Checkup",
          message: "Looking to book a morning fasting checkup for two seniors.",
          status: "New",
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    if (newsletterSubs.length === 0) {
      setNewsletterSubs([
        { id: "SUB-SAMPLE-501", email: "reader.kolkata@example.com", createdAt: new Date().toISOString() },
      ]);
    }
    if (productReviews.length === 0) {
      setProductReviews([
        {
          id: "REV-SAMPLE-601",
          username: "subhojit.k",
          productId: "paracetamol-500",
          productName: "Paracetamol 500 mg Tablets (10's)",
          reviewer: "Subhojit Kundu",
          rating: 5,
          title: "Prompt College Road delivery",
          comment: "Fresh sealed strip delivered quickly during heavy rain.",
          date: "26 Nov 2026",
          verified: true,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    showToast("Sample records loaded into localStorage.");
  };

  const clearAllBackendData = () => {
    if (!isOwnerAuthenticated) return;
    setAppointments([]);
    setPrescriptions([]);
    setOrders([]);
    setContacts([]);
    setNewsletterSubs([]);
    setProductReviews([]);
    showToast("Cleared all saved records.");
  };

  const openAuthPrompt = (reason = "") => {
    setAuthPromptReason(reason);
    setActiveModal("account");
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        doctors,
        products,
        cart,
        cartCount,
        cartSubtotal,
        wishlist,
        appointments,
        prescriptions,
        orders,
        contacts,
        newsletterSubs,
        productReviews,
        users,
        currentUser,
        isUserAuthenticated,
        productStock,
        isOwnerAuthenticated,
        ownerSession,
        activeModal,
        setActiveModal,
        authPromptReason,
        setAuthPromptReason,
        openAuthPrompt,
        toasts,
        showToast,
        registerUser,
        loginUser,
        logoutUser,
        saveUserProfile,
        loginOwner,
        logoutOwner,
        changeOwnerPassword,
        addDoctor,
        deleteDoctor,
        addProduct,
        deleteProduct,
        resetCatalogDefaults,
        addToCart,
        reorderItems,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        toggleWishlist,
        addAppointment,
        cancelUserAppointment,
        addPrescription,
        updatePrescriptionNote,
        addContactInquiry,
        addProductReview,
        addNewsletterSub,
        updateRecordStatus,
        deleteRecord,
        updateProductStock,
        loadSampleBackendData,
        clearAllBackendData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
