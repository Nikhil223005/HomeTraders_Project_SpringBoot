import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import UserAuthModal from "../UserAuthModal.jsx";
import "./GrowthPages.css";

const programs = [
  "Soil health and testing",
  "Fertilizer planning",
  "Crop production",
  "Integrated pest management",
];

const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch (error) {
    console.error("Could not read the signed-in user.", error);
    return null;
  }
};

const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);

export default function ApplyTrainingPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getSavedUser);
  const [showAuth, setShowAuth] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    farmerName: "",
    phone: "",
    location: "",
    program: "",
    batchDate: "",
    farmSize: "",
    message: "",
  });

  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      ...current,
      farmerName: current.farmerName || user.name || user.userName || "",
      phone: current.phone || user.mobile || user.phone || "",
    }));
  }, [user]);

  const submit = (event) => {
    event.preventDefault();
    if (!user) {
      setError("Sign in to continue so this application can be linked to your farmer account.");
      setShowAuth(true);
      return;
    }
    const userId = user.id ?? user.uid ?? user.userId ?? user.userID ?? user.userid ?? user.user_id;
    if (!userId) {
      setError("Your account ID is missing. Please sign in again.");
      return;
    }
    const draft = { ...form, userId };
    try {
      sessionStorage.setItem("homesteaderTrainingApplicationDraft", JSON.stringify(draft));
      sessionStorage.removeItem("homesteaderTrainingApplicationReceipt");
    } catch (saveError) {
      console.error("Could not save the training application draft.", saveError);
      setError("The application could not be saved in this browser. Check available storage and try again.");
      return;
    }
    navigate("/training-payment", { state: { draft } });
  };

  return (
    <main className="growth-page training-application-page">
      <header className="growth-page-nav">
        <Link to="/" className="growth-brand"><span><GraduationCap size={21} /></span>Homesteader</Link>
        <Link to="/dashboard" className="btn btn-outline-success btn-sm">Farmer dashboard</Link>
      </header>
      <div className="container py-5">
        <Link to="/" className="growth-back"><ArrowLeft size={16} /> Back to home</Link>
        <div className="growth-page-heading">
          <span className="growth-eyebrow">LEARN AND GROW</span>
          <h1>Apply for agriculture training</h1>
          <p>Choose your program and preferred batch. A simulated checkout follows before your application is submitted to participating agencies.</p>
        </div>

        {!user && (
          <div className="alert alert-success d-flex flex-wrap align-items-center justify-content-between gap-3">
            <span><ShieldCheck size={17} className="me-2" />Sign in first to link your application to your farmer account.</span>
            <button type="button" className="btn btn-success btn-sm" onClick={() => setShowAuth(true)}>Sign in / create account</button>
          </div>
        )}
        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <form className="card growth-form-card border-0 shadow-sm" onSubmit={submit}>
          <div className="card-body p-4 p-lg-5">
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="farmer-name" className="form-label">Farmer name</label>
                <input id="farmer-name" className="form-control" value={form.farmerName} onChange={(event) => setForm({ ...form, farmerName: event.target.value })} maxLength="150" required />
              </div>
              <div className="col-md-6">
                <label htmlFor="farmer-phone" className="form-label">Phone number</label>
                <input id="farmer-phone" type="tel" className="form-control" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} maxLength="30" pattern="[+0-9() .-]{7,30}" title="Enter a valid phone number." required />
              </div>
              <div className="col-md-6">
                <label htmlFor="farmer-location" className="form-label">Village / district</label>
                <input id="farmer-location" className="form-control" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} maxLength="200" required />
              </div>
              <div className="col-md-6">
                <label htmlFor="training-program" className="form-label">Preferred program</label>
                <select id="training-program" className="form-select" value={form.program} onChange={(event) => setForm({ ...form, program: event.target.value })} required>
                  <option value="">Choose a program</option>
                  {programs.map((program) => <option key={program}>{program}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label htmlFor="training-batch-date" className="form-label">Preferred batch date</label>
                <input id="training-batch-date" type="date" min={today} className="form-control" value={form.batchDate} onChange={(event) => setForm({ ...form, batchDate: event.target.value })} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="farm-size" className="form-label">Farm size (acres)</label>
                <input id="farm-size" type="number" min="0.1" max="100000" step="0.1" className="form-control" value={form.farmSize} onChange={(event) => setForm({ ...form, farmSize: event.target.value })} placeholder="e.g. 2.5" required />
              </div>
              <div className="col-12">
                <label htmlFor="training-notes" className="form-label">Additional details <span className="text-secondary fw-normal">(optional)</span></label>
                <textarea id="training-notes" className="form-control" rows="3" maxLength="2000" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
              </div>
              <div className="col-12 d-flex flex-wrap align-items-center gap-3 pt-2">
                <button type="submit" className="btn btn-success btn-lg">Continue to payment <ArrowRight size={17} /></button>
                <span className="growth-privacy-note">Demo checkout only — no real payment is collected.</span>
              </div>
            </div>
          </div>
        </form>
      </div>
      {showAuth && (
        <UserAuthModal
          onClose={() => setShowAuth(false)}
          onSuccess={(profile) => { setUser(profile); setShowAuth(false); setError(""); }}
        />
      )}
    </main>
  );
}
