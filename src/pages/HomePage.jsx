import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import {
  CartIcon,
  CalendarGridIcon,
  ShieldCheckIcon,
  TruckIcon,
  StethoscopeIcon,
  UserIcon,
  CheckCircleIcon,
  ArrowRightIcon,
} from "../components/Icons";
import DoctorCard from "../components/DoctorCard";
import ProductCard from "../components/ProductCard";
import AppointmentForm from "../components/AppointmentForm";
import NewsletterBanner from "../components/NewsletterBanner";
import RevealSection from "../components/RevealSection";

export default function HomePage() {
  const { doctors, products } = useStore();
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [focusTrigger, setFocusTrigger] = useState(0);
  const featuredDoctors = doctors.slice(0, 3);
  const popularList = products.filter((p) => p.popular);
  const popularMedicines = (popularList.length >= 5 ? popularList : [...popularList, ...products.filter((p) => !p.popular)]).slice(0, 5);

  const handleBookDoctor = (doctorName) => {
    setSelectedDoctor(doctorName);
    setFocusTrigger((n) => n + 1);
    const el = document.getElementById("appointments");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* Section 3: Hero Banner */}
      <section className="hero" aria-labelledby="heroHeading">
        <div className="hero__bg-wrapper">
          <div className="hero__photo-backdrop">
            <img
              src="/assets/images/hero-doctor-scene.png"
              alt="Friendly female doctor inside MediCare Plus pharmacy"
              className="hero__doctor-img"
              width="1200"
              height="800"
            />
            <div className="hero__medical-cross" aria-hidden="true">
              <svg viewBox="0 0 120 120" fill="currentColor">
                <path d="M44 10h32v34h34v32H76v34H44V76H10V44h34V10z" />
              </svg>
            </div>
            <svg className="hero__curve-outer" viewBox="0 0 260 520" preserveAspectRatio="none" aria-hidden="true">
              <path d="M260,0 C110,95 65,280 175,520 L0,520 L0,0 Z" fill="#EAF7FC" />
              <path d="M215,0 C82,110 52,290 158,520 L198,520 C95,290 118,110 250,0 Z" fill="rgba(56, 191, 204, 0.35)" />
              <path d="M242,0 C115,118 90,295 190,520 L215,520 C115,295 135,118 260,0 Z" fill="#18A8B3" />
            </svg>
          </div>
        </div>

        <div className="container hero__inner">
          <div className="hero__content">
            <p className="hero__eyebrow hero-animate" style={{ "--anim-delay": "0ms" }}>
              YOUR LOCAL HEALTH PARTNER
            </p>
            <h1 className="hero__title hero-animate" id="heroHeading" style={{ "--anim-delay": "50ms" }}>
              Pharmacy, Medicines &amp; Doctor Appointments <span className="nowrap-desktop">in One Place</span>
            </h1>
            <p className="hero__desc hero-animate" style={{ "--anim-delay": "100ms" }}>
              Order genuine medicines online, get them delivered to your doorstep, and book appointments with our visiting doctors.
            </p>

            <div className="hero__actions hero-animate" style={{ "--anim-delay": "140ms" }}>
              <Link to="/shop-medicines" className="btn btn--primary btn--hero">
                <CartIcon />
                <span>Shop Medicines</span>
              </Link>
              <Link to="/appointments" className="btn btn--outline-navy btn--hero">
                <CalendarGridIcon />
                <span>Book Appointment</span>
              </Link>
            </div>

            <ul className="hero__trust hero-animate" style={{ "--anim-delay": "180ms" }} aria-label="Pharmacy highlights">
              <li className="trust-item">
                <span className="trust-item__icon" aria-hidden="true"><ShieldCheckIcon /></span>
                <span className="trust-item__text">Genuine<br />Medicines</span>
              </li>
              <li className="trust-item">
                <span className="trust-item__icon" aria-hidden="true"><TruckIcon /></span>
                <span className="trust-item__text">Home<br />Delivery</span>
              </li>
              <li className="trust-item">
                <span className="trust-item__icon" aria-hidden="true"><StethoscopeIcon /></span>
                <span className="trust-item__text">Expert<br />Doctors</span>
              </li>
              <li className="trust-item">
                <span className="trust-item__icon" aria-hidden="true"><UserIcon /></span>
                <span className="trust-item__text">Health<br />Consultation</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 4: Our Services */}
      <RevealSection as="section" className="services section" id="services" ariaLabelledBy="servicesHeading">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title" id="servicesHeading">
              <span className="title-line" aria-hidden="true"></span>
              <span>Our Services</span>
              <span className="title-line" aria-hidden="true"></span>
            </h2>
            <p className="section-subtitle">Comprehensive healthcare and pharmacy services for you and your family.</p>
          </div>

          <div className="services__grid">
            <article className="service-card service-card--blue reveal-item" style={{ "--item-delay": "0ms" }}>
              <div className="service-card__icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m20.5 27.5 13-13a6.36 6.36 0 1 0-9-9l-13 13a6.36 6.36 0 0 0 9 9Z" />
                  <path d="m24 14 10 10" />
                  <path d="M16 26c1.5-2 3.5-4 5.5-5.5" />
                </svg>
              </div>
              <h3 className="service-card__title">Buy Medicines Online</h3>
              <p className="service-card__desc">Order prescribed and OTC medicines from our pharmacy.</p>
              <Link to="/shop-medicines" className="service-card__link">
                <span>Shop Now</span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>

            <article className="service-card service-card--teal reveal-item" style={{ "--item-delay": "70ms" }}>
              <div className="service-card__icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="8" y="10" width="32" height="28" rx="4" />
                  <path d="M16 6v7M32 6v7M8 19h32" />
                  <path d="M15 26h8M27 26h6M15 32h5" />
                </svg>
              </div>
              <h3 className="service-card__title">Book Doctor Appointment</h3>
              <p className="service-card__desc">View visiting doctors and book your appointment easily.</p>
              <Link to="/appointments" className="service-card__link">
                <span>Book Now</span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>

            <article className="service-card service-card--peach reveal-item" style={{ "--item-delay": "140ms" }}>
              <div className="service-card__icon service-card__icon--orange" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="11" y="7" width="26" height="34" rx="4" />
                  <path d="M18 19v11M18 19h5a3 3 0 0 1 0 6h-5M22 25l5 5M26 25l4 5M30 25l-4 5" />
                </svg>
              </div>
              <h3 className="service-card__title">Upload Prescription</h3>
              <p className="service-card__desc">Share your prescription and get quick assistance from our team.</p>
              <Link to="/upload-prescription" className="service-card__link">
                <span>Upload Now</span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>

            <article className="service-card service-card--lavender reveal-item" style={{ "--item-delay": "210ms" }}>
              <div className="service-card__icon service-card__icon--purple" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M24 39s-13-8.35-13-18.5a7.5 7.5 0 0 1 13-5.1A7.5 7.5 0 0 1 37 20.5C37 30.65 24 39 24 39Z" />
                  <path d="M14 23h5l2.5-5 3.5 9 2.5-4h6" />
                </svg>
              </div>
              <h3 className="service-card__title">Health Services</h3>
              <p className="service-card__desc">Basic health checkups, pharmacy consultation and more.</p>
              <Link to="/health-services" className="service-card__link">
                <span>Know More</span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          </div>
        </div>
      </RevealSection>

      {/* Section 5: Visiting Doctors */}
      <RevealSection as="section" className="doctors section" id="doctors" ariaLabelledBy="doctorsHeading">
        <div className="container doctors__layout">
          <div className="doctors__intro">
            <p className="section-eyebrow">VISITING DOCTORS</p>
            <h2 className="doctors__title" id="doctorsHeading">Meet Our Visiting Doctors</h2>
            <p className="doctors__desc">Consult with experienced specialists who visit our pharmacy on specific days.</p>
            <Link to="/doctors" className="btn btn--outline-teal">
              <span>View All Doctors</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="doctors__grid">
            {featuredDoctors.map((doc, idx) => (
              <DoctorCard key={doc.id} doctor={doc} onBook={handleBookDoctor} itemDelay={idx * 90} />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Section 6: Popular Medicines */}
      <RevealSection as="section" className="medicines section" id="medicines" ariaLabelledBy="medicinesHeading">
        <div className="container">
          <div className="section-header section-header--with-action">
            <h2 className="section-title" id="medicinesHeading">
              <span className="title-line" aria-hidden="true"></span>
              <span>Popular Medicines</span>
              <span className="title-line" aria-hidden="true"></span>
            </h2>
            <div className="section-header__subrow">
              <p className="section-subtitle">A wide range of genuine medicines and health essentials, now at your fingertips.</p>
              <Link to="/shop-medicines" className="section-view-all">
                <span>View All Products</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="products__grid">
            {popularMedicines.map((prod, idx) => (
              <ProductCard key={prod.id} product={prod} itemDelay={idx * 60} />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Section 7: Appointment Booking Form */}
      <RevealSection as="section" className="appointment-section section" id="appointments" ariaLabelledBy="appointmentHeading">
        <div className="container">
          <AppointmentForm selectedDoctorProp={selectedDoctor} focusTrigger={focusTrigger} />
        </div>
      </RevealSection>

      {/* Section 8: How It Works */}
      <RevealSection as="section" className="how-it-works section" id="how-it-works" ariaLabelledBy="howItWorksHeading">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title" id="howItWorksHeading">
              <span className="title-line" aria-hidden="true"></span>
              <span>How It Works</span>
              <span className="title-line" aria-hidden="true"></span>
            </h2>
            <p className="section-subtitle">Book a doctor appointment online in 3 simple steps.</p>
          </div>

          <div className="steps-row">
            <article className="step-item reveal-item" style={{ "--item-delay": "0ms" }}>
              <div className="step-item__icon" aria-hidden="true"><StethoscopeIcon /></div>
              <div className="step-item__content">
                <h3 className="step-item__title">1. Choose a Doctor</h3>
                <p className="step-item__desc">View the list of visiting doctors and their schedules.</p>
              </div>
            </article>

            <div className="step-arrow" aria-hidden="true"><ArrowRightIcon /></div>

            <article className="step-item reveal-item" style={{ "--item-delay": "90ms" }}>
              <div className="step-item__icon" aria-hidden="true"><CalendarGridIcon /></div>
              <div className="step-item__content">
                <h3 className="step-item__title">2. Select Date &amp; Time</h3>
                <p className="step-item__desc">Pick a convenient date and available time slot.</p>
              </div>
            </article>

            <div className="step-arrow" aria-hidden="true"><ArrowRightIcon /></div>

            <article className="step-item reveal-item" style={{ "--item-delay": "180ms" }}>
              <div className="step-item__icon" aria-hidden="true"><CheckCircleIcon /></div>
              <div className="step-item__content">
                <h3 className="step-item__title">3. Confirm Booking</h3>
                <p className="step-item__desc">Enter your details and book your appointment.</p>
              </div>
            </article>
          </div>
        </div>
      </RevealSection>

      {/* Section 9: Newsletter Subscription */}
      <NewsletterBanner />
    </>
  );
}
