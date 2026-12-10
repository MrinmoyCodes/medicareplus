import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import PageBanner from "./PageBanner";
import { MailIcon, ShieldCheckIcon } from "./Icons";

export default function StoreOwnerLogin() {
  const { loginOwner } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const now = Date.now();
    if (lockedUntil > now) {
      const secs = Math.ceil((lockedUntil - now) / 1000);
      setError(`Too many failed login attempts. Please wait ${secs}s before trying again.`);
      return;
    }

    if (!email.trim() || !password) {
      setError("Please enter both your Store Owner email and password.");
      return;
    }

    const res = loginOwner({ email, password, remember });
    if (!res.ok) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setLockedUntil(Date.now() + 30000);
        setError("Maximum login attempts reached. Locked for 30 seconds.");
      } else {
        setError(`${res.error} (${5 - nextFails} attempt${5 - nextFails === 1 ? "" : "s"} remaining)`);
      }
      return;
    }

    setError("");
    setFailedAttempts(0);
  };

  return (
    <>
      <PageBanner
        eyebrow="RESTRICTED STORE OPERATIONS"
        title="Store Owner Login Required"
        subtitle="Only authorized MediCare Plus store owners and chief pharmacists may access order fulfillment, prescription review, and store records."
        breadcrumb="Store Owner Login"
      />

      <section className="section inner-page-section">
        <div className="container">
          <div className="owner-login-card">
            <div className="owner-login-card__header">
              <div className="owner-login-card__badge">
                <ShieldCheckIcon className="icon" />
              </div>
              <h2>Sign In to Store Owner Dashboard</h2>
              <p>Normal patient users cannot access store management records without valid owner credentials.</p>
            </div>

            <form className="appointment-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="ownerEmail" className="form-label">Store Owner Email *</label>
                <div className="input-wrap input-wrap--icon">
                  <MailIcon className="input-icon" />
                  <input
                    id="ownerEmail"
                    type="email"
                    className="form-control form-control--with-icon"
                    placeholder="Enter Store Owner email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ownerPassword" className="form-label">Password *</label>
                <div className="input-wrap input-wrap--password">
                  <input
                    id="ownerPassword"
                    type={showPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Enter Store Owner password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <label className="remember-check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Keep me signed in on this browser</span>
              </label>

              {error && (
                <div className="form-feedback form-feedback--error" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn--primary btn--full">
                Sign In to Store Dashboard
              </button>
            </form>

            <div className="owner-login-card__footer" style={{ justifyContent: "center" }}>
              <Link to="/" className="service-card__link">
                ← Back to Storefront
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
