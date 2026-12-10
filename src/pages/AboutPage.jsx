import React from "react";
import { Link } from "react-router-dom";
import { STORE_INFO } from "../data/catalog";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";
import { ShieldCheckIcon, StethoscopeIcon, TruckIcon, CheckCircleIcon } from "../components/Icons";

export default function AboutPage() {
  return (
    <>
      <PageBanner
        eyebrow="ABOUT MEDICARE PLUS"
        title="Your Trusted Neighborhood Pharmacy & Clinic"
        subtitle="Combining authentic batch-verified medicines, local doorstep delivery, and in-store specialist consultations on College Road, Kolkata."
        breadcrumb="About Us"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="about-grid">
            <div className="inner-panel">
              <h2 className="inner-panel__title">Serving Kolkata Families with Care &amp; Transparency</h2>
              <p className="modal-lead">
                Located at <strong>{STORE_INFO.address}</strong>, MediCare Plus was founded to bring reliable retail pharmacy dispensing and experienced visiting doctors together under one welcoming roof.
              </p>
              <p className="modal-lead">
                Whether you need urgent fever medication delivered to your doorstep, guidance from a licensed pharmacist on chronic prescriptions, or an in-person consultation with a General Physician, Dermatologist, or Orthopedic specialist, our team ensures prompt, genuine care.
              </p>
              <div className="hero__actions" style={{ marginBottom: 0 }}>
                <Link to="/shop-medicines" className="btn btn--primary">Browse Pharmacy</Link>
                <Link to="/doctors" className="btn btn--outline-navy">Meet Visiting Doctors</Link>
              </div>
            </div>

            <div className="about-pillars">
              <article className="about-pillar-card">
                <span className="step-item__icon"><ShieldCheckIcon /></span>
                <div>
                  <h3>100% Authentic Medicines</h3>
                  <p>Direct sourcing from authorized distributors with strict expiry and storage temperature checks.</p>
                </div>
              </article>
              <article className="about-pillar-card">
                <span className="step-item__icon"><TruckIcon /></span>
                <div>
                  <h3>Fast Kolkata Delivery</h3>
                  <p>Same-day local dispatch around College Road and central Kolkata pin codes.</p>
                </div>
              </article>
              <article className="about-pillar-card">
                <span className="step-item__icon"><StethoscopeIcon /></span>
                <div>
                  <h3>Visiting Specialist Clinic</h3>
                  <p>Scheduled consultations with experienced physicians without long hospital waiting lines.</p>
                </div>
              </article>
              <article className="about-pillar-card">
                <span className="step-item__icon"><CheckCircleIcon /></span>
                <div>
                  <h3>Pharmacist Review</h3>
                  <p>Licensed pharmacists double-check uploaded prescriptions before dispensing.</p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
