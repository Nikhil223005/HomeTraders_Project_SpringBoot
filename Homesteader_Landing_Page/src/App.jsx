
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Sprout,
  Menu,
  X,
  ArrowRight,
  Search,
  Leaf,
  TrendingUp,
  Droplets,
  Sun,
  GraduationCap,
  MessageCircle,
  FlaskConical,
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  Globe2,
  Tractor,
  RefreshCw,
} from "lucide-react";

import { copy, cropData } from "./data.js";
import cropFallback from "./assets/crop-fallback.svg";
import fertilizerBanner from "./assets/fertilizer-guidance.svg";
import useScrollReveal from "./hooks/useScrollReveal.js";
import UserAuthModal from "./UserAuthModal.jsx";
import {
  getCrops,
  getFertilizers,
  getMarketPrices,
  registerTraining as sendTraining,
  submitAgencyApplication,
  submitEnquiry as sendEnquiry,
  updateUserLanguage,
} from "./Api/api.js";
import "./App.css";
import "./RequestForms.css";
import "./AgencyWorkspace.css";
import { Link, useNavigate } from "react-router-dom";

// Service icons
const serviceIcons = [
  TrendingUp,
  FlaskConical,
  Sun,
  MessageCircle,
  GraduationCap,
  Building2,
];

// Crop categories
const categoryKeys = [
  "All",
  "Cereals",
  "Vegetables",
  "Cash crops",
  "Fruits",
  "Pulses",
];

const formatMarketPrice = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
}).format(Number(value));

const fertilizerText = (item, key, language) => {
  const mrValue = item?.[`${key}Mr`];
  if (language === "mr" && mrValue) return mrValue;
  return item?.[key] || "";
};

