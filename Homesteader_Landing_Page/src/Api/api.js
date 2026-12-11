const defaultApiUrl = import.meta.env.DEV
  ? "http://localhost:8080"
  : "https://hometraders-project-springboot-1.onrender.com";
const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL || defaultApiUrl).replace(/\/+$/, "");
const directApiBaseUrl = configuredApiUrl.endsWith("/api")
  ? configuredApiUrl
  : `${configuredApiUrl}/api`;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? directApiBaseUrl
  : import.meta.env.DEV
    ? directApiBaseUrl
    : "/api";
const request = async (
  path,
  { method = "GET", data, credentials = "include", baseUrl = API_BASE_URL } = {}
) => {
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      credentials,
      ...(data === undefined ? {} : { headers: { "Content-Type": "application/json" } }),
      ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    });
  } catch (cause) {
    const error = new Error(
      `The server is not responding. Check your internet connection and try again.`
    );
    error.code = "ERR_SERVER_UNAVAILABLE";
    error.cause = cause;
    throw error;
  }

  const contentType = response.headers.get("content-type") || "";
  const responseText = await response.text();
  let responseData = responseText;
  if ((contentType.includes("application/json") || contentType.includes("+json")) && responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch (cause) {
      throw new Error("The Spring Boot API returned invalid JSON.", { cause });
    }
  }

  const result = {
    data: responseData,
    status: response.status,
    headers: response.headers,
  };

  if (!response.ok) {
    if ([502, 503, 504].includes(response.status)) {
      const error = new Error("The server is temporarily unavailable. Please try again in a few minutes.");
      error.response = result;
      throw error;
    }
    const isLoginRequest = [
      "/user/login",
      "/superadmin/login",
      "/agency/login",
    ].includes(path);
    const responseMessage =
      responseData?.message ||
      responseData?.detail ||
      (typeof responseData === "string" && !responseData.trimStart().startsWith("<")
        ? responseData
        : "");
    let message = responseMessage;

    if (response.status === 401) {
      message = isLoginRequest
        ? "Invalid email or password. Please check your details and try again."
        : path.endsWith("/password")
          ? "Your current password is incorrect."
          : "Your session has expired. Please sign in again.";
    } else if (response.status >= 500) {
      message = "We couldn't complete your request right now. Please try again later.";
    } else if (!message) {
      message = response.status === 403
        ? "You don't have permission to complete this action."
        : response.status === 400
          ? "Please check your information and try again."
          : "We couldn't complete your request. Please try again.";
    }

    const error = new Error(message);
    error.response = result;
    throw error;
  }
  return result;
};

const get = (path) => request(path);
const post = (path, data) => request(path, { method: "POST", data });
const put = (path, data) => request(path, { method: "PUT", data });
const adminGet = (path) => request(path, { credentials: "include" });
const adminPost = (path, data) =>
  request(path, { method: "POST", data, credentials: "include" });
const adminPatch = (path, data) =>
  request(path, { method: "PATCH", data, credentials: "include" });
const adminPut = (path, data) =>
  request(path, { method: "PUT", data, credentials: "include" });
const adminRemove = (path) =>
  request(path, { method: "DELETE", credentials: "include" });
const trimmedText = (value) => (typeof value === "string" ? value.trim() : "");

export const submitAgencyApplication = (data) =>
  post("/agency", {
    agencyName: trimmedText(data.agencyName),
    contactName: trimmedText(data.contactName),
    email: trimmedText(data.email),
    phone: trimmedText(data.phone),
    serviceArea: trimmedText(data.serviceArea),
    description: trimmedText(data.description),
    registrationNumber: trimmedText(data.registrationNumber),
    expertise: trimmedText(data.expertise),
    documentLink: trimmedText(data.documentLink),
    password: data.password,
  });

export const submitEnquiry = (data) => post("/enquiry", data);
export const getCrops = () => get("/crops");
export const createCrop = (data) => adminPost("/crops", data);
export const updateCrop = (id, data) =>
  adminPut(`/crops/${encodeURIComponent(id)}`, data);
export const deleteCrop = (id) =>
  adminRemove(`/crops/${encodeURIComponent(id)}`);
export const registerTraining = (data) => post("/training", data);
export const getMySoilTests = (userId) =>
  get(`/soil-tests/user/${encodeURIComponent(userId)}`);
export const submitSoilTest = (data) => post("/soil-tests", data);
export const getFertilizers = () => get("/fertilizers");
export const createMarketPrice = (data) => adminPost("/market-prices", data);
export const updateMarketPrice = (id, data) =>
  adminPut(`/market-prices/${encodeURIComponent(id)}`, data);
