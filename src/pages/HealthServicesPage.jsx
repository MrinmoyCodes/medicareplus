import React, { useState } from "react";
import { Link } from "react-router-dom";
import { HEALTH_SERVICES } from "../data/catalog";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";
import { CheckCircleIcon, ClockIcon } from "../components/Icons";

export default function HealthServicesPage() {
  const { addContactInquiry } = useStore();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    service: HEALTH_SERVICES[0].title,
    message: "",
  });
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const digits = form.phone.replace(/\D/g, "");
    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const saved = addContactInquiry({
      type: "Health Checkup",
      name: form.name.trim(),
      phone: digits,
      email: form.email.trim() || "Not provided",
      subject: form.service,
      message: form.message.trim() || "Requested callback for walk-in health service.",
    });

    setSubmittedId(saved.id);
    setError("");
    setForm({
      name: "",
      phone: "",
      email: "",
      service: HEALTH_SERVICES[0].title,
      message: "",
    });
  };

  return (
    <>
      <PageBanner
        eyebrow="CLINIC & PHARMACY CARE"
        title="Health Services & Checkups"
        subtitle="Preventive screenings, walk-in monitoring, medication counseling, and senior refill care in Kolkata."
        breadcrumb="Health Services"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="health-services-grid">
            {HEALTH_SERVICES.map((srv) => (
              <article key={srv.id} className="health-service-card">
                <div className="health-service-card__top">
                  <span className="product-card__badge">{srv.badge}</span>
                  <span className="health-service-card__price">{srv.price}</span>
                </div>
                <h2 className="health-service-card__title">{srv.title}</h2>
                <p className="health-service-card__desc">{srv.description}</p>
                <p className="doctor-card__meta">
                  <ClockIcon />
                  <span>{srv.timing}</span>
                </p>
                <button
                  type="button"
                  className="btn btn--outline-teal"
                  onClick={() => {
                    setForm((p) => ({ ...p, service: srv.title }));
                    document.getElementById("serviceRequestForm")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Request This Service →
                </button>
              </article>
            ))}
          </div>

          <div className="inner-panel inner-panel--spaced" id="serviceRequestForm">
            <div className="inner-panel__header">
              <div>
                <h2 className="inner-panel__title">Request a Walk-In Checkup or Pharmacist Callback</h2>
                <p className="modal-lead" style={{ marginBottom: 0 }}>
                  All submitted health service requests are saved to localStorage and visible in the Backend Records Portal.
                </p>
              </div>
              <Link to="/upload-prescription" className="btn btn--outline-navy">Upload Prescription Instead</Link>
            </div>

            <form className="appointment-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row form-row--2">
                <div className="form-group">
                  <label htmlFor="srvName" className="form-label">Full Name *</label>
                  <input
                    id="srvName"
                    type="text"
                    className="form-control"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="srvPhone" className="form-label">Mobile Number *</label>
                  <input
                    id="srvPhone"
                    type="tel"
                    maxLength={10}
                    className="form-control"
                    placeholder="Enter 10-digit mobile number"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                  />
                </div>
              </div>

              <div className="form-row form-row--2">
                <div className="form-group">
                  <label htmlFor="srvSelect" className="form-label">Health Service *</label>
                  <select
                    id="srvSelect"
                    className="form-control"
                    value={form.service}
                    onChange={(e) => setForm((p) => ({ ...p, service: e.target.value }))}
                  >
                    {HEALTH_SERVICES.map((s) => (
                      <option key={s.id} value={s.title}>{s.title} ({s.price})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="srvEmail" className="form-label">Email (Optional)</label>
                  <input
                    id="srvEmail"
                    type="email"
                    className="form-control"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="srvNotes" className="form-label">Preferred Time / Notes (Optional)</label>
                <input
                  id="srvNotes"
                  type="text"
                  className="form-control"
                  placeholder="Preferred date, fasting checkup request, or senior care notes"
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                />
              </div>

              {error && <p className="field-error is-visible">{error}</p>}

              <div className="form-actions-inline">
                <button type="submit" className="btn btn--primary">
                  <CheckCircleIcon />
                  <span>Submit Service Request</span>
                </button>
              </div>

              {submittedId && (
                <div className="form-feedback form-feedback--success" role="status">
                  <strong>Service request {submittedId} received!</strong> Our Kolkata pharmacy team will call you shortly to confirm your slot.
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
