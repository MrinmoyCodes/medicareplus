import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";
import { CalendarIcon, ClockIcon, ShieldCheckIcon } from "../components/Icons";

export default function DoctorsPage() {
  const { doctors } = useStore();
  const [specialty, setSpecialty] = useState("All");
  const navigate = useNavigate();

  const specialties = ["All", ...Array.from(new Set(doctors.map((d) => d.specialty)))];
  const filtered = doctors.filter((d) => specialty === "All" || d.specialty === specialty);

  return (
    <>
      <PageBanner
        eyebrow="VISITING SPECIALISTS"
        title="Meet Our Visiting Doctors"
        subtitle="Consult experienced physicians and specialists right at our College Road pharmacy clinic."
        breadcrumb="Doctors"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="catalog-toolbar">
            <div className="category-pills" role="tablist" aria-label="Doctor Specialty Filter">
              {specialties.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  role="tab"
                  aria-selected={specialty === spec}
                  className={`category-pill${specialty === spec ? " is-active" : ""}`}
                  onClick={() => setSpecialty(spec)}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          <div className="doctors-detail-grid">
            {filtered.map((doc) => (
              <article key={doc.id} className="doctor-detail-card">
                <div className="doctor-detail-card__head">
                  <div className="doctor-detail-card__avatar">
                    <img src={doc.image} alt={`${doc.name}, ${doc.specialty}`} width="240" height="240" />
                  </div>
                  <div>
                    <span className="product-card__badge">{doc.specialty}</span>
                    <h2 className="doctor-detail-card__name">{doc.name}</h2>
                    <p className="doctor-detail-card__qual">{doc.qualification}</p>
                    <p className="doctor-detail-card__exp">{doc.experience} · Languages: {doc.languages}</p>
                  </div>
                </div>

                <p className="doctor-detail-card__bio">{doc.bio}</p>

                <div className="doctor-detail-card__schedule">
                  <div className="doctor-card__meta">
                    <CalendarIcon />
                    <span><strong>Days:</strong> {doc.days}</span>
                  </div>
                  <div className="doctor-card__meta">
                    <ClockIcon />
                    <span><strong>Hours:</strong> {doc.time}</span>
                  </div>
                  <div className="doctor-card__meta">
                    <ShieldCheckIcon />
                    <span><strong>Consultation Fee:</strong> ₹ {doc.fee}</span>
                  </div>
                </div>

                <div className="doctor-detail-card__slots">
                  <span className="doctor-detail-card__slots-label">Available 1-Hour Slots:</span>
                  <div className="slot-chips">
                    {doc.slots.map((s) => (
                      <span key={s} className="slot-chip">{s}</span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn--primary btn--full"
                  onClick={() => navigate(`/appointments?doctor=${encodeURIComponent(doc.name)}`)}
                >
                  Book Appointment with {doc.name}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
