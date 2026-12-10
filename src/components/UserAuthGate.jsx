import React from "react";
import { Link } from "react-router-dom";
import PageBanner from "./PageBanner";
import UserAuthForm from "./UserAuthForm";
import { UserIcon } from "./Icons";

export default function UserAuthGate() {
  return (
    <>
      <PageBanner
        eyebrow="PATIENT ACCOUNT ACCESS"
        title="Sign In to View Your Dashboard"
        subtitle="Create an account with a username and password or log in to view your booked appointments, prescription uploads, and medicine orders."
        breadcrumb="Patient Login"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="owner-login-card">
            <div className="owner-login-card__header">
              <div className="owner-login-card__badge">
                <UserIcon className="icon" />
              </div>
              <h2>Patient Account Sign In</h2>
              <p>Use the username and password you created when ordering medicines, booking an appointment, or uploading a prescription.</p>
            </div>

            <UserAuthForm initialMode="login" />

            <div className="owner-login-card__footer" style={{ justifyContent: "center" }}>
              <Link to="/" className="service-card__link">← Return to MediCare Plus Home</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
