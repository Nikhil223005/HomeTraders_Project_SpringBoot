import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { loginUser, registerUser, requestUserPasswordReset } from "./Api/api.js";
import "./UserAuthModal.css";
import { getUserSession } from "../Api/api.js";
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("oauth") === "success") {
      getUserSession()
        .then((res) => {
          const oauthUser = res.data?.user || res.data;
          if (oauthUser) {
            localStorage.setItem("user", JSON.stringify(oauthUser));
            setUser(oauthUser); // replace with your actual user state setter name
          }
          window.history.replaceState({}, "", "/dashboard");
        })
        .catch((err) => {
          console.error("Could not load Google OAuth session:", err);
        });
    }
  }, []);

const getUserFromResponse = (response) => {
  const body = response?.data;
  const user = body?.user ?? body?.data?.user ?? body?.data ?? body;

  if (!user || typeof user !== "object" || Array.isArray(user)) {
    throw new Error("The server did not return a user profile.");
  }

  return user;
};

const getPasswordStrength = (password) => {
  if (password.length < 8) return 0;

  return [
    true,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
};

export default function UserAuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState("register");
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const firstFieldRef = useRef(null);

  const isRegister = mode === "register";
  const isForgot = mode === "forgot";
  const passwordStrength = getPasswordStrength(form.password);
  const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"];

  const BACKEND_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/+$/, "")
  : "https://hometraders-project-springboot-1.onrender.com";

