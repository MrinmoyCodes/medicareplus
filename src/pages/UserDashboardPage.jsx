import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import {
  CalendarIcon,
  CartIcon,
  CheckCircleIcon,
  ClockIcon,
  StarIcon,
  UserIcon,
} from "../components/Icons";

const USER_TABS = [
  { key: "overview", label: "Overview" },
  { key: "appointments", label: "My Appointments" },
  { key: "prescriptions", label: "My Prescriptions" },
  { key: "orders", label: "My Orders" },
  { key: "wishlist", label: "Wishlist & Reviews" },
  { key: "profile", label: "Profile Settings" },
];

const ORDER_STEPS = ["Pending", "Packed", "Out for Delivery", "Delivered"];

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

export default function UserDashboardPage() {
  const {
    products,
    appointments,
    prescriptions,
    orders,
    wishlist,
    productReviews,
    currentUser,
    logoutUser,
    saveUserProfile,
    cancelUserAppointment,
    reorderItems,
    addToCart,
    toggleWishlist,
  } = useStore();

  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");
  const [profileForm, setProfileForm] = useState({
    fullName: currentUser?.fullName || "",
    phone: currentUser?.phone || "",
    email: currentUser?.email || "",
    age: currentUser?.age || "",
    gender: currentUser?.gender || "Male",
    address: currentUser?.address || "",
  });
  const [profileMsg, setProfileMsg] = useState("");
  const [previewRx, setPreviewRx] = useState(null);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        fullName: currentUser.fullName || "",
        phone: currentUser.phone || "",
        email: currentUser.email || "",
        age: currentUser.age || "",
        gender: currentUser.gender || "Male",
        address: currentUser.address || "",
      });
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const myAppointments = appointments.filter((a) => a.userId === currentUser.id);
  const myPrescriptions = prescriptions.filter((r) => r.userId === currentUser.id);
  const myOrders = orders.filter((o) => o.userId === currentUser.id);
  const myReviews = productReviews.filter((rev) => rev.userId === currentUser.id);
  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const displayName = currentUser.fullName?.trim() || `@${currentUser.username}`;

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (profileForm.phone && !/^[6-9]\d{9}$/.test(profileForm.phone.replace(/\D/g, ""))) {
      setProfileMsg("error:Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    saveUserProfile({
      ...profileForm,
      fullName: profileForm.fullName.trim(),
      phone: profileForm.phone.replace(/\D/g, "").slice(0, 10),
      email: profileForm.email.trim(),
      address: profileForm.address.trim(),
    });
    setProfileMsg("success:Your profile & default delivery address have been saved.");
  };

  return (
    <>
      <PageBanner
        eyebrow="PATIENT & CUSTOMER PORTAL"
        title={`Welcome, ${displayName}`}
        subtitle="Track your doctor appointments, prescription verifications, medicine deliveries, saved wishlist, and profile settings."
        breadcrumb="User Dashboard"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="dashboard-top-bar">
            <div className="dashboard-role-badge">
              <UserIcon className="icon" />
              <span>
                Signed in as <strong>@{currentUser.username}</strong>
                {currentUser.fullName ? ` (${currentUser.fullName})` : ""}
              </span>
            </div>
            <div className="owner-top-actions">
              <Link to="/shop-medicines" className="btn btn--outline-teal btn--sm">
                Shop Medicines
              </Link>
              <button type="button" className="btn btn--danger-outline btn--sm" onClick={logoutUser}>
                Sign Out
              </button>
            </div>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-card__label">My Appointments</span>
              <strong className="kpi-card__value">{myAppointments.length}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Uploaded Prescriptions</span>
              <strong className="kpi-card__value">{myPrescriptions.length}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Medicine Orders</span>
              <strong className="kpi-card__value">{myOrders.length}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">Saved Wishlist</span>
              <strong className="kpi-card__value">{savedProducts.length}</strong>
            </div>
            <div className="kpi-card">
              <span className="kpi-card__label">My Reviews</span>
              <strong className="kpi-card__value">{myReviews.length}</strong>
            </div>
          </div>

          <div className="admin-toolbar">
            <div className="category-pills" role="tablist" aria-label="User Dashboard Sections">
              {USER_TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  className={`category-pill${tab === t.key ? " is-active" : ""}`}
                  onClick={() => setTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="admin-actions">
              <Link to="/appointments" className="btn btn--primary btn--sm">+ Book Appointment</Link>
              <Link to="/upload-prescription" className="btn btn--outline-teal btn--sm">+ Upload Rx</Link>
            </div>
          </div>

          {tab === "overview" && (
            <div className="inner-subgrid">
              <div className="inner-panel">
                <div className="inner-panel__header">
                  <h2 className="inner-panel__title">Upcoming &amp; Recent Appointments</h2>
                  <button type="button" className="service-card__link" onClick={() => setTab("appointments")}>
                    View All →
                  </button>
                </div>
                {!myAppointments.length ? (
                  <p className="modal-lead">No appointments scheduled under @{currentUser.username} yet.</p>
                ) : (
                  <div className="schedule-list">
                    {myAppointments.slice(0, 3).map((apt) => (
                      <div key={apt.id} className="schedule-row">
                        <div>
                          <h4>{apt.doctor}</h4>
                          <p className="modal-lead" style={{ marginBottom: 0 }}>
                            {apt.preferredDate} · {apt.timeSlot}
                          </p>
                        </div>
                        <span className={`status-pill status-pill--${apt.status.toLowerCase().replace(/\s+/g, "-")}`}>
                          {apt.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="inner-panel">
                <div className="inner-panel__header">
                  <h2 className="inner-panel__title">Recent Orders &amp; Prescriptions</h2>
                  <button type="button" className="service-card__link" onClick={() => setTab("orders")}>
                    View All →
                  </button>
                </div>
                {!myOrders.length && !myPrescriptions.length ? (
                  <p className="modal-lead">No medicine orders or prescription uploads under @{currentUser.username} yet.</p>
                ) : (
                  <div className="schedule-list">
                    {myOrders.slice(0, 2).map((ord) => (
                      <div key={ord.id} className="schedule-row">
                        <div>
                          <h4>Order {ord.id} · ₹ {ord.total.toFixed(2)}</h4>
                          <p className="modal-lead" style={{ marginBottom: 0 }}>
                            {ord.items.length} item(s) · {ord.paymentMethod || "Cash on Delivery"} · {ord.address}
                          </p>
                        </div>
                        <span className="status-pill status-pill--confirmed">{ord.status}</span>
                      </div>
                    ))}
                    {myPrescriptions.slice(0, 2).map((rx) => (
                      <div key={rx.id} className="schedule-row">
                        <div>
                          <h4>Rx: {rx.fileName}</h4>
                          <p className="modal-lead" style={{ marginBottom: 0 }}>
                            {rx.pharmacistNote || "Awaiting pharmacist review"}
                          </p>
                        </div>
                        <span className="status-pill">{rx.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "appointments" && (
            <div className="admin-block" style={{ marginTop: 0 }}>
              <div className="admin-block__header">
                <h2>My Appointments ({myAppointments.length})</h2>
                <Link to="/appointments" className="service-card__link">+ Book New Appointment →</Link>
              </div>
              {!myAppointments.length ? (
                <div className="empty-state-box">
                  <h3>No appointments booked yet</h3>
                  <p>Schedule a visit with Dr. Arindam Sen, Dr. Priyanka Das, or Dr. Subhajit Roy.</p>
                  <Link to="/appointments" className="btn btn--primary">Book Appointment</Link>
                </div>
              ) : (
                <div className="records-grid">
                  {myAppointments.map((apt) => (
                    <article key={apt.id} className="record-card">
                      <div className="record-card__top">
                        <span className="record-id">{apt.id}</span>
                        <span className={`status-pill status-pill--${apt.status.toLowerCase().replace(/\s+/g, "-")}`}>
                          {apt.status}
                        </span>
                      </div>
                      <h3>{apt.doctor}</h3>
                      <p className="record-detail"><CalendarIcon className="inline-meta-icon" /> <strong>Date:</strong> {apt.preferredDate}</p>
                      <p className="record-detail"><ClockIcon className="inline-meta-icon" /> <strong>Time:</strong> {apt.timeSlot}</p>
                      <p className="record-detail"><strong>Patient:</strong> {apt.patientName} ({apt.age} yrs · {apt.gender})</p>
                      {apt.visitReason && <p className="record-detail"><strong>Concern:</strong> {apt.visitReason}</p>}
                      <div className="record-card__footer">
                        <span className="record-time">Booked {formatDate(apt.createdAt)}</span>
                        {apt.status !== "Cancelled" && apt.status !== "Completed" && (
                          <button
                            type="button"
                            className="btn btn--danger-outline btn--sm"
                            onClick={() => cancelUserAppointment(apt.id)}
                          >
                            Cancel Visit
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "prescriptions" && (
            <div className="admin-block" style={{ marginTop: 0 }}>
              <div className="admin-block__header">
                <h2>My Uploaded Prescriptions ({myPrescriptions.length})</h2>
                <Link to="/upload-prescription" className="service-card__link">+ Upload New Rx →</Link>
              </div>
              {!myPrescriptions.length ? (
                <div className="empty-state-box">
                  <h3>No prescriptions uploaded yet</h3>
                  <p>Upload a clear prescription photo or PDF for quick pharmacist verification.</p>
                  <Link to="/upload-prescription" className="btn btn--primary">Upload Prescription</Link>
                </div>
              ) : (
                <div className="records-grid">
                  {myPrescriptions.map((rx) => (
                    <article key={rx.id} className="record-card">
                      <div className="record-card__top">
                        <span className="record-id">{rx.id}</span>
                        <span className="status-pill status-pill--confirmed">{rx.status}</span>
                      </div>
                      <div className="rx-record-body">
                        {rx.previewUrl ? (
                          <button
                            type="button"
                            className="rx-thumb-btn"
                            onClick={() => setPreviewRx(rx)}
                            aria-label={`View ${rx.fileName}`}
                          >
                            <img src={rx.previewUrl} alt={rx.fileName} className="rx-thumb-img" />
                          </button>
                        ) : (
                          <div className="rx-file-badge">{rx.fileType?.includes("pdf") ? "PDF" : "FILE"}</div>
                        )}
                        <div>
                          <h3>{rx.fileName}</h3>
                          <p className="record-detail"><strong>Patient:</strong> {rx.patientName} (+91 {rx.phone})</p>
                          <p className="record-detail"><strong>Delivery:</strong> {rx.address}</p>
                          {rx.notes && <p className="record-detail"><strong>Your Note:</strong> {rx.notes}</p>}
                        </div>
                      </div>
                      {rx.pharmacistNote && (
                        <div className="pharmacist-note">
                          <strong>Pharmacist Update:</strong> {rx.pharmacistNote}
                        </div>
                      )}
                      <div className="record-card__footer">
                        <span className="record-time">Uploaded {formatDate(rx.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "orders" && (
            <div className="admin-block" style={{ marginTop: 0 }}>
              <div className="admin-block__header">
                <h2>My Medicine Orders ({myOrders.length})</h2>
                <Link to="/shop-medicines" className="service-card__link">+ Order Medicines →</Link>
              </div>
              {!myOrders.length ? (
                <div className="empty-state-box">
                  <h3>You haven&apos;t placed any orders yet</h3>
                  <p>Browse our online pharmacy catalog and place your first order.</p>
                  <Link to="/shop-medicines" className="btn btn--primary">Shop Medicines</Link>
                </div>
              ) : (
                <div className="records-grid">
                  {myOrders.map((ord) => {
                    const stepIdx = Math.max(0, ORDER_STEPS.indexOf(ord.status));
                    return (
                      <article key={ord.id} className="record-card">
                        <div className="record-card__top">
                          <span className="record-id">{ord.id}</span>
                          <span className="status-pill status-pill--confirmed">{ord.status}</span>
                        </div>
                        <h3>₹ {ord.total.toFixed(2)} · {ord.items.length} item(s)</h3>
                        <p className="record-detail">
                          <strong>Payment:</strong> {ord.paymentMethod || "Cash on Delivery"}
                          {ord.paymentSummary ? ` (${ord.paymentSummary})` : ""}
                        </p>
                        <p className="record-detail"><strong>Delivery to:</strong> {ord.address}</p>

                        <div className="order-progress" aria-label={`Order status: ${ord.status}`}>
                          {ORDER_STEPS.map((st, idx) => (
                            <span
                              key={st}
                              className={`order-progress__step${idx <= stepIdx ? " is-done" : ""}`}
                            >
                              {st}
                            </span>
                          ))}
                        </div>

                        <ul className="order-items-mini">
                          {ord.items.map((item) => (
                            <li key={item.id}>
                              {item.name} &times; {item.qty} — ₹ {(item.price * item.qty).toFixed(2)}
                            </li>
                          ))}
                        </ul>

                        <div className="record-card__footer">
                          <span className="record-time">{formatDate(ord.createdAt)}</span>
                          <button
                            type="button"
                            className="btn btn--outline-teal btn--sm"
                            onClick={() => {
                              reorderItems(ord.items);
                              navigate("/cart");
                            }}
                          >
                            <CartIcon /> Reorder
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "wishlist" && (
            <div className="inner-subgrid" style={{ marginTop: 0 }}>
              <div className="inner-panel">
                <h2 className="inner-panel__title">Saved Wishlist ({savedProducts.length})</h2>
                {!savedProducts.length ? (
                  <p className="modal-lead">No saved medicines yet. Click the heart icon on any medicine to save it here.</p>
                ) : (
                  <div className="schedule-list">
                    {savedProducts.map((p) => (
                      <div key={p.id} className="schedule-row">
                        <div>
                          <h4><Link to={`/product/${p.id}`}>{p.name}</Link></h4>
                          <p className="product-card__price" style={{ marginBottom: 0 }}>₹ {p.price.toFixed(2)}</p>
                        </div>
                        <div className="admin-actions">
                          <button type="button" className="btn btn--outline-teal btn--sm" onClick={() => addToCart(p)}>
                            Add to Cart
                          </button>
                          <button type="button" className="btn btn--danger-outline btn--sm" onClick={() => toggleWishlist(p)}>
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="inner-panel">
                <h2 className="inner-panel__title">My Product Reviews ({myReviews.length})</h2>
                {!myReviews.length ? (
                  <p className="modal-lead">You haven&apos;t written any product reviews yet. Visit any medicine page to leave feedback.</p>
                ) : (
                  <div className="schedule-list">
                    {myReviews.map((rev) => (
                      <div key={rev.id} className="review-card">
                        <div className="review-card__top">
                          <span className="star-row">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <StarIcon key={n} filled={n <= rev.rating} />
                            ))}
                          </span>
                          <span className="record-time">{rev.date}</span>
                        </div>
                        <h4 className="review-card__title">{rev.title}</h4>
                        <p className="text-teal" style={{ fontSize: "12.5px", fontWeight: 600 }}>
                          <Link to={`/product/${rev.productId}`}>{rev.productName}</Link>
                        </p>
                        <p className="review-card__comment">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "profile" && (
            <div className="inner-panel">
              <h2 className="inner-panel__title">Account Profile (@{currentUser.username})</h2>
              <form className="appointment-form" onSubmit={handleProfileSubmit} noValidate>
                <div className="form-row form-row--2">
                  <div className="form-group">
                    <label htmlFor="profName" className="form-label">Full Name</label>
                    <input
                      id="profName"
                      type="text"
                      className="form-control"
                      placeholder="Enter your name"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="profPhone" className="form-label">10-Digit Mobile</label>
                    <input
                      id="profPhone"
                      type="tel"
                      maxLength={10}
                      className="form-control"
                      placeholder="Enter 10-digit Indian mobile"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                    />
                  </div>
                </div>

                <div className="form-row form-row--3">
                  <div className="form-group">
                    <label htmlFor="profEmail" className="form-label">Email Address</label>
                    <input
                      id="profEmail"
                      type="email"
                      className="form-control"
                      placeholder="name@example.com"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="profAge" className="form-label">Age</label>
                    <input
                      id="profAge"
                      type="number"
                      min={1}
                      max={120}
                      className="form-control"
                      placeholder="Age"
                      value={profileForm.age}
                      onChange={(e) => setProfileForm((p) => ({ ...p, age: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="profGender" className="form-label">Gender</label>
                    <select
                      id="profGender"
                      className="form-control"
                      value={profileForm.gender}
                      onChange={(e) => setProfileForm((p) => ({ ...p, gender: e.target.value }))}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="profAddress" className="form-label">Default Delivery Address (Kolkata)</label>
                  <input
                    id="profAddress"
                    type="text"
                    className="form-control"
                    placeholder="House/Flat no, Street, Pin Code"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                  />
                </div>

                <div className="form-actions-inline">
                  <button type="submit" className="btn btn--primary">
                    <CheckCircleIcon />
                    <span>Save Profile</span>
                  </button>
                </div>

                {profileMsg && (
                  <div className={`form-feedback form-feedback--${profileMsg.startsWith("error:") ? "error" : "success"}`}>
                    {profileMsg.split(":").slice(1).join(":")}
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </section>

      {previewRx && (
        <>
          <div className="modal-backdrop" onClick={() => setPreviewRx(null)} />
          <div className="ui-modal" role="dialog" aria-modal="true" aria-labelledby="userRxPreviewTitle">
            <div className="ui-modal__header">
              <h2 className="ui-modal__title" id="userRxPreviewTitle">{previewRx.fileName}</h2>
              <button type="button" className="modal-close-btn" onClick={() => setPreviewRx(null)} aria-label="Close preview">&times;</button>
            </div>
            <div className="ui-modal__body">
              <img src={previewRx.previewUrl} alt={previewRx.fileName} className="rx-lightbox-img" />
            </div>
          </div>
        </>
      )}
    </>
  );
}
