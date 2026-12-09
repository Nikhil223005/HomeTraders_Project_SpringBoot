import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetStaffPassword, resetUserPassword } from "../Api/api.js";
import "./PasswordResetPage.css";

export default function PasswordResetPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const accountType = (searchParams.get("accountType") || "USER").toUpperCase();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (password !== confirmPassword) {
      setError("Your passwords do not match. Please check and try again.");
      return;
    }
    setBusy(true);
    try {
      const response = accountType === "USER"
        ? await resetUserPassword(token, password, confirmPassword)
        : await resetStaffPassword(token, password, confirmPassword);
      setSuccess(response.data?.message || "Your password has been reset.");
      window.setTimeout(() => navigate("/", { replace: true }), 1800);
    } catch (resetError) {
      setError(resetError.message || "Could not reset your password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="password-reset-page">
      <section className="password-reset-card">
        <p className="password-reset-eyebrow">HOMESTEADER ACCOUNT</p>
        <h1>Choose a new password</h1>
        <p className="password-reset-description">Your reset link is valid for 30 minutes.</p>
        {!token ? (
          <p className="password-reset-error" role="alert">This reset link is missing its token.</p>
        ) : (
          <form onSubmit={submit}>
            <label>New password<input type="password" autoComplete="new-password" minLength="8" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <label>Confirm new password<input type="password" autoComplete="new-password" minLength="8" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
            {error && <p className="password-reset-error" role="alert">{error}</p>}
            {success && <p className="password-reset-success" role="status">{success}</p>}
            <button type="submit" disabled={busy}>{busy ? "Updating..." : "Reset password"}</button>
          </form>
        )}
        <Link to="/">Return to Homesteader</Link>
      </section>
    </main>
  );
}