const handleGoogleLogin = () => {
  window.location.href = `${BACKEND_URL}/oauth2/authorization/google`;
};

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, [mode]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !busy) onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const changeMode = (nextMode) => {
    if (busy || nextMode === mode) return;
    setMode(nextMode);
    setError("");
    setSuccess("");
  };

  const closeModal = () => {
    if (!busy) onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (isForgot) {
      setBusy(true);
      try {
        await requestUserPasswordReset(form.email.trim());
        setSuccess("If an account exists for that email, a password reset link has been sent.");
      } catch (requestError) {
        setError(requestError.message || "Could not request a password reset.");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (isRegister && form.password !== form.confirmPassword) {
      setError("Your passwords do not match. Please check and try again.");
      return;
    }

    setBusy(true);
    try {
      if (isRegister) {
        await registerUser({
            name: form.name.trim(),
            email: form.email.trim(),
            mobile: form.mobile.trim(),
            password: form.password,
            confirmPassword: form.confirmPassword,
          });

        setForm((current) => ({
          ...current,
          password: "",
          confirmPassword: "",
        }));
        setMode("signin");
        setSuccess("Registration successful. Sign in with your email and password.");
        return;
      }

      const response = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });
      const user = getUserFromResponse(response);
      localStorage.setItem("user", JSON.stringify(user));
      onSuccess(user);
    } catch (submitError) {
      console.error("Could not complete user account action.", submitError);
      setError(submitError.message || "Could not complete this action.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="request-modal-backdrop user-auth-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <section
        className="request-modal user-auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-auth-title"
        aria-describedby="user-auth-description"
        aria-busy={busy}
      >
        <aside className="user-auth-aside" aria-label="Homesteader community">
          <div className="user-auth-brand" aria-hidden="true">
            <span className="user-auth-brand-icon"><Leaf size={21} /></span>
            <span>Homesteader</span>
          </div>
          <div className="user-auth-aside-copy">
            <span className="user-auth-aside-kicker">GROW WITH US</span>
            <h2>Rooted in community.<br /><em>Growing together.</em></h2>
            <p>Helpful farming services and a trusted community, all in one place.</p>
          </div>
          <div className="user-auth-aside-foot">
            <ShieldCheck size={17} aria-hidden="true" />
            <span>A trusted space for agriculture</span>
          </div>
        </aside>

        <div className="user-auth-content">
          <button
            type="button"
            className="user-auth-close"
            onClick={closeModal}
            aria-label="Close account dialog"
            disabled={busy}
          >
            <X size={19} />
          </button>

          <div className="user-auth-mobile-brand" aria-hidden="true">
            <span className="user-auth-brand-icon"><Leaf size={20} /></span>
            <span>Homesteader</span>
          </div>

          <header className="user-auth-heading">
            <span className="user-auth-eyebrow">
              {isRegister ? "GET STARTED FOR FREE" : isForgot ? "ACCOUNT RECOVERY" : "WELCOME BACK"}
            </span>
            <h2 id="user-auth-title">
              {isRegister ? "Create your account" : isForgot ? "Reset your password" : "Sign in"}
            </h2>
            <p id="user-auth-description">
              {isRegister
                ? "Join the community and get growing."
                : isForgot
                  ? "We’ll email a secure link if an account matches your address."
                  : "Sign in to pick up where you left off."}
            </p>
          </header>

          {!isForgot && <div className="user-auth-tabs" role="group" aria-label="Choose account action">
            <button
              type="button"
              className={isRegister ? "active" : ""}
              aria-pressed={isRegister}
              onClick={() => changeMode("register")}
              disabled={busy}
            >
              Create account
            </button>
            <button
              type="button"
              className={!isRegister ? "active" : ""}
              aria-pressed={!isRegister}
              onClick={() => changeMode("signin")}
              disabled={busy}
            >
              Sign in
            </button>
          </div>}

          <form className="user-auth-form" onSubmit={submit}>
            <div className="user-auth-fields">
            {isRegister && (
              <>
                <label className="user-auth-field" htmlFor="user-auth-name">
                  Full name
                  <span className="user-auth-input-wrap">
                    <UserRound size={17} aria-hidden="true" />
                    <input
                      ref={firstFieldRef}
                      id="user-auth-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={updateField}
                      required
                      disabled={busy}
                    />
                  </span>
                </label>

                <label className="user-auth-field" htmlFor="user-auth-mobile">
                  Mobile number
                  <span className="user-auth-input-wrap">
                    <Phone size={17} aria-hidden="true" />
                    <input
                      id="user-auth-mobile"
                      name="mobile"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Enter your mobile number"
                      value={form.mobile}
                      onChange={updateField}
                      required
                      disabled={busy}
                    />
                  </span>
                </label>
              </>
            )}

            <label className="user-auth-field" htmlFor="user-auth-email">
              Email address
              <span className="user-auth-input-wrap">
                <Mail size={17} aria-hidden="true" />
                <input
                  ref={isRegister ? undefined : firstFieldRef}
                  id="user-auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={updateField}
                  required
                  disabled={busy}
                />
              </span>
            </label>

            {!isForgot && <label className="user-auth-field" htmlFor="user-auth-password">
              Password
              <span className="user-auth-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  id="user-auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  minLength={isRegister ? 8 : undefined}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                  value={form.password}
                  onChange={updateField}
                  required
                  disabled={busy}
                />
                <button
                  className="user-auth-visibility"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={busy}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>}

            {isRegister && form.password && (
              <div className={`user-auth-strength strength-${passwordStrength}`} aria-live="polite">
                <div className="user-auth-strength-bars" aria-hidden="true">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={passwordStrength >= level ? "filled" : ""}
                    />
                  ))}
                </div>
                <span>Password strength: <b>{strengthLabels[passwordStrength]}</b></span>
              </div>
            )}

            {isRegister && (
              <label className="user-auth-field" htmlFor="user-auth-confirm-password">
                Confirm password
                <span className="user-auth-input-wrap">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <input
                    id="user-auth-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={form.confirmPassword}
                    onChange={updateField}
                    required
                    disabled={busy}
                    aria-invalid={Boolean(
                      form.confirmPassword && form.password !== form.confirmPassword
                    )}
                    aria-describedby={
                      form.confirmPassword && form.password !== form.confirmPassword
                        ? "user-auth-password-match"
                        : undefined
                    }
                  />
                  <button
                    className="user-auth-visibility"
                    type="button"
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    aria-pressed={showConfirmPassword}
                    disabled={busy}
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <span className="user-auth-match-error" id="user-auth-password-match">
                    Passwords do not match.
                  </span>
                )}
              </label>
            )}

            {success && <p className="user-auth-success" role="status">{success}</p>}
            {error && <p className="user-auth-error" role="alert">{error}</p>}
            </div>
            <button className="user-auth-submit" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className="user-auth-spinner" size={18} aria-hidden="true" />
                  {isRegister ? "Creating your account..." : isForgot ? "Sending reset link..." : "Signing you in..."}
                </>
              ) : (
                <>
                  {isRegister ? "Register" : isForgot ? "Send reset link" : "Sign in"}
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="user-auth-recovery-link">
            {isForgot ? (
              <button type="button" onClick={() => changeMode("signin")} disabled={busy}>
                Back to sign in
              </button>
            ) : !isRegister ? (
              <button type="button" onClick={() => changeMode("forgot")} disabled={busy}>
                Forgot password?
              </button>
            ) : null}
          </div>

          <p className="user-auth-reassurance">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Your details are protected and only used to manage your account.</span>
          </p>
        </div>
      </section>
      <div style={{ textAlign: "center", margin: "12px 0", opacity: 0.7 }}>or</div>
<button
  type="button"
  className="btn-google"
  onClick={handleGoogleLogin}
  style={{
    width: "100%",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#1f2937",
    fontWeight: 600,
    cursor: "pointer",
  }}
>
  Continue with Google
</button>

    </div>
    
  );
}
