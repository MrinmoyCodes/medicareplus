import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import { CalendarIcon, ClockIcon, SearchIcon, ShieldCheckIcon } from "../components/Icons";

const OWNER_TABS = [
  { key: "all", label: "All Operations" },
  { key: "orders", label: "Medicine Orders" },
  { key: "prescriptions", label: "Rx Verification Queue" },
  { key: "appointments", label: "Doctors & Schedule" },
  { key: "inventory", label: "Products & Inventory" },
  { key: "contacts", label: "Inquiries & Services" },
  { key: "reviews", label: "Customer Reviews" },
  { key: "newsletter", label: "Newsletter" },
  { key: "security", label: "Account Security" },
];

const PRODUCT_IMAGE_PRESETS = [
  { label: "Multivitamin Bottle (Default)", value: "/assets/images/product-multivitamin.svg" },
  { label: "Blue Tablet Strip", value: "/assets/images/product-paracetamol.png" },
  { label: "Purple Capsule Strip", value: "/assets/images/product-omeprazole.png" },
  { label: "Sky Blue Tablet Pack", value: "/assets/images/product-cetirizine.png" },
  { label: "Vitamin Softgel Box", value: "/assets/images/product-vitamin-d3.png" },
  { label: "Oral Electrolyte Sachet", value: "/assets/images/product-ors.png" },
  { label: "Herbal Syrup Bottle", value: "/assets/images/product-cough-syrup.svg" },
  { label: "Digital Device", value: "/assets/images/product-thermometer.svg" },
  { label: "Sanitizer Pump Bottle", value: "/assets/images/product-sanitizer.svg" },
];

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function readImageAsDataUrl(file, maxDim = 380) {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith("image/")) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => resolve("");
      img.src = reader.result;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

