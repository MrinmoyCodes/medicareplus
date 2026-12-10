import React, { useState } from "react";
import { useStore } from "../context/StoreContext";
import { UserIcon } from "./Icons";

export default function UserAuthForm({ initialMode = "register", reasonMessage = "", onAuthenticated }) {
  const { registerUser, loginUser } = useStore();
  const [mode, setMode] = useState(initialMode); // "register" | "login"
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register") {
      if (password !== confirmPassword) {
        setError("Password and confirm password do not match.");
        return;
      }
      const res = registerUser({ username, password, fullName, remember });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (onAuthenticated) onAuthenticated(res.user);
      return;
    }

    const res = loginUser({ username, password, remember });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (onAuthenticated) onAuthenticated(res.user);
  };

  return (
    <div className="user-auth-box">
      {reasonMessage && (
        <div className="user-auth-notice">
          {reasonMessage}
        </div>
      )}

      <div className="user-auth-tabs" role="tablist" aria-label="Account Authentication Mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          className={`user-auth-tab${mode === "register" ? " is-active" : ""}`}
          onClick={() => {
            setMode("register");
            setError("");
          }}
        >
          Create Account
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={`user-auth-tab${mode === "login" ? " is-active" : ""}`}
          onClick={() => {
            setMode("login");
            setError("");
          }}
        >
          Log In
        </button>
      </div>

      <form className="appointment-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="authUsername" className="form-label">Username *</label>
          <div className="input-wrap input-wrap--icon">
            <UserIcon className="input-icon" />
            <input
              id="authUsername"
              type="text"
              className="form-control form-control--with-icon"
              placeholder="Choose or enter username (e.g. rohan.k)"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              required
            />
          </div>
        </div>

        {mode === "register" && (
          <div className="form-group">
            <label htmlFor="authFullName" className="form-label">Full Name (Optional)</label>
            <input
              id="authFullName"
              type="text"
              className="form-control"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="authPassword" className="form-label">Password *</label>
          <div className="input-wrap input-wrap--password">
            <input
              id="authPassword"
              type={showPass ? "text" : "password"}
              className="form-control"
              placeholder={mode === "register" ? "Create password (min 6 characters)" : "Enter your password"}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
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
              onClick={() => setShowPass((s) => !s)}
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {mode === "register" && (
          <div className="form-group">
            <label htmlFor="authConfirmPassword" className="form-label">Confirm Password *</label>
            <input
              id="authConfirmPassword"
              type={showPass ? "text" : "password"}
              className="form-control"
              placeholder="Re-enter password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError("");
              }}
              required
            />
          </div>
        )}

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
          {mode === "register" ? "Create Account & Continue" : "Sign In"}
        </button>
      </form>
    </div>
  );
}
