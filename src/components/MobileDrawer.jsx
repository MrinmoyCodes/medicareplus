import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { STORE_INFO } from "../data/catalog";
import { ChevronDownIcon, PhoneIcon, MailIcon } from "./Icons";

export default function MobileDrawer({ isOpen, onClose, returnFocusRef }) {
  const [shopOpen, setShopOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const closeBtnRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    onClose();
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 60);

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    const onResize = () => {
      if (window.innerWidth > 991) onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      returnFocusRef?.current?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  return (
    <>
      <div
        className={`drawer-backdrop${isOpen ? " is-visible" : ""}`}
        id="drawerBackdrop"
        aria-hidden={!isOpen}
        onClick={onClose}
      />
      <aside
        className={`mobile-drawer${isOpen ? " is-open" : ""}`}
        id="mobileDrawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobileDrawerTitle"
        aria-hidden={!isOpen}
      >
        <div className="mobile-drawer__header">
          <Link to="/" className="brand-logo brand-logo--drawer" aria-label="MediCare Plus Home" onClick={onClose}>
            <img src="/assets/logo/medicare-plus-logo.png" alt="MediCare Plus" width="1024" height="341" />
          </Link>
          <span id="mobileDrawerTitle" className="sr-only">Navigation Menu</span>
          <button
            type="button"
            className="drawer-close-btn"
            id="drawerCloseBtn"
            ref={closeBtnRef}
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <nav className="mobile-drawer__nav" aria-label="Mobile Navigation">
          <ul className="mobile-nav-list">
            <li>
              <NavLink to="/" end className={({ isActive }) => `mobile-nav-link${isActive ? " is-active" : ""}`}>
                Home
              </NavLink>
            </li>

            <li className="mobile-accordion">
              <button
                type="button"
                className="mobile-accordion__trigger"
                aria-expanded={shopOpen}
                onClick={() => setShopOpen((p) => !p)}
              >
                <span>Shop Medicines</span>
                <ChevronDownIcon />
              </button>
              <ul className="mobile-accordion__menu" hidden={!shopOpen}>
                <li><Link to="/shop-medicines" className="mobile-sub-link">All Medicines</Link></li>
                <li><Link to="/shop-medicines?category=Pain%20Relief" className="mobile-sub-link">Fever &amp; Pain Relief</Link></li>
                <li><Link to="/shop-medicines?category=Digestive" className="mobile-sub-link">Digestive Care</Link></li>
                <li><Link to="/shop-medicines?category=Allergy" className="mobile-sub-link">Allergy &amp; Cold</Link></li>
                <li><Link to="/shop-medicines?category=Supplements" className="mobile-sub-link">Vitamins &amp; Supplements</Link></li>
                <li><Link to="/shop-medicines?category=First%20Aid" className="mobile-sub-link">First Aid &amp; Hygiene</Link></li>
              </ul>
            </li>

            <li>
              <NavLink to="/doctors" className={({ isActive }) => `mobile-nav-link${isActive ? " is-active" : ""}`}>
                Doctors
              </NavLink>
            </li>

            <li>
              <NavLink to="/appointments" className={({ isActive }) => `mobile-nav-link${isActive ? " is-active" : ""}`}>
                Appointments
              </NavLink>
            </li>

            <li className="mobile-accordion">
              <button
                type="button"
                className="mobile-accordion__trigger"
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen((p) => !p)}
              >
                <span>Health Services</span>
                <ChevronDownIcon />
              </button>
              <ul className="mobile-accordion__menu" hidden={!servicesOpen}>
                <li><Link to="/health-services" className="mobile-sub-link">All Health Services</Link></li>
                <li><Link to="/shop-medicines" className="mobile-sub-link">Buy Medicines Online</Link></li>
                <li><Link to="/appointments" className="mobile-sub-link">Doctor Consultation</Link></li>
                <li><Link to="/upload-prescription" className="mobile-sub-link">Upload Prescription</Link></li>
              </ul>
            </li>

            <li>
              <NavLink to="/about-us" className={({ isActive }) => `mobile-nav-link${isActive ? " is-active" : ""}`}>
                About Us
              </NavLink>
            </li>

            <li>
              <NavLink to="/contact" className={({ isActive }) => `mobile-nav-link${isActive ? " is-active" : ""}`}>
                Contact
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="mobile-drawer__footer">
          <p className="mobile-drawer__contact-line">
            <PhoneIcon className="icon" />
            <a href={STORE_INFO.phoneHref}>{STORE_INFO.phone}</a>
          </p>
          <p className="mobile-drawer__contact-line">
            <MailIcon className="icon" />
            <a href={STORE_INFO.emailHref}>{STORE_INFO.email}</a>
          </p>
        </div>
      </aside>
    </>
  );
}
