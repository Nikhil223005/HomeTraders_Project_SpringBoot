import React, { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
    Activity, ArrowDownRight, ArrowUpRight, BookOpen, Check, ChevronRight, KeyRound,
    CircleHelp, CloudSun, FileText, FlaskConical, GraduationCap, LayoutDashboard, Leaf,
    LogOut, Menu, MessageSquareText, Plus, Search, Sprout, Star, Trash2,
    TrendingUp, X,
} from "lucide-react";
import {
    createCrop,
    createMarketPrice,
    deleteCrop,
    deleteMarketPrice,
    getAdminFeedback,
    getAdminEnquiries,
    getAdminSession,
    getAgencyApplications,
    getAgencySession,
    getAgencySoilTests,
    getAgencyTrainingApplications,
    logoutAgency,
    getFertilizers,
    getCrops,
    getMarketPrices,
    updateMarketPrice,
    updateCrop,
    updateAgencyTrainingStatus,
    updateSoilTestResults,
    createFertilizer,
    updateFertilizer,
    deleteFertilizer,
    changeStaffPassword,
} from "./Api/api.js";
import "./SubAdminDashboard.css";
import "./AgencyWorkspace.css";

const guidanceItems = [
    { category: "Crop care", title: "Protecting young crops from heavy rain", description: "Keep field drains clear, avoid working saturated soil, and inspect roots for standing water after rainfall.", read: "4 min read", icon: CloudSun },
    { category: "Soil health", title: "Build healthier soil with crop rotation", description: "Rotate cereal crops with legumes to support soil structure and maintain balanced nutrient levels.", read: "6 min read", icon: Sprout },
    { category: "Pest management", title: "A practical integrated pest-management checklist", description: "Scout fields weekly, identify pests before treatment, and prefer targeted, locally approved controls.", read: "5 min read", icon: FlaskConical },
];
const navigation = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "crops", label: "Agriculture info", icon: Leaf },
    { id: "prices", label: "Market prices", icon: TrendingUp },
    { id: "guidance", label: "Guidance", icon: BookOpen },
    { id: "enquiries", label: "Enquiries", icon: MessageSquareText },
    { id: "applications", label: "Agency applications", icon: FileText },
    { id: "feedback", label: "Feedback", icon: Star },
    { id: "settings", label: "Change password", icon: KeyRound },
];
const agencyNavigation = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "training", label: "Training applications", icon: GraduationCap },
    { id: "soil", label: "Soil test results", icon: FlaskConical },
    { id: "fertilizer", label: "Fertilizer guidance", icon: Leaf },
];

const readProfile = (key) => {
    try {
        const saved = sessionStorage.getItem(key);
        const parsed = saved ? JSON.parse(saved) : null;
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
        console.error(`Could not read ${key} profile.`, error);
        return {};
    }
};
const emptyCropForm = { name: "", category: "Cereals", season: "Kharif", water: "Moderate", area: "", description: "", image: "" };
const emptyPriceForm = { crop: "", market: "", price: "", unit: "quintal" };
const emptyFertilizerForm = {
    crop: "", product: "", type: "", npkRatio: "", dosage: "", applicationStage: "", usage: "", season: "", precautions: "", image: "",
    cropMr: "", productMr: "", typeMr: "", npkRatioMr: "", dosageMr: "", applicationStageMr: "", usageMr: "", seasonMr: "", precautionsMr: "",
};
const formatCurrency = (value) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2,
}).format(value);
const today = () => new Date().toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
});

