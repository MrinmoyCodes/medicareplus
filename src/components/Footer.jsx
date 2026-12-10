import React from "react";
import { Link } from "react-router-dom";
import { STORE_INFO } from "../data/catalog";
import { useStore } from "../context/StoreContext";
import {
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  ClockIcon,
  FacebookIcon,
  InstagramIcon,
  YouTubeIcon,
} from "./Icons";

export default function Footer() {
  const { showToast } = useStore();

  const handleSocial = (e, platform) => {
    e.preventDefault();
    showToast(`MediCare Plus ${platform} page (Kolkata Pharmacy).`);
  };

  return (
    <footer className="site-footer" id="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__col footer__col--brand">
            <Link to="/" className="footer__logo-link" aria-label="MediCare Plus Home">
              <img
                src="/assets/logo/medicare-plus-logo-white.png"
                alt="MediCare Plus – Pharmacy & Health Consult"
                className="footer__logo"
                width="1024"
                height="341"
              />
            </Link>
            <p className="footer__about">
              Your trusted neighborhood pharmacy and healthcare partner. Shop genuine medicines online and book appointments with our visiting doctors easily.
            </p>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Quick Links</h3>
            <ul className="footer__links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop-medicines">Shop Medicines</Link></li>
              <li><Link to="/doctors">Doctors</Link></li>
              <li><Link to="/appointments">Appointments</Link></li>
              <li><Link to="/health-services">Health Services</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Company</h3>
            <ul className="footer__links">
              <li><Link to="/about-us">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/faqs">FAQs</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            </ul>
          </div>

          <div className="footer__col footer__col--contact">
            <h3 className="footer__heading">Contact Information</h3>
            <ul className="footer__contact-list">
              <li>
                <MapPinIcon />
                <span>
                  123 Health Street,<br />
                  College Road, Kolkata – 700006
                </span>
              </li>
              <li>
                <PhoneIcon />
                <a href={STORE_INFO.phoneHref}>{STORE_INFO.phone}</a>
              </li>
              <li>
                <MailIcon />
                <a href={STORE_INFO.emailHref}>{STORE_INFO.email}</a>
              </li>
              <li>
                <ClockIcon />
                <span>
                  {STORE_INFO.hoursWeekday}<br />
                  {STORE_INFO.hoursSunday}
                </span>
              </li>
            </ul>
          </div>

          <div className="footer__col footer__col--social">
            <h3 className="footer__heading">Follow Us</h3>
            <div className="footer__social-links">
              <a href="#facebook" className="social-icon social-icon--footer" onClick={(e) => handleSocial(e, "Facebook")} aria-label="MediCare Plus Facebook">
                <FacebookIcon />
              </a>
              <a href="#instagram" className="social-icon social-icon--footer" onClick={(e) => handleSocial(e, "Instagram")} aria-label="MediCare Plus Instagram">
                <InstagramIcon />
              </a>
              <a href="#youtube" className="social-icon social-icon--footer" onClick={(e) => handleSocial(e, "YouTube")} aria-label="MediCare Plus YouTube">
                <YouTubeIcon />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>Copyright &copy; 2026 MediCare Plus. All Rights Reserved.</p>
          <p>Designed for Better Healthcare &#9825;</p>
        </div>
      </div>
    </footer>
  );
}
