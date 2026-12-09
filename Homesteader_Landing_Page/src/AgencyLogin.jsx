import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Leaf, LockKeyhole } from "lucide-react";
import { loginAgency, requestStaffPasswordReset } from "./Api/api.js";
import "./AgencyLogin.css";

export default function AgencyLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      if (isForgotPassword) {
        await requestStaffPasswordReset(form.email.trim(), "AGENCY");
        setSuccess("If an agency account exists for that email, a password reset link has been sent.");
        return;
      }
      const response = await loginAgency(form);
      sessionStorage.setItem("agencyProfile", JSON.stringify(response.data));
      navigate("/subadmin-dashboard", { replace: true });
    } catch (loginError) {
      setError(loginError.message || "Could not sign in. Check your credentials and approval status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="agency-login-page">
      <section className="agency-login-card">
        <Link to="/" className="agency-login-brand"><span><Leaf size={22} /></span>homesteader</Link>
        <p className="agency-login-eyebrow">AGENCY WORKSPACE</p>
        <h1>{isForgotPassword ? "Reset your password" : "Welcome back"}</h1>
        <p className="agency-login-intro">{isForgotPassword
          ? "We’ll email a secure reset link if an agency account matches your address."
          : "Sign in to manage farmer training, soil results, and crop fertilizer guidance."}</p>
        {error && <p className="agency-login-error" role="alert">{error}</p>}
        {success && <p className="agency-login-success" role="status">{success}</p>}
        <form onSubmit={submit}>
          <label>Email address<input required type="email" autoComplete="username" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          {!isForgotPassword && <label>Password<input required type="password" autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>}
          <button type="submit" disabled={loading}><LockKeyhole size={17} />{loading ? (isForgotPassword ? "Sending reset link..." : "Signing in...") : (isForgotPassword ? "Send reset link" : "Sign in to dashboard")}</button>
        </form>
        <button type="button" className="agency-login-forgot" disabled={loading} onClick={() => { setIsForgotPassword((current) => !current); setError(""); setSuccess(""); }}>
          {isForgotPassword ? "Back to sign in" : "Forgot password?"}
        </button>
        {!isForgotPassword && <p className="agency-login-footnote">Agency applications require admin approval before dashboard access.</p>}
        <Link to="/" className="agency-login-back"><ArrowLeft size={15} /> Return to Homesteader</Link>
      </section>
    </main>
  );
}
