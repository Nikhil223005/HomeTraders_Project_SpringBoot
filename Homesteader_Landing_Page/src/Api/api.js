const configuredApiUrl = import.meta.env.DEV
  ? (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/+$/, "")
  : "";
const API_BASE_URL = configuredApiUrl.endsWith("/api")
  ? configuredApiUrl
  : `${configuredApiUrl}/api`;
const request = async (path, { method = "GET", data, credentials = "omit" } = {}) => {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials,
      ...(data === undefined ? {} : { headers: { "Content-Type": "application/json" } }),
      ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    });
  } catch (cause) {
    const error = new Error(
      `ERR_CONNECTION_REFUSED: Could not reach the Spring Boot API at ${API_BASE_URL}. Check that it is running and that its CORS configuration allows this frontend origin.`
    );
    error.code = "ERR_CONNECTION_REFUSED";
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
    const error = new Error(
      responseData?.message ||
        responseData?.detail ||
        (typeof responseData === "string" && responseData) ||
        `Request failed (${response.status}).`
    );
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
export const requestUserPasswordReset = (email) =>
  post("/user/forgot-password", { email });
export const resetUserPassword = (token, password, confirmPassword) =>
  post("/user/reset-password", { token, password, confirmPassword });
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
