import React from "react";
import { useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import PageBanner from "../components/PageBanner";
import AppointmentForm from "../components/AppointmentForm";
import NewsletterBanner from "../components/NewsletterBanner";
import { CalendarIcon, ClockIcon } from "../components/Icons";

export default function AppointmentsPage() {
  const [searchParams] = useSearchParams();
  const initialDoctor = searchParams.get("doctor") || "";
  const { doctors, appointments, currentUser, isUserAuthenticated } = useStore();

  const myAppointments = currentUser
    ? appointments.filter((a) => a.userId === currentUser.id)
    : [];

  return (
    <>
      <PageBanner
        eyebrow="INSTANT CLINIC SCHEDULING"
        title="Book a Doctor Appointment"
        subtitle="Select your preferred visiting specialist, choose a date and time slot, and confirm your visit."
        breadcrumb="Appointments"
      />

      <section className="section inner-page-section">
        <div className="container">
          <AppointmentForm selectedDoctorProp={initialDoctor} focusTrigger={initialDoctor ? 1 : 0} />

          <div className="inner-subgrid">
            <div className="inner-panel">
              <h2 className="inner-panel__title">Visiting Doctor Timings</h2>
              <div className="schedule-list">
                {doctors.map((doc) => (
                  <div key={doc.id} className="schedule-row">
                    <div>
                      <h4>{doc.name}</h4>
                      <p className="doctor-card__specialty">{doc.specialty}</p>
                    </div>
                    <div className="schedule-row__times">
                      <span className="doctor-card__meta"><CalendarIcon /> {doc.days}</span>
                      <span className="doctor-card__meta"><ClockIcon /> {doc.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="inner-panel">
              <div className="inner-panel__header">
                <h2 className="inner-panel__title">Your Booked Appointments ({myAppointments.length})</h2>
              </div>
              {!isUserAuthenticated ? (
                <p className="modal-lead">
                  Create an account or sign in with your username and password to book appointments and view your schedule.
                </p>
              ) : !myAppointments.length ? (
                <p className="modal-lead">
                  No appointments booked yet under @{currentUser.username}. Submit the form above to schedule your visit.
                </p>
              ) : (
                <div className="schedule-list">
                  {myAppointments.slice(0, 4).map((apt) => (
                    <div key={apt.id} className="schedule-row">
                      <div>
                        <h4>{apt.patientName} · <span className="text-teal">{apt.doctor}</span></h4>
                        <p className="modal-lead" style={{ marginBottom: 0 }}>
                          {apt.preferredDate} ({apt.timeSlot}) · +91 {apt.phoneNumber}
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
          </div>
        </div>
      </section>

      <NewsletterBanner />
    </>
  );
}
