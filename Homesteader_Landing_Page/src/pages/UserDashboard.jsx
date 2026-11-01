import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, Sprout } from "lucide-react";
import {
  getMarketPrices,
  getMyEnquiries,
  getMyTrainings,
} from "../Api/api.js";
import "./UserDashboard.css";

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

const displayValue = (value) => value ?? "—";

export default function UserDashboard() {
  const navigate = useNavigate();
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch (error) {
      console.error("Could not read the saved user profile.", error);
      return null;
    }
  });
  const [prices, setPrices] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return undefined;
    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const userId = user.id ?? user.userId ?? user.userID ?? user.userid ?? user.user_id;
        const hasUserId = userId !== undefined && userId !== null && userId !== "";
        const [priceResult, enquiryResult, trainingResult] = await Promise.allSettled([
          getMarketPrices(),
          hasUserId
            ? getMyEnquiries(userId)
            : Promise.reject(new Error("Your account response has no user ID. Please sign in again.")),
          hasUserId
            ? getMyTrainings(userId)
            : Promise.reject(new Error("Your account response has no user ID. Please sign in again.")),
        ]);
        if (!active) return;
        if (priceResult.status === "fulfilled") {
          setPrices(responseList(priceResult.value, ["marketPrices", "prices"]));
        }
        if (enquiryResult.status === "fulfilled") {
          setEnquiries(responseList(enquiryResult.value, ["enquiries"]));
        }
        if (trainingResult.status === "fulfilled") {
          setTrainings(responseList(trainingResult.value, ["trainings", "applications"]));
        }
        const failedResult = [priceResult, enquiryResult, trainingResult]
          .find((result) => result.status === "rejected");
        if (failedResult) throw failedResult.reason;
      } catch (loadError) {
        console.error("Could not load user dashboard data.", loadError);
        if (!active) return;
        setError(
          loadError.code === "ERR_CONNECTION_REFUSED"
            ? "ERR_CONNECTION_REFUSED: The Spring Boot backend is not reachable at http://localhost:8080. Start the backend and check its CORS settings."
            : loadError.message || "Could not load dashboard data."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return <Navigate to="/" replace />;

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };
  const userName = user.name ?? user.username ?? user.userName ?? user.fullName ?? "User";

  return (
    <main className="user-dashboard">
      <header className="user-dashboard-header">
        <Link to="/" className="user-dashboard-brand">
          <span><Sprout size={24} /></span>
          <b>homesteader</b>
        </Link>
        <div className="user-dashboard-actions">
          <Link to="/" className="user-back-link"><ArrowLeft size={16} /> Home</Link>
          <button type="button" onClick={logout}><LogOut size={16} /> Logout</button>
        </div>
      </header>

      <section className="user-dashboard-content">
        <div className="user-welcome">
          <div>
            <p className="user-dashboard-eyebrow">USER DASHBOARD</p>
            <h1>Welcome, {userName}</h1>
          </div>
          <Link to="/" className="user-new-request">Explore services</Link>
        </div>

        {error && <div className="user-dashboard-error" role="alert">{error}</div>}
        {loading && <p className="user-dashboard-loading" role="status">Loading your dashboard...</p>}

        <section className="user-records-panel">
          <div className="user-records-heading">
            <div>
              <h2>Market prices</h2>
              <p>Current market information from the backend.</p>
            </div>
          </div>
          <div className="user-market-table-wrap">
            <table className="user-market-table">
              <thead>
                <tr><th>Crop</th><th>Market</th><th>Price</th><th>Date</th></tr>
              </thead>
              <tbody>
                {prices.map((price, index) => (
                  <tr key={price.id ?? `${price.crop ?? price.cropName}-${index}`}>
                    <td>{displayValue(price.crop ?? price.cropName)}</td>
                    <td>{displayValue(price.market ?? price.marketName)}</td>
                    <td>{displayValue(price.price ?? price.amount)}</td>
                    <td>{displayValue(price.date ?? price.priceDate ?? price.createdAt)}</td>
                  </tr>
                ))}
                {!loading && prices.length === 0 && (
                  <tr><td className="user-table-empty" colSpan="4">No market prices available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="user-dashboard-grid">
          <section className="user-records-panel">
            <div className="user-records-heading">
              <div><h2>My Enquiries</h2><p>Your submitted questions.</p></div>
              <span>{enquiries.length}</span>
            </div>
            {enquiries.length === 0 && !loading ? (
              <p className="user-list-empty">No enquiries found.</p>
            ) : (
              <ul className="user-request-list">
                {enquiries.map((item, index) => (
                  <li key={item.id ?? item.enquiryId ?? index}>
                    <b>{item.topic ?? item.subject ?? item.title ?? "Enquiry"}</b>
                    <p>{item.message ?? item.description ?? "—"}</p>
                    <small>{item.status ?? "Submitted"} · {item.date ?? item.createdAt ?? ""}</small>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="user-records-panel">
            <div className="user-records-heading">
              <div><h2>My Trainings</h2><p>Your training applications.</p></div>
              <span>{trainings.length}</span>
            </div>
            {trainings.length === 0 && !loading ? (
              <p className="user-list-empty">No training applications found.</p>
            ) : (
              <ul className="user-request-list">
                {trainings.map((item, index) => (
                  <li key={item.id ?? item.trainingId ?? index}>
                    <b>{item.program ?? item.trainingName ?? item.title ?? "Training application"}</b>
                    <p>{item.location ?? item.message ?? item.description ?? "—"}</p>
                    <small>{item.status ?? "Submitted"} · {item.date ?? item.createdAt ?? ""}</small>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
