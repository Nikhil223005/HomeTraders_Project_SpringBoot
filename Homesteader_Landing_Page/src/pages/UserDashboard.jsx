import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  FlaskConical,
  Leaf,
  LogOut,
  MessageSquareText,
  KeyRound,
  Send,
  Sprout,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  getMarketPrices,
  getMyEnquiries,
  getMyFeedback,
  getMySoilTests,
  getMyTrainings,
  getUserSession,
  submitEnquiry as sendEnquiry,
  submitFeedback as sendFeedback,
  submitSoilTest,
  changeUserPassword,
} from "../Api/api.js";
import "./UserDashboard.css";
import "../AgencyWorkspace.css";

const readLocal = (key, fallback = []) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(value) ? value : fallback;
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
};

const responseList = (response, keys) => {
  const body = response?.data;
  if (Array.isArray(body)) return body;
  for (const key of keys) {
    if (Array.isArray(body?.[key])) return body[key];
    if (Array.isArray(body?.data?.[key])) return body.data[key];
  }
  if (Array.isArray(body?.data)) return body.data;
  return [];
};

const displayValue = (value) => value ?? "-";
const today = () => new Date().toLocaleDateString("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export default function UserDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch (error) {
      console.error("Could not read the saved user profile.", error);
      return null;
    }
  });
  const [section, setSection] = useState("overview");
  const [prices, setPrices] = useState([]);
  const [backendEnquiries, setBackendEnquiries] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [localEnquiries, setLocalEnquiries] = useState(() =>
    readLocal("homesteaderFarmerEnquiries")
  );
  const [soilRequests, setSoilRequests] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ topic: "Crop guidance", message: "" });
  const [soilForm, setSoilForm] = useState({ location: "", crop: "", notes: "" });
  const [feedbackForm, setFeedbackForm] = useState({ rating: "5", message: "" });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthError, setOauthError] = useState("");

  useEffect(() => {
    const oauthStatus = searchParams.get("oauth");
    if (oauthStatus === "error") {
      setOauthError("Google sign-in didn't complete. Please try signing in again.");
      setSearchParams({}, { replace: true });
      return undefined;
    }
    if (oauthStatus !== "success" || user) return undefined;
    let active = true;
    setOauthLoading(true);
    getUserSession()
      .then((response) => {
        const oauthUser = response.data?.user ?? response.data?.data?.user;
        if (!oauthUser || typeof oauthUser !== "object" || Array.isArray(oauthUser)) {
          throw new Error("The server did not return a user profile.");
        }
        if (!active) return;
        localStorage.setItem("user", JSON.stringify(oauthUser));
        setUser(oauthUser);
        setSearchParams({}, { replace: true });
      })
      .catch((sessionError) => {
        console.error("Could not complete Google sign-in.", sessionError);
        if (!active) return;
        setOauthError(sessionError.message || "Could not complete Google sign-in.");
        setSearchParams({}, { replace: true });
      })
      .finally(() => {
        if (active) setOauthLoading(false);
      });
    return () => { active = false; };
  }, [searchParams, setSearchParams, user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const userId = user.id ?? user.userId ?? user.userID ?? user.userid ?? user.user_id;
        const hasUserId = userId !== undefined && userId !== null && userId !== "";
        const results = await Promise.allSettled([
          getMarketPrices(),
          hasUserId ? getMyEnquiries(userId) : Promise.reject(new Error("No user ID found.")),
          hasUserId ? getMyTrainings(userId) : Promise.reject(new Error("No user ID found.")),
          hasUserId ? getMyFeedback(userId) : Promise.reject(new Error("No user ID found.")),
          hasUserId ? getMySoilTests(userId) : Promise.reject(new Error("No user ID found.")),
        ]);
        if (!active) return;
        if (results[0].status === "fulfilled") {
          setPrices(responseList(results[0].value, ["marketPrices", "prices"]));
        }
        if (results[1].status === "fulfilled") {
          setBackendEnquiries(responseList(results[1].value, ["enquiries"]));
        } else {
          setError(results[1].reason.message || "Could not load your previous enquiries.");
        }
        if (results[2].status === "fulfilled") {
          setTrainings(responseList(results[2].value, ["trainings", "applications"]));
        }
        if (results[3].status === "fulfilled") {
          setFeedback(responseList(results[3].value, ["feedback"]));
        } else {
          setError(results[3].reason.message || "Could not load your previous feedback.");
        }
        if (results[4].status === "fulfilled") {
          setSoilRequests(responseList(results[4].value, ["soilTests", "requests"]));
        } else {
          setError(results[4].reason.message || "Could not load your soil testing requests.");
        }
      } catch (loadError) {
        if (active) setError(loadError.message || "Could not load dashboard data.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => { active = false; };
  }, [user]);

  if (!user && oauthLoading) {
    return <main className="container py-5"><p role="status">Completing Google sign-in...</p></main>;
  }
  if (!user && oauthError) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger" role="alert">{oauthError}</div>
        <Link to="/">Return to Homesteader and try signing in again.</Link>
      </main>
    );
  }
  if (!user) {
    return (
      <main className="container py-5">
        <div className="alert alert-info" role="status">
          You’re not signed in. Please sign in to access your dashboard.
        </div>
        <Link to="/">Return to Homesteader to sign in.</Link>
      </main>
    );
  }

  const userName = user.name ?? user.username ?? user.userName ?? user.fullName ?? "User";
  const allPrices = prices;

  const enquiries = useMemo(() => [
    ...localEnquiries,
    ...backendEnquiries,
  ], [localEnquiries, backendEnquiries]);

  const submitEnquiry = async (event) => {
    event.preventDefault();
    const userId = user.id ?? user.uid ?? user.userId ?? user.userID ?? user.userid ?? user.user_id;
    if (!userId) {
      setError("Your account ID is missing. Please sign in again before sending an enquiry.");
      return;
    }

    setError("");
    setIsSubmittingEnquiry(true);
    try {
      const response = await sendEnquiry({
        userId,
        name: user.name ?? user.userName ?? user.fullName ?? "",
        email: user.email ?? "",
        topic: enquiryForm.topic,
        message: enquiryForm.message.trim(),
      });
      setBackendEnquiries((current) => [response.data, ...current]);
      setNotice("Enquiry submitted successfully and sent to the admin team.");
      setEnquiryForm({ topic: "Crop guidance", message: "" });
    } catch (submitError) {
      setError(submitError.message || "Could not submit your enquiry. Please try again.");
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  const submitSoilTesting = async (event) => {
    event.preventDefault();
    const userId = user.id ?? user.uid ?? user.userId ?? user.userID ?? user.userid ?? user.user_id;
    if (!userId) {
      setError("Your account ID is missing. Please sign in again before requesting soil testing.");
      return;
    }
    setError("");
    try {
      const response = await submitSoilTest({ userId, ...soilForm });
      setSoilRequests((current) => [response.data, ...current]);
      setNotice("Soil testing request sent to an approved agency.");
      setSoilForm({ location: "", crop: "", notes: "" });
    } catch (submitError) {
      setError(submitError.message || "Could not submit the soil testing request.");
    }
  };

  const submitFeedback = async (event) => {
    event.preventDefault();
    const userId = user.id ?? user.userId ?? user.userID ?? user.userid ?? user.user_id;
    if (!userId) {
      setError("Your account ID is missing. Please sign in again before sending feedback.");
      return;
    }

    setError("");
    try {
      const response = await sendFeedback(userId, Number(feedbackForm.rating), feedbackForm.message.trim());
      setFeedback((current) => [response.data, ...current]);
      setNotice("Thank you for your feedback. It has been sent to the admin team.");
      setFeedbackForm({ rating: "5", message: "" });
    } catch (feedbackError) {
      setError(feedbackError.message || "Could not submit feedback. Please try again.");
    }
  };

  const submitPasswordChange = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsChangingPassword(true);
    try {
      const userId = user.id ?? user.uid ?? user.userId ?? user.userID ?? user.userid ?? user.user_id;
      if (!userId) throw new Error("Your account ID is missing. Please sign in again.");
      await changeUserPassword(userId, passwordForm);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setNotice("Your password has been changed.");
    } catch (changeError) {
      setError(changeError.message || "Could not change your password.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "prices", label: "Market prices", icon: TrendingUp },
    { id: "enquiries", label: "My enquiries", icon: MessageSquareText },
    { id: "apply", label: "Apply enquiry", icon: Send },
    { id: "soil", label: "Soil testing", icon: FlaskConical },
    { id: "feedback", label: "Feedback", icon: Star },
    { id: "security", label: "Change password", icon: KeyRound },
  ];

  return (
    <main className="user-dashboard-shell">
      <aside className="user-dashboard-sidebar">
        <Link to="/" className="user-dashboard-brand">
          <span><Sprout size={24} /></span>
          <b>homesteader</b>
        </Link>
        <nav className="user-dashboard-nav" aria-label="User dashboard navigation">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={section === item.id ? "active" : ""}
              onClick={() => { setSection(item.id); setNotice(""); }}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="user-dashboard-profile">
          <span>{userName.trim().charAt(0).toUpperCase()}</span>
          <div><b>{userName}</b><small>{user.email}</small></div>
        </div>
      </aside>

      <section className="user-dashboard-main">
        <header className="user-dashboard-topbar">
          <Link to="/" className="user-dashboard-home"><ArrowLeft size={16} /> Home</Link>
          <button type="button" className="user-dashboard-logout" onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </header>

        <div className="user-dashboard-content">
          <div className="user-welcome">
            <div>
              <p className="user-dashboard-eyebrow">USER DASHBOARD</p>
              <h1>{navItems.find((item) => item.id === section)?.label}</h1>
            </div>
            {section === "overview" && (
              <button type="button" className="user-new-request" onClick={() => setSection("apply")}>
                Apply an enquiry
              </button>
            )}
          </div>

          {notice && <div className="user-dashboard-notice" role="status"><CheckCircle2 size={17} />{notice}</div>}
          {error && <div className="user-dashboard-error" role="alert">{error}</div>}
          {loading && section === "overview" && <p className="user-dashboard-loading">Loading your dashboard...</p>}

          {section === "overview" && (
            <>
              <div className="user-dashboard-stats">
                <article><span className="stat-icon green"><TrendingUp size={20} /></span><div><small>Market records</small><b>{allPrices.length}</b></div></article>
                <article><span className="stat-icon blue"><MessageSquareText size={20} /></span><div><small>My enquiries</small><b>{enquiries.length}</b></div></article>
                <article><span className="stat-icon purple"><FlaskConical size={20} /></span><div><small>Soil requests</small><b>{soilRequests.length}</b></div></article>
                <article><span className="stat-icon orange"><Star size={20} /></span><div><small>Feedback sent</small><b>{feedback.length}</b></div></article>
              </div>
              <div className="user-dashboard-grid">
                <section className="user-records-panel">
                  <div className="user-records-heading"><div><h2>Recent enquiries</h2><p>Your latest submitted questions.</p></div><button type="button" onClick={() => setSection("enquiries")}>View all</button></div>
                  {enquiries.slice(0, 4).map((item, index) => (
                    <div className="user-record-row" key={item.id ?? index}>
                      <span className={`user-status-dot ${["SOLVED", "RESOLVED", "CLOSED", "COMPLETED"].includes(String(item.status || "").toUpperCase()) ? "solved" : ""}`} />
                      <div><b>{item.topic ?? item.subject ?? "Enquiry"}</b><p>{item.message ?? item.description ?? "-"}</p></div>
                      <span className={`user-status-pill ${["SOLVED", "RESOLVED", "CLOSED", "COMPLETED"].includes(String(item.status || "").toUpperCase()) ? "solved" : ""}`}>{item.status ?? "Submitted"}</span>
                    </div>
                  ))}
                  {enquiries.length === 0 && <p className="user-list-empty">No enquiries submitted yet.</p>}
                </section>
                <section className="user-records-panel">
                  <div className="user-records-heading"><div><h2>Training applications</h2><p>Applications linked to your account.</p></div></div>
                  {trainings.slice(0, 4).map((item, index) => (
                    <div className="user-record-row" key={item.id ?? index}>
                      <span className="user-status-dot" />
                      <div><b>{item.program ?? item.trainingName ?? "Training application"}</b><p>{item.location ?? item.message ?? "-"}</p></div>
                      <span className="user-status-pill">{item.status ?? "Submitted"}</span>
                    </div>
                  ))}
                  {trainings.length === 0 && <p className="user-list-empty">No training applications found.</p>}
                </section>
              </div>
            </>
          )}

          {section === "prices" && (
            <section className="user-records-panel">
              <div className="user-records-heading"><div><h2>Market prices</h2><p>Browse crop prices published for farmers.</p></div></div>
              <div className="user-market-table-wrap"><table className="user-market-table"><thead><tr><th>Crop</th><th>Market</th><th>Price</th><th>Updated</th></tr></thead><tbody>{allPrices.map((price, index) => (
                <tr key={price.id ?? index}><td>{displayValue(price.crop ?? price.cropName)}</td><td>{displayValue(price.market ?? price.marketName)}</td><td><b>{price.price === undefined ? displayValue(price.amount) : `₹${Number(price.price).toLocaleString("en-IN")}`}</b></td><td>{displayValue(price.date ?? price.priceDate ?? price.updatedAt)}</td></tr>
              ))}{allPrices.length === 0 && <tr><td className="user-table-empty" colSpan="4">No market prices available.</td></tr>}</tbody></table></div>
            </section>
          )}

          {section === "apply" && (
            <section className="user-records-panel user-form-panel">
              <div className="user-records-heading"><div><h2>Apply for enquiry</h2><p>Send a farming question to the Homesteader team.</p></div></div>
              <form className="user-dashboard-form" onSubmit={submitEnquiry}>
                <label>Topic<select value={enquiryForm.topic} onChange={(event) => setEnquiryForm({ ...enquiryForm, topic: event.target.value })}><option>Crop guidance</option><option>Soil guidance</option><option>Market prices</option><option>Training</option><option>Pest or disease</option></select></label>
                <label>Your message<textarea required rows="5" maxLength="5000" value={enquiryForm.message} onChange={(event) => setEnquiryForm({ ...enquiryForm, message: event.target.value })} placeholder="Describe your question..." /></label>
                <button type="submit" className="user-primary-button" disabled={isSubmittingEnquiry}><Send size={17} />{isSubmittingEnquiry ? "Submitting..." : "Submit enquiry"}</button>
              </form>
            </section>
          )}

          {section === "enquiries" && (
            <section className="user-records-panel">
              <div className="user-records-heading"><div><h2>My enquiries</h2><p>Check whether your enquiry has been solved.</p></div><span>{enquiries.length}</span></div>
              <div className="user-enquiry-list">{enquiries.map((item, index) => {
                const solved = ["SOLVED", "RESOLVED", "CLOSED", "COMPLETED"].includes(String(item.status || "").toUpperCase());
                return <article key={item.id ?? index}><div className="user-enquiry-title"><div><b>{item.topic ?? item.subject ?? "Enquiry"}</b><small>{item.date ?? item.createdAt ?? "Submitted"}</small></div><span className={solved ? "solved" : "open"}>{solved ? "Solved" : "Open"}</span></div><p>{item.message ?? item.description ?? "-"}</p>{item.reply && <div className="user-enquiry-reply"><b>Team reply</b><p>{item.reply}</p></div>}</article>;
              })}{enquiries.length === 0 && <p className="user-list-empty">No enquiries found.</p>}</div>
            </section>
          )}

          {section === "soil" && (
            <div className="user-dashboard-grid">
              <section className="user-records-panel user-form-panel">
                <div className="user-records-heading"><div><h2>Request soil testing</h2><p>Submit field and soil details for testing.</p></div></div>
                <form className="user-dashboard-form" onSubmit={submitSoilTesting}>
                  <label>Field location<input required maxLength="200" value={soilForm.location} onChange={(event) => setSoilForm({ ...soilForm, location: event.target.value })} placeholder="Village or farm location" /></label>
                  <label>Main crop<input required maxLength="150" value={soilForm.crop} onChange={(event) => setSoilForm({ ...soilForm, crop: event.target.value })} placeholder="Example: Cotton" /></label>
                  <label>Additional notes<textarea rows="4" maxLength="2000" value={soilForm.notes} onChange={(event) => setSoilForm({ ...soilForm, notes: event.target.value })} placeholder="Add soil or field observations" /></label>
                  <button type="submit" className="user-primary-button"><FlaskConical size={17} />Request testing</button>
                </form>
              </section>
              <section className="user-records-panel">
                <div className="user-records-heading"><div><h2>Soil requests</h2><p>Track your testing requests.</p></div><span>{soilRequests.length}</span></div>
                {soilRequests.map((item) => <article className="user-soil-report" key={item.id}><div className="user-record-row"><span className={`user-status-dot ${item.status === "COMPLETED" ? "solved" : ""}`} /><div><b>{item.location}</b><p>{item.crop} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Submitted"}</p></div><span className="user-status-pill">{item.status}</span></div>{item.status === "COMPLETED" && <div className="user-soil-result"><b>Laboratory results</b><p>pH {item.ph} · Nitrogen {item.nitrogen} · Phosphorus {item.phosphorus} · Potassium {item.potassium}</p><p><strong>Agency recommendation:</strong> {item.recommendation}</p><small>Reviewed by {item.agencyName || "approved agency"}</small></div>}</article>)}
                {soilRequests.length === 0 && <p className="user-list-empty">No soil testing requests yet.</p>}
              </section>
            </div>
          )}

          {section === "feedback" && (
            <div className="user-dashboard-grid">
              <section className="user-records-panel user-form-panel">
                <div className="user-records-heading"><div><h2>Share feedback</h2><p>Tell us about your Homesteader experience.</p></div></div>
                <form className="user-dashboard-form" onSubmit={submitFeedback}>
                  <label>Rating<select value={feedbackForm.rating} onChange={(event) => setFeedbackForm({ ...feedbackForm, rating: event.target.value })}><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Average</option><option value="2">2 - Poor</option><option value="1">1 - Very poor</option></select></label>
                  <label>Your feedback<textarea required rows="5" maxLength="2000" value={feedbackForm.message} onChange={(event) => setFeedbackForm({ ...feedbackForm, message: event.target.value })} placeholder="Write your feedback..." /></label>
                  <button type="submit" className="user-primary-button"><Star size={17} />Send feedback</button>
                </form>
              </section>
              <section className="user-records-panel"><div className="user-records-heading"><div><h2>Previous feedback</h2><p>Feedback saved to your account.</p></div></div>{feedback.map((item, index) => {
                const rating = Number(item.rating) || 0;
                return <div className="user-feedback-card" key={item.id ?? item.feedbackId ?? index}><div>{"★".repeat(rating)}<span>{"☆".repeat(Math.max(0, 5 - rating))}</span></div><p>{item.comment ?? item.message}</p><small>{item.createdAt ?? item.date}</small></div>;
              })}{feedback.length === 0 && <p className="user-list-empty">No feedback submitted yet.</p>}</section>
            </div>
          )}

          {section === "security" && (
            <section className="user-records-panel user-form-panel">
              <div className="user-records-heading"><div><h2>Change your password</h2><p>Confirm your current password before choosing a new one.</p></div></div>
              <form className="user-dashboard-form" onSubmit={submitPasswordChange}>
                <label>Current password<input type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} /></label>
                <label>New password<input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} /></label>
                <label>Confirm new password<input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} /></label>
                <button type="submit" className="user-primary-button" disabled={isChangingPassword}><KeyRound size={17} />{isChangingPassword ? "Changing..." : "Change password"}</button>
              </form>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