export default function App() {
  const navigate = useNavigate();
  useScrollReveal();
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem("preferredLanguage");
    try {
      const savedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (savedUser?.language === "mr" || savedUser?.language === "en") {
        return savedUser.language;
      }
    } catch (error) {
      console.error("Could not read the saved language preference.", error);
    }
    return saved === "mr" ? "mr" : "en";
  });
  const t = copy[lang];
  const isMr = lang === "mr";
  const [activeHomeSection, setActiveHomeSection] = useState("home");

  // Navigation settings
  const [menu, setMenu] = useState(false);

  // Crop search and filtering
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [publishedCrops, setPublishedCrops] = useState([]);
  const [cropLoadError, setCropLoadError] = useState("");

  // Market price search
  const [priceQuery, setPriceQuery] = useState("");
  const [marketPrices, setMarketPrices] = useState([]);
  const [marketPriceError, setMarketPriceError] = useState("");
  const [marketPricesLastUpdated, setMarketPricesLastUpdated] = useState(null);
  const [marketRefreshCount, setMarketRefreshCount] = useState(0);
  const [isRefreshingMarket, setIsRefreshingMarket] = useState(false);
  const [fertilizers, setFertilizers] = useState([]);
  const [fertilizerError, setFertilizerError] = useState("");

  // Modal and notification settings
  const [modal, setModal] = useState("");
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch (error) {
      console.error("Could not read the signed-in user.", error);
      return null;
    }
  });
  const [notice, setNotice] = useState("");
  const [requestError, setRequestError] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const noticeTimer = useRef(null);

  useEffect(() => () => {
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
  }, []);

  useEffect(() => {
    const sectionIds = ["home", "services", "crops", "market", "fertilizers", "about"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver((entries) => {
      const currentSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];
      if (currentSection) setActiveHomeSection(currentSection.target.id);
    }, { rootMargin: "-20% 0px -65% 0px", threshold: 0 });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Enquiry form data
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "Crop guidance",
    message: "",
  });
  const [agencyForm, setAgencyForm] = useState({
    agencyName: "",
    contactName: "",
    email: "",
    phone: "",
    serviceArea: "",
    description: "",
    password: "",
  });
  const [trainingForm, setTrainingForm] = useState({
    program: "",
    location: "",
    message: "",
  });

  // Newsletter email
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;
    const loadCrops = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const response = await getCrops();
        if (active && Array.isArray(response.data)) {
          setPublishedCrops(response.data);
          setCropLoadError("");
        }
      } catch (error) {
        if (active) {
          console.error("Could not load published crop information.", error);
          setCropLoadError("New crop information could not be loaded. Please try again later.");
        }
      }
    };
    loadCrops();
    const refreshInterval = window.setInterval(loadCrops, 60000);
    window.addEventListener("focus", loadCrops);
    return () => {
      active = false;
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", loadCrops);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadFertilizers = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const response = await getFertilizers();
        if (active && Array.isArray(response.data)) {
          setFertilizers(response.data);
          setFertilizerError("");
        }
      } catch (error) {
        if (active) {
          console.error("Could not load published fertilizer guidance.", error);
          setFertilizerError("Fertilizer guidance could not be loaded. Please try again later.");
        }
      }
    };
    loadFertilizers();
    const refreshInterval = window.setInterval(loadFertilizers, 60000);
    window.addEventListener("focus", loadFertilizers);
    return () => {
      active = false;
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", loadFertilizers);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadMarketPrices = async () => {
      if (document.visibilityState === "hidden") return;
      setIsRefreshingMarket(true);
      try {
        const response = await getMarketPrices();
        if (active && Array.isArray(response.data)) {
          setMarketPrices(response.data);
          setMarketPriceError("");
          setMarketPricesLastUpdated(new Date());
        }
      } catch (error) {
        if (active) {
          console.error("Could not load published market prices.", error);
          setMarketPriceError("Market prices could not be loaded. Please try again later.");
        }
      } finally {
        if (active) setIsRefreshingMarket(false);
      }
    };
    loadMarketPrices();
    const refreshInterval = window.setInterval(loadMarketPrices, 60000);
    window.addEventListener("focus", loadMarketPrices);
    return () => {
      active = false;
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", loadMarketPrices);
    };
  }, [marketRefreshCount]);

  // Filter crops based on category and search
  const visibleCrops = useMemo(() => {
    const managedByName = new Map(
      publishedCrops.map((crop) => {
        const existingCrop = cropData.find(
          (item) => item.name.toLowerCase() === String(crop.name).toLowerCase()
        );
        const details = [
          crop.description,
          crop.water ? `Water: ${crop.water}` : "",
          crop.area ? `Area: ${crop.area}` : "",
        ].filter(Boolean).join(" · ");
        return [String(crop.name).toLowerCase(), {
          ...existingCrop,
          ...crop,
          type: crop.category,
          image: crop.image || existingCrop?.image || "",
          text: { en: details || "Crop information and seasonal guidance.", mr: details || "Crop information and seasonal guidance." },
        }];
      })
    );
    const staticNames = new Set(cropData.map((crop) => crop.name.toLowerCase()));
    const cropsToShow = [
      ...cropData.map((crop) => managedByName.get(crop.name.toLowerCase()) || crop),
      ...publishedCrops
        .filter((crop) => !staticNames.has(String(crop.name).toLowerCase()))
        .map((crop) => managedByName.get(String(crop.name).toLowerCase())),
    ];

    return cropsToShow.filter((crop) => {
      const matchesCategory =
        category === "All" || crop.type === category;

      const searchableText =
        `${crop.name} ${crop.type} ${crop.season}`.toLowerCase();

      const matchesSearch = searchableText.includes(
        query.toLowerCase()
      );

      return matchesCategory && matchesSearch;
    });
  }, [category, query, publishedCrops]);

  // Filter published market prices
  const visiblePrices = marketPrices.filter((item) => {
    const searchableText =
      `${item.crop} ${item.market}`.toLowerCase();

    return searchableText.includes(priceQuery.toLowerCase());
  });

  // Display a notification
  const notify = (message) => {
    setNotice(message);

    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => {
      setNotice("");
      noticeTimer.current = null;
    }, 4000);
  };

  const selectLanguage = (language) => {
    if (language !== "en" && language !== "mr") return;
    setLang(language);
    localStorage.setItem("preferredLanguage", language);
    const userId = currentUser?.id ?? currentUser?.uid ?? currentUser?.userId;
    if (userId) {
      updateUserLanguage(userId, language).catch((error) =>
        console.error("Could not save the language preference.", error)
      );
    }
    setMenu(false);
  };

  // Submit enquiry
  const submitEnquiry = async (event) => {
    event.preventDefault();
    setRequestError("");
    setIsSubmittingRequest(true);
    try {
      await sendEnquiry({
        ...form,
        userId: currentUser?.id ?? currentUser?.uid ?? currentUser?.userId ?? currentUser?.userID ?? currentUser?.userid ?? currentUser?.user_id,
      });
      setModal("");
      notify(t.enquirySent);
      setForm({ name: "", email: "", topic: "Crop guidance", message: "" });
    } catch (error) {
      setRequestError(
        error.response?.data?.message ||
          (typeof error.response?.data === "string" ? error.response.data : "") ||
          t.requestFailed
      );
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const submitAgencyRequest = async (event) => {
    event.preventDefault();
    setRequestError("");
    setIsSubmittingRequest(true);
    try {
      const response = await submitAgencyApplication(agencyForm);
      if (response.status < 200 || response.status >= 300) {
        throw new Error(t.requestFailed);
      }
      setModal("");
      notify(t.agencyApplicationSent);
      setAgencyForm({
        agencyName: "",
        contactName: "",
        email: "",
        phone: "",
        serviceArea: "",
        description: "",
        password: "",
      });
    } catch (error) {
      setRequestError(
        error.response?.data?.message ||
          (typeof error.response?.data === "string" ? error.response.data : "") ||
          t.requestFailed
      );
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const openAgencyApplication = () => {
    navigate("/apply-agency");
    setMenu(false);
  };

  const openTrainingApplication = () => navigate("/apply-training");

  const submitTrainingRequest = async (event) => {
    event.preventDefault();
    setRequestError("");
    setIsSubmittingRequest(true);
    try {
      await sendTraining({
        ...trainingForm,
        userId: currentUser?.id ?? currentUser?.uid ?? currentUser?.userId ?? currentUser?.userID ?? currentUser?.userid ?? currentUser?.user_id,
        name: currentUser?.name ?? currentUser?.userName ?? currentUser?.username ?? currentUser?.fullName,
        email: currentUser?.email,
      });
      setTrainingForm({ program: "", location: "", message: "" });
      setModal("");
      notify("Training application submitted successfully.");
    } catch (error) {
      setRequestError(
        error.response?.data?.message ||
          (typeof error.response?.data === "string" ? error.response.data : "") ||
          error.message ||
          t.requestFailed
      );
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const openUserRequest = (requestType) => {
    setRequestError("");
    if (!currentUser) {
      setModal("auth");
      return;
    }
    setModal(requestType);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    const preferredLanguage = user.language === "mr" ? "mr" : null;
    if (preferredLanguage) {
      setLang(preferredLanguage);
      localStorage.setItem("preferredLanguage", preferredLanguage);
    }
    localStorage.setItem("user", JSON.stringify(user));
    const userName = user.name ?? user.username ?? user.userName ?? user.fullName ?? "";
    setForm((currentForm) => ({
      ...currentForm,
      name: userName,
      email: user.email,
    }));
    setAgencyForm((currentForm) => ({
      ...currentForm,
      contactName: userName,
      email: user.email,
    }));
    setModal("");
    navigate("/dashboard");
  };

  const openEnquiry = (
    topic = "Crop guidance",
    message = ""
  ) => {
    setForm((currentForm) => ({
      ...currentForm,
      topic,
      message,
    }));
    openUserRequest("enquiry");
  };

  // Update an individual enquiry field
  const updateFormField = (field, value) => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  };

  return (
    <div className={`app ${isMr ? "marathi" : ""}`}>
      {/* Top information bar */}
      <div className="top">
        <div className="wrap top-inner">
          <span>
            <MapPin size={14} />
            {t.audience}
          </span>

          <span>{t.info}</span>
        </div>
      </div>

      {/* Website header and navigation */}
      <header className="header">
        <div className="wrap nav">
          <a href="#home" className="brand">
            <span className="brand-icon">
              <Sprout size={25} />
            </span>

            <span>
              <b>homesteader</b>

              <small>
                {isMr
                  ? "शेतीचा विश्वासू साथी"
                  : "GROW WITH CONFIDENCE"}
              </small>
            </span>
          </a>

          <button
            className="mobile"
            onClick={() => setMenu(!menu)}
            aria-label="Toggle menu"
            aria-expanded={menu}
            aria-controls="home-navigation"
          >
            {menu ? <X /> : <Menu />}
          </button>

          <nav id="home-navigation" className={menu ? "links open" : "links"} aria-label="Main navigation">
            <div className="nav-links">
              {t.nav.map((label, index) => {
                const sections = ["#home", "#services", "#crops", "#market", "#about"];
                const sectionId = sections[index]?.slice(1);
                return (
                  <a
                    key={label}
                    href={sections[index] || "#home"}
                    className={activeHomeSection === sectionId ? "active" : ""}
                    aria-current={activeHomeSection === sectionId ? "location" : undefined}
                    onClick={() => setMenu(false)}
                  >
                    {label}
                  </a>
                );
              })}
              <a
                href="#fertilizers"
                className={activeHomeSection === "fertilizers" ? "active" : ""}
                aria-current={activeHomeSection === "fertilizers" ? "location" : undefined}
                onClick={() => setMenu(false)}
              >
                {isMr ? "खत मार्गदर्शन" : "Fertilizers"}
              </a>
            </div>

            <div className="nav-actions">
              <div className="language-switch" role="group" aria-label="Choose language">
                <Globe2 size={15} aria-hidden="true" />
                <button
                  type="button"
                  className={lang === "en" ? "selected" : ""}
                  aria-pressed={lang === "en"}
                  onClick={() => selectLanguage("en")}
                >
                  English
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  className={lang === "mr" ? "selected" : ""}
                  aria-pressed={lang === "mr"}
                  onClick={() => selectLanguage("mr")}
                >
                  मराठी
                </button>
              </div>
              {currentUser ? (
                <Link to="/dashboard" className="nav-btn" onClick={() => setMenu(false)}>
                  My dashboard
                  <ArrowRight size={15} />
                </Link>
              ) : (
                <button className="nav-btn" type="button" onClick={() => { setMenu(false); openUserRequest(""); }}>
                  Register / sign in
                  <ArrowRight size={15} />
                </button>
              )}
              <details className="portal-menu">
                <summary>{isMr ? "प्रशासक लॉगिन" : "Admin login"}</summary>
                <div className="portal-dropdown">
                  <Link to="/superadmin-login" onClick={() => setMenu(false)}>{isMr ? "प्रशासक लॉगिन" : "Admin sign in"}</Link>
                  <Link to="/agency-login" onClick={() => setMenu(false)}>{isMr ? "संस्था लॉगिन" : "Agency sign in"}</Link>
                </div>
              </details>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero section */}
        <section className="hero" id="home">
          <div className="hero-bg indian-farmer-bg" />
          <div className="hero-shade" />

          <div className="wrap hero-inner">
            <div className="hero-copy">
              <div className="eyebrow light">
                <i />
                {t.tagline}
              </div>

              <h1>
                {t.heroTitle1}
                <br />
                <em>{t.heroTitle2}</em>
              </h1>

              <p>{t.heroText}</p>

              <div className="actions">
                <a className="btn primary" href="#services">
                  {t.explore}
                  <ArrowRight size={17} />
                </a>

                <button
                  className="btn ghost"
                  onClick={() => openEnquiry()}
                >
                  {t.ask}
                  <MessageCircle size={17} />
                </button>
              </div>

              <div className="hero-note">
                <CheckCircle2 size={16} />
                {t.heroNote}
              </div>
            </div>

            <div className="hero-card">
              <span className="card-icon">
                <Sprout />
              </span>

              <div>
                <small>{t.next}</small>
                <b>{t.cardTitle}</b>
                <p>{t.cardText}</p>
              </div>

              <a href="#crops">
                <ArrowRight size={20} />
              </a>
            </div>
          </div>

          <div className="wrap hero-foot">
            <span>{t.audience}</span>
            <i />
            <span>{t.info}</span>
          </div>

          <div className="hero-badge">
            <span>
              <Tractor size={20} />
            </span>

            <div>
              <b>
                {isMr ? "शेतकऱ्यांसाठी" : "Made for farmers"}
              </b>

              <small>
                {isMr
                  ? "माहिती · मार्गदर्शन"
                  : "Information · Guidance"}
              </small>
            </div>
          </div>
        </section>

        {/* Trust and information highlights */}
        <section className="trust scroll-reveal">
          <div className="wrap trust-grid">
            {[
              [Leaf, ...t.trust[0]],
              [TrendingUp, ...t.trust[1]],
              [Droplets, ...t.trust[2]],
              [GraduationCap, ...t.trust[3]],
            ].map(([Icon, title, subtitle]) => (
              <div className="trust-item" key={title}>
                <span>
                  <Icon />
                </span>

                <div>
                  <b>{title}</b>
                  <small>{subtitle}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Services section */}
        <section className="section scroll-reveal" id="services">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="eyebrow">
                  <i />
                  {t.eyebrowServices}
                </div>

                <h2>
                  {t.servicesTitle1}
                  <br />
                  <em>{t.servicesTitle2}</em>
                </h2>
              </div>

              <p>{t.servicesIntro}</p>
            </div>

            <div className="service-grid">
              {t.serviceTitles.map((title, index) => {
                const Icon = serviceIcons[index];

                return (
                  <article className="service-card" key={`service-${index}`}>
                    <span className="service-icon">
                      <Icon />
                    </span>

                    <small className="number">
                      0{index + 1}
                    </small>

                    <h3>
                      {index === 5
                        ? (isMr ? "कृषी संस्थांसाठी भागीदारी" : "Agency partnership")
                        : title}
                    </h3>
                    <p>
                      {index === 5
                        ? (isMr
                          ? "शेतकऱ्यांना प्रशिक्षण, माती परीक्षण आणि पीक मार्गदर्शन देण्यासाठी संस्था अर्ज करू शकतात."
                          : "Agriculture agencies can apply to support farmers with training, soil testing and crop guidance.")
                        : t.serviceTexts[index]}
                    </p>

                    {index === 3 ? (
                      <button
                        className="text-link"
                        onClick={() => openEnquiry()}
                      >
                        {t.exploreFeature}
                        <ArrowRight size={15} />
                      </button>
                    ) : index === 4 ? (
                      <button className="text-link" onClick={openTrainingApplication}>
                        {t.applyTraining}
                        <ArrowRight size={15} />
                      </button>
                    ) : index === 5 ? (
                      <button className="text-link" onClick={openAgencyApplication}>
                        {t.applyAgency}
                        <ArrowRight size={15} />
                      </button>
                    ) : (
                      <a href="#crops">
                        {t.exploreFeature}
                        <ArrowRight size={15} />
                      </a>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="training-application-box">
              <span className="training-application-icon">
                <GraduationCap size={27} />
              </span>
              <div className="training-application-copy">
                <span className="eyebrow">LEARN AND GROW</span>
                <h3>Apply for agriculture training</h3>
                <p>
                  Interested in practical agriculture training? Send an
                  application with your preferred program and location.
                </p>
              </div>
              <button
                type="button"
                className="btn primary"
                onClick={openTrainingApplication}
              >
                Apply for training
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* Crop library section */}
        <section className="section crops-section scroll-reveal" id="crops">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="eyebrow">
                  <i />
                  {t.library}
                </div>

                <h2>
                  {t.cropTitle1}
                  <br />
                  <em>{t.cropTitle2}</em>
                </h2>
              </div>

              <p>{t.cropIntro}</p>
            </div>

            {/* Category filters and search */}
            <div className="tools">
              <div className="tabs">
                {categoryKeys.map((item) => (
                  <button
                    key={item}
                    className={category === item ? "active" : ""}
                    onClick={() => setCategory(item)}
                  >
                    {t.categories[item] || item}
                  </button>
                ))}
              </div>

              <label className="search">
                <Search size={17} />

                <input
                  placeholder={t.searchCrop}
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                />
              </label>
            </div>

            {/* Crop cards */}
            <div className="crop-grid">
              {cropLoadError && <p className="request-error" role="alert">{cropLoadError}</p>}
              {visibleCrops.map((crop) => (
                <article className="crop-card" key={crop.id || crop.name}>
                  <div className="crop-image">
                    <img
                      src={crop.image || cropFallback}
                      alt={`${crop.name} crop`}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = cropFallback;
                      }}
                    />

                    <span>
                      {t.categories[crop.type] || crop.type}
                    </span>

                    <button
                      onClick={() =>
                        openEnquiry(
                          `${crop.name} information`,
                          `I would like to know more about ${crop.name}.`
                        )
                      }
                      aria-label={`${t.askCrop}: ${crop.name}`}
                    >
                      <ArrowRight />
                    </button>
                  </div>

                  <div className="crop-body">
                    <small>
                      {t.season[crop.season] || crop.season} · {t.cropGuide}
                    </small>

                    <h3>{crop.name}</h3>
                    <p>{crop.text?.[lang] || crop.description || ""}</p>

                    <button
                      className="text-link"
                      onClick={() =>
                        openEnquiry(
                          `${crop.name} information`,
                          `I would like to know more about ${crop.name}.`
                        )
                      }
                    >
                      {t.askCrop}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              ))}

              {visibleCrops.length === 0 && (
                <div className="empty">{t.noCrop}</div>
              )}
            </div>

            <p className="disclaimer">{t.cropNote}</p>
          </div>
        </section>

        {/* Market prices section */}
        <section className="market section scroll-reveal" id="market">
          <div className="wrap market-grid">
            <div>
              <div className="eyebrow light">
                <i />
                {t.market}
              </div>

              <h2>
                {t.marketTitle1}
                <br />
                <em>{t.marketTitle2}</em>
              </h2>

              <p>{t.marketIntro}</p>

              <ul>
                {t.marketBullets.map((item) => (
                  <li key={item}>
                    <CheckCircle2 />
                    {item}
                  </li>
                ))}
              </ul>

              <a className="btn light-btn" href="#contact">
                {t.ask}
                <ArrowRight size={16} />
              </a>
            </div>

            <div className="price-panel">
              <div className="price-head">
                <div>
                  <small>{t.priceExplorer}</small>
                  <h3>{t.sampleRecords}</h3>
                  <span className={`market-sync-status ${marketPriceError ? "offline" : marketPricesLastUpdated ? "connected" : "loading"}`}>
                    <i />
                    {marketPriceError
                      ? (marketPricesLastUpdated ? "Showing last published update" : "Unable to connect")
                      : marketPricesLastUpdated
                        ? marketPrices.length
                          ? `Updated ${marketPricesLastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                          : "No published prices yet"
                        : "Connecting to published prices"}
                  </span>
                </div>

                <div className="price-head-actions">
                  <button
                    type="button"
                    className="market-refresh"
                    onClick={() => setMarketRefreshCount((count) => count + 1)}
                    disabled={isRefreshingMarket}
                    aria-label="Refresh market prices"
                  >
                    <RefreshCw size={14} className={isRefreshingMarket ? "is-spinning" : ""} />
                    {isRefreshingMarket ? "Updating" : "Refresh"}
                  </button>
                  <b>{marketPricesLastUpdated && marketPrices.length ? "PUBLISHED" : t.demo}</b>
                </div>
              </div>

              <label className="price-search">
                <Search size={16} />

                <input
                  placeholder={t.searchPrice}
                  value={priceQuery}
                  onChange={(event) =>
                    setPriceQuery(event.target.value)
                  }
                />
              </label>

              <div className="price-row price-labels">
                <span>{t.crop}</span>
                <span>{t.marketName}</span>
                <span>{t.price}</span>
              </div>

              {visiblePrices.map((item) => (
                <div className="price-row" key={item.id}>
                  <b>{item.crop}</b>
                  <span>{item.market}</span>

                  <strong>
                    {formatMarketPrice(item.price)}
                    <small>{item.unit ? `per ${item.unit}` : ""}{item.updatedAt ? ` · ${new Date(item.updatedAt).toLocaleDateString()}` : ""}</small>
                  </strong>
                </div>
              ))}

              {marketPriceError && <p className="empty-price" role="alert">{marketPriceError}</p>}
              {visiblePrices.length === 0 && !marketPriceError && (
                <p className="empty-price">{t.noPrice}</p>
              )}

              <p className="price-disclaimer">
                ⓘ {t.demoOnly}
              </p>
            </div>
          </div>
        </section>

        <section className="section fertilizer-section scroll-reveal" id="fertilizers">
          <div className="wrap">
            <div className="fertilizer-banner">
              <img src={fertilizerBanner} alt="Green crop field and fertilizer guidance illustration" />
              <div><span className="growth-eyebrow">SOIL-FIRST AGRICULTURE</span><h2>Feed the soil.<br /><em>Grow with confidence.</em></h2><p>Verified fertilizer guidance from approved agricultural partners, matched with crop, dose, and application stage.</p></div>
            </div>
            <div className="section-head">
              <div>
                <div className="eyebrow"><i />AGENCY-PUBLISHED GUIDANCE</div>
                <h2>Fertilizer guidance<br /><em>for your crops.</em></h2>
              </div>
              <p>Recommendations are published by approved agricultural agencies. Follow product labels and local agronomist advice.</p>
            </div>
            {fertilizerError && <p className="empty-price" role="alert">{fertilizerError}</p>}
            <div className="fertilizer-card-grid">
              {fertilizers.map((item) => (
                <article className="service-card fertilizer-card" key={item.id}>
                  {item.image && (
                    <img className="fertilizer-product-image" src={item.image} alt={fertilizerText(item, "product", lang) || "Fertilizer"} />
                  )}
                  <span className="service-icon"><Leaf /></span>
                  <p className="fertilizer-crop">{fertilizerText(item, "crop", lang)} · {fertilizerText(item, "season", lang) || (lang === "mr" ? "हंगामी" : "Seasonal")}</p>
                  <h3>{fertilizerText(item, "product", lang)}</h3>
                  <p><strong>{fertilizerText(item, "type", lang)}</strong>{(lang === "mr" ? item.npkRatioMr : item.npkRatio) ? ` · NPK ${lang === "mr" ? item.npkRatioMr : item.npkRatio}` : ""} · {fertilizerText(item, "dosage", lang)}</p>
                  {fertilizerText(item, "applicationStage", lang) && <p><strong>{lang === "mr" ? "वापराचा टप्पा:" : "Application stage:"}</strong> {fertilizerText(item, "applicationStage", lang)}</p>}
                  <p>{fertilizerText(item, "usage", lang)}</p>
                  {fertilizerText(item, "precautions", lang) && <small>{lang === "mr" ? "खबरदारी:" : "Precautions:"} {fertilizerText(item, "precautions", lang)}</small>}
                  <span className="fertilizer-verified-badge"><CheckCircle2 size={14} /> Verified agency · {item.agencyName || "Homesteader partner"}</span>
                </article>
              ))}
              {!fertilizerError && fertilizers.length === 0 && (
                <p className="fertilizer-empty">Verified fertilizer recommendations will appear here when an approved agency publishes them.</p>
              )}
            </div>
          </div>
        </section>

        <section className="section crops-section scroll-reveal" id="about">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="eyebrow">
                  <i />
                  ABOUT HOMESTEADER
                </div>
                <h2>
                  Practical knowledge
                  <br />
                  <em>for every farm.</em>
                </h2>
              </div>
              <p>
                Homesteader brings agriculture information and support together
                in one place, helping farmers explore useful resources, ask
                questions, and discover training opportunities.
              </p>
            </div>

            <div className="service-grid">
              <article className="service-card">
                <span className="service-icon"><Leaf /></span>
                <h3>Useful agriculture information</h3>
                <p>
                  Explore crop guides, seasonal information, and example market
                  prices to support your planning.
                </p>
              </article>
              <article className="service-card">
                <span className="service-icon"><MessageCircle /></span>
                <h3>Support for your questions</h3>
                <p>
                  Send an enquiry to connect with the Homesteader team about
                  farming topics that matter to you.
                </p>
              </article>
              <article className="service-card">
                <span className="service-icon"><GraduationCap /></span>
                <h3>Learning and training</h3>
                <p>
                  Find learning resources and submit a training application to
                  express your interest.
                </p>
              </article>
            </div>
          </div>
        </section>

      </main>

      {modal === "auth" ? (
        <UserAuthModal
          onClose={() => {
            setModal("");
          }}
          onSuccess={handleAuthSuccess}
        />
      ) : modal && (
        <div
          className="request-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal("");
          }}
        >
          <section
            className="request-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-modal-title"
          >
            <button
              type="button"
              className="request-modal-close"
              onClick={() => setModal("")}
              aria-label={t.close}
            >
              <X size={20} />
            </button>
            <h2 id="request-modal-title">
              {modal === "agency"
                ? t.applyAgency
                : modal === "training"
                  ? "Apply for agriculture training"
                  : t.ask}
            </h2>
            <p>
              {modal === "agency"
                ? t.agencyFormIntro
                : modal === "training"
                  ? "Tell us what training you are interested in. Your application will be shared with approved agricultural agencies."
                  : t.enquiryFormIntro}
            </p>

            {modal === "agency" ? (
              <form className="request-form" onSubmit={submitAgencyRequest}>
                <label>
                  {t.agencyName}
                  <input
                    required
                    maxLength="150"
                    value={agencyForm.agencyName}
                    onChange={(event) =>
                      setAgencyForm({ ...agencyForm, agencyName: event.target.value })
                    }
                  />
                </label>
                <label>
                  {t.contactName}
                  <input
                    required
                    maxLength="150"
                    value={agencyForm.contactName}
                    onChange={(event) =>
                      setAgencyForm({ ...agencyForm, contactName: event.target.value })
                    }
                  />
                </label>
                <label>
                  {t.email}
                  <input
                    required
                    type="email"
                    maxLength="254"
                    value={agencyForm.email}
                    onChange={(event) =>
                      setAgencyForm({ ...agencyForm, email: event.target.value })
                    }
                  />
                </label>
                <label>
                  {t.phone}
                  <input
                    required
                    type="tel"
                    maxLength="30"
                    value={agencyForm.phone}
                    onChange={(event) =>
                      setAgencyForm({ ...agencyForm, phone: event.target.value })
                    }
                  />
                </label>
                <label>
                  {t.serviceArea}
                  <input
                    required
                    maxLength="200"
                    value={agencyForm.serviceArea}
                    onChange={(event) =>
                      setAgencyForm({ ...agencyForm, serviceArea: event.target.value })
                    }
                  />
                </label>
                <label>
                  {t.servicesOffered}
                  <textarea
                    required
                    rows="4"
                    maxLength="1000"
                    value={agencyForm.description}
                    onChange={(event) =>
                      setAgencyForm({ ...agencyForm, description: event.target.value })
                    }
                  />
                </label>
                <label>
                  Create password
                  <input
                    required
                    type="password"
                    minLength="8"
                    maxLength="72"
                    autoComplete="new-password"
                    value={agencyForm.password}
                    onChange={(event) =>
                      setAgencyForm({ ...agencyForm, password: event.target.value })
                    }
                  />
                </label>
                <p className="agency-login-prompt">Your dashboard becomes available after admin approval. Already approved? <Link to="/agency-login">Sign in to your agency dashboard</Link>.</p>
                {requestError && <p className="request-error" role="alert">{requestError}</p>}
                <button className="btn primary" type="submit" disabled={isSubmittingRequest}>
                  {isSubmittingRequest ? t.submitting : t.submitApplication}
                </button>
              </form>
            ) : modal === "training" ? (
              <form className="request-form" onSubmit={submitTrainingRequest}>
                <label>
                  Full name
                  <input required value={currentUser?.name || ""} readOnly />
                </label>
                <label>
                  Email address
                  <input required type="email" value={currentUser?.email || ""} readOnly />
                </label>
                <label>
                  Training area or program
                  <input
                    required
                    maxLength="200"
                    value={trainingForm.program}
                    onChange={(event) => setTrainingForm({ ...trainingForm, program: event.target.value })}
                    placeholder="e.g. Organic farming"
                  />
                </label>
                <label>
                  Preferred location
                  <input
                    required
                    maxLength="200"
                    value={trainingForm.location}
                    onChange={(event) => setTrainingForm({ ...trainingForm, location: event.target.value })}
                  />
                </label>
                <label>
                  Additional details
                  <textarea
                    rows="3"
                    maxLength="2000"
                    value={trainingForm.message}
                    onChange={(event) => setTrainingForm({ ...trainingForm, message: event.target.value })}
                  />
                </label>
                {requestError && <p className="request-error" role="alert">{requestError}</p>}
                <button className="btn primary" type="submit" disabled={isSubmittingRequest}>
                  {isSubmittingRequest ? t.submitting : "Submit training application"}
                </button>
              </form>
            ) : (
              <form className="request-form" onSubmit={submitEnquiry}>
                <label>
                  {t.contactName}
                  <input
                    required
                    value={form.name}
                    onChange={(event) => updateFormField("name", event.target.value)}
                  />
                </label>
                <label>
                  {t.email}
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(event) => updateFormField("email", event.target.value)}
                  />
                </label>
                <label>
                  {t.topic}
                  <input
                    required
                    maxLength="150"
                    value={form.topic}
                    onChange={(event) => updateFormField("topic", event.target.value)}
                  />
                </label>
                <label>
                  {t.message}
                  <textarea
                    required
                    rows="4"
                    maxLength="5000"
                    value={form.message}
                    onChange={(event) => updateFormField("message", event.target.value)}
                  />
                </label>
                {requestError && <p className="request-error" role="alert">{requestError}</p>}
                <button className="btn primary" type="submit" disabled={isSubmittingRequest}>
                  {isSubmittingRequest ? t.submitting : t.sendEnquiry}
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {notice && (
        <div className="request-toast" role="status">
          <CheckCircle2 size={21} aria-hidden="true" />
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label={t.close}>
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
