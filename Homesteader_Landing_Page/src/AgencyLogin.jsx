import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Leaf, LockKeyhole } from "lucide-react";
import { loginAgency } from "./Api/api.js";
import "./AgencyLogin.css";

export default function AgencyLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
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
        <h1>Welcome back</h1>
        <p className="agency-login-intro">Sign in to manage farmer training, soil results, and crop fertilizer guidance.</p>
        {error && <p className="agency-login-error" role="alert">{error}</p>}
        <form onSubmit={submit}>
          <label>Email address<input required type="email" autoComplete="username" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <label>Password<input required type="password" autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
          <button type="submit" disabled={loading}><LockKeyhole size={17} />{loading ? "Signing in..." : "Sign in to dashboard"}</button>
        </form>
        <p className="agency-login-footnote">Agency applications require admin approval before dashboard access.</p>
        <Link to="/" className="agency-login-back"><ArrowLeft size={15} /> Return to Homesteader</Link>
      </section>
    </main>
  );
}
