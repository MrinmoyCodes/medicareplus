import React, { useEffect, useRef, useState } from "react";
import { DEFAULT_TIME_SLOTS } from "../data/catalog";
import { useStore } from "../context/StoreContext";
import {
  CalendarIcon,
  CalendarCheckIcon,
  ChevronDownIcon,
  ClockIcon,
  PhoneIcon,
  UserIcon,
} from "./Icons";

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AppointmentForm({ selectedDoctorProp = "", focusTrigger = 0 }) {
  const { doctors, addAppointment, currentUser, isUserAuthenticated, openAuthPrompt } = useStore();
  const dateRef = useRef(null);

  const [formData, setFormData] = useState({
    doctor: selectedDoctorProp,
    preferredDate: "",
    timeSlot: "",
    patientName: currentUser?.fullName || "",
    phoneNumber: currentUser?.phone || "",
    age: currentUser?.age || "",
    gender: currentUser?.gender || "Male",
    visitReason: "",
  });

  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [pendingBooking, setPendingBooking] = useState(null);

  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        patientName: prev.patientName || currentUser.fullName || currentUser.username || "",
        phoneNumber: prev.phoneNumber || currentUser.phone || "",
        age: prev.age || currentUser.age || "",
        gender: prev.gender || currentUser.gender || "Male",
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (selectedDoctorProp) {
      setFormData((prev) => ({
        ...prev,
        doctor: selectedDoctorProp,
        timeSlot: "",
      }));
      setErrors((prev) => ({ ...prev, doctor: "" }));
      setFeedback(null);
      if (focusTrigger > 0) {
        window.setTimeout(() => dateRef.current?.focus(), 350);
      }
    }
  }, [selectedDoctorProp, focusTrigger]);

  /* Auto-complete pending appointment once user creates account / logs in */
  useEffect(() => {
    if (isUserAuthenticated && pendingBooking) {
      const saved = addAppointment(pendingBooking);
      if (saved) {
        setFeedback({
          type: "success",
          text: `Booking confirmed (${saved.id}) for @${saved.username}: ${saved.patientName} (${saved.age} yrs, ${saved.gender}, +91 ${saved.phoneNumber}) with ${saved.doctor} on ${saved.preferredDate} at ${saved.timeSlot}.`,
        });
        setFormData({
          doctor: "",
          preferredDate: "",
          timeSlot: "",
          patientName: currentUser?.fullName || "",
          phoneNumber: currentUser?.phone || "",
          age: currentUser?.age || "",
          gender: currentUser?.gender || "Male",
          visitReason: "",
        });
        setErrors({});
      }
      setPendingBooking(null);
    }
  }, [isUserAuthenticated, pendingBooking]);

  const activeDoc = doctors.find((d) => d.name === formData.doctor);
  const availableSlots = activeDoc ? activeDoc.slots : DEFAULT_TIME_SLOTS;
  const todayISO = getTodayISO();

  const validateSingle = (name, val) => {
    switch (name) {
      case "doctor":
        return val.trim() ? "" : "Please select a visiting doctor.";
      case "preferredDate":
        if (!val.trim()) return "Please choose a preferred date.";
        if (val < getTodayISO()) return "Past dates cannot be selected. Choose today or a future date.";
        return "";
      case "timeSlot":
        return val.trim() ? "" : "Please choose an available time slot.";
      case "patientName": {
        const clean = val.trim();
        if (!clean) return "Please enter the patient's full name.";
        if (clean.length < 2 || !/^[a-zA-Z.\s'-]{2,80}$/.test(clean)) {
          return "Enter a valid name (letters and spaces, minimum 2 characters).";
        }
        return "";
      }
      case "phoneNumber": {
        const digits = val.replace(/\D/g, "");
        if (!digits) return "Please enter a 10-digit Indian mobile number.";
        if (!/^[6-9]\d{9}$/.test(digits)) {
          return "Enter a valid 10-digit Indian mobile number starting with 6–9.";
        }
        return "";
      }
      case "age": {
        if (!String(val).trim()) return "Enter age.";
        const num = Number(val);
        if (!Number.isInteger(num) || num < 1 || num > 120) {
          return "Age must be between 1 and 120.";
        }
        return "";
      }
      case "gender":
        return val ? "" : "Please select a gender.";
      default:
        return "";
    }
  };

  const handleChange = (field, value) => {
    let nextValue = value;
    if (field === "phoneNumber") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    }
    setFormData((prev) => {
      const updated = { ...prev, [field]: nextValue };
      if (field === "doctor") {
        const doc = doctors.find((d) => d.name === nextValue);
        const slots = doc ? doc.slots : DEFAULT_TIME_SLOTS;
        if (!slots.includes(prev.timeSlot)) {
          updated.timeSlot = "";
        }
      }
      return updated;
    });

    setErrors((prev) => ({ ...prev, [field]: validateSingle(field, nextValue) }));
    setFeedback(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fieldsToCheck = ["doctor", "preferredDate", "timeSlot", "patientName", "phoneNumber", "age", "gender"];
    const nextErrors = {};
    let hasError = false;

    fieldsToCheck.forEach((f) => {
      const msg = validateSingle(f, formData[f]);
      if (msg) {
        nextErrors[f] = msg;
        hasError = true;
      }
    });

    setErrors(nextErrors);
    if (hasError) {
      setFeedback({
        type: "error",
        text: "Please review and fix the highlighted fields before submitting.",
      });
      return;
    }

    const payload = {
      doctor: formData.doctor,
      preferredDate: formData.preferredDate,
      timeSlot: formData.timeSlot,
      patientName: formData.patientName.trim(),
      phoneNumber: formData.phoneNumber.trim(),
      age: String(formData.age).trim(),
      gender: formData.gender,
      visitReason: formData.visitReason.trim(),
    };

    if (!isUserAuthenticated) {
      setPendingBooking(payload);
      openAuthPrompt("Create an account with a username and password (or log in) to confirm your doctor appointment.");
      return;
    }

    const saved = addAppointment(payload);
    setFeedback({
      type: "success",
      text: `Booking confirmed (${saved.id}) for @${saved.username}: ${saved.patientName} (${saved.age} yrs, ${saved.gender}, +91 ${saved.phoneNumber}) with ${saved.doctor} on ${saved.preferredDate} at ${saved.timeSlot}.`,
    });

    setFormData({
      doctor: "",
      preferredDate: "",
      timeSlot: "",
      patientName: currentUser?.fullName || "",
      phoneNumber: currentUser?.phone || "",
      age: currentUser?.age || "",
      gender: currentUser?.gender || "Male",
      visitReason: "",
    });
    setErrors({});
  };

  return (
    <div className="appointment-card">
      <div className="appointment-card__info">
        <div className="appointment-card__visual">
          <img
            src="/assets/icons/appointment-calendar.svg"
            alt="Calendar appointment checkmark illustration"
            className="appointment-card__illustration"
            width="180"
            height="165"
          />
        </div>
        <div className="appointment-card__copy">
          <h2 className="appointment-card__title" id="appointmentHeading">
            Book an <br />Appointment
          </h2>
          <p className="appointment-card__desc">
            Schedule your visit with our visiting doctors in a few easy steps.
          </p>
        </div>
        <svg className="appointment-card__wave" viewBox="0 0 500 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,45 C120,90 280,10 500,55 L500,90 L0,90 Z" fill="rgba(0, 156, 154, 0.14)" />
          <path d="M0,65 C150,25 320,85 500,45 L500,90 L0,90 Z" fill="rgba(0, 169, 157, 0.2)" />
        </svg>
      </div>

      <div className="appointment-card__form-wrap">
        <form id="appointmentForm" className="appointment-form" onSubmit={handleSubmit} noValidate>
          <div className="form-row form-row--2">
            <div className="form-group">
              <label htmlFor="doctorSelect" className="form-label">
                Select Doctor <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap input-wrap--select">
                <select
                  id="doctorSelect"
                  name="doctor"
                  className={`form-control${errors.doctor ? " is-invalid" : ""}`}
                  value={formData.doctor}
                  onChange={(e) => handleChange("doctor", e.target.value)}
                  aria-invalid={Boolean(errors.doctor)}
                  required
                >
                  <option value="">Choose a Doctor</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.specialty})
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="input-chevron" />
              </div>
              {errors.doctor && <p className="field-error is-visible" role="alert">{errors.doctor}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="appointmentDate" className="form-label">
                Preferred Date <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap input-wrap--icon">
                <CalendarIcon className="input-icon" />
                <input
                  ref={dateRef}
                  type="date"
                  id="appointmentDate"
                  name="preferredDate"
                  min={todayISO}
                  className={`form-control form-control--with-icon${errors.preferredDate ? " is-invalid" : ""}`}
                  value={formData.preferredDate}
                  onChange={(e) => handleChange("preferredDate", e.target.value)}
                  aria-invalid={Boolean(errors.preferredDate)}
                  required
                />
              </div>
              {errors.preferredDate && <p className="field-error is-visible" role="alert">{errors.preferredDate}</p>}
            </div>
          </div>

          <div className="form-row form-row--2">
            <div className="form-group">
              <label htmlFor="timeSlotSelect" className="form-label">
                Preferred Time Slot <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap input-wrap--icon input-wrap--select">
                <ClockIcon className="input-icon" />
                <select
                  id="timeSlotSelect"
                  name="timeSlot"
                  className={`form-control form-control--with-icon${errors.timeSlot ? " is-invalid" : ""}`}
                  value={formData.timeSlot}
                  onChange={(e) => handleChange("timeSlot", e.target.value)}
                  aria-invalid={Boolean(errors.timeSlot)}
                  required
                >
                  <option value="">Select Time</option>
                  {availableSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
                <ChevronDownIcon className="input-chevron" />
              </div>
              {errors.timeSlot && <p className="field-error is-visible" role="alert">{errors.timeSlot}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="patientName" className="form-label">
                Patient Name <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap input-wrap--icon">
                <UserIcon className="input-icon" />
                <input
                  type="text"
                  id="patientName"
                  name="patientName"
                  className={`form-control form-control--with-icon${errors.patientName ? " is-invalid" : ""}`}
                  placeholder="Enter your name"
                  value={formData.patientName}
                  onChange={(e) => handleChange("patientName", e.target.value)}
                  aria-invalid={Boolean(errors.patientName)}
                  required
                />
              </div>
              {errors.patientName && <p className="field-error is-visible" role="alert">{errors.patientName}</p>}
            </div>
          </div>

          <div className="form-row form-row--3">
            <div className="form-group form-group--phone">
              <label htmlFor="phoneNumber" className="form-label">
                Phone Number <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap input-wrap--icon">
                <PhoneIcon className="input-icon" />
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  inputMode="numeric"
                  maxLength={10}
                  className={`form-control form-control--with-icon${errors.phoneNumber ? " is-invalid" : ""}`}
                  placeholder="Enter 10-digit mobile number"
                  value={formData.phoneNumber}
                  onChange={(e) => handleChange("phoneNumber", e.target.value)}
                  aria-invalid={Boolean(errors.phoneNumber)}
                  required
                />
              </div>
              {errors.phoneNumber && <p className="field-error is-visible" role="alert">{errors.phoneNumber}</p>}
            </div>

            <div className="form-group form-group--age">
              <label htmlFor="patientAge" className="form-label">
                Age <span className="req" aria-hidden="true">*</span>
              </label>
              <div className="input-wrap">
                <input
                  type="number"
                  id="patientAge"
                  name="patientAge"
                  min={1}
                  max={120}
                  className={`form-control${errors.age ? " is-invalid" : ""}`}
                  placeholder="Enter age"
                  value={formData.age}
                  onChange={(e) => handleChange("age", e.target.value)}
                  aria-invalid={Boolean(errors.age)}
                  required
                />
              </div>
              {errors.age && <p className="field-error is-visible" role="alert">{errors.age}</p>}
            </div>

            <div className="form-group form-group--gender">
              <span className="form-label" id="genderGroupLabel">
                Gender <span className="req" aria-hidden="true">*</span>
              </span>
              <div className="radio-group" role="radiogroup" aria-labelledby="genderGroupLabel">
                {["Male", "Female", "Other"].map((g) => (
                  <label key={g} className="radio-option">
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={formData.gender === g}
                      onChange={(e) => handleChange("gender", e.target.value)}
                    />
                    <span className="radio-custom" aria-hidden="true"></span>
                    <span>{g}</span>
                  </label>
                ))}
              </div>
              {errors.gender && <p className="field-error is-visible" role="alert">{errors.gender}</p>}
            </div>
          </div>

          <div className="form-row form-row--submit">
            <div className="form-group form-group--reason">
              <label htmlFor="visitReason" className="form-label">Reason for Visit (Optional)</label>
              <div className="input-wrap">
                <input
                  type="text"
                  id="visitReason"
                  name="visitReason"
                  className="form-control"
                  placeholder="Briefly describe your concern"
                  value={formData.visitReason}
                  onChange={(e) => handleChange("visitReason", e.target.value)}
                />
              </div>
            </div>

            <div className="form-group form-group--btn">
              <button type="submit" className="btn btn--primary btn--submit" id="appointmentSubmitBtn">
                <CalendarCheckIcon />
                <span>Book Appointment</span>
              </button>
            </div>
          </div>

          {feedback && (
            <div className={`form-feedback form-feedback--${feedback.type}`} role="status" aria-live="polite">
              {feedback.type === "success" ? (
                <>
                  <strong>Appointment saved! </strong>
                  <span>{feedback.text}</span>
                </>
              ) : (
                feedback.text
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
