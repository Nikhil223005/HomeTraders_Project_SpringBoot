
import "bootstrap/dist/css/bootstrap.min.css";
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import SuperAdminLogin from "./SuperAdminLogin.jsx";
import SuperAdminDashboard from "./SuperAdminDashboard.jsx";
import SubAdminDashboard from "./SubAdminDashboard.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import AgencyLogin from "./AgencyLogin.jsx";
import ApplyAgencyPage from "./pages/ApplyAgencyPage.jsx";
import ApplyTrainingPage from "./pages/ApplyTrainingPage.jsx";
import TrainingPaymentPage from "./pages/TrainingPaymentPage.jsx";
import PasswordResetPage from "./pages/PasswordResetPage.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route
          path="/superadmin-login"
          element={<SuperAdminLogin />}
        />
        <Route
          path="/superadmin-dashboard"
          element={<SuperAdminDashboard />}
        />
        <Route path="/admin" element={<SuperAdminDashboard />} />
        <Route
          path="/subadmin-dashboard"
          element={<SubAdminDashboard />}
        />
        <Route path="/agency-login" element={<AgencyLogin />} />
        <Route path="/apply-agency" element={<ApplyAgencyPage />} />
        <Route path="/apply-training" element={<ApplyTrainingPage />} />
        <Route path="/training-payment" element={<TrainingPaymentPage />} />
        <Route
          path="/dashboard"
          element={<UserDashboard />}
        />
        <Route path="/reset-password" element={<PasswordResetPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
