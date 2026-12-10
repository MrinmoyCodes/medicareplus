import React, { useState } from "react";
import { Link } from "react-router-dom";
import { STORE_INFO } from "../data/catalog";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";
import { CheckCircleIcon, ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "../components/Icons";

export default function ContactPage() {
  const { addContactInquiry } = useStore();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState("");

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
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 5) {
      setError("Please enter a short message (at least 5 characters).");
      return;
    }

    const entry = addContactInquiry({
      type: "Contact",
      name: form.name.trim(),
      phone: digits,
      email: form.email.trim() || "Not provided",
      subject: form.subject.trim() || "General Pharmacy Inquiry",
      message: form.message.trim(),
    });

    setSavedId(entry.id);
    setError("");
    setForm({ name: "", phone: "", email: "", subject: "", message: "" });
  };

  return (
    <>
      <PageBanner
        eyebrow="GET IN TOUCH"
        title="Contact MediCare Plus"
        subtitle="Reach our College Road pharmacy desk for medicine availability, delivery status, or visiting doctor questions."
        breadcrumb="Contact"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="contact-layout">
            <div className="inner-panel">
              <h2 className="inner-panel__title">Store &amp; Clinic Information</h2>
              <ul className="contact-info-list">
                <li>
                  <MapPinIcon className="icon" />
                  <div>
                    <strong>Pharmacy Address</strong>
                    <p>{STORE_INFO.address}</p>
                  </div>
                </li>
                <li>
                  <PhoneIcon className="icon" />
                  <div>
                    <strong>Phone Support</strong>
                    <p><a href={STORE_INFO.phoneHref}>{STORE_INFO.phone}</a></p>
                  </div>
                </li>
                <li>
                  <MailIcon className="icon" />
                  <div>
                    <strong>Email</strong>
                    <p><a href={STORE_INFO.emailHref}>{STORE_INFO.email}</a></p>
                  </div>
                </li>
                <li>
                  <ClockIcon className="icon" />
                  <div>
                    <strong>Working Hours</strong>
                    <p>{STORE_INFO.hoursWeekday}<br />{STORE_INFO.hoursSunday}</p>
                  </div>
                </li>
              </ul>

              <div className="contact-map-card">
                <p className="section-eyebrow">LOCATION</p>
                <h4>College Road, Kolkata – 700006</h4>
                <p className="modal-lead" style={{ marginBottom: 0 }}>
                  2-minute walk from College Street crossing · Wheelchair accessible counter &amp; waiting area.
                </p>
              </div>
            </div>

            <div className="inner-panel">
              <h2 className="inner-panel__title">Send Us a Message</h2>
              <form className="appointment-form" onSubmit={handleSubmit} noValidate>
                <div className="form-row form-row--2">
                  <div className="form-group">
                    <label htmlFor="contactName" className="form-label">Full Name *</label>
                    <input
                      id="contactName"
                      type="text"
                      className="form-control"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contactPhone" className="form-label">Phone Number *</label>
                    <input
                      id="contactPhone"
                      type="tel"
                      maxLength={10}
                      className="form-control"
                      placeholder="10-digit Indian mobile"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
                    />
                  </div>
                </div>

                <div className="form-row form-row--2">
                  <div className="form-group">
                    <label htmlFor="contactEmail" className="form-label">Email Address</label>
                    <input
                      id="contactEmail"
                      type="email"
                      className="form-control"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contactSubject" className="form-label">Subject</label>
                    <input
                      id="contactSubject"
                      type="text"
                      className="form-control"
                      placeholder="Medicine stock / Delivery / Doctor query"
                      value={form.subject}
                      onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="contactMsg" className="form-label">Message *</label>
                  <textarea
                    id="contactMsg"
                    rows={4}
                    className="form-control form-textarea"
                    placeholder="How can our pharmacy team help you?"
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  />
                </div>

                {error && <p className="field-error is-visible" role="alert">{error}</p>}

                <button type="submit" className="btn btn--primary">
                  <CheckCircleIcon />
                  <span>Send Inquiry</span>
                </button>

                {savedId && (
                  <div className="form-feedback form-feedback--success" role="status">
                    <strong>Inquiry {savedId} received!</strong> Thank you for contacting MediCare Plus. Our Kolkata pharmacy desk will reach out shortly.
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
