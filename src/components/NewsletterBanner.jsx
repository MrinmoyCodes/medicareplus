import React, { useState } from "react";
import { useStore } from "../context/StoreContext";
import { MailIcon } from "./Icons";
import RevealSection from "./RevealSection";

export default function NewsletterBanner() {
  const { addNewsletterSub } = useStore();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setMessage({ type: "error", text: "Please enter a valid email address (e.g., name@example.com)." });
      return;
    }
    const res = addNewsletterSub(clean);
    if (res.duplicate) {
      setMessage({ type: "success", text: `${clean} is already subscribed to MediCare Plus health updates.` });
    } else {
      setMessage({ type: "success", text: `Thank you! ${clean} has been saved in localStorage for health tips & offers.` });
    }
    setEmail("");
  };

  return (
    <RevealSection as="section" className="newsletter-section" ariaLabelledBy="newsletterHeading">
      <div className="container">
        <div className="newsletter-banner">
          <div className="newsletter-banner__left">
            <div className="newsletter-banner__icon" aria-hidden="true">
              <MailIcon />
            </div>
            <div>
              <h2 className="newsletter-banner__title" id="newsletterHeading">
                Stay Updated with Health Tips &amp; Offers
              </h2>
              <p className="newsletter-banner__desc">
                Subscribe to our newsletter for health updates, new arrivals and special offers.
              </p>
            </div>
          </div>

          <div className="newsletter-banner__right">
            <form id="newsletterForm" className="newsletter-form" onSubmit={handleSubmit} noValidate>
              <div className="newsletter-form__group">
                <label htmlFor="newsletterEmail" className="sr-only">Email address</label>
                <input
                  type="email"
                  id="newsletterEmail"
                  name="email"
                  className="newsletter-form__input"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage(null);
                  }}
                  required
                />
                <button type="submit" className="btn btn--primary newsletter-form__btn">Subscribe</button>
              </div>
              {message && (
                <p className={`newsletter-form__message is-${message.type}`} role="status" aria-live="polite">
                  {message.text}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
