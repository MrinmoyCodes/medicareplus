import React from "react";
import { STORE_INFO } from "../data/catalog";
import { useStore } from "../context/StoreContext";
import {
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  FacebookIcon,
  InstagramIcon,
  YouTubeIcon,
} from "./Icons";

export default function TopBar() {
  const { showToast } = useStore();

  const handleSocial = (e, platform) => {
    e.preventDefault();
    showToast(`MediCare Plus ${platform} community page (Kolkata Pharmacy).`);
  };

  return (
    <div className="top-bar" role="region" aria-label="Contact and social information">
      <div className="container top-bar__inner">
        <div className="top-bar__contact">
          <span className="top-bar__item top-bar__item--address">
            <MapPinIcon className="icon" />
            <span>{STORE_INFO.address}</span>
          </span>
          <span className="top-bar__sep top-bar__sep--address" aria-hidden="true"></span>
          <a href={STORE_INFO.phoneHref} className="top-bar__item">
            <PhoneIcon className="icon" />
            <span>{STORE_INFO.phone}</span>
          </a>
          <span className="top-bar__sep top-bar__sep--email" aria-hidden="true"></span>
          <a href={STORE_INFO.emailHref} className="top-bar__item top-bar__item--email">
            <MailIcon className="icon" />
            <span>{STORE_INFO.email}</span>
          </a>
        </div>

        <div className="top-bar__social">
          <span className="top-bar__follow">Follow Us:</span>
          <div className="top-bar__social-links">
            <a href="#facebook" className="social-icon social-icon--top" onClick={(e) => handleSocial(e, "Facebook")} aria-label="Follow MediCare Plus on Facebook">
              <FacebookIcon />
            </a>
            <a href="#instagram" className="social-icon social-icon--top" onClick={(e) => handleSocial(e, "Instagram")} aria-label="Follow MediCare Plus on Instagram">
              <InstagramIcon />
            </a>
            <a href="#youtube" className="social-icon social-icon--top" onClick={(e) => handleSocial(e, "YouTube")} aria-label="Follow MediCare Plus on YouTube">
              <YouTubeIcon />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
