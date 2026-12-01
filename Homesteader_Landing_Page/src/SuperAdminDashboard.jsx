import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  getAdminEnquiries,
  getAdminFeedback,
  getAdminSession,
  getAgencyApplications,
  getCrops,
  getMarketPrices,
  logoutSuperAdmin,
  createCrop,
  updateCrop,
  deleteCrop,
  createMarketPrice,
  updateMarketPrice,
  deleteMarketPrice,
  deleteApprovedAgency,
  updateAgencyApplicationStatus,
  updateEnquiryStatus,
  changeStaffPassword,
} from "./Api/api.js";
import cropFallback from "./assets/crop-fallback.svg";
import "./SuperAdminDashboard.css";
import SubAdminRegister from "./SubAdminRegister.jsx";

const menu = [
  { icon: "📊", name: "Dashboard" },
  { icon: "🌾", name: "Crop Management" },
  { icon: "👥", name: "Sub Admin Registration" },
  { icon: "💹", name: "Market Prices" },
  { icon: "🎓", name: "Agency Applications" },
  { icon: "⭐", name: "Feedback" },
  { icon: "✉️", name: "Enquiries" },
  { icon: "⚙️", name: "Settings" },
];

const getStatus = (item) => String(item?.status || item?.aaStatus || "PENDING").toUpperCase();
const getField = (item, ...keys) =>
  keys.map((key) => item?.[key]).find((value) => value !== undefined && value !== null && value !== "");
