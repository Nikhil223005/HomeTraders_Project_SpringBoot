import React, { useMemo, useState } from "react";
import { ArrowLeft, BadgeCheck, CreditCard, Download, Landmark, Smartphone } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { registerTraining } from "../Api/api.js";
import upiQrCode from "../assets/upi-qr-code.png";
import "./GrowthPages.css";

const COURSE_FEE = 450;
const SERVICE_FEE = 50;
const TOTAL_FEE = COURSE_FEE + SERVICE_FEE;
const paymentMethods = [
  { id: "UPI", label: "UPI / QR", icon: Smartphone },
  { id: "CARD", label: "Debit / Credit card", icon: CreditCard },
  { id: "NET_BANKING", label: "Net banking", icon: Landmark },
];

const formatCurrency = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(value);

const getTrainingDraft = (locationState) => {
  if (locationState?.draft) return locationState.draft;
  try {
    return JSON.parse(sessionStorage.getItem("homesteaderTrainingApplicationDraft") || "null");
  } catch (error) {
    console.error("Could not read the training application draft.", error);
    return null;
  }
};

const isValidCardNumber = (value) => {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
};

const minExpiryMonth = new Date().toISOString().slice(0, 7);

export default function TrainingPaymentPage() {
  const location = useLocation();
  const draft = useMemo(() => getTrainingDraft(location.state), [location.state]);
  const [method, setMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [bank, setBank] = useState("");
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("homesteaderTrainingApplicationReceipt") || "null");
    } catch (error) {
      console.error("Could not read the training application receipt.", error);
      return null;
    }
  });

  if (!draft?.userId) return <Navigate to="/apply-training" replace />;

  const validateMethod = () => {
    if (method === "UPI" && !/^[\w.-]{2,}@[A-Za-z][\w.-]{1,}$/.test(upiId.trim())) {
      return "Enter a valid UPI ID (for example, name@bank).";
    }
    if (method === "CARD") {
      if (!isValidCardNumber(card.number)) return "Enter a valid card number.";
      if (card.name.trim().length < 2) return "Enter the name on the card.";
      if (!card.expiry || card.expiry < minExpiryMonth) return "Choose a valid, unexpired card date.";
      if (!/^\d{3,4}$/.test(card.cvv)) return "Enter a valid 3 or 4 digit security code.";
    }
    if (method === "NET_BANKING" && !bank) return "Choose your bank to continue.";
    return "";
  };

  const completePayment = async (event) => {
    event.preventDefault();
    const validationError = validateMethod();
    if (validationError) {
      setError(validationError);
      return;
    }

    setPaying(true);
    setError("");
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 900));
      const response = await registerTraining({
        ...draft,
        paymentMethod: method,
      });
      setReceipt(response.data);
      try {
        sessionStorage.setItem("homesteaderTrainingApplicationReceipt", JSON.stringify(response.data));
      } catch (storageError) {
        console.error("Could not preserve the training application receipt in this browser.", storageError);
      }
    } catch (submitError) {
      setError(submitError.message || "The training application could not be submitted. Please retry.");
    } finally {
      setPaying(false);
    }
  };

  const downloadReceipt = () => {
    const applicationId = receipt?.id || receipt?.applicationId || "Pending";
    const content = [
      "Homesteader training application receipt",
      `Confirmation ID: ${applicationId}`,
      `Farmer: ${draft.farmerName}`,
      `Program: ${draft.program}`,
      `Batch date: ${draft.batchDate}`,
      `Amount: ${formatCurrency(receipt?.feeAmount || TOTAL_FEE)}`,
      "Payment: Simulated demo checkout (no real payment collected)",
    ].join("\r\n");
    const file = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `homesteader-training-${applicationId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="growth-page training-payment-page">
      <header className="growth-page-nav">
        <Link to="/" className="growth-brand"><span><CreditCard size={20} /></span>Homesteader</Link>
        {!receipt && <Link to="/apply-training" className="btn btn-outline-success btn-sm"><ArrowLeft size={15} /> Edit application</Link>}
      </header>
      <div className="container py-5">
        {!receipt ? (
          <>
            <div className="growth-page-heading">
              <span className="growth-eyebrow">SECURE DEMO CHECKOUT</span>
              <h1>Review and pay</h1>
              <p>Demo only: no money is moved. Card and UPI details are validated in your browser and are never sent to or stored by Homesteader.</p>
            </div>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <div className="row g-4 align-items-start">
              <div className="col-lg-7">
                <form className="card growth-form-card border-0 shadow-sm" onSubmit={completePayment}>
                  <div className="card-body p-4 p-lg-5">
                    <h2 className="h5 mb-3">Choose a simulated payment method</h2>
                    <div className="growth-payment-methods" role="tablist" aria-label="Payment method">
                      {paymentMethods.map(({ id, label, icon: Icon }) => (
                        <button key={id} type="button" role="tab" aria-selected={method === id} className={`growth-payment-method ${method === id ? "active" : ""}`} onClick={() => { setMethod(id); setError(""); }}>
                          <Icon size={18} /><span>{label}</span>
                        </button>
                      ))}
                    </div>

                    {method === "UPI" && (
                      <div className="growth-payment-fields">
                        <figure className="growth-upi-qr-panel">
                          <img
                            src={upiQrCode}
                            alt="UPI payment QR code"
                            className="growth-demo-qr"
                          />
                          <figcaption className="growth-privacy-note">
                            Scan this QR code using any UPI payment application.
                          </figcaption>
                        </figure>
                        <label className="form-label" htmlFor="demo-upi">UPI ID</label>
                        <input
                          id="demo-upi"
                          className="form-control"
                          value={upiId}
                          onChange={(event) => setUpiId(event.target.value)}
                          placeholder="name@bank"
                          autoComplete="off"
                        />
                      </div>
                    )}

                    {method === "CARD" && (
                      <div className="row g-3 growth-payment-fields">
                        <div className="col-12"><label htmlFor="card-number" className="form-label">Card number</label><input id="card-number" className="form-control" inputMode="numeric" autoComplete="cc-number" maxLength="23" value={card.number} onChange={(event) => setCard({ ...card, number: event.target.value })} placeholder="1234 5678 9012 3456" /></div>
                        <div className="col-12"><label htmlFor="card-name" className="form-label">Name on card</label><input id="card-name" className="form-control" autoComplete="cc-name" maxLength="100" value={card.name} onChange={(event) => setCard({ ...card, name: event.target.value })} /></div>
                        <div className="col-6"><label htmlFor="card-expiry" className="form-label">Expiry</label><input id="card-expiry" type="month" min={minExpiryMonth} className="form-control" autoComplete="cc-exp" value={card.expiry} onChange={(event) => setCard({ ...card, expiry: event.target.value })} /></div>
                        <div className="col-6"><label htmlFor="card-cvv" className="form-label">CVV</label><input id="card-cvv" type="password" inputMode="numeric" autoComplete="cc-csc" maxLength="4" className="form-control" value={card.cvv} onChange={(event) => setCard({ ...card, cvv: event.target.value.replace(/\D/g, "") })} /></div>
                      </div>
                    )}

                    {method === "NET_BANKING" && (
                      <div className="growth-payment-fields">
                        <label htmlFor="bank-select" className="form-label">Select your bank</label>
                        <select id="bank-select" className="form-select" value={bank} onChange={(event) => setBank(event.target.value)}>
                          <option value="">Choose a bank</option>
                          <option>State Bank of India</option>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Other bank</option>
                        </select>
                        <p className="growth-privacy-note mt-3">No bank credentials are requested or collected in this demo checkout.</p>
                      </div>
                    )}

                    <button className="btn btn-success btn-lg w-100 mt-4" type="submit" disabled={paying}>
                      {paying ? <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />Processing demo checkout...</> : `Pay ${formatCurrency(TOTAL_FEE)} and submit application`}
                    </button>
                    <p className="growth-privacy-note text-center mt-3 mb-0">Simulated payment only · no real charge will be made</p>
                  </div>
                </form>
              </div>
              <div className="col-lg-5">
                <aside className="card growth-order-card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <span className="badge text-bg-success mb-3">Training application</span>
                    <h2 className="h5">{draft.program}</h2>
                    <dl className="growth-order-details">
                      <div><dt>Applicant</dt><dd>{draft.farmerName}</dd></div>
                      <div><dt>Phone</dt><dd>{draft.phone}</dd></div>
                      <div><dt>Village / district</dt><dd>{draft.location}</dd></div>
                      <div><dt>Batch date</dt><dd>{draft.batchDate}</dd></div>
                      <div><dt>Farm size</dt><dd>{draft.farmSize} acres</dd></div>
                    </dl>
                    <hr />
                    <div className="growth-fee-row"><span>Training program</span><strong>{formatCurrency(COURSE_FEE)}</strong></div>
                    <div className="growth-fee-row"><span>Application service fee</span><strong>{formatCurrency(SERVICE_FEE)}</strong></div>
                    <div className="growth-fee-row total"><span>Total (INR)</span><strong>{formatCurrency(TOTAL_FEE)}</strong></div>
                  </div>
                </aside>
              </div>
            </div>
          </>
        ) : (
          <section className="growth-success-card card border-0 shadow-sm training-receipt">
            <div className="card-body p-4 p-lg-5">
              <span className="growth-success-icon"><BadgeCheck size={30} /></span>
              <span className="badge text-bg-success mb-2">Demo checkout complete</span>
              <h1>Application submitted</h1>
              <p>Your training application has been saved. This confirmation represents a simulated payment; no actual funds were transferred.</p>
              <div className="growth-receipt-id"><small>CONFIRMATION ID</small><strong>{receipt.id || receipt.applicationId}</strong></div>
              <div className="growth-receipt-summary">
                <div><span>Farmer</span><strong>{draft.farmerName}</strong></div>
                <div><span>Program</span><strong>{draft.program}</strong></div>
                <div><span>Batch</span><strong>{draft.batchDate}</strong></div>
                <div><span>Demo amount</span><strong>{formatCurrency(receipt.feeAmount || TOTAL_FEE)}</strong></div>
                <div><span>Payment status</span><strong>Simulated demo</strong></div>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-4 no-print">
                <button type="button" className="btn btn-success" onClick={downloadReceipt}><Download size={16} /> Download receipt</button>
                <button type="button" className="btn btn-outline-success" onClick={() => window.print()}>Print receipt</button>
                <Link to="/dashboard" className="btn btn-outline-secondary">Farmer dashboard</Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