export default function SubAdminDashboard() {
    const navigate = useNavigate();
    const [section, setSection] = useState("overview");
    const [search, setSearch] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);
    const [crops, setCrops] = useState([]);
    const [prices, setPrices] = useState([]);
    const [soilReports, setSoilReports] = useState([]);
    const [trainingApplications, setTrainingApplications] = useState([]);
    const [fertilizers, setFertilizers] = useState([]);
    const [applications, setApplications] = useState([]);
    const [enquiries, setEnquiries] = useState([]);
    const [feedback, setFeedback] = useState([]);
    const [remoteError, setRemoteError] = useState("");
    const [remoteLoading, setRemoteLoading] = useState(true);
    const [editingCropId, setEditingCropId] = useState(null);
    const [editingPriceId, setEditingPriceId] = useState(null);
    const [isReadingCropImage, setIsReadingCropImage] = useState(false);
    const [isSavingCrop, setIsSavingCrop] = useState(false);
    const [cropForm, setCropForm] = useState(emptyCropForm);
    const [priceForm, setPriceForm] = useState(emptyPriceForm);
    const [fertilizerForm, setFertilizerForm] = useState(emptyFertilizerForm);
    const [editingFertilizerId, setEditingFertilizerId] = useState(null);
    const [savingSoilId, setSavingSoilId] = useState(null);
    const [notice, setNotice] = useState("");
    const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const agency = useMemo(() => readProfile("agencyProfile"), []);
    const admin = useMemo(() => readProfile("subAdmin"), []);
    const isAgency = Boolean(agency.id);

    useEffect(() => {
        let active = true;
        const loadStaffRecords = async () => {
            setRemoteLoading(true);
            setRemoteError("");
            try {
                if (isAgency) {
                    const session = await getAgencySession();
                    if (String(session.data?.role || "").toUpperCase() !== "AGENCY") {
                        sessionStorage.removeItem("agencyProfile");
                        navigate("/agency-login", { replace: true });
                        return;
                    }
                    const [trainingResult, soilResult, fertilizerResult] = await Promise.allSettled([
                        getAgencyTrainingApplications(), getAgencySoilTests(), getFertilizers(),
                    ]);
                    if (!active) return;
                    if (trainingResult.status === "fulfilled") setTrainingApplications(Array.isArray(trainingResult.value.data) ? trainingResult.value.data : []);
                    if (soilResult.status === "fulfilled") setSoilReports(Array.isArray(soilResult.value.data) ? soilResult.value.data : []);
                    if (fertilizerResult.status === "fulfilled") setFertilizers(Array.isArray(fertilizerResult.value.data) ? fertilizerResult.value.data : []);
                    const failed = [
                        ["training applications", trainingResult],
                        ["soil test requests", soilResult],
                        ["fertilizer guidance", fertilizerResult],
                    ].filter(([, result]) => result.status === "rejected");
                    if (failed.some(([, result]) => [401, 403].includes(result.reason.response?.status))) {
                        sessionStorage.removeItem("agencyProfile");
                        navigate("/agency-login", { replace: true });
                        return;
                    }
                    if (failed.length) setRemoteError(`Could not load ${failed.map(([name]) => name).join(", ")}.`);
                    return;
                }
                const session = await getAdminSession();
                if (!["ADMIN", "SUPER_ADMIN", "SUB_ADMIN"].includes(String(session.data?.role || "").toUpperCase())) {
                    sessionStorage.removeItem("subAdmin");
                    navigate("/superadmin-login", { replace: true });
                    return;
                }

                const [applicationResult, feedbackResult, cropResult, priceResult, enquiryResult] = await Promise.allSettled([
                    getAgencyApplications(),
                    getAdminFeedback(),
                    getCrops(),
                    getMarketPrices(),
                    getAdminEnquiries(),
                ]);
                if (!active) return;

                if (applicationResult.status === "fulfilled") {
                    const body = applicationResult.value.data;
                    setApplications(Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : []);
                }
                if (feedbackResult.status === "fulfilled") {
                    setFeedback(Array.isArray(feedbackResult.value.data) ? feedbackResult.value.data : []);
                }
                if (cropResult.status === "fulfilled") {
                    setCrops(Array.isArray(cropResult.value.data) ? cropResult.value.data : []);
                }
                if (priceResult.status === "fulfilled") {
                    setPrices(Array.isArray(priceResult.value.data) ? priceResult.value.data : []);
                }
                if (enquiryResult.status === "fulfilled") {
                    setEnquiries(Array.isArray(enquiryResult.value.data) ? enquiryResult.value.data : []);
                }

                const failed = [
                    ["agency applications", applicationResult],
                    ["feedback", feedbackResult],
                    ["crop information", cropResult],
                    ["market prices", priceResult],
                    ["enquiries", enquiryResult],
                ].filter(([, result]) => result.status === "rejected");
                if (failed.some(([, result]) => [401, 403].includes(result.reason.response?.status))) {
                    sessionStorage.removeItem("subAdmin");
                    navigate("/superadmin-login", { replace: true });
                    return;
                }
                if (failed.length) {
                    setRemoteError(`Could not load ${failed.map(([name]) => name).join(", ")}.`);
                }
            } catch (loadError) {
                if (!active) return;
                if ([401, 403].includes(loadError.response?.status)) {
                    sessionStorage.removeItem(isAgency ? "agencyProfile" : "subAdmin");
                    navigate(isAgency ? "/agency-login" : "/superadmin-login", { replace: true });
                    return;
                }
                setRemoteError(loadError.message || "Could not load staff records.");
            } finally {
                if (active) setRemoteLoading(false);
            }
        };
        loadStaffRecords();
        return () => { active = false; };
    }, [isAgency, navigate]);

    const visibleNavigation = isAgency ? agencyNavigation : navigation;
    const currentSection = visibleNavigation.find((item) => item.id === section) || visibleNavigation[0];
    const filteredCrops = crops.filter((crop) =>
        [crop.name, crop.category, crop.season, crop.area].join(" ").toLowerCase().includes(search.toLowerCase())
    );
    const filteredPrices = prices.filter((price) =>
        [price.crop, price.market].join(" ").toLowerCase().includes(search.toLowerCase())
    );
    const filteredApplications = applications.filter((application) =>
        [application.aaname, application.aacontact, application.aaemail, application.aaplace, application.aaStatus]
            .join(" ").toLowerCase().includes(search.toLowerCase())
    );
    const filteredFeedback = feedback.filter((item) =>
        [item.userName, item.userEmail, item.comment]
            .join(" ").toLowerCase().includes(search.toLowerCase())
    );
    const filteredEnquiries = enquiries.filter((item) =>
        [item.name, item.farmer, item.userName, item.email, item.userEmail, item.topic, item.message]
            .join(" ").toLowerCase().includes(search.toLowerCase())
    );
    const openEnquiries = enquiries.filter((item) =>
        !["RESOLVED", "CLOSED", "COMPLETED"].includes(String(item.status || "OPEN").toUpperCase())
    ).length;
    const newSoilReports = soilReports.filter((report) => String(report.status).toUpperCase() !== "COMPLETED").length;
    const title = isAgency ? (agency.name || "Agency") : (admin.sname || admin.name || admin.sa_name || "Sub Admin");

    const logout = () => {
        sessionStorage.removeItem(isAgency ? "agencyProfile" : "subAdmin");
        if (isAgency) logoutAgency().catch((error) => console.error("Could not complete agency sign out.", error));
        navigate(isAgency ? "/agency-login" : "/superadmin-login", { replace: true });
    };
    const submitPasswordChange = async (event) => {
        event.preventDefault();
        setRemoteError("");
        setNotice("");
        setIsChangingPassword(true);
        try {
            await changeStaffPassword(passwordForm);
            setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
            setNotice("Your password has been changed.");
        } catch (changeError) {
            setRemoteError(changeError.message || "Could not change your password.");
        } finally {
            setIsChangingPassword(false);
        }
    };
    const chooseSection = (nextSection) => {
        setSection(nextSection);
        setSearch("");
        setMenuOpen(false);
        setNotice("");
    };
    const saveCrop = async (event) => {
        event.preventDefault();
        if (isReadingCropImage) {
            setNotice("Please wait for the crop image to finish loading.");
            return;
        }
        setNotice("");
        setRemoteError("");
        setIsSavingCrop(true);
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
            setNotice("Crop information saved and published.");
        } catch (saveError) {
            setRemoteError(saveError.message || "Could not save crop information.");
        } finally {
            setIsSavingCrop(false);
        }
    };
    const editCrop = (crop) => {
        setCropForm({ ...emptyCropForm, ...crop });
        setEditingCropId(crop.id);
    };
    const chooseCropImage = (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setNotice("Choose a JPG, PNG, or WebP crop image.");
            return;
        }
        if (file.size > 1024 * 1024) {
            setNotice("Crop images must be 1 MB or smaller to save in this browser.");
            return;
        }
        const reader = new FileReader();
        setIsReadingCropImage(true);
        reader.onload = () => {
            if (typeof reader.result !== "string") {
                setNotice("Could not read the selected crop image.");
                setIsReadingCropImage(false);
                return;
            }
            setCropForm((current) => ({ ...current, image: reader.result }));
            setNotice("");
            setIsReadingCropImage(false);
        };
        reader.onerror = () => {
            setNotice("Could not read the selected crop image.");
            setIsReadingCropImage(false);
        };
        reader.readAsDataURL(file);
    };
    const savePrice = async (event) => {
        event.preventDefault();
        setNotice("");
        setRemoteError("");
        const priceRecord = { ...priceForm, price: Number(priceForm.price) };
        try {
            const response = editingPriceId
                ? await updateMarketPrice(editingPriceId, priceRecord)
                : await createMarketPrice(priceRecord);
            const savedPrice = response.data;
            setPrices((current) => editingPriceId
                ? current.map((price) => price.id === editingPriceId ? savedPrice : price)
                : [savedPrice, ...current]);
            setPriceForm(emptyPriceForm);
            setEditingPriceId(null);
            setNotice("Market price saved and published.");
        } catch (saveError) {
            setRemoteError(saveError.message || "Could not save market price.");
        }
    };
    const editPrice = (price) => {
        setPriceForm({ crop: price.crop, market: price.market, price: String(price.price), unit: price.unit });
        setEditingPriceId(price.id);
    };
    const removeMarketPrice = async (price) => {
        if (!window.confirm(`Delete the ${price.crop} price for ${price.market}?`)) return;
        setNotice("");
        setRemoteError("");
        try {
            await deleteMarketPrice(price.id);
            setPrices((current) => current.filter((entry) => entry.id !== price.id));
            if (editingPriceId === price.id) {
                setEditingPriceId(null);
                setPriceForm(emptyPriceForm);
            }
            setNotice("Market price deleted.");
        } catch (deleteError) {
            setRemoteError(deleteError.message || "Could not delete market price.");
        }
    };
    const removeCrop = async (id, name) => {
        if (!window.confirm(`Delete the ${name} crop record?`)) return;
        setNotice("");
        setRemoteError("");
        try {
            await deleteCrop(id);
            setCrops((current) => current.filter((crop) => crop.id !== id));
            setNotice("Crop information deleted.");
        } catch (deleteError) {
            setRemoteError(deleteError.message || "Could not delete crop information.");
        }
    };
    const updateTraining = async (application, status) => {
        setRemoteError("");
        try {
            const response = await updateAgencyTrainingStatus(application.id, status);
            setTrainingApplications((current) => current.map((item) => item.id === application.id ? response.data : item));
            setNotice("Training application updated.");
        } catch (saveError) {
            setRemoteError(saveError.message || "Could not update training application.");
        }
    };
    const saveSoilResults = async (event, report) => {
        event.preventDefault();
        setSavingSoilId(report.id);
        setRemoteError("");
        const values = Object.fromEntries(new FormData(event.currentTarget).entries());
        try {
            const response = await updateSoilTestResults(report.id, values);
            setSoilReports((current) => current.map((item) => item.id === report.id ? response.data : item));
            setNotice("Soil test results were shared with the farmer.");
        } catch (saveError) {
            setRemoteError(saveError.message || "Could not save soil test results.");
        } finally {
            setSavingSoilId(null);
        }
    };
    const saveFertilizer = async (event) => {
        event.preventDefault();
        setRemoteError("");
        try {
            const response = editingFertilizerId
                ? await updateFertilizer(editingFertilizerId, fertilizerForm)
                : await createFertilizer(fertilizerForm);
            setFertilizers((current) => editingFertilizerId
                ? current.map((item) => item.id === editingFertilizerId ? response.data : item)
                : [response.data, ...current]);
            setFertilizerForm(emptyFertilizerForm);
            setEditingFertilizerId(null);
            setNotice("Fertilizer guidance published to the home page.");
        } catch (saveError) {
            setRemoteError(saveError.message || "Could not save fertilizer guidance.");
        }
    };
    const removeFertilizer = async (item) => {
        if (!window.confirm(`Delete ${item.product} guidance for ${item.crop}?`)) return;
        try {
            await deleteFertilizer(item.id);
            setFertilizers((current) => current.filter((entry) => entry.id !== item.id));
            setNotice("Fertilizer guidance removed.");
        } catch (deleteError) {
            setRemoteError(deleteError.message || "Could not delete fertilizer guidance.");
        }
    };
    if (!sessionStorage.getItem(isAgency ? "agencyProfile" : "subAdmin")) {
        return <Navigate to={isAgency ? "/agency-login" : "/superadmin-login"} replace />;
    }

    return (
        <div className="subdash">
            <aside className={`subdash-sidebar ${menuOpen ? "subdash-sidebar-open" : ""}`}>
                <div className="subdash-brand"><span className="subdash-brand-mark"><Sprout size={22} /></span><span>homesteader<span className="subdash-brand-dot">.</span></span></div>
                <div className="subdash-workspace"><span className="subdash-workspace-icon">🌱</span><span><small>WORKSPACE</small><strong>{isAgency ? title : "Farm operations"}</strong></span><ChevronRight size={16} /></div>
                <p className="subdash-nav-label">MANAGE</p>
                <nav className="subdash-nav" aria-label="Sub-admin sections">
                    {visibleNavigation.map(({ id, label, icon: Icon }) => (
                        <button type="button" key={id} onClick={() => chooseSection(id)} className={section === id ? "active" : ""}>
                            <Icon size={18} /><span>{label}</span>
                        </button>
                    ))}
                </nav>
                <div className="subdash-sidebar-bottom">
                    <div className="subdash-help"><CircleHelp size={18} /><span><strong>Need a hand?</strong><small>Check the team guidance</small></span><ChevronRight size={15} /></div>
                    <button type="button" className="subdash-logout" onClick={logout}><LogOut size={18} />Sign out</button>
                </div>
            </aside>

            <div className="subdash-main">
                <header className="subdash-topbar">
                    <button type="button" className="subdash-mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
                    <div className="subdash-breadcrumb">Farm operations <ChevronRight size={15} /> <span>{currentSection.label}</span></div>
                    <div className="subdash-topbar-right"><span className="subdash-today">{today()}</span><div className="subdash-user-avatar">{title.trim().charAt(0).toUpperCase()}</div><div className="subdash-user"><strong>{title}</strong><small>{isAgency ? "Approved Agency" : "Sub Admin"}</small></div></div>
                </header>

                <main className="subdash-content">
                    <div className="subdash-page-heading">
                        <div><p className="subdash-overline">{isAgency ? "AGENCY WORKSPACE" : "FARM OPERATIONS"}</p><h1>{section === "overview" ? `Good day, ${title.split(" ")[0]}` : currentSection.label}</h1><p>{isAgency ? "Manage farmer support and publish trusted agriculture guidance." : section === "overview" ? "Here’s what’s happening across your agriculture workspace." : section === "prices" ? "Keep local market information up to date for farmers." : section === "crops" ? "Maintain the crop and field information shared with farmers." : "Review the latest information submitted by your farming community."}</p></div>
                        <div className="subdash-date-chip"><CloudSun size={18} /><span>Field season</span><strong>Kharif 2026</strong></div>
                    </div>
                    {!isAgency && <div className="subdash-preview-note"><CircleHelp size={15} /><span>Crop information, market prices, agency applications, and user feedback are saved on the server.</span></div>}
                    {notice && <div className="subdash-notice" role="status"><Check size={16} />{notice}<button type="button" aria-label="Dismiss" onClick={() => setNotice("")}><X size={15} /></button></div>}
                    {remoteError && <div className="subdash-notice" role="alert">{remoteError}</div>}

                    {section === "overview" && isAgency && (
                        <>
                            <div className="subdash-stats">
                                <StatCard label="Training applications" value={trainingApplications.length} detail="From registered farmers" icon={GraduationCap} tone="green" />
                                <StatCard label="Soil test requests" value={soilReports.length} detail={`${newSoilReports} need results`} icon={FlaskConical} tone="purple" />
                                <StatCard label="Published guidance" value={fertilizers.length} detail="Visible on the home page" icon={Leaf} tone="blue" />
                            </div>
                            <section className="subdash-panel"><PanelHeading title="Agency workspace" subtitle="Manage requests and publish crop guidance" /><div className="subdash-quick-actions"><QuickAction icon={GraduationCap} label="Review training applications" onClick={() => chooseSection("training")} /><QuickAction icon={FlaskConical} label="Enter soil test results" onClick={() => chooseSection("soil")} /><QuickAction icon={Leaf} label="Manage fertilizer guidance" onClick={() => chooseSection("fertilizer")} /></div></section>
                        </>
                    )}
                    {section === "overview" && !isAgency && (
                        <>
                            <div className="subdash-stats">
                                <StatCard label="Crop information" value={crops.length} detail="Active crop records" icon={Leaf} tone="green" />
                                <StatCard label="Market prices" value={prices.length} detail="Local listings" icon={TrendingUp} tone="blue" />
                                <StatCard label="Open enquiries" value={openEnquiries} detail="For admin review" icon={MessageSquareText} tone="orange" />
                                <StatCard label="Farmer feedback" value={feedback.length} detail="Feedback received" icon={Star} tone="orange" />
                                <StatCard label="Agency applications" value={applications.length} detail="Submitted for review" icon={FileText} tone="purple" />
                            </div>
                            <div className="subdash-overview-grid">
                                <section className="subdash-panel"><PanelHeading title="Latest market prices" subtitle="Local rates, per listed unit" action={() => chooseSection("prices")} actionLabel="View all" /><div className="subdash-mini-list">{prices.slice(0, 4).map((price) => <div className="subdash-mini-row" key={price.id}><span className="subdash-crop-icon"><Leaf size={17} /></span><span className="subdash-mini-name"><strong>{price.crop}</strong><small>{price.market}</small></span><strong className="subdash-mini-price">{formatCurrency(price.price)}</strong><span className={`subdash-trend ${price.trend === "down" ? "down" : ""}`}>{price.trend === "down" ? <ArrowDownRight size={15} /> : price.trend === "up" ? <ArrowUpRight size={15} /> : <Activity size={15} />}</span></div>)}</div></section>
                            </div>
                            <section className="subdash-panel"><PanelHeading title="Quick access" subtitle="Common tasks for your workspace" /><div className="subdash-quick-actions"><QuickAction icon={Leaf} label="Update crop information" onClick={() => chooseSection("crops")} /><QuickAction icon={TrendingUp} label="Add a market price" onClick={() => chooseSection("prices")} /><QuickAction icon={FileText} label="Review agency applications" onClick={() => chooseSection("applications")} /><QuickAction icon={BookOpen} label="Open farmer guidance" onClick={() => chooseSection("guidance")} /></div></section>
                        </>
                    )}

                    {section === "crops" && (
                        <div className="subdash-section-layout">
                            <section className="subdash-panel subdash-form-panel"><PanelHeading title={editingCropId ? "Edit crop information" : "Add agriculture information"} subtitle="Crop and field details" />{renderCropForm(cropForm, setCropForm, saveCrop, editingCropId, chooseCropImage, () => { setEditingCropId(null); setCropForm(emptyCropForm); }, isReadingCropImage, isSavingCrop)}</section>
                            <section className="subdash-panel"><PanelHeading title="Crop directory" subtitle={`${crops.length} crop records`} /><SearchBar value={search} onChange={setSearch} placeholder="Search crops..." /><div className="subdash-crop-grid">{filteredCrops.map((crop) => <article className="subdash-crop-card" key={crop.id}><div className="subdash-crop-card-top">{crop.image ? <img className="subdash-crop-photo" src={crop.image} alt={`${crop.name} crop`} /> : <span className="subdash-crop-icon large"><Leaf size={19} /></span>}<span className="subdash-pill done">{crop.category}</span></div><h3>{crop.name}</h3><div className="subdash-crop-facts"><span><small>Season</small><strong>{crop.season}</strong></span><span><small>Water</small><strong>{crop.water}</strong></span></div><p className="subdash-crop-area">{crop.area || "Field area not specified"}</p>{crop.description && <p>{crop.description}</p>}<div className="subdash-card-actions"><button type="button" onClick={() => editCrop(crop)}>Edit details</button><button type="button" aria-label={`Delete ${crop.name}`} onClick={() => removeCrop(crop.id, crop.name)}><Trash2 size={15} /></button></div></article>)}</div>{filteredCrops.length === 0 && <EmptyState text="No crop records match your search." />}</section>
                        </div>
                    )}

                    {section === "prices" && (
                        <>
                            <section className="subdash-panel subdash-form-panel"><PanelHeading title={editingPriceId ? "Edit market price" : "Add market price"} subtitle="Prices are shown to farmers in your workspace" />{renderPriceForm(priceForm, setPriceForm, savePrice, editingPriceId, () => { setEditingPriceId(null); setPriceForm(emptyPriceForm); })}</section>
                            <section className="subdash-panel"><div className="subdash-table-heading"><PanelHeading title="Market price listings" subtitle={`${prices.length} current listing${prices.length === 1 ? "" : "s"}`} /><SearchBar value={search} onChange={setSearch} placeholder="Search crop or market..." /></div><div className="subdash-table-wrap"><table className="subdash-table"><thead><tr><th>Crop</th><th>Market</th><th>Price</th><th>Unit</th><th>Updated</th><th>Action</th></tr></thead><tbody>{filteredPrices.map((price) => <tr key={price.id}><td><strong>{price.crop}</strong></td><td>{price.market}</td><td className="subdash-price-cell">{formatCurrency(price.price)}</td><td>per {price.unit}</td><td>{price.updatedAt ? new Date(price.updatedAt).toLocaleDateString() : "—"}</td><td><button className="subdash-text-action" type="button" onClick={() => editPrice(price)}>Edit price</button><button className="subdash-text-action subdash-delete-action" type="button" onClick={() => removeMarketPrice(price)}>Delete</button></td></tr>)}</tbody></table>{filteredPrices.length === 0 && <EmptyState text={search ? "No prices match your search." : "No market prices published yet."} />}</div></section>
                        </>
                    )}

                    {section === "guidance" && <div className="subdash-guidance-grid">{guidanceItems.map(({ category, title, description, read, icon: Icon }) => <article className="subdash-panel subdash-guidance-card" key={title}><div className="subdash-guidance-icon"><Icon size={21} /></div><span className="subdash-overline">{category}</span><h2>{title}</h2><p>{description}</p><div className="subdash-guidance-footer"><span>{read}</span><span>Farmer resource</span></div></article>)}</div>}

                    {section === "training" && isAgency && (
                        <section className="subdash-panel">
                            <PanelHeading title="Training applications" subtitle={`${trainingApplications.length} farmer applications`} />
                            {remoteLoading ? <EmptyState text="Loading training applications..." /> : (
                                <div className="subdash-enquiry-list">
                                    {trainingApplications.map((item) => (
                                        <article className="subdash-enquiry-card" key={item.id}>
                                            <div className="subdash-enquiry-card-header">
                                                <div><span className="subdash-overline">Training request</span><h3>{item.program || "Agriculture training"}</h3></div>
                                                <span className={`subdash-pill ${item.status === "APPROVED" || item.status === "COMPLETED" ? "done" : "pending"}`}>{item.status}</span>
                                            </div>
                                            <p><strong>Farmer:</strong> {item.userName} · {item.userEmail}</p>
                                            <p><strong>Location:</strong> {item.location || "Not provided"}</p>
                                            {item.message && <p>{item.message}</p>}
                                            <div className="subdash-card-actions">
                                                {item.status === "PENDING" && <><button type="button" onClick={() => updateTraining(item, "APPROVED")}>Approve</button><button type="button" onClick={() => updateTraining(item, "DECLINED")}>Decline</button></>}
                                                {item.status === "APPROVED" && <button type="button" onClick={() => updateTraining(item, "COMPLETED")}>Mark completed</button>}
                                            </div>
                                        </article>
                                    ))}
                                    {trainingApplications.length === 0 && <EmptyState text="No training applications have been submitted yet." />}
                                </div>
                            )}
                        </section>
                    )}

                    {section === "soil" && isAgency && (
                        <section className="subdash-panel">
                            <PanelHeading title="Soil testing requests" subtitle={`${soilReports.length} requests · ${newSoilReports} awaiting results`} />
                            {soilReports.length === 0 && <EmptyState text="No soil test requests have been submitted." />}
                            <div className="subdash-enquiry-list">
                                {soilReports.map((report) => (
                                    <article className="subdash-enquiry-card" key={report.id}>
                                        <div className="subdash-enquiry-card-header">
                                            <div><span className="subdash-overline">Soil test · {report.crop}</span><h3>{report.farmerName || "Farmer"} · {report.location}</h3></div>
                                            <span className={`subdash-pill ${report.status === "COMPLETED" ? "done" : "pending"}`}>{report.status}</span>
                                        </div>
                                        {report.notes && <p>{report.notes}</p>}
                                        {report.status === "COMPLETED" ? (
                                            <p><strong>Result:</strong> pH {report.ph} · N {report.nitrogen} · P {report.phosphorus} · K {report.potassium}<br /><strong>Recommendation:</strong> {report.recommendation}</p>
                                        ) : (
                                            <form className="subdash-soil-result-form" onSubmit={(event) => saveSoilResults(event, report)}>
                                                <label>pH<input name="ph" type="number" min="0" max="14" step="0.1" required /></label>
                                                <label>Nitrogen<select name="nitrogen" required><option value="">Select</option><option>Low</option><option>Medium</option><option>High</option></select></label>
                                                <label>Phosphorus<select name="phosphorus" required><option value="">Select</option><option>Low</option><option>Medium</option><option>High</option></select></label>
                                                <label>Potassium<select name="potassium" required><option value="">Select</option><option>Low</option><option>Medium</option><option>High</option></select></label>
                                                <label className="subdash-full-field">Recommendation<textarea name="recommendation" rows="3" maxLength="2000" required /></label>
                                                <button type="submit" className="subdash-primary-button" disabled={savingSoilId === report.id}><Check size={16} />{savingSoilId === report.id ? "Saving..." : "Publish result to farmer"}</button>
                                            </form>
                                        )}
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}

                    {section === "fertilizer" && isAgency && (
                        <>
                            <section className="subdash-panel subdash-form-panel">
                                <PanelHeading title={editingFertilizerId ? "Edit fertilizer guidance" : "Publish fertilizer guidance"} subtitle="Published records appear on the public home page" />
                                <form className="subdash-edit-form" onSubmit={saveFertilizer}>
                                    <label>Crop<input required value={fertilizerForm.crop} onChange={(event) => setFertilizerForm({ ...fertilizerForm, crop: event.target.value })} /></label>
                                    <label>Product<input required value={fertilizerForm.product} onChange={(event) => setFertilizerForm({ ...fertilizerForm, product: event.target.value })} /></label>
                                    <label>Fertilizer type<input required value={fertilizerForm.type} onChange={(event) => setFertilizerForm({ ...fertilizerForm, type: event.target.value })} placeholder="e.g. Organic" /></label>
                                    <label>NPK ratio<input value={fertilizerForm.npkRatio} onChange={(event) => setFertilizerForm({ ...fertilizerForm, npkRatio: event.target.value })} placeholder="e.g. 10-26-26" /></label>
                                    <label>Dosage<input required value={fertilizerForm.dosage} onChange={(event) => setFertilizerForm({ ...fertilizerForm, dosage: event.target.value })} placeholder="Follow soil test recommendations" /></label>
                                    <label>Season<input value={fertilizerForm.season} onChange={(event) => setFertilizerForm({ ...fertilizerForm, season: event.target.value })} placeholder="Kharif" /></label>
                                    <label>Application stage<input value={fertilizerForm.applicationStage} onChange={(event) => setFertilizerForm({ ...fertilizerForm, applicationStage: event.target.value })} placeholder="e.g. At sowing" /></label>
                                    <label className="subdash-full-field">Fertilizer image URL<input type="url" value={fertilizerForm.image} onChange={(event) => setFertilizerForm({ ...fertilizerForm, image: event.target.value })} placeholder="https://example.com/fertilizer.jpg" /></label>
                                    <label className="subdash-full-field">Usage instructions<textarea required rows="3" maxLength="2000" value={fertilizerForm.usage} onChange={(event) => setFertilizerForm({ ...fertilizerForm, usage: event.target.value })} /></label>
                                    <label className="subdash-full-field">Safety precautions<textarea rows="2" maxLength="1000" value={fertilizerForm.precautions} onChange={(event) => setFertilizerForm({ ...fertilizerForm, precautions: event.target.value })} /></label>
                                    <label>Crop (Marathi)<input value={fertilizerForm.cropMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, cropMr: event.target.value })} /></label>
                                    <label>Product (Marathi)<input value={fertilizerForm.productMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, productMr: event.target.value })} /></label>
                                    <label>Fertilizer type (Marathi)<input value={fertilizerForm.typeMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, typeMr: event.target.value })} /></label>
                                    <label>NPK ratio (Marathi)<input value={fertilizerForm.npkRatioMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, npkRatioMr: event.target.value })} /></label>
                                    <label>Dosage (Marathi)<input value={fertilizerForm.dosageMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, dosageMr: event.target.value })} /></label>
                                    <label>Season (Marathi)<input value={fertilizerForm.seasonMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, seasonMr: event.target.value })} /></label>
                                    <label>Application stage (Marathi)<input value={fertilizerForm.applicationStageMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, applicationStageMr: event.target.value })} /></label>
                                    <label className="subdash-full-field">Usage instructions (Marathi)<textarea rows="3" maxLength="2000" value={fertilizerForm.usageMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, usageMr: event.target.value })} /></label>
                                    <label className="subdash-full-field">Safety precautions (Marathi)<textarea rows="2" maxLength="1000" value={fertilizerForm.precautionsMr} onChange={(event) => setFertilizerForm({ ...fertilizerForm, precautionsMr: event.target.value })} /></label>
                                    <div className="subdash-form-buttons"><button type="submit" className="subdash-primary-button"><Plus size={16} />{editingFertilizerId ? "Save changes" : "Publish guidance"}</button>{editingFertilizerId && <button type="button" className="subdash-secondary-button" onClick={() => { setEditingFertilizerId(null); setFertilizerForm(emptyFertilizerForm); }}>Cancel</button>}</div>
                                </form>
                            </section>
                            <section className="subdash-panel">
                                <PanelHeading title="Published guidance" subtitle="Visible to farmers on Homesteader home" />
                                <div className="subdash-enquiry-list">
                                    {fertilizers.map((item) => <article className="subdash-enquiry-card" key={item.id}>{item.image && <img className="subdash-fertilizer-image" src={item.image} alt={item.product} />}<div className="subdash-enquiry-card-header"><div><span className="subdash-overline">{item.crop} · {item.season || "All seasons"}</span><h3>{item.product}</h3></div><span className="subdash-pill done">{item.type}</span></div>{item.npkRatio && <p><strong>NPK ratio:</strong> {item.npkRatio}</p>}<p><strong>Dosage:</strong> {item.dosage}</p>{item.applicationStage && <p><strong>Application stage:</strong> {item.applicationStage}</p>}<p>{item.usage}</p>{item.precautions && <p><strong>Precautions:</strong> {item.precautions}</p>}<div className="subdash-card-actions"><button type="button" onClick={() => { setFertilizerForm({ ...emptyFertilizerForm, ...item }); setEditingFertilizerId(item.id); }}>Edit</button><button type="button" onClick={() => removeFertilizer(item)}>Delete</button></div></article>)}
                                    {fertilizers.length === 0 && <EmptyState text="No fertilizer guidance has been published." />}
                                </div>
                            </section>
                        </>
                    )}

                    {section === "applications" && (
                        <section className="subdash-panel">
                            <PanelHeading title="Agency applications" subtitle={`${applications.length} applications submitted by agencies`} />
                            <SearchBar value={search} onChange={setSearch} placeholder="Search agency, contact, or location..." />
                            {remoteLoading ? <EmptyState text="Loading agency applications..." /> : (
                                <div className="subdash-enquiry-list">
                                    {filteredApplications.map((item, index) => (
                                        <article className="subdash-enquiry-card" key={item.aaid || item.id || index}>
                                            <div className="subdash-enquiry-card-header">
                                                <div><span className="subdash-overline">Agency application</span><h3>{item.aaname || "Agency"}</h3></div>
                                                <span className={`subdash-pill ${String(item.aaStatus || "PENDING").toLowerCase() === "approved" ? "done" : "pending"}`}>{item.aaStatus || "PENDING"}</span>
                                            </div>
                                            <p><strong>Contact:</strong> {item.aacontact || "Not provided"}</p>
                                            <p><strong>Email:</strong> {item.aaemail || "Not provided"} · <strong>Mobile:</strong> {item.aamobile || "Not provided"}</p>
                                            <p><strong>Service area:</strong> {item.aaplace || "Not provided"}</p>
                                            {item.aanote && <p>{item.aanote}</p>}
                                            {item.aaRejectionNote && <p><strong>Review note:</strong> {item.aaRejectionNote}</p>}
                                        </article>
                                    ))}
                                    {filteredApplications.length === 0 && <EmptyState text={search ? "No applications match your search." : "No agency applications found."} />}
                                </div>
                            )}
                        </section>
                    )}

                    {section === "enquiries" && (
                        <section className="subdash-panel">
                            <PanelHeading title="Farmer enquiries" subtitle={`${openEnquiries} open · ${enquiries.length} total`} />
                            <SearchBar value={search} onChange={setSearch} placeholder="Search farmer, topic, or message..." />
                            {remoteLoading ? <EmptyState text="Loading enquiries..." /> : (
                                <div className="subdash-enquiry-list">
                                    {filteredEnquiries.map((item, index) => {
                                        const status = String(item.status || "OPEN").toUpperCase();
                                        const name = item.name || item.farmer || item.userName || "Homesteader user";
                                        return (
                                            <article className="subdash-enquiry-card" key={item.id || item.enquiryId || index}>
                                                <div className="subdash-enquiry-card-header">
                                                    <div><span className="subdash-overline">{item.topic || "Enquiry"}</span><h3>{name}</h3></div>
                                                    <span className={`subdash-pill ${["RESOLVED", "CLOSED", "COMPLETED"].includes(status) ? "done" : "pending"}`}>{status}</span>
                                                </div>
                                                {(item.email || item.userEmail) && <p><strong>Email:</strong> {item.email || item.userEmail}</p>}
                                                <p>{item.message || "No enquiry message provided."}</p>
                                                {item.reply && <p><strong>Admin response:</strong> {item.reply}</p>}
                                                <div className="subdash-enquiry-card-footer"><span>{item.createdAt ? new Date(item.createdAt).toLocaleString() : "Date unavailable"}</span><small>View only · admin team handles resolution</small></div>
                                            </article>
                                        );
                                    })}
                                    {filteredEnquiries.length === 0 && <EmptyState text={search ? "No enquiries match your search." : "No enquiries have been received yet."} />}
                                </div>
                            )}
                        </section>
                    )}

                    {section === "feedback" && (
                        <section className="subdash-panel">
                            <PanelHeading title="Farmer feedback" subtitle={`${feedback.length} comments from the community`} />
                            <SearchBar value={search} onChange={setSearch} placeholder="Search user or feedback..." />
                            {remoteLoading ? <EmptyState text="Loading feedback..." /> : (
                                <div className="subdash-feedback-list">
                                    {filteredFeedback.map((item, index) => {
                                        const rating = Number(item.rating) || 0;
                                        return (
                                            <article className="subdash-feedback-card" key={item.id || item.feedbackId || index}>
                                                <div className="subdash-feedback-avatar">{(item.userName || "U").charAt(0).toUpperCase()}</div>
                                                <div className="subdash-feedback-content">
                                                    <div className="subdash-feedback-heading">
                                                        <strong>{item.userName || "Homesteader user"}</strong>
                                                        <span>{item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}</span>
                                                    </div>
                                                    {item.userEmail && <small>{item.userEmail}</small>}
                                                    <div className="subdash-stars" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} fill={index < rating ? "currentColor" : "none"} />)}</div>
                                                    <p>{item.comment || "No comment provided."}</p>
                                                </div>
                                            </article>
                                        );
                                    })}
                                    {filteredFeedback.length === 0 && <EmptyState text={search ? "No feedback matches your search." : "No feedback submitted yet."} />}
                                </div>
                            )}
                        </section>
                    )}
                    {section === "settings" && !isAgency && (
                        <section className="subdash-panel">
                            <PanelHeading title="Change password" subtitle="Verify your current password before setting a new one." />
                            <form className="subdash-edit-form" onSubmit={submitPasswordChange}>
                                <label>Current password<input type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} /></label>
                                <label>New password<input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} /></label>
                                <label>Confirm new password<input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} /></label>
                                <div className="subdash-form-buttons"><button type="submit" className="subdash-primary-button" disabled={isChangingPassword}><KeyRound size={16} />{isChangingPassword ? "Changing..." : "Change password"}</button></div>
                            </form>
                        </section>
                    )}
                    <footer className="subdash-footer"><span>© 2026 Homesteader Agriculture Management</span><span><Activity size={14} /> {isAgency ? "Agency updates are published to the farmer workspace" : "Crop, price, and feedback records saved on server"}</span></footer>
                </main>
            </div>
            {menuOpen && <button type="button" className="subdash-mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
        </div>
    );
}

