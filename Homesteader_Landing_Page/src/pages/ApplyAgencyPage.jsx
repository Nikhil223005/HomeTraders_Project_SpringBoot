import React, { useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import { submitAgencyApplication } from "../Api/api.js";
import "./GrowthPages.css";

const expertiseOptions = [
  "Soil testing",
  "Fertilizer guidance",
  "Crop training",
  "Pest management",
  "Water management",
  "Other",
];

const emptyForm = {
  agencyName: "",
  registrationNumber: "",
  contactName: "",
  email: "",
  phone: "",
  serviceArea: "",
  expertise: [],
  documentLink: "",
  description: "",
  password: "",
};

export default function ApplyAgencyPage() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const toggleExpertise = (value) => {
    setForm((current) => ({
      ...current,
      expertise: current.expertise.includes(value)
        ? current.expertise.filter((item) => item !== value)
        : [...current.expertise, value],
    }));
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.expertise.length) {
      setError("Select at least one area of expertise.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await submitAgencyApplication({
        ...form,
        expertise: form.expertise.join(", "),
      });
      setSubmitted(true);
      setForm(emptyForm);
    } catch (submitError) {
      setError(submitError.message || "Could not submit the agency application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="growth-page agency-application-page">
      <header className="growth-page-nav">
        <Link to="/" className="growth-brand"><span><Building2 size={20} /></span>Homesteader</Link>
        <Link to="/agency-login" className="btn btn-outline-success btn-sm">Agency sign in</Link>
      </header>
      <div className="container py-5">
        <Link to="/" className="growth-back"><ArrowLeft size={16} /> Back to home</Link>
        <div className="growth-page-heading">
          <span className="growth-eyebrow">PARTNER WITH HOMESTEADER</span>
          <h1>Apply as an agriculture agency</h1>
          <p>Share your credentials and the services you offer. Approved partners can support farmers through training, soil testing, and verified crop guidance.</p>
        </div>

        {submitted ? (
          <section className="growth-success-card card border-0 shadow-sm">
            <div className="card-body">
              <span className="growth-success-icon"><BadgeCheck size={26} /></span>
              <h2>Application received</h2>
              <p>Your application is now in the Super Admin review queue. Agency sign-in and publishing access become available after approval.</p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/" className="btn btn-success">Return to Home</Link>
                <Link to="/agency-login" className="btn btn-outline-success">Agency sign in</Link>
              </div>
            </div>
          </section>
        ) : (
          <form className="card growth-form-card border-0 shadow-sm" onSubmit={submit}>
            <div className="card-body p-4 p-lg-5">
              {error && <div className="alert alert-danger" role="alert">{error}</div>}
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="agency-name" className="form-label">Agency name</label>
                  <input id="agency-name" name="agencyName" className="form-control" value={form.agencyName} onChange={update} maxLength="150" required />
                </div>
                <div className="col-md-6">
                  <label htmlFor="agency-registration" className="form-label">Registration / license number</label>
                  <input id="agency-registration" name="registrationNumber" className="form-control" value={form.registrationNumber} onChange={update} maxLength="120" required />
                </div>
                <div className="col-md-6">
                  <label htmlFor="agency-contact" className="form-label">Contact person</label>
                  <input id="agency-contact" name="contactName" className="form-control" value={form.contactName} onChange={update} maxLength="150" required />
                </div>
                <div className="col-md-6">
                  <label htmlFor="agency-email" className="form-label">Email</label>
                  <input id="agency-email" name="email" type="email" className="form-control" value={form.email} onChange={update} maxLength="254" required />
                </div>
                <div className="col-md-6">
                  <label htmlFor="agency-phone" className="form-label">Phone number</label>
                  <input id="agency-phone" name="phone" type="tel" className="form-control" value={form.phone} onChange={update} maxLength="30" pattern="[+0-9() .-]{7,30}" title="Enter a valid phone number." required />
                </div>
                <div className="col-md-6">
                  <label htmlFor="agency-location" className="form-label">Location / district</label>
                  <input id="agency-location" name="serviceArea" className="form-control" value={form.serviceArea} onChange={update} maxLength="200" required />
                </div>
                <fieldset className="col-12">
                  <legend className="form-label">Areas of expertise <span className="text-secondary fw-normal">(select all that apply)</span></legend>
                  <div className="row g-2">
                    {expertiseOptions.map((option) => (
                      <div className="col-6 col-md-4" key={option}>
                        <label className="growth-check-option">
                          <input className="form-check-input" type="checkbox" checked={form.expertise.includes(option)} onChange={() => toggleExpertise(option)} />
                          <span>{option}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </fieldset>
                <div className="col-12">
                  <label htmlFor="agency-description" className="form-label">Services and partnership details</label>
                  <textarea id="agency-description" name="description" className="form-control" rows="4" value={form.description} onChange={update} maxLength="1000" required />
                </div>
                <div className="col-12">
                  <label htmlFor="agency-document" className="form-label">Certificate / document link <span className="text-secondary fw-normal">(optional, HTTPS link)</span></label>
                  <input id="agency-document" name="documentLink" type="url" className="form-control" value={form.documentLink} onChange={update} maxLength="2000" placeholder="https://example.org/certificate" />
                </div>
                <div className="col-12">
                  <label htmlFor="agency-password" className="form-label">Create agency password</label>
                  <input id="agency-password" name="password" type="password" className="form-control" value={form.password} onChange={update} minLength="8" maxLength="72" autoComplete="new-password" required />
                  <div className="form-text">Your account is activated only after Super Admin approval.</div>
                </div>
                <div className="col-12 d-flex flex-wrap align-items-center gap-3 pt-2">
                  <button type="submit" className="btn btn-success btn-lg" disabled={submitting}>
                    {submitting ? "Submitting..." : "Submit application"} <ArrowRight size={17} />
                  </button>
                  <span className="growth-privacy-note">Your password is securely hashed before it is stored.</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