export default function OwnerDashboardPage() {
  const {
    doctors,
    products,
    appointments,
    prescriptions,
    orders,
    contacts,
    newsletterSubs,
    productReviews,
    productStock,
    ownerSession,
    logoutOwner,
    changeOwnerPassword,
    addDoctor,
    deleteDoctor,
    addProduct,
    deleteProduct,
    resetCatalogDefaults,
    updateRecordStatus,
    updatePrescriptionNote,
    updateProductStock,
    deleteRecord,
    loadSampleBackendData,
    clearAllBackendData,
  } = useStore();

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("All");
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmResetCatalog, setConfirmResetCatalog] = useState(false);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState(null);
  const [previewModalRx, setPreviewModalRx] = useState(null);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [passForm, setPassForm] = useState({ current: "", next: "", confirm: "" });
  const [passMsg, setPassMsg] = useState("");

  /* Add New Doctor Form State */
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [docForm, setDocForm] = useState({
    name: "",
    specialty: "",
    qualification: "",
    experience: "",
    days: "",
    time: "",
    fee: "500",
    slots: "",
    languages: "English, Bengali, Hindi",
    bio: "",
    image: "/assets/images/doctor-default.svg",
  });
  const [docErr, setDocErr] = useState("");

  /* Add New Product Form State */
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: "",
    category: "Supplements",
    price: "",
    mrp: "",
    packSize: "",
    manufacturer: "MediCare Formulations",
    composition: "",
    description: "",
    longDescription: "",
    usageInstructions: "",
    keyBenefits: "",
    prescriptionRequired: false,
    popular: false,
    image: "/assets/images/product-multivitamin.svg",
  });
  const [prodErr, setProdErr] = useState("");

  const totalCount =
    appointments.length +
    prescriptions.length +
    orders.length +
    contacts.length +
    newsletterSubs.length +
    productReviews.length;

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pendingOrdersCount = orders.filter((o) => o.status === "Pending" || o.status === "Packed").length;
  const pendingRxCount = prescriptions.filter((r) => r.status === "Pending Review").length;
  const activeAppointmentsCount = appointments.filter((a) => a.status !== "Cancelled").length;

  const q = search.trim().toLowerCase();
  const matchesQuery = (...fields) =>
    !q || fields.some((val) => String(val || "").toLowerCase().includes(q));

  const filteredDoctors = doctors.filter((d) =>
    matchesQuery(d.name, d.specialty, d.qualification, d.days)
  );
  const filteredAppointments = appointments.filter(
    (a) =>
      (doctorFilter === "All" || a.doctor === doctorFilter) &&
      matchesQuery(a.id, a.patientName, a.doctor, a.phoneNumber, a.preferredDate, a.visitReason, a.status, a.username)
  );
  const filteredPrescriptions = prescriptions.filter((r) =>
    matchesQuery(r.id, r.patientName, r.phone, r.fileName, r.address, r.notes, r.status, r.username)
  );
  const filteredOrders = orders.filter((o) =>
    matchesQuery(o.id, o.customerName, o.phone, o.address, o.status, o.username, o.items.map((i) => i.name).join(" "))
  );
  const filteredProducts = products.filter((p) =>
    matchesQuery(p.name, p.category, p.manufacturer, p.composition)
  );
  const filteredContacts = contacts.filter((c) =>
    matchesQuery(c.id, c.type, c.name, c.phone, c.email, c.subject, c.message, c.status)
  );
  const filteredReviews = productReviews.filter((rev) =>
    matchesQuery(rev.id, rev.productName, rev.reviewer, rev.title, rev.comment)
  );
  const filteredNewsletter = newsletterSubs.filter((s) => matchesQuery(s.id, s.email));

  const handleDoctorSubmit = (e) => {
    e.preventDefault();
    setDocErr("");
    const res = addDoctor(docForm);
    if (!res.ok) {
      setDocErr(res.error);
      return;
    }
    setDocForm({
      name: "",
      specialty: "",
      qualification: "",
      experience: "",
      days: "",
      time: "",
      fee: "500",
      slots: "",
      languages: "English, Bengali, Hindi",
      bio: "",
      image: "/assets/images/doctor-default.svg",
    });
    setShowAddDoctor(false);
  };

  const handleProductSubmit = (e) => {
    e.preventDefault();
    setProdErr("");
    const res = addProduct(prodForm);
    if (!res.ok) {
      setProdErr(res.error);
      return;
    }
    setProdForm({
      name: "",
      category: "Supplements",
      price: "",
      mrp: "",
      packSize: "",
      manufacturer: "MediCare Formulations",
      composition: "",
      description: "",
      longDescription: "",
      usageInstructions: "",
      keyBenefits: "",
      prescriptionRequired: false,
      popular: false,
      image: "/assets/images/product-multivitamin.svg",
    });
    setShowAddProduct(false);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      storeRevenue: totalRevenue,
      doctors,
      products,
      appointments,
      prescriptions,
      orders,
      contacts,
      productReviews,
      productStock,
      newsletterSubscribers: newsletterSubs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "medicare-store-owner-records.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const showSection = (key) => activeTab === "all" || activeTab === key;

  return (
    <>
      <PageBanner
        eyebrow="STORE OWNER & PHARMACIST CONSOLE"
        title="Store Owner Dashboard"
        subtitle="Manage medicine catalog, add visiting doctors, process orders, verify uploaded prescriptions, and moderate customer inquiries."
        breadcrumb="Admin Dashboard"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="dashboard-top-bar dashboard-top-bar--owner">
            <div className="dashboard-role-badge">
              <ShieldCheckIcon className="icon" />
              <span>
                Authenticated as <strong>{ownerSession?.email || "Store Owner"}</strong> (Chief Pharmacist Console)
              </span>
            </div>
            <div className="owner-top-actions">
              <Link to="/" className="btn btn--outline-navy btn--sm">
                ← Storefront
              </Link>
              <button type="button" className="btn btn--danger-outline btn--sm" onClick={logoutOwner}>
                Sign Out
              </button>
            </div>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-card__label">Gross Order Revenue</span>
              <strong className="kpi-card__value">₹ {totalRevenue.toFixed(0)}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Orders to Dispatch</span>
              <strong className="kpi-card__value">{pendingOrdersCount} <small className="kpi-sub">/ {orders.length}</small></strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Rx Awaiting Review</span>
              <strong className="kpi-card__value">{pendingRxCount} <small className="kpi-sub">/ {prescriptions.length}</small></strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Catalog &amp; Doctors</span>
              <strong className="kpi-card__value">{products.length} <small className="kpi-sub">/ {doctors.length} Docs</small></strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Active Appointments</span>
              <strong className="kpi-card__value">{activeAppointmentsCount}</strong>
            </div>
          </div>

          <div className="admin-toolbar">
            <div className="category-pills" role="tablist" aria-label="Store Owner Management Tabs">
              {OWNER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`category-pill${activeTab === tab.key ? " is-active" : ""}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="admin-actions">
              <div className="input-wrap input-wrap--icon catalog-search">
                <SearchIcon className="input-icon" />
                <input
                  type="search"
                  className="form-control form-control--with-icon"
                  placeholder="Search all store records..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search store owner records"
                />
              </div>
              <button type="button" className="btn btn--outline-teal" onClick={loadSampleBackendData}>
                Load Sample Data
              </button>
              <button type="button" className="btn btn--outline-navy" onClick={handleExportJson}>
                Export JSON
              </button>
              {!confirmClear ? (
                <button
                  type="button"
                  className="btn btn--danger-outline"
                  onClick={() => setConfirmClear(true)}
                  disabled={totalCount === 0}
                >
                  Clear All
                </button>
              ) : (
                <div className="confirm-inline">
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => {
                      clearAllBackendData();
                      setConfirmClear(false);
                    }}
                  >
                    Confirm Clear
                  </button>
                  <button type="button" className="btn btn--outline-navy" onClick={() => setConfirmClear(false)}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Medicine Orders */}
          {showSection("orders") && (
            <div className="admin-block">
              <div className="admin-block__header">
                <h2>Medicine Order Fulfillment ({filteredOrders.length})</h2>
              </div>
              {!filteredOrders.length ? (
                <p className="modal-lead">No medicine orders match the current filter.</p>
              ) : (
                <div className="records-grid">
                  {filteredOrders.map((ord) => (
                    <article key={ord.id} className="record-card">
                      <div className="record-card__top">
                        <span className="record-id">{ord.id}{ord.username ? ` · @${ord.username}` : ""}</span>
                        <span className="record-time">{formatDate(ord.createdAt)}</span>
                      </div>
                      <h3>{ord.customerName}</h3>
                      <p className="record-detail"><strong>Mobile:</strong> +91 {ord.phone}</p>
                      <p className="record-detail"><strong>Address:</strong> {ord.address}</p>
                      <p className="record-detail">
                        <strong>Payment:</strong> {ord.paymentMethod || "Cash on Delivery"}
                        {ord.paymentSummary ? ` (${ord.paymentSummary})` : ""}
                      </p>
                      <ul className="order-items-mini">
                        {ord.items.map((item) => (
                          <li key={item.id}>
                            {item.name} &times; {item.qty} — ₹ {(item.price * item.qty).toFixed(2)}
                          </li>
                        ))}
                      </ul>
                      <p className="product-card__price" style={{ marginBottom: "8px" }}>
                        Order Total: ₹ {ord.total.toFixed(2)}
                      </p>
                      <div className="record-card__footer">
                        <select
                          className="form-control record-status-select"
                          value={ord.status}
                          aria-label={`Order status for ${ord.id}`}
                          onChange={(e) => updateRecordStatus("orders", ord.id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Packed">Packed</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                        <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteRecord("orders", ord.id)}>
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Prescription Verification Queue */}
          {showSection("prescriptions") && (
            <div className="admin-block">
              <div className="admin-block__header">
                <h2>Prescription Verification Queue ({filteredPrescriptions.length})</h2>
              </div>
              {!filteredPrescriptions.length ? (
                <p className="modal-lead">No uploaded prescriptions found.</p>
              ) : (
                <div className="records-grid">
                  {filteredPrescriptions.map((rx) => {
                    const draft = noteDrafts[rx.id] !== undefined ? noteDrafts[rx.id] : (rx.pharmacistNote || "");
                    return (
                      <article key={rx.id} className="record-card">
                        <div className="record-card__top">
                          <span className="record-id">{rx.id}{rx.username ? ` · @${rx.username}` : ""}</span>
                          <span className="record-time">{formatDate(rx.createdAt)}</span>
                        </div>
                        <div className="rx-record-body">
                          {rx.previewUrl ? (
                            <button
                              type="button"
                              className="rx-thumb-btn"
                              onClick={() => setPreviewModalRx(rx)}
                              aria-label={`Preview ${rx.fileName}`}
                            >
                              <img src={rx.previewUrl} alt={rx.fileName} className="rx-thumb-img" />
                            </button>
                          ) : (
                            <div className="rx-file-badge">{rx.fileType?.includes("pdf") ? "PDF" : "FILE"}</div>
                          )}
                          <div>
                            <h3>{rx.patientName}</h3>
                            <p className="record-detail"><strong>Mobile:</strong> +91 {rx.phone}</p>
                            <p className="record-detail"><strong>File:</strong> {rx.fileName} ({rx.fileSizeLabel})</p>
                            <p className="record-detail"><strong>Delivery:</strong> {rx.address}</p>
                            {rx.notes && <p className="record-detail"><strong>Patient Note:</strong> {rx.notes}</p>}
                          </div>
                        </div>

                        <div className="rx-note-editor">
                          <input
                            type="text"
                            className="form-control record-status-select"
                            placeholder="Add pharmacist note for patient..."
                            value={draft}
                            onChange={(e) => setNoteDrafts((p) => ({ ...p, [rx.id]: e.target.value }))}
                          />
                          <button
                            type="button"
                            className="btn btn--outline-teal btn--sm"
                            onClick={() => updatePrescriptionNote(rx.id, draft)}
                          >
                            Save Note
                          </button>
                        </div>

                        <div className="record-card__footer">
                          <select
                            className="form-control record-status-select"
                            value={rx.status}
                            aria-label={`Status for ${rx.id}`}
                            onChange={(e) => updateRecordStatus("prescriptions", rx.id, e.target.value)}
                          >
                            <option value="Pending Review">Pending Review</option>
                            <option value="Verified">Verified</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Needs Clarification">Needs Clarification</option>
                          </select>
                          <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteRecord("prescriptions", rx.id)}>
                            Delete
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Visiting Doctors Management + Appointment Schedule */}
          {showSection("appointments") && (
            <>
              <div className="admin-block">
                <div className="admin-block__header">
                  <h2>Visiting Doctors Directory ({filteredDoctors.length})</h2>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    id="toggleAddDoctorBtn"
                    onClick={() => setShowAddDoctor((v) => !v)}
                  >
                    {showAddDoctor ? "Close Form" : "+ Add New Doctor"}
                  </button>
                </div>

                {showAddDoctor && (
                  <div className="inner-panel admin-form-panel">
                    <h3 className="inner-panel__title">Add Visiting Doctor</h3>
                    <form className="appointment-form" id="addDoctorForm" onSubmit={handleDoctorSubmit} noValidate>
                      <div className="form-row form-row--3">
                        <div className="form-group">
                          <label htmlFor="docName" className="form-label">Doctor Name *</label>
                          <input
                            id="docName"
                            type="text"
                            className="form-control"
                            placeholder="e.g. Dr. Anirban Ghosh"
                            value={docForm.name}
                            onChange={(e) => setDocForm((p) => ({ ...p, name: e.target.value }))}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="docSpecialty" className="form-label">Specialization *</label>
                          <input
                            id="docSpecialty"
                            type="text"
                            className="form-control"
                            placeholder="e.g. Pediatrician"
                            value={docForm.specialty}
                            onChange={(e) => setDocForm((p) => ({ ...p, specialty: e.target.value }))}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="docFee" className="form-label">Consultation Fee (₹)</label>
                          <input
                            id="docFee"
                            type="number"
                            min={1}
                            className="form-control"
                            value={docForm.fee}
                            onChange={(e) => setDocForm((p) => ({ ...p, fee: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="form-row form-row--3">
                        <div className="form-group">
                          <label htmlFor="docQual" className="form-label">Qualification</label>
                          <input
                            id="docQual"
                            type="text"
                            className="form-control"
                            placeholder="e.g. MBBS, MD (Pediatrics)"
                            value={docForm.qualification}
                            onChange={(e) => setDocForm((p) => ({ ...p, qualification: e.target.value }))}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="docExp" className="form-label">Experience</label>
                          <input
                            id="docExp"
                            type="text"
                            className="form-control"
                            placeholder="e.g. 9 Years Experience"
                            value={docForm.experience}
                            onChange={(e) => setDocForm((p) => ({ ...p, experience: e.target.value }))}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="docLang" className="form-label">Languages</label>
                          <input
                            id="docLang"
                            type="text"
                            className="form-control"
                            value={docForm.languages}
                            onChange={(e) => setDocForm((p) => ({ ...p, languages: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="form-row form-row--3">
                        <div className="form-group">
                          <label htmlFor="docDays" className="form-label">Visiting Days *</label>
                          <input
                            id="docDays"
                            type="text"
                            className="form-control"
                            placeholder="e.g. Tue, Thu & Sat"
                            value={docForm.days}
                            onChange={(e) => setDocForm((p) => ({ ...p, days: e.target.value }))}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="docTime" className="form-label">Visiting Hours *</label>
                          <input
                            id="docTime"
                            type="text"
                            className="form-control"
                            placeholder="e.g. 5:00 PM – 8:00 PM"
                            value={docForm.time}
                            onChange={(e) => setDocForm((p) => ({ ...p, time: e.target.value }))}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="docSlots" className="form-label">Booking Slots (comma-separated)</label>
                          <input
                            id="docSlots"
                            type="text"
                            className="form-control"
                            placeholder="5:00 PM – 6:00 PM, 6:00 PM – 7:00 PM"
                            value={docForm.slots}
                            onChange={(e) => setDocForm((p) => ({ ...p, slots: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="form-row form-row--2">
                        <div className="form-group">
                          <label htmlFor="docBio" className="form-label">Short Bio</label>
                          <input
                            id="docBio"
                            type="text"
                            className="form-control"
                            placeholder="Areas of focus and patient care summary"
                            value={docForm.bio}
                            onChange={(e) => setDocForm((p) => ({ ...p, bio: e.target.value }))}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="docPhoto" className="form-label">Profile Photo (Optional)</label>
                          <input
                            id="docPhoto"
                            type="file"
                            accept="image/*"
                            className="form-control"
                            onChange={async (e) => {
                              const dataUrl = await readImageAsDataUrl(e.target.files?.[0], 320);
                              if (dataUrl) setDocForm((p) => ({ ...p, image: dataUrl }));
                            }}
                          />
                        </div>
                      </div>

                      {docErr && <p className="field-error is-visible" role="alert">{docErr}</p>}

                      <div className="form-actions-inline">
                        <button type="submit" className="btn btn--primary">Save New Doctor</button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="records-grid">
                  {filteredDoctors.map((doc) => (
                    <article key={doc.id} className="record-card">
                      <div className="rx-record-body">
                        <img src={doc.image} alt={doc.name} className="rx-thumb-img" />
                        <div>
                          <h3>{doc.name}</h3>
                          <p className="text-teal" style={{ fontWeight: 600, fontSize: "13px" }}>{doc.specialty}</p>
                          <p className="record-detail"><CalendarIcon className="inline-meta-icon" /> {doc.days}</p>
                          <p className="record-detail"><ClockIcon className="inline-meta-icon" /> {doc.time}</p>
                          <p className="record-detail"><strong>Fee:</strong> ₹ {doc.fee}</p>
                        </div>
                      </div>
                      <div className="record-card__footer">
                        <Link to="/doctors" className="btn btn--outline-navy btn--sm">View Page</Link>
                        <button
                          type="button"
                          className="btn btn--danger-outline btn--sm"
                          onClick={() => deleteDoctor(doc.id)}
                          disabled={doctors.length <= 1}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="admin-block">
                <div className="admin-block__header">
                  <h2>Appointment Schedule ({filteredAppointments.length})</h2>
                  <select
                    className="form-control record-status-select"
                    style={{ width: "220px" }}
                    value={doctorFilter}
                    aria-label="Filter appointments by doctor"
                    onChange={(e) => setDoctorFilter(e.target.value)}
                  >
                    <option value="All">All Visiting Doctors</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
                {!filteredAppointments.length ? (
                  <p className="modal-lead">No matching appointment bookings found.</p>
                ) : (
                  <div className="records-grid">
                    {filteredAppointments.map((apt) => (
                      <article key={apt.id} className="record-card">
                        <div className="record-card__top">
                          <span className="record-id">{apt.id}{apt.username ? ` · @${apt.username}` : ""}</span>
                          <span className="record-time">{formatDate(apt.createdAt)}</span>
                        </div>
                        <h3>{apt.patientName} ({apt.age} yrs · {apt.gender})</h3>
                        <p className="text-teal" style={{ fontWeight: 600 }}>{apt.doctor}</p>
                        <p className="record-detail"><strong>Date &amp; Slot:</strong> {apt.preferredDate} · {apt.timeSlot}</p>
                        <p className="record-detail"><strong>Mobile:</strong> +91 {apt.phoneNumber}</p>
                        {apt.visitReason && <p className="record-detail"><strong>Reason:</strong> {apt.visitReason}</p>}
                        <div className="record-card__footer">
                          <select
                            className="form-control record-status-select"
                            value={apt.status}
                            aria-label={`Status for ${apt.id}`}
                            onChange={(e) => updateRecordStatus("appointments", apt.id, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteRecord("appointments", apt.id)}>
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Store Products & Inventory Management (Add Product + Delete Product) */}
          {showSection("inventory") && (
            <div className="admin-block">
              <div className="admin-block__header">
                <h2>Store Catalog &amp; Stock Control ({filteredProducts.length} Items)</h2>
                <div className="owner-top-actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    id="toggleAddProductBtn"
                    onClick={() => setShowAddProduct((v) => !v)}
                  >
                    {showAddProduct ? "Close Form" : "+ Add New Product"}
                  </button>
                  {!confirmResetCatalog ? (
                    <button
                      type="button"
                      className="btn btn--outline-navy btn--sm"
                      onClick={() => setConfirmResetCatalog(true)}
                    >
                      Reset Default Catalog
                    </button>
                  ) : (
                    <div className="confirm-inline">
                      <button
                        type="button"
                        className="btn btn--outline-teal btn--sm"
                        onClick={() => {
                          resetCatalogDefaults();
                          setConfirmResetCatalog(false);
                        }}
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline-navy btn--sm"
                        onClick={() => setConfirmResetCatalog(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {showAddProduct && (
                <div className="inner-panel admin-form-panel">
                  <h3 className="inner-panel__title">Add New Medicine / Product</h3>
                  <form className="appointment-form" id="addProductForm" onSubmit={handleProductSubmit} noValidate>
                    <div className="form-row form-row--3">
                      <div className="form-group">
                        <label htmlFor="prodName" className="form-label">Product Name *</label>
                        <input
                          id="prodName"
                          type="text"
                          className="form-control"
                          placeholder="e.g. Azithromycin 500 mg Tablets (5's)"
                          value={prodForm.name}
                          onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="prodCat" className="form-label">Category *</label>
                        <input
                          id="prodCat"
                          type="text"
                          list="prodCategoryOptions"
                          className="form-control"
                          placeholder="e.g. Pain Relief, Supplements"
                          value={prodForm.category}
                          onChange={(e) => setProdForm((p) => ({ ...p, category: e.target.value }))}
                        />
                        <datalist id="prodCategoryOptions">
                          <option value="Pain Relief" />
                          <option value="Digestive" />
                          <option value="Allergy" />
                          <option value="Supplements" />
                          <option value="First Aid" />
                        </datalist>
                      </div>
                      <div className="form-group">
                        <label htmlFor="prodPack" className="form-label">Pack Size</label>
                        <input
                          id="prodPack"
                          type="text"
                          className="form-control"
                          placeholder="e.g. Strip of 5 Tablets"
                          value={prodForm.packSize}
                          onChange={(e) => setProdForm((p) => ({ ...p, packSize: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="form-row form-row--3">
                      <div className="form-group">
                        <label htmlFor="prodPrice" className="form-label">Selling Price (₹) *</label>
                        <input
                          id="prodPrice"
                          type="number"
                          min={1}
                          step="0.01"
                          className="form-control"
                          placeholder="e.g. 95"
                          value={prodForm.price}
                          onChange={(e) => setProdForm((p) => ({ ...p, price: e.target.value }))}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="prodMrp" className="form-label">MRP (₹ Optional)</label>
                        <input
                          id="prodMrp"
                          type="number"
                          min={1}
                          step="0.01"
                          className="form-control"
                          placeholder="e.g. 110"
                          value={prodForm.mrp}
                          onChange={(e) => setProdForm((p) => ({ ...p, mrp: e.target.value }))}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="prodMfg" className="form-label">Manufacturer</label>
                        <input
                          id="prodMfg"
                          type="text"
                          className="form-control"
                          value={prodForm.manufacturer}
                          onChange={(e) => setProdForm((p) => ({ ...p, manufacturer: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="form-row form-row--2">
                      <div className="form-group">
                        <label htmlFor="prodComp" className="form-label">Active Composition</label>
                        <input
                          id="prodComp"
                          type="text"
                          className="form-control"
                          placeholder="e.g. Azithromycin IP 500 mg"
                          value={prodForm.composition}
                          onChange={(e) => setProdForm((p) => ({ ...p, composition: e.target.value }))}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="prodShortDesc" className="form-label">Short Description *</label>
                        <input
                          id="prodShortDesc"
                          type="text"
                          className="form-control"
                          placeholder="Brief 1-line summary shown on product cards"
                          value={prodForm.description}
                          onChange={(e) => setProdForm((p) => ({ ...p, description: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="form-row form-row--2">
                      <div className="form-group">
                        <label htmlFor="prodUsage" className="form-label">Directions / Usage Instructions</label>
                        <input
                          id="prodUsage"
                          type="text"
                          className="form-control"
                          placeholder="e.g. Take 1 tablet daily after meals for 3–5 days"
                          value={prodForm.usageInstructions}
                          onChange={(e) => setProdForm((p) => ({ ...p, usageInstructions: e.target.value }))}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="prodBenefits" className="form-label">Key Benefits (comma-separated)</label>
                        <input
                          id="prodBenefits"
                          type="text"
                          className="form-control"
                          placeholder="Fast acting, Batch verified, Sealed blister pack"
                          value={prodForm.keyBenefits}
                          onChange={(e) => setProdForm((p) => ({ ...p, keyBenefits: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="form-row form-row--2">
                      <div className="form-group">
                        <label htmlFor="prodPresetImg" className="form-label">Choose Preset Image</label>
                        <select
                          id="prodPresetImg"
                          className="form-control"
                          value={prodForm.image.startsWith("data:") ? "" : prodForm.image}
                          onChange={(e) => {
                            if (e.target.value) setProdForm((p) => ({ ...p, image: e.target.value }));
                          }}
                        >
                          <option value="">Custom Uploaded Image</option>
                          {PRODUCT_IMAGE_PRESETS.map((preset) => (
                            <option key={preset.value} value={preset.value}>{preset.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="prodUploadImg" className="form-label">Or Upload Product Image</label>
                        <input
                          id="prodUploadImg"
                          type="file"
                          accept="image/*"
                          className="form-control"
                          onChange={async (e) => {
                            const dataUrl = await readImageAsDataUrl(e.target.files?.[0], 420);
                            if (dataUrl) setProdForm((p) => ({ ...p, image: dataUrl }));
                          }}
                        />
                      </div>
                    </div>

                    <div className="admin-checkboxes">
                      <label className="remember-check">
                        <input
                          type="checkbox"
                          checked={prodForm.prescriptionRequired}
                          onChange={(e) => setProdForm((p) => ({ ...p, prescriptionRequired: e.target.checked }))}
                        />
                        <span>Schedule H / Prescription Required</span>
                      </label>
                      <label className="remember-check">
                        <input
                          type="checkbox"
                          checked={prodForm.popular}
                          onChange={(e) => setProdForm((p) => ({ ...p, popular: e.target.checked }))}
                        />
                        <span>Feature in Popular Medicines</span>
                      </label>
                    </div>

                    {prodErr && <p className="field-error is-visible" role="alert">{prodErr}</p>}

                    <div className="form-actions-inline">
                      <button type="submit" className="btn btn--primary">Save New Product</button>
                    </div>
                  </form>
                </div>
              )}

              <div className="records-grid">
                {filteredProducts.map((prod) => {
                  const stockState = productStock[prod.id] || "In Stock";
                  const confirming = confirmDeleteProdId === prod.id;
                  return (
                    <article key={prod.id} className="record-card">
                      <div className="record-card__top">
                        <span className="record-id">{prod.category}</span>
                        <span className={`status-pill${stockState === "In Stock" ? " status-pill--confirmed" : ""}`}>
                          {stockState}
                        </span>
                      </div>
                      <div className="rx-record-body">
                        <img src={prod.image} alt={prod.name} className="admin-prod-thumb" />
                        <div>
                          <h3><Link to={`/product/${prod.id}`}>{prod.name}</Link></h3>
                          <p className="record-detail"><strong>Pack:</strong> {prod.packSize} · <strong>Price:</strong> ₹ {prod.price.toFixed(2)}</p>
                          <p className="record-detail"><strong>Type:</strong> {prod.prescriptionRequired ? "Rx Required" : "OTC"}</p>
                        </div>
                      </div>
                      <div className="record-card__footer">
                        <select
                          className="form-control record-status-select"
                          value={stockState}
                          aria-label={`Stock status for ${prod.name}`}
                          onChange={(e) => updateProductStock(prod.id, e.target.value)}
                        >
                          <option value="In Stock">In Stock</option>
                          <option value="Low Stock">Low Stock</option>
                          <option value="Out of Stock">Out of Stock</option>
                        </select>
                        <div className="owner-top-actions">
                          <Link to={`/product/${prod.id}`} className="btn btn--outline-navy btn--sm">View</Link>
                          {!confirming ? (
                            <button
                              type="button"
                              className="btn btn--danger-outline btn--sm"
                              onClick={() => setConfirmDeleteProdId(prod.id)}
                            >
                              Delete
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn btn--danger btn--sm"
                                onClick={() => {
                                  deleteProduct(prod.id);
                                  setConfirmDeleteProdId(null);
                                }}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn btn--outline-navy btn--sm"
                                onClick={() => setConfirmDeleteProdId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customer & Health Service Inquiries */}
          {showSection("contacts") && (
            <div className="admin-block">
              <div className="admin-block__header">
                <h2>Customer &amp; Health Service Inquiries ({filteredContacts.length})</h2>
              </div>
              {!filteredContacts.length ? (
                <p className="modal-lead">No contact or health checkup inquiries found.</p>
              ) : (
                <div className="records-grid">
                  {filteredContacts.map((inq) => (
                    <article key={inq.id} className="record-card">
                      <div className="record-card__top">
                        <span className="record-id">{inq.id} · {inq.type}</span>
                        <span className="record-time">{formatDate(inq.createdAt)}</span>
                      </div>
                      <h3>{inq.name}</h3>
                      <p className="text-teal" style={{ fontWeight: 600 }}>{inq.subject}</p>
                      <p className="record-detail"><strong>Mobile:</strong> +91 {inq.phone} · {inq.email}</p>
                      <p className="record-detail"><strong>Message:</strong> {inq.message}</p>
                      <div className="record-card__footer">
                        <select
                          className="form-control record-status-select"
                          value={inq.status}
                          aria-label={`Status for ${inq.id}`}
                          onChange={(e) => updateRecordStatus("contacts", inq.id, e.target.value)}
                        >
                          <option value="New">New</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                        <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteRecord("contacts", inq.id)}>
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Customer Product Reviews */}
          {showSection("reviews") && (
            <div className="admin-block">
              <div className="admin-block__header">
                <h2>Customer Product Reviews Moderation ({filteredReviews.length})</h2>
              </div>
              {!filteredReviews.length ? (
                <p className="modal-lead">No customer product reviews submitted in localStorage yet.</p>
              ) : (
                <div className="records-grid">
                  {filteredReviews.map((rev) => (
                    <article key={rev.id} className="record-card">
                      <div className="record-card__top">
                        <span className="record-id">{rev.id} · {rev.rating} ★</span>
                        <span className="record-time">{rev.date}</span>
                      </div>
                      <h3>{rev.title}</h3>
                      <p className="text-teal" style={{ fontWeight: 600 }}>
                        <Link to={`/product/${rev.productId}`}>{rev.productName}</Link>
                      </p>
                      <p className="record-detail"><strong>Reviewer:</strong> {rev.reviewer}</p>
                      <p className="record-detail"><strong>Comment:</strong> {rev.comment}</p>
                      <div className="record-card__footer">
                        <span className="status-pill status-pill--confirmed">Published</span>
                        <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteRecord("reviews", rev.id)}>
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Newsletter Subscribers */}
          {showSection("newsletter") && (
            <div className="admin-block">
              <div className="admin-block__header">
                <h2>Newsletter Subscribers ({filteredNewsletter.length})</h2>
              </div>
              {!filteredNewsletter.length ? (
                <p className="modal-lead">No newsletter subscribers saved yet.</p>
              ) : (
                <div className="records-grid">
                  {filteredNewsletter.map((sub) => (
                    <article key={sub.id} className="record-card">
                      <div className="record-card__top">
                        <span className="record-id">{sub.id}</span>
                        <span className="record-time">{formatDate(sub.createdAt)}</span>
                      </div>
                      <h3>{sub.email}</h3>
                      <div className="record-card__footer">
                        <span className="status-pill status-pill--confirmed">Subscribed</span>
                        <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => deleteRecord("newsletter", sub.id)}>
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Account Security Tab */}
          {activeTab === "security" && (
            <div className="admin-block">
              <div className="inner-panel">
                <h2 className="inner-panel__title">Store Owner Security Settings</h2>
                <p className="modal-lead">Update your Store Owner login password for this browser.</p>
                <form
                  className="appointment-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (passForm.next !== passForm.confirm) {
                      setPassMsg("error:New password and confirmation do not match.");
                      return;
                    }
                    const res = changeOwnerPassword({
                      currentPassword: passForm.current,
                      newPassword: passForm.next,
                    });
                    if (!res.ok) {
                      setPassMsg(`error:${res.error}`);
                      return;
                    }
                    setPassForm({ current: "", next: "", confirm: "" });
                    setPassMsg("success:Store Owner password updated successfully.");
                  }}
                  noValidate
                >
                  <div className="form-row form-row--3">
                    <div className="form-group">
                      <label htmlFor="curOwnerPass" className="form-label">Current Password *</label>
                      <input
                        id="curOwnerPass"
                        type="password"
                        className="form-control"
                        value={passForm.current}
                        onChange={(e) => setPassForm((p) => ({ ...p, current: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="newOwnerPass" className="form-label">New Password (min 8 chars) *</label>
                      <input
                        id="newOwnerPass"
                        type="password"
                        className="form-control"
                        value={passForm.next}
                        onChange={(e) => setPassForm((p) => ({ ...p, next: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="confOwnerPass" className="form-label">Confirm New Password *</label>
                      <input
                        id="confOwnerPass"
                        type="password"
                        className="form-control"
                        value={passForm.confirm}
                        onChange={(e) => setPassForm((p) => ({ ...p, confirm: e.target.value }))}
                      />
                    </div>
                  </div>
                  {passMsg && (
                    <div className={`form-feedback form-feedback--${passMsg.startsWith("error:") ? "error" : "success"}`}>
                      {passMsg.split(":").slice(1).join(":")}
                    </div>
                  )}
                  <div className="form-actions-inline">
                    <button type="submit" className="btn btn--primary">Update Store Owner Password</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>

      {previewModalRx && (
        <>
          <div className="modal-backdrop" onClick={() => setPreviewModalRx(null)} />
          <div className="ui-modal" role="dialog" aria-modal="true" aria-labelledby="ownerRxPreviewTitle">
            <div className="ui-modal__header">
              <h2 className="ui-modal__title" id="ownerRxPreviewTitle">{previewModalRx.fileName}</h2>
              <button type="button" className="modal-close-btn" onClick={() => setPreviewModalRx(null)} aria-label="Close preview">&times;</button>
            </div>
            <div className="ui-modal__body">
              <img src={previewModalRx.previewUrl} alt={previewModalRx.fileName} className="rx-lightbox-img" />
              <p className="modal-lead" style={{ marginTop: "12px", marginBottom: 0 }}>
                Patient: <strong>{previewModalRx.patientName}</strong> · +91 {previewModalRx.phone}
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
}
