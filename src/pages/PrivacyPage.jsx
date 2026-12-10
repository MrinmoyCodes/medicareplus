import React from "react";
import { STORE_INFO } from "../data/catalog";
import PageBanner from "../components/PageBanner";
import NewsletterBanner from "../components/NewsletterBanner";

export default function PrivacyPage() {
  return (
    <>
      <PageBanner
        eyebrow="PATIENT DATA & PRIVACY"
        title="Privacy Policy"
        subtitle="How MediCare Plus handles your contact details, appointment records, and prescription uploads."
        breadcrumb="Privacy Policy"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="inner-panel policy-doc">
            <h2>1. Information Stored Locally</h2>
            <p>Your appointment requests, uploaded prescription previews, cart items, contact inquiries, and newsletter preferences are stored solely inside your browser&apos;s <code>localStorage</code> and displayed on the Records &amp; Backend Portal page.</p>

            <h2>2. Prescription &amp; Medical Confidentiality</h2>
            <p>Uploaded files and health concern notes remain private on your device in this frontend architecture and are not transmitted to third-party advertising networks.</p>

            <h2>3. Managing or Deleting Your Records</h2>
            <p>You can inspect, update, export, or delete any saved submission anytime from the Records &amp; Backend Portal, or clear browser site data.</p>

            <h2>4. Contact Our Privacy Desk</h2>
            <p>Questions regarding privacy may be sent to <a href={STORE_INFO.emailHref} className="text-teal">{STORE_INFO.email}</a> or by calling {STORE_INFO.phone}.</p>
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
