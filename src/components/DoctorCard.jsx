import React from "react";
import { CalendarIcon, ClockIcon } from "./Icons";

export default function DoctorCard({ doctor, onBook, itemDelay = 0 }) {
  return (
    <article className="doctor-card reveal-item" style={{ "--item-delay": `${itemDelay}ms` }}>
      <div className="doctor-card__top">
        <div className="doctor-card__avatar">
          <img src={doctor.image} alt={`${doctor.name}, ${doctor.specialty}`} width="240" height="240" loading="lazy" />
        </div>
        <div className="doctor-card__info">
          <h3 className="doctor-card__name">{doctor.name}</h3>
          <p className="doctor-card__specialty">{doctor.specialty}</p>
          <p className="doctor-card__meta">
            <CalendarIcon />
            <span>{doctor.days}</span>
          </p>
          <p className="doctor-card__meta">
            <ClockIcon />
            <span>{doctor.time}</span>
          </p>
        </div>
      </div>
      <button
        type="button"
        className="btn btn--primary btn--doctor"
        onClick={() => onBook(doctor.name)}
      >
        Book Appointment
      </button>
    </article>
  );
}