const emptyCropForm = {
  name: "",
  category: "Cereals",
  season: "Kharif",
  water: "Moderate",
  area: "",
  description: "",
  image: "",
};
const emptyPriceForm = { crop: "", market: "", price: "", unit: "quintal" };
const formatCurrency = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
}).format(Number(value));

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  let admin = { sa_name: "Admin", sa_email: "", sa_role: "" };

  try {
    const saved = sessionStorage.getItem("superAdmin");
    if (saved) {
      const parsed = JSON.parse(saved);
      admin = {
        sa_id: parsed.sa_id || parsed.id || parsed.saId || "",
        sa_name: parsed.sa_name || parsed.name || parsed.saName || parsed.fullName || "Admin",
        sa_email: parsed.sa_email || parsed.email || parsed.saEmail || "",
        sa_role: parsed.sa_role || parsed.role || parsed.saRole || "SUPER_ADMIN",
      };
    }
  } catch (parseError) {
    console.error("Could not read the saved super admin profile.", parseError);
  }

  const [section, setSection] = useState("Dashboard");
  const [enquiries, setEnquiries] = useState([]);
  const [applications, setApplications] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [crops, setCrops] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [cropForm, setCropForm] = useState(emptyCropForm);
  const [priceForm, setPriceForm] = useState(emptyPriceForm);
  const [editingCropId, setEditingCropId] = useState(null);
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [isReadingCropImage, setIsReadingCropImage] = useState(false);
  const [isSavingCatalog, setIsSavingCatalog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [rejectingApplication, setRejectingApplication] = useState(null);
  const [rejectionNote, setRejectionNote] = useState("");
  const [resolvingEnquiry, setResolvingEnquiry] = useState(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const loadRequests = useCallback(async () => {
    setError("");
    setIsLoading(true);
    try {
      const sessionResult = await getAdminSession();
      const role = String(sessionResult.data?.role || "").toUpperCase();
      if (!["ADMIN", "SUPER_ADMIN"].includes(role)) {
        sessionStorage.removeItem("superAdmin");
        navigate("/superadmin-login", { replace: true });
        return;
      }

      const [enquiryResult, applicationResult, feedbackResult, cropResult, priceResult] = await Promise.allSettled([
        getAdminEnquiries(),
        getAgencyApplications(),
        getAdminFeedback(),
        getCrops(),
        getMarketPrices(),
      ]);
      if (enquiryResult.status === "fulfilled") {
        setEnquiries(Array.isArray(enquiryResult.value.data) ? enquiryResult.value.data : []);
      }
      if (applicationResult.status === "fulfilled") {
        const responseData = applicationResult.value.data;
        const records = Array.isArray(responseData)
          ? responseData
          : Array.isArray(responseData?.data)
            ? responseData.data
            : [];
        setApplications(records);
      }
      if (feedbackResult.status === "fulfilled") {
        setFeedback(Array.isArray(feedbackResult.value.data) ? feedbackResult.value.data : []);
      }
      if (cropResult.status === "fulfilled") {
        setCrops(Array.isArray(cropResult.value.data) ? cropResult.value.data : []);
      }
      if (priceResult.status === "fulfilled") {
        setMarketPrices(Array.isArray(priceResult.value.data) ? priceResult.value.data : []);
      }

      const requestResults = [
        ["enquiries", enquiryResult],
        ["agency applications", applicationResult],
        ["feedback", feedbackResult],
        ["crop information", cropResult],
        ["market prices", priceResult],
      ];
      const failedRequests = requestResults
        .filter(([, result]) => result.status === "rejected");
      if (failedRequests.length > 0) {
        const failures = failedRequests.map(([name, result]) => {
          const status = result.reason.response?.status;
          return status ? `${name} (${status})` : name;
        });
        setError(`Your admin session is active, but could not load ${failures.join(", ")}.`);
      }
    } catch (sessionError) {
      if ([401, 403].includes(sessionError.response?.status)) {
        sessionStorage.removeItem("superAdmin");
        navigate("/superadmin-login", { replace: true });
        return;
      }
      setError(sessionError.message || "Could not verify the super admin session.");
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (!successMessage) return undefined;
    const timer = window.setTimeout(() => setSuccessMessage(""), 4000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const stats = useMemo(() => {
    const pendingApplications = applications.filter((item) => getStatus(item) === "PENDING").length;
    const approvedApplications = applications.filter((item) =>
      ["APPROVED", "ACCEPTED"].includes(getStatus(item))
    ).length;
    const rejectedApplications = applications.filter((item) => getStatus(item) === "REJECTED").length;
    const openEnquiries = enquiries.filter((item) =>
      !["RESOLVED", "CLOSED", "COMPLETED"].includes(getStatus(item))
    ).length;

    return {
      applications: applications.length,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      enquiries: enquiries.length,
      openEnquiries,
      currentAdmin: admin.sa_name,
    };
  }, [admin.sa_name, applications, enquiries]);

  const logout = async () => {
    try {
      await logoutSuperAdmin();
    } catch (logoutError) {
      console.error("Could not complete the super admin logout request.", logoutError);
    }
    sessionStorage.removeItem("superAdmin");
    navigate("/superadmin-login", { replace: true });
  };

  const submitPasswordChange = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsChangingPassword(true);
    try {
      await changeStaffPassword(passwordForm);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setSuccessMessage("Your password has been changed.");
    } catch (changeError) {
      setError(changeError.message || "Could not change your password.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const updateEnquiry = async (enquiry, status, reply = "") => {
    const enquiryId = getField(enquiry, "id", "enquiryId", "eid");
    setUpdatingId(enquiryId);
    setError("");
    try {
      await updateEnquiryStatus(enquiryId, status, reply);
      await loadRequests();
      setResolvingEnquiry(null);
      setResolutionNote("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update enquiry.");
    } finally {
      setUpdatingId(null);
    }
  };

  const chooseCropImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP crop image.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Crop images must be 1 MB or smaller.");
      return;
    }

    setError("");
    setIsReadingCropImage(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCropForm((current) => ({ ...current, image: reader.result }));
      } else {
        setError("Could not read the selected crop image.");
      }
      setIsReadingCropImage(false);
    };
    reader.onerror = () => {
      setError("Could not read the selected crop image.");
      setIsReadingCropImage(false);
    };
    reader.readAsDataURL(file);
  };

  const saveCrop = async (event) => {
    event.preventDefault();
    if (isReadingCropImage) {
      setError("Please wait for the crop image to finish loading.");
      return;
    }
    setError("");
    setSuccessMessage("");
    setIsSavingCatalog(true);
    try {
      const response = editingCropId
        ? await updateCrop(editingCropId, cropForm)
        : await createCrop(cropForm);
      const savedCrop = response.data;
      setCrops((current) => editingCropId
        ? current.map((crop) => crop.id === editingCropId ? savedCrop : crop)
        : [savedCrop, ...current]);
      setCropForm(emptyCropForm);
      setEditingCropId(null);
      setSuccessMessage("Crop information saved and published.");
    } catch (saveError) {
      setError(saveError.message || "Could not save crop information.");
    } finally {
      setIsSavingCatalog(false);
    }
  };

  const editCrop = (crop) => {
    setCropForm({ ...emptyCropForm, ...crop });
    setEditingCropId(crop.id);
    setError("");
    setSuccessMessage("");
  };

  const removeCrop = async (crop) => {
    if (!window.confirm(`Delete the ${crop.name} crop record?`)) return;
    setError("");
    setSuccessMessage("");
    setIsSavingCatalog(true);
    try {
      await deleteCrop(crop.id);
      setCrops((current) => current.filter((entry) => entry.id !== crop.id));
      if (editingCropId === crop.id) {
        setEditingCropId(null);
        setCropForm(emptyCropForm);
      }
      setSuccessMessage("Crop information deleted.");
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete crop information.");
    } finally {
      setIsSavingCatalog(false);
    }
  };

  const saveMarketPrice = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsSavingCatalog(true);
    try {
      const record = { ...priceForm, price: Number(priceForm.price) };
      const response = editingPriceId
        ? await updateMarketPrice(editingPriceId, record)
        : await createMarketPrice(record);
      const savedPrice = response.data;
      setMarketPrices((current) => editingPriceId
        ? current.map((price) => price.id === editingPriceId ? savedPrice : price)
        : [savedPrice, ...current]);
      setPriceForm(emptyPriceForm);
      setEditingPriceId(null);
      setSuccessMessage("Market price saved and published.");
    } catch (saveError) {
      setError(saveError.message || "Could not save market price.");
    } finally {
      setIsSavingCatalog(false);
    }
  };

  const editMarketPrice = (price) => {
    setPriceForm({
      crop: price.crop,
      market: price.market,
      price: String(price.price),
      unit: price.unit,
    });
    setEditingPriceId(price.id);
    setError("");
    setSuccessMessage("");
  };

  const removeMarketPrice = async (price) => {
    if (!window.confirm(`Delete the ${price.crop} price for ${price.market}?`)) return;
    setError("");
    setSuccessMessage("");
    setIsSavingCatalog(true);
    try {
      await deleteMarketPrice(price.id);
      setMarketPrices((current) => current.filter((entry) => entry.id !== price.id));
      if (editingPriceId === price.id) {
        setEditingPriceId(null);
        setPriceForm(emptyPriceForm);
      }
      setSuccessMessage("Market price deleted.");
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete market price.");
    } finally {
      setIsSavingCatalog(false);
    }
  };

  const saveAgencyDecision = async (application, status, note = "") => {
    const applicationId = getField(application, "id", "aaid", "aaId");
    if (applicationId === undefined || applicationId === null || applicationId === "") {
      setError("This application has no ID, so its decision cannot be saved.");
      return;
    }

    setUpdatingId(applicationId);
    setError("");
    setSuccessMessage("");
    try {
      const result = await updateAgencyApplicationStatus(applicationId, status, note.trim());
      await loadRequests();
      setSuccessMessage(
        result.data?.message ||
          (status === "APPROVED"
            ? "Agency added and activated successfully."
            : "Agency application rejected successfully.")
      );
      setRejectingApplication(null);
      setRejectionNote("");
    } catch (requestError) {
      if ([401, 403].includes(requestError.response?.status)) {
        sessionStorage.removeItem("superAdmin");
        navigate("/superadmin-login", { replace: true });
        return;
      }
      setError(requestError.response?.data?.message || requestError.message || "Could not update agency application.");
    } finally {
      setUpdatingId(null);
    }
  };

  const submitRejection = (event) => {
    event.preventDefault();
    if (!rejectionNote.trim()) return;
    saveAgencyDecision(rejectingApplication, "REJECTED", rejectionNote);
  };

  const submitResolution = (event) => {
    event.preventDefault();
    if (!resolutionNote.trim() || !resolvingEnquiry) return;
    updateEnquiry(resolvingEnquiry, "RESOLVED", resolutionNote.trim());
  };

  const removeApprovedAgency = async (application) => {
    const applicationId = getField(application, "id", "aaid", "aaId");
    if (!applicationId) {
      setError("This approved application has no ID, so its agency cannot be deleted.");
      return;
    }
    if (!window.confirm("Delete this approved agency from the active AgroAgency list? The application history will be kept.")) {
      return;
    }

    setUpdatingId(applicationId);
    setError("");
    setSuccessMessage("");
    try {
      const result = await deleteApprovedAgency(applicationId);
      await loadRequests();
      setSuccessMessage(result.data?.message || "Approved agency deleted successfully.");
    } catch (requestError) {
      if ([401, 403].includes(requestError.response?.status)) {
        sessionStorage.removeItem("superAdmin");
        navigate("/superadmin-login", { replace: true });
        return;
      }
      setError(requestError.response?.data?.message || requestError.message || "Could not delete the approved agency.");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime()) ? "Date unavailable" : parsedDate.toLocaleString();
  };

  const openSection = (name) => {
    if (["Dashboard", "Crop Management", "Market Prices", "Sub Admin Registration", "Agency Applications", "Feedback", "Enquiries"].includes(name)) {
      setSection(name);
      setSearch("");
      setStatusFilter("ALL");
      return;
    }
    window.alert(`${name} page is not connected yet.`);
  };

  const filteredItems = (items) => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      const currentStatus = getStatus(item);
      const matchesStatus = statusFilter === "ALL" ||
        (statusFilter === "APPROVED" && ["APPROVED", "ACCEPTED"].includes(currentStatus)) ||
        (statusFilter === "RESOLVED" && ["RESOLVED", "CLOSED", "COMPLETED"].includes(currentStatus)) ||
        currentStatus === statusFilter;
      const searchableText = Object.values(item || {}).join(" ").toLowerCase();
      return matchesStatus && (!query || searchableText.includes(query));
    });
  };

  const renderRequestCard = (item, type) => {
    const isApplication = type === "application";
    const itemId = getField(item, "id", "aaid", "aaId", "enquiryId", "eid");
    const name = getField(
      item,
      ...(isApplication
        ? ["agencyName", "companyName", "name", "applicantName", "aaname"]
        : ["name", "fullName", "customerName", "senderName"])
    ) || (isApplication ? "Agency application" : "Enquiry");
    const email = getField(item, "email", "agencyEmail", "applicantEmail", "aaemail");
    const phone = getField(item, "mobile", "phone", "phoneNumber", "contactNumber", "aamobile");
    const contact = isApplication ? getField(item, "aacontact", "contactName") : null;
    const serviceArea = isApplication ? getField(item, "aaplace", "serviceArea") : null;
    const registrationNumber = isApplication ? getField(item, "registrationNumber") : null;
    const expertise = isApplication ? getField(item, "expertise") : null;
    const documentLink = isApplication ? getField(item, "documentLink") : null;
    const topic = !isApplication ? getField(item, "topic", "subject") : null;
    const date = getField(item, "createdAt", "submittedAt", "applicationDate", "date");
    const status = getStatus(item);
    const summary = getField(item, "message", "description", "address", "aanote");
    const rejectionReason = getField(item, "aaRejectionNote", "rejectionNote");
    const resolutionReply = !isApplication ? getField(item, "reply") : null;
    const isUpdating = updatingId === itemId;

    return (
      <article className="sa-request-card" key={`${type}-${itemId || name}`}>
        <div className="sa-request-heading">
          <div>
            <h3>{name}</h3>
            {date && <small>{formatDate(date)}</small>}
          </div>
          <span className={`sa-status ${status.toLowerCase()}`}>{status.replaceAll("_", " ")}</span>
        </div>
        <div className="sa-request-details">
          {email && <p><strong>Email:</strong> {email}</p>}
          {phone && <p><strong>Phone:</strong> {phone}</p>}
          {contact && <p><strong>Contact:</strong> {contact}</p>}
          {serviceArea && <p><strong>Service area:</strong> {serviceArea}</p>}
          {registrationNumber && <p><strong>License / registration:</strong> {registrationNumber}</p>}
          {expertise && <p><strong>Expertise:</strong> {expertise}</p>}
          {documentLink && <p><strong>Certificate:</strong> <a href={documentLink} target="_blank" rel="noreferrer">View document</a></p>}
          {topic && <p><strong>Topic:</strong> {topic}</p>}
        </div>
        {summary && <p className="sa-request-message">{summary}</p>}
        {isApplication && status === "REJECTED" && rejectionReason && (
          <p className="sa-rejection-note"><strong>Rejection note:</strong> {rejectionReason}</p>
        )}
        {resolutionReply && <p className="sa-rejection-note"><strong>Resolution note:</strong> {resolutionReply}</p>}
        <div className="sa-request-actions">
          {isApplication && status === "APPROVED" && (
            <button
              type="button"
              className="sa-reject"
              disabled={isUpdating}
              onClick={() => removeApprovedAgency(item)}
            >
              {isUpdating ? "Deleting..." : "Delete active agency"}
            </button>
          )}
          {isApplication && !["APPROVED", "ACCEPTED", "REMOVED"].includes(status) && (
            <button
              type="button"
              className="sa-accept"
              disabled={isUpdating}
              onClick={() => saveAgencyDecision(item, "APPROVED")}
            >
              {isUpdating ? "Updating..." : "Approve agency"}
            </button>
          )}
          {isApplication && !["APPROVED", "ACCEPTED", "REJECTED", "REMOVED"].includes(status) && (
            <button
              type="button"
              className="sa-reject"
              disabled={isUpdating}
              onClick={() => {
                setRejectingApplication(item);
                setRejectionNote("");
              }}
            >
              Reject with note
            </button>
          )}
          {!isApplication && !["RESOLVED", "CLOSED", "COMPLETED"].includes(status) && (
            <button className="sa-accept" disabled={isUpdating} onClick={() => { setResolvingEnquiry(item); setResolutionNote(""); }}>
              Mark resolved with note
            </button>
          )}
        </div>
      </article>
    );
  };

  if (!sessionStorage.getItem("superAdmin")) {
    return <Navigate to="/superadmin-login" replace />;
  }

  const statCards = [
    { icon: "🏢", label: "Agency applications", value: stats.applications, detail: "All submitted applications", section: "Agency Applications", tone: "green" },
    { icon: "⏳", label: "Pending agency requests", value: stats.pendingApplications, detail: "Waiting for review", section: "Agency Applications", filter: "PENDING", tone: "amber" },
    { icon: "✅", label: "Approved agencies", value: stats.approvedApplications, detail: "Accepted applications", section: "Agency Applications", filter: "APPROVED", tone: "blue" },
    { icon: "❌", label: "Rejected agencies", value: stats.rejectedApplications, detail: "Applications declined", section: "Agency Applications", filter: "REJECTED", tone: "rose" },
    { icon: "✉️", label: "Total enquiries", value: stats.enquiries, detail: "Received by the platform", section: "Enquiries", tone: "purple" },
    { icon: "📬", label: "Open enquiries", value: stats.openEnquiries, detail: "Need a response", section: "Enquiries", tone: "rose" },
  ];

  return (
    <div className="sa-dashboard">
      <aside className="sa-sidebar">
        <div className="sa-logo">🌾 Homesteader</div>
        <p className="sa-menu-title">MAIN MENU</p>
        {menu.map((item) => {
          const badgeCount = item.name === "Agency Applications"
            ? stats.pendingApplications
            : item.name === "Enquiries"
              ? stats.openEnquiries
              : 0;
          return (
          <button
            key={item.name}
            className={`sa-menu-item ${section === item.name ? "active" : ""}`}
            onClick={() => openSection(item.name)}
          >
            <span className="sa-menu-icon">{item.icon}</span>
            <span className="sa-menu-label">{item.name}</span>
            {badgeCount > 0 && <span className="sa-menu-badge">{badgeCount}</span>}
          </button>
          );
        })}
        <button className="sa-logout" onClick={logout}>↪ Logout</button>
      </aside>

      <main className="sa-main">
        <header className="sa-header">
          <div>
            <h1>Super Admin Dashboard</h1>
            <p>Manage your Homesteader agriculture platform.</p>
          </div>
          <div className="sa-profile">
            <div className="sa-avatar">👤</div>
            <div>
              <strong>{admin.sa_name}</strong>
              <p>{admin.sa_role}</p>
            </div>
          </div>
        </header>

        {error && <p className="sa-error" role="alert">{error}</p>}
        {successMessage && (
          <div className="sa-toast" role="status">
            <span>{successMessage}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => setSuccessMessage("")}>×</button>
          </div>
        )}
        {section === "Settings" && (
          <section className="sa-request-section">
            <div className="sa-section-heading">
              <div><h2>Change password</h2><p>Verify your current password before setting a new one.</p></div>
            </div>
            <form className="sa-catalog-form" onSubmit={submitPasswordChange}>
              <label>Current password<input type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} /></label>
              <label>New password<input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} /></label>
              <label>Confirm new password<input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} /></label>
              <button className="sa-accept" type="submit" disabled={isChangingPassword}>{isChangingPassword ? "Changing..." : "Change password"}</button>
            </form>
          </section>
        )}

        {section === "Dashboard" && (
          <>
            <section className="sa-welcome">
              <div>
                <h2>Welcome back, {admin.sa_name}! 👋</h2>
                <p>Here&apos;s your platform management overview.</p>
              </div>
              <div className="sa-welcome-meta">
                <span>🌿 Homesteader Admin</span>
                <button className="sa-refresh sa-refresh-light" onClick={loadRequests} disabled={isLoading}>
                  {isLoading ? "Refreshing..." : "↻ Refresh data"}
                </button>
              </div>
            </section>

            <section className="sa-stats" aria-label="Platform overview">
              {statCards.map((stat) => (
                <button
                  type="button"
                  className={`sa-stat-card sa-stat-button sa-stat-${stat.tone}`}
                  key={stat.label}
                  onClick={() => {
                    setSection(stat.section);
                    setSearch("");
                    setStatusFilter(stat.filter || "ALL");
                  }}
                >
                  <span className="sa-stat-top">
                    <span className="sa-stat-icon">{stat.icon}</span>
                    <span className="sa-stat-arrow">↗</span>
                  </span>
                  <span className="sa-stat-label">{stat.label}</span>
                  <strong className="sa-stat-value">{isLoading ? "—" : stat.value}</strong>
                  <span className="sa-stat-detail">{stat.detail}</span>
                </button>
              ))}
            </section>

            <section className="sa-dashboard-lower">
              <article className="sa-panel sa-activity-panel">
                <div className="sa-panel-heading">
                  <div>
                    <h2>Recent activity</h2>
                    <p>Latest agency applications and enquiries</p>
                  </div>
                  <button className="sa-text-button" onClick={() => openSection("Agency Applications")}>View applications →</button>
                </div>
                {isLoading ? (
                  <div className="sa-state">Loading recent activity...</div>
                ) : applications.length + enquiries.length === 0 ? (
                  <div className="sa-state">No applications or enquiries have been received yet.</div>
                ) : (
                  <div className="sa-activity-list">
                    {[...applications.map((item) => ({ ...item, _type: "application" })),
                      ...enquiries.map((item) => ({ ...item, _type: "enquiry" }))]
                      .sort((a, b) => new Date(getField(b, "createdAt", "submittedAt", "date") || 0) -
                        new Date(getField(a, "createdAt", "submittedAt", "date") || 0))
                      .slice(0, 5)
                      .map((item) => (
                        <button
                          type="button"
                          className="sa-activity-item"
                          key={`${item._type}-${getField(item, "id", "aaid", "aaId", "enquiryId", "eid") || getField(item, "agencyName", "aaname", "name", "topic")}`}
                          onClick={() => openSection(item._type === "application" ? "Agency Applications" : "Enquiries")}
                        >
                          <span className={`sa-activity-icon ${item._type}`}>
                            {item._type === "application" ? "🏢" : "✉️"}
                          </span>
                          <span className="sa-activity-copy">
                            <strong>
                              {getField(item, "agencyName", "companyName", "name", "applicantName", "aaname") ||
                                (item._type === "application" ? "Agency application" : "New enquiry")}
                            </strong>
                            <small>{item._type === "application" ? "Agency application" : "Customer enquiry"}</small>
                          </span>
                          <span className={`sa-status ${getStatus(item).toLowerCase()}`}>
                            {getStatus(item).replaceAll("_", " ")}
                          </span>
                        </button>
                      ))}
                  </div>
                )}
              </article>

              <article className="sa-panel sa-admin-info">
                <div className="sa-panel-heading">
                  <div>
                    <h2>Admin profile</h2>
                    <p>Signed-in account</p>
                  </div>
                  <span className="sa-profile-badge">● Active</span>
                </div>
                <div className="sa-info-row"><span>Name</span><strong>{admin.sa_name}</strong></div>
                <div className="sa-info-row"><span>Email</span><strong>{admin.sa_email || "Not provided"}</strong></div>
                <div className="sa-info-row"><span>Role</span><strong>{admin.sa_role}</strong></div>
                <div className="sa-account-note">
                  The connected frontend does not provide platform-wide user or admin totals.
                </div>
                <button className="sa-profile-action" onClick={() => openSection("Sub Admin Registration")}>
                  + Register a sub admin
                </button>
              </article>
            </section>
          </>
        )}

        {section === "Crop Management" && (
          <section className="sa-catalog-section">
            <div className="sa-section-heading">
              <div>
                <h2>Crop information</h2>
                <p>{crops.length} published crop records · changes appear on the public Home Page</p>
              </div>
              <button className="sa-refresh" onClick={loadRequests} disabled={isLoading}>
                {isLoading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>
            <div className="sa-catalog-layout">
              <form className="sa-catalog-form" onSubmit={saveCrop}>
                <h3>{editingCropId ? "Edit crop" : "Add a crop"}</h3>
                <label htmlFor="sa-crop-name">Crop name</label>
                <input id="sa-crop-name" value={cropForm.name} onChange={(event) => setCropForm({ ...cropForm, name: event.target.value })} maxLength="150" required />
                <label htmlFor="sa-crop-category">Category</label>
                <select id="sa-crop-category" value={cropForm.category} onChange={(event) => setCropForm({ ...cropForm, category: event.target.value })}>
                  <option>Cereals</option><option>Vegetables</option><option>Cash crops</option><option>Fruits</option><option>Pulses</option>
                </select>
                <div className="sa-catalog-two-fields">
                  <div><label htmlFor="sa-crop-season">Season</label><select id="sa-crop-season" value={cropForm.season} onChange={(event) => setCropForm({ ...cropForm, season: event.target.value })}><option>Kharif</option><option>Rabi</option><option>All year</option><option>Zaid</option></select></div>
                  <div><label htmlFor="sa-crop-water">Water need</label><select id="sa-crop-water" value={cropForm.water} onChange={(event) => setCropForm({ ...cropForm, water: event.target.value })}><option>Low</option><option>Moderate</option><option>High</option></select></div>
                </div>
                <label htmlFor="sa-crop-area">Field / area</label>
                <input id="sa-crop-area" value={cropForm.area} onChange={(event) => setCropForm({ ...cropForm, area: event.target.value })} maxLength="255" />
                <label htmlFor="sa-crop-description">Crop details</label>
                <textarea id="sa-crop-description" rows="3" maxLength="2000" value={cropForm.description} onChange={(event) => setCropForm({ ...cropForm, description: event.target.value })} />
                <label htmlFor="sa-crop-image-url">Crop image URL <small>HTTP(S) URL, or choose a local image below</small></label>
                <input id="sa-crop-image-url" type="url" value={typeof cropForm.image === "string" && !cropForm.image.startsWith("data:") ? cropForm.image : ""} onChange={(event) => setCropForm({ ...cropForm, image: event.target.value })} maxLength="2048" placeholder="https://example.org/crop.jpg" />
                {cropForm.image && <img className="sa-crop-image-preview" src={cropForm.image} alt="Selected crop preview" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = cropFallback; }} />}
                <label htmlFor="sa-crop-image">Or upload a crop photo <small>JPG, PNG, or WebP · up to 1 MB</small></label>
                <input id="sa-crop-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseCropImage} />
                {cropForm.image && <button className="sa-catalog-secondary" type="button" onClick={() => setCropForm({ ...cropForm, image: "" })}>Remove photo</button>}
                <div className="sa-catalog-actions">
                  <button className="sa-catalog-primary" type="submit" disabled={isSavingCatalog || isReadingCropImage}>{isReadingCropImage ? "Reading photo..." : isSavingCatalog ? "Saving..." : editingCropId ? "Save crop" : "Publish crop"}</button>
                  {editingCropId && <button className="sa-catalog-secondary" type="button" onClick={() => { setEditingCropId(null); setCropForm(emptyCropForm); }}>Cancel</button>}
                </div>
              </form>
              <div className="sa-catalog-records">
                {isLoading ? <div className="sa-state">Loading crop records...</div> : crops.length === 0 ? <div className="sa-state">No crop information has been published yet.</div> : (
                  <div className="sa-catalog-crop-grid">
                    {crops.map((crop) => (
                      <article className="sa-catalog-crop-card" key={crop.id}>
                        <img src={crop.image || cropFallback} alt={`${crop.name} crop`} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = cropFallback; }} />
                        <div className="sa-catalog-card-content">
                          <span className="sa-catalog-category">{crop.category}</span>
                          <h3>{crop.name}</h3>
                          <p>{crop.season} · {crop.water} water</p>
                          {crop.description && <p>{crop.description}</p>}
                          {crop.area && <small>{crop.area}</small>}
                          <div className="sa-catalog-actions">
                            <button className="sa-catalog-secondary" type="button" onClick={() => editCrop(crop)}>Edit</button>
                            <button className="sa-catalog-danger" type="button" disabled={isSavingCatalog} onClick={() => removeCrop(crop)}>Delete</button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {section === "Market Prices" && (
          <section className="sa-catalog-section">
            <div className="sa-section-heading">
              <div>
                <h2>Market prices</h2>
                <p>{marketPrices.length} published listings · updates appear on the public Home Page</p>
              </div>
              <button className="sa-refresh" onClick={loadRequests} disabled={isLoading}>
                {isLoading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>
            <form className="sa-catalog-form sa-price-form" onSubmit={saveMarketPrice}>
              <h3>{editingPriceId ? "Edit market price" : "Add a market price"}</h3>
              <label htmlFor="sa-price-crop">Crop</label>
              <input id="sa-price-crop" value={priceForm.crop} onChange={(event) => setPriceForm({ ...priceForm, crop: event.target.value })} maxLength="150" required />
              <label htmlFor="sa-price-market">Market</label>
              <input id="sa-price-market" value={priceForm.market} onChange={(event) => setPriceForm({ ...priceForm, market: event.target.value })} maxLength="150" required />
              <div className="sa-catalog-two-fields">
                <div><label htmlFor="sa-price-value">Price (₹)</label><input id="sa-price-value" type="number" min="1" max="9999999999.99" step="0.01" value={priceForm.price} onChange={(event) => setPriceForm({ ...priceForm, price: event.target.value })} required /></div>
                <div><label htmlFor="sa-price-unit">Unit</label><select id="sa-price-unit" value={priceForm.unit} onChange={(event) => setPriceForm({ ...priceForm, unit: event.target.value })}><option value="quintal">Quintal</option><option value="kg">Kilogram</option><option value="tonne">Tonne</option></select></div>
              </div>
              <div className="sa-catalog-actions">
                <button className="sa-catalog-primary" type="submit" disabled={isSavingCatalog}>{isSavingCatalog ? "Saving..." : editingPriceId ? "Save price" : "Publish price"}</button>
                {editingPriceId && <button className="sa-catalog-secondary" type="button" onClick={() => { setEditingPriceId(null); setPriceForm(emptyPriceForm); }}>Cancel</button>}
              </div>
            </form>
            {isLoading ? <div className="sa-state">Loading market prices...</div> : marketPrices.length === 0 ? <div className="sa-state">No market prices have been published yet.</div> : (
              <div className="sa-market-price-list">
                {marketPrices.map((price) => (
                  <article className="sa-market-price-card" key={price.id}>
                    <span className="sa-market-price-icon">₹</span>
                    <div className="sa-market-price-copy"><strong>{price.crop}</strong><small>{price.market} · per {price.unit}</small><small>Updated {price.updatedAt ? new Date(price.updatedAt).toLocaleString() : "date unavailable"}</small></div>
                    <strong className="sa-market-price-value">{formatCurrency(price.price)}</strong>
                    <div className="sa-catalog-actions">
                      <button className="sa-catalog-secondary" type="button" onClick={() => editMarketPrice(price)}>Edit</button>
                      <button className="sa-catalog-danger" type="button" disabled={isSavingCatalog} onClick={() => removeMarketPrice(price)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {section === "Sub Admin Registration" && <SubAdminRegister />}

        {section === "Feedback" && (
          <section className="sa-request-section">
            <div className="sa-section-heading">
              <div>
                <h2>Feedback</h2>
                <p>{feedback.length} feedback submissions</p>
              </div>
              <button className="sa-refresh" onClick={loadRequests} disabled={isLoading}>
                {isLoading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>
            <label className="sa-search">
              <span>⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search feedback or user..."
                aria-label="Search feedback or user"
              />
            </label>
            {isLoading ? (
              <div className="sa-state">Loading feedback...</div>
            ) : feedback.filter((item) =>
              [item.userName, item.userEmail, item.comment].join(" ").toLowerCase().includes(search.trim().toLowerCase())
            ).length === 0 ? (
              <div className="sa-state">{search ? "No feedback matches your search." : "No feedback submitted yet."}</div>
            ) : (
              <div className="sa-request-list">
                {feedback.filter((item) =>
                  [item.userName, item.userEmail, item.comment].join(" ").toLowerCase().includes(search.trim().toLowerCase())
                ).map((item, index) => (
                  <article className="sa-request-card" key={item.id || item.feedbackId || index}>
                    <div className="sa-request-heading">
                      <div>
                        <h3>{item.userName || "Homesteader user"}</h3>
                        <small>{item.userEmail || "Email not provided"}{item.createdAt ? ` · ${new Date(item.createdAt).toLocaleString()}` : ""}</small>
                      </div>
                      <span className="sa-status approved">{item.rating} / 5</span>
                    </div>
                    <p className="sa-request-message">{item.comment || "No comment provided."}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {(section === "Agency Applications" || section === "Enquiries") && (
          <section className="sa-request-section">
            <div className="sa-section-heading">
              <div>
                <h2>{section}</h2>
                <p>
                  {section === "Agency Applications"
                    ? `${applications.length} agency requests · ${stats.pendingApplications} pending · ${stats.approvedApplications} approved · ${stats.rejectedApplications} rejected`
                    : `${enquiries.length} enquiries received`}
                </p>
              </div>
              <button className="sa-refresh" onClick={loadRequests} disabled={isLoading}>
                {isLoading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>
            <div className="sa-list-controls">
              <label className="sa-search">
                <span>⌕</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${section.toLowerCase()}...`}
                  aria-label={`Search ${section.toLowerCase()}`}
                />
              </label>
              <label className="sa-filter">
                <span>Status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="ALL">All statuses</option>
                  <option value="OPEN">Open</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="REMOVED">Removed</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </label>
              <button className="sa-clear-filter" onClick={() => { setSearch(""); setStatusFilter("ALL"); }}>
                Clear filters
              </button>
            </div>
            {isLoading ? (
              <div className="sa-state">Loading {section.toLowerCase()}...</div>
            ) : filteredItems(section === "Agency Applications" ? applications : enquiries).length === 0 ? (
              <div className="sa-state">
                {search || statusFilter !== "ALL" ? "No records match these filters." : `No ${section.toLowerCase()} found.`}
              </div>
            ) : (
              <div className="sa-request-list">
                {filteredItems(section === "Agency Applications" ? applications : enquiries).map((item) =>
                  renderRequestCard(item, section === "Agency Applications" ? "application" : "enquiry")
                )}
              </div>
            )}
          </section>
        )}
      </main>
      {rejectingApplication && (
        <div className="sa-decision-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setRejectingApplication(null);
        }}>
          <form className="sa-decision-dialog" onSubmit={submitRejection} role="dialog" aria-modal="true" aria-labelledby="sa-rejection-title">
            <h2 id="sa-rejection-title">Reject agency application</h2>
            <p>Add a note explaining why this application is being rejected.</p>
            <label htmlFor="sa-rejection-note">Rejection note</label>
            <textarea
              id="sa-rejection-note"
              value={rejectionNote}
              onChange={(event) => setRejectionNote(event.target.value)}
              rows="4"
              required
              maxLength="1000"
              autoFocus
            />
            <div className="sa-decision-actions">
              <button type="button" className="sa-decision-cancel" onClick={() => setRejectingApplication(null)}>Cancel</button>
              <button type="submit" className="sa-reject" disabled={!rejectionNote.trim() || updatingId !== null}>
                {updatingId !== null ? "Saving..." : "Confirm rejection"}
              </button>
            </div>
          </form>
        </div>
      )}
      {resolvingEnquiry && (
        <div className="sa-decision-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && updatingId === null) setResolvingEnquiry(null);
        }}>
          <form className="sa-decision-dialog" onSubmit={submitResolution} role="dialog" aria-modal="true" aria-labelledby="sa-resolution-title">
            <h2 id="sa-resolution-title">Resolve farmer enquiry</h2>
            <p>Add the response that will be shown to the farmer in their dashboard.</p>
            <label htmlFor="sa-resolution-note">Resolution note</label>
            <textarea
              id="sa-resolution-note"
              value={resolutionNote}
              onChange={(event) => setResolutionNote(event.target.value)}
              rows="4"
              required
              maxLength="2000"
              autoFocus
            />
            <div className="sa-decision-actions">
              <button type="button" className="sa-decision-cancel" onClick={() => setResolvingEnquiry(null)} disabled={updatingId !== null}>Cancel</button>
              <button type="submit" className="sa-accept" disabled={!resolutionNote.trim() || updatingId !== null}>
                {updatingId !== null ? "Saving..." : "Resolve enquiry"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
