import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import {
  ChevronDownIcon,
  SearchIcon,
  UserIcon,
  CartIcon,
} from "./Icons";

export default function Header({ onOpenDrawer, drawerOpen, hamburgerRef }) {
  const { cartCount, setActiveModal } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setOpenDropdown(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const shopActive = location.pathname === "/shop-medicines";
  const servicesActive = location.pathname === "/health-services" || location.pathname === "/upload-prescription";

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`} id="siteHeader">
      <div className="container header__inner">
        <Link to="/" className="brand-logo" aria-label="MediCare Plus Home">
          <img
            src="/assets/logo/medicare-plus-logo.png"
            alt="MediCare Plus – Pharmacy & Health Consult"
            width="1024"
            height="341"
          />
        </Link>

        <nav className="main-nav" aria-label="Primary Navigation" ref={navRef}>
          <ul className="nav-list">
            <li className="nav-item">
              <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}>
                Home
              </NavLink>
            </li>

            <li className={`nav-item nav-item--dropdown${openDropdown === "shop" ? " is-open" : ""}`}>
              <button
                type="button"
                className={`nav-link nav-dropdown-toggle${shopActive ? " is-active" : ""}`}
                aria-expanded={openDropdown === "shop"}
                aria-haspopup="true"
                onClick={() => setOpenDropdown((prev) => (prev === "shop" ? null : "shop"))}
              >
                <span>Shop Medicines</span>
                <ChevronDownIcon />
              </button>
              <ul className="nav-dropdown" role="menu">
                <li role="none">
                  <Link to="/shop-medicines" className="nav-dropdown__link" role="menuitem">All Medicines</Link>
                </li>
                <li role="none">
                  <Link to="/shop-medicines?category=Pain%20Relief" className="nav-dropdown__link" role="menuitem">Fever &amp; Pain Relief</Link>
                </li>
                <li role="none">
                  <Link to="/shop-medicines?category=Digestive" className="nav-dropdown__link" role="menuitem">Digestive Care</Link>
                </li>
                <li role="none">
                  <Link to="/shop-medicines?category=Allergy" className="nav-dropdown__link" role="menuitem">Allergy &amp; Cold</Link>
                </li>
                <li role="none">
                  <Link to="/shop-medicines?category=Supplements" className="nav-dropdown__link" role="menuitem">Vitamins &amp; Supplements</Link>
                </li>
                <li role="none">
                  <Link to="/shop-medicines?category=First%20Aid" className="nav-dropdown__link" role="menuitem">First Aid &amp; Hygiene</Link>
                </li>
              </ul>
            </li>

            <li className="nav-item">
              <NavLink to="/doctors" className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}>
                Doctors
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink to="/appointments" className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}>
                Appointments
              </NavLink>
            </li>

            <li className={`nav-item nav-item--dropdown${openDropdown === "services" ? " is-open" : ""}`}>
              <button
                type="button"
                className={`nav-link nav-dropdown-toggle${servicesActive ? " is-active" : ""}`}
                aria-expanded={openDropdown === "services"}
                aria-haspopup="true"
                onClick={() => setOpenDropdown((prev) => (prev === "services" ? null : "services"))}
              >
                <span>Health Services</span>
                <ChevronDownIcon />
              </button>
              <ul className="nav-dropdown" role="menu">
                <li role="none">
                  <Link to="/health-services" className="nav-dropdown__link" role="menuitem">All Health Services</Link>
                </li>
                <li role="none">
                  <Link to="/shop-medicines" className="nav-dropdown__link" role="menuitem">Buy Medicines Online</Link>
                </li>
                <li role="none">
                  <Link to="/appointments" className="nav-dropdown__link" role="menuitem">Doctor Consultation</Link>
                </li>
                <li role="none">
                  <Link to="/upload-prescription" className="nav-dropdown__link" role="menuitem">Upload Prescription</Link>
                </li>
              </ul>
            </li>

            <li className="nav-item">
              <NavLink to="/about-us" className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}>
                About Us
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink to="/contact" className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}>
                Contact
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            id="searchToggleBtn"
            aria-label="Search medicines and doctors"
            aria-haspopup="dialog"
            onClick={() => setActiveModal("search")}
          >
            <SearchIcon />
          </button>

          <button
            type="button"
            className="icon-btn"
            id="accountBtn"
            aria-label="Patient account, wishlist and records portal"
            aria-haspopup="dialog"
            onClick={() => setActiveModal("account")}
          >
            <UserIcon />
          </button>

          <Link
            to="/cart"
            className={`icon-btn icon-btn--cart${location.pathname === "/cart" ? " is-active" : ""}`}
            id="cartBtn"
            aria-label={`View shopping cart (${cartCount} item${cartCount === 1 ? "" : "s"})`}
          >
            <CartIcon />
            <span className="cart-badge" id="cartCount" aria-live="polite">{cartCount}</span>
          </Link>

          <button
            type="button"
            className="hamburger-btn"
            id="mobileMenuBtn"
            ref={hamburgerRef}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobileDrawer"
            onClick={onOpenDrawer}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