export const deleteMarketPrice = (id) =>
  adminRemove(`/market-prices/${encodeURIComponent(id)}`);
export const submitFeedback = (userId, rating, comment) =>
  post("/feedback", { userId, rating, comment });
export const getMyFeedback = (userId) =>
  get(`/feedback/user/${encodeURIComponent(userId)}`);
export const registerUser = (data) =>
  post("/saveuser", {
    unmae: data.name.trim(),
    umobile: data.mobile.trim(),
    uemail: data.email.trim(),
    upass: data.password,
    ucpass: data.confirmPassword,
  });
export const loginUser = (data) => post("/user/login", data);
export const getGoogleAuthUrl = () => {
  const authBaseUrl =
    import.meta.env.DEV || import.meta.env.VITE_API_BASE_URL
      ? configuredApiUrl.replace(/\/api$/, "")
      : "";
  return `${authBaseUrl}/oauth2/authorization/google`;
};
export const requestUserPasswordReset = (email) =>
  post("/user/forgot-password", { email });
export const requestStaffPasswordReset = (email, accountType) =>
  post("/auth/forgot-password", { email, accountType });
export const resetUserPassword = (token, password, confirmPassword) =>
  post("/user/reset-password", { token, password, confirmPassword });
export const resetStaffPassword = (token, password, confirmPassword) =>
  post("/auth/reset-password", { token, password, confirmPassword });
export const changeUserPassword = (userId, data) =>
  put(`/user/${encodeURIComponent(userId)}/password`, data);
export const getMarketPrices = () => get("/market-prices");
export const getMyEnquiries = (userId) =>
  get(`/enquiry/user/${encodeURIComponent(userId)}`);
export const getMyTrainings = (userId) =>
  get(`/training/user/${encodeURIComponent(userId)}`);

export const getProperties = () => get("/properties");
export const loginSuperAdmin = (data) => adminPost("/superadmin/login", data);
export const getAdminSession = () => adminGet("/superadmin/getSession");
export const changeStaffPassword = (data) => adminPut("/superadmin/password", data);
export const logoutSuperAdmin = () => adminPost("/superadmin/logout", {});
export const registerSuperAdmin = (data) => adminPost("/superadmin/admins", data);
export const getSubAdmins = () => adminGet("/fetchdata");
export const registerSubAdmin = (data) => adminPost("/saveSub", data);
export const updateSubAdmin = (id, data) => adminPut(`/updateSub/${id}`, data);
export const deleteSubAdmin = (id) => adminRemove(`/deleteSub/${id}`);
export const getAdminEnquiries = () => adminGet("/superadmin/enquiries");
export const getAdminFeedback = () => adminGet("/superadmin/feedback");
export const updateEnquiryStatus = (id, status, reply = "") =>
  adminPatch(`/superadmin/enquiries/${encodeURIComponent(id)}/status`, { status, reply });
export const getAgencyApplications = () => adminGet("/superadmin/checkAppliedAgency");
export const updateAgencyApplicationStatus = (id, status, rejectionNote = "") =>
  adminPatch(`/agency-applications/${encodeURIComponent(id)}/status`, {
    status,
    rejectionNote,
  });
export const deleteApprovedAgency = (id) =>
  adminRemove(`/agency-applications/${encodeURIComponent(id)}/agency`);
export const loginAgency = (data) => adminPost("/agency/login", data);
export const getAgencySession = () => adminGet("/agency/session");
export const logoutAgency = () => adminPost("/agency/logout", {});
export const getAgencyTrainingApplications = () => adminGet("/agency/training-applications");
export const updateAgencyTrainingStatus = (id, status) =>
  adminPatch(`/agency/training-applications/${encodeURIComponent(id)}/status`, { status });
export const getAgencySoilTests = () => adminGet("/agency/soil-tests");
export const updateSoilTestResults = (id, data) =>
  adminPatch(`/agency/soil-tests/${encodeURIComponent(id)}/results`, data);
export const createFertilizer = (data) => adminPost("/fertilizers", data);
export const updateFertilizer = (id, data) =>
  adminPut(`/fertilizers/${encodeURIComponent(id)}`, data);
export const deleteFertilizer = (id) =>
  adminRemove(`/fertilizers/${encodeURIComponent(id)}`);
export const updateUserLanguage = (userId, language) =>
  put(`/user/${encodeURIComponent(userId)}/language`, { language });

export const getUserSession = () =>
  request("/user/session", { credentials: "include" });

export const logoutUser = () =>
  request("/user/logout", { method: "POST", credentials: "include" });
