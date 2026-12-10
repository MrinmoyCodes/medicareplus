import React from "react";
import { STORE_INFO } from "../data/catalog";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";

export default function TermsPage() {
  return (
    <>
      <PageBanner
        eyebrow="LEGAL & PHARMACY COMPLIANCE"
        title="Terms & Conditions"
        subtitle="Guidelines governing online medicine requests, prescription dispensing, and visiting doctor appointments at MediCare Plus."
        breadcrumb="Terms & Conditions"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="inner-panel policy-doc">
            <h2>1. Prescription Medicine Dispensing</h2>
            <p>Schedule H and Schedule H1 medicines require a valid prescription signed by a registered medical practitioner. Uploaded prescriptions are reviewed by a licensed pharmacist at {STORE_INFO.address} prior to dispatch.</p>

            <h2>2. Visiting Doctor Consultations</h2>
            <p>Appointment bookings submitted through our website reserve a preferred consultation request window with our visiting doctors. Clinic arrival 10 minutes prior to the chosen slot is recommended.</p>

            <h2>3. Pricing &amp; Product Availability</h2>
            <p>All listed prices are in Indian Rupees (INR) inclusive of applicable taxes and subject to current batch stock availability.</p>

            <h2>4. Local Browser Persistence Notice</h2>
            <p>This React + Vite web application demonstrates complete client-side workflows using browser <code>localStorage</code> for cart items, appointments, prescriptions, orders, and inquiries.</p>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