function StatCard({ label, value, detail, icon: Icon, tone }) {
    return <article className="subdash-stat-card"><span className={`subdash-stat-icon ${tone}`}><Icon size={19} /></span><span className="subdash-stat-label">{label}</span><strong className="subdash-stat-value">{value}</strong><span className="subdash-stat-detail">{detail}</span></article>;
}
function PanelHeading({ title, subtitle, action, actionLabel }) {
    return <div className="subdash-panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <button type="button" className="subdash-text-action" onClick={action}>{actionLabel}<ChevronRight size={15} /></button>}</div>;
}
function QuickAction({ icon: Icon, label, onClick }) {
    return <button type="button" className="subdash-quick-action" onClick={onClick}><span><Icon size={18} /></span><strong>{label}</strong><ChevronRight size={16} /></button>;
}
function SearchBar({ value, onChange, placeholder }) {
    return <label className="subdash-search"><Search size={16} /><input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>;
}
function EmptyState({ text }) {
    return <div className="subdash-empty">{text}</div>;
}
function renderCropForm(form, setForm, onSubmit, editingId, onImageChange, onCancel, isReadingImage, isSaving) {
    return <form className="subdash-edit-form" onSubmit={onSubmit}>
        <label>Crop name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Soybean" required /></label>
        <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Cereals</option><option>Vegetables</option><option>Cash crops</option><option>Fruits</option><option>Pulses</option></select></label>
        <label>Growing season<select value={form.season} onChange={(event) => setForm({ ...form, season: event.target.value })}><option>Kharif</option><option>Rabi</option><option>All year</option><option>Zaid</option></select></label>
        <label>Water requirement<select value={form.water} onChange={(event) => setForm({ ...form, water: event.target.value })}><option>Low</option><option>Moderate</option><option>High</option></select></label>
        <label className="subdash-full-field">Field / area<input value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} placeholder="e.g. North fields" /></label>
        <label className="subdash-full-field">Crop details<textarea rows="3" maxLength="2000" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Add useful growing information for farmers" /></label>
        <div className="subdash-full-field">
            <label className="subdash-upload-label" htmlFor="crop-image">Crop image <span>Optional · JPG, PNG or WebP · up to 1 MB</span></label>
            <div className="subdash-image-upload">
                {form.image ? <img src={form.image} alt="Selected crop preview" /> : <span className="subdash-image-placeholder"><Leaf size={22} />{isReadingImage ? "Reading image..." : "No image selected"}</span>}
                <div className="subdash-image-upload-actions">
                    <label className="subdash-secondary-button" htmlFor="crop-image">Choose image</label>
                    {form.image && <button type="button" className="subdash-secondary-button" onClick={() => setForm({ ...form, image: "" })}>Remove image</button>}
                </div>
                <input id="crop-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={onImageChange} />
            </div>
        </div>
        <div className="subdash-form-buttons"><button type="submit" className="subdash-primary-button" disabled={isReadingImage || isSaving}><Check size={16} />{isReadingImage ? "Reading image..." : isSaving ? "Saving..." : editingId ? "Save changes" : "Add crop"}</button>{editingId && <button type="button" className="subdash-secondary-button" onClick={onCancel}>Cancel</button>}</div>
    </form>;
}
function renderPriceForm(form, setForm, onSubmit, editingId, onCancel) {
    return <form className="subdash-inline-form" onSubmit={onSubmit}>
        <label>Crop<input value={form.crop} onChange={(event) => setForm({ ...form, crop: event.target.value })} placeholder="Crop name" required /></label>
        <label>Market<input value={form.market} onChange={(event) => setForm({ ...form, market: event.target.value })} placeholder="Market name" required /></label>
        <label>Price (₹)<input type="number" min="1" step="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="0" required /></label>
        <label>Unit<select value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })}><option value="quintal">Quintal</option><option value="kg">Kilogram</option><option value="tonne">Tonne</option></select></label>
        <button type="submit" className="subdash-primary-button"><Plus size={16} />{editingId ? "Save price" : "Add price"}</button>
        {editingId && <button type="button" className="subdash-secondary-button" onClick={onCancel}>Cancel</button>}
    </form>;
}