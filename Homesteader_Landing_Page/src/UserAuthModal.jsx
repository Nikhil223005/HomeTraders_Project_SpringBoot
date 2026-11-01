import React, { useState } from "react";
import { X } from "lucide-react";
import { loginUser, registerUser } from "./Api/api.js";
import "./UserAuthModal.css";

export default function UserAuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (mode === "register" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = mode === "register"
        ? await registerUser({
            name: name.trim(),
            email: email.trim(),
            mobile: mobile.trim(),
            password,
          })
        : await loginUser({ email: email.trim(), password });
      const responseBody = response.data;
      const user = responseBody?.user || responseBody?.data?.user || responseBody?.data || responseBody;
      if (!user || typeof user !== "object" || Array.isArray(user)) {
        throw new Error("The server did not return a user profile.");
      }
      localStorage.setItem("user", JSON.stringify(user));
      onSuccess(user);
    } catch (submitError) {
      console.error("Could not complete user account action.", submitError);
      setError(submitError.message || "Could not complete this action.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="request-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="request-modal user-auth-modal" role="dialog" aria-modal="true" aria-labelledby="user-auth-title">
        <button type="button" className="request-modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
        <h2 id="user-auth-title">{mode === "register" ? "Create your account" : "Welcome back"}</h2>
        <p>Register or sign in before sending enquiries and applications.</p>

        <div className="user-auth-tabs" role="tablist" aria-label="Account action">
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>
            Register
          </button>
          <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setError(""); }}>
            Sign in
          </button>
        </div>

        <form className="request-form" onSubmit={submit}>
          {mode === "register" && (
            <label>
              Full name
              <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
          )}
          <label>
            Email address
            <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          {mode === "register" && (
            <label>
              Mobile number
              <input
                required
                type="tel"
                autoComplete="tel"
                value={mobile}
                onChange={(event) => setMobile(event.target.value)}
              />
            </label>
          )}
          <label>
            Password
            <input required type="password" minLength="8" autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {mode === "register" && (
            <label>
              Confirm password
              <input
                required
                type="password"
                minLength="8"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
          )}
          {error && <p className="request-error" role="alert">{error}</p>}
          <button className="btn primary" type="submit" disabled={busy}>
            {busy ? "Please wait..." : mode === "register" ? "Register and continue" : "Sign in and continue"}
          </button>
        </form>
      </section>
    </div>
  );
}
