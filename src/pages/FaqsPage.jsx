import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FAQS } from "../data/catalog";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";
import { ChevronDownIcon } from "../components/Icons";

export default function FaqsPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <>
      <PageBanner
        eyebrow="HELP & SUPPORT"
        title="Frequently Asked Questions"
        subtitle="Answers about genuine medicine sourcing, prescription uploads, Kolkata delivery, and visiting doctor bookings."
        breadcrumb="FAQs"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className={`faq-item${isOpen ? " is-open" : ""}`}>
                  <button
                    type="button"
                    className="faq-item__trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx((prev) => (prev === idx ? -1 : idx))}
                  >
                    <span>{item.q}</span>
                    <ChevronDownIcon />
                  </button>
                  {isOpen && <div className="faq-item__body"><p>{item.a}</p></div>}
                </div>
              );
            })}
          </div>

          <div className="inner-panel inner-panel--spaced" style={{ textAlign: "center" }}>
            <h2 className="inner-panel__title">Still have a question?</h2>
            <p className="modal-lead">Contact our Kolkata pharmacy desk directly or book a visit with our doctors.</p>
            <div className="hero__actions" style={{ justifyContent: "center", marginBottom: 0 }}>
              <Link to="/contact" className="btn btn--primary">Contact Us</Link>
              <Link to="/appointments" className="btn btn--outline-navy">Book Appointment</Link>
            </div>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
