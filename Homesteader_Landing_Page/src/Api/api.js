const API_BASE_URL = "http://localhost:8080/api";

const request = async (path, { method = "GET", data, credentials = "omit" } = {}) => {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials,
      headers: { "Content-Type": "application/json" },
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
const adminGet = (path) => request(path, { credentials: "include" });
const adminPost = (path, data) =>
  request(path, { method: "POST", data, credentials: "include" });
const adminPatch = (path, data) =>
  request(path, { method: "PATCH", data, credentials: "include" });
const adminPut = (path, data) =>
  request(path, { method: "PUT", data, credentials: "include" });
const adminRemove = (path) =>
  request(path, { method: "DELETE", credentials: "include" });

export const submitAgencyApplication = (data) =>
  post("/agency", {
    aaname: data.agencyName.trim(),
    aacontact: data.contactName.trim(),
    aaemail: data.email.trim(),
    aamobile: data.phone.trim(),
    aaplace: data.serviceArea.trim(),
    aanote: data.description.trim(),
  });

export const submitEnquiry = (data) => post("/enquiry", data);
export const registerTraining = (data) => post("/training", data);
export const registerUser = (data) => post("/user/register", data);
export const loginUser = (data) => post("/user/login", data);
export const getMarketPrices = () => get("/market-prices");
export const getMyEnquiries = (userId) =>
  get(`/enquiry/user/${encodeURIComponent(userId)}`);
export const getMyTrainings = (userId) =>
  get(`/training/user/${encodeURIComponent(userId)}`);

export const getProperties = () => get("/properties");
export const loginSuperAdmin = (data) => adminPost("/superadmin/login", data);
export const getAdminSession = () => adminGet("/superadmin/getSession");
export const logoutSuperAdmin = () => adminPost("/superadmin/logout", {});
export const registerSuperAdmin = (data) => adminPost("/superadmin/admins", data);
export const getSubAdmins = () => adminGet("/fetchdata");
export const registerSubAdmin = (data) => adminPost("/saveSub", data);
export const updateSubAdmin = (id, data) => adminPut(`/updateSub/${id}`, data);
export const deleteSubAdmin = (id) => adminRemove(`/deleteSub/${id}`);
export const getAdminEnquiries = () => adminGet("/superadmin/enquiries");
export const updateEnquiryStatus = (id, status) =>
  adminPatch(`/superadmin/enquiries/${id}/status`, { status });
export const getAgencyApplications = () => adminGet("/superadmin/checkAppliedAgency");
export const updateAgencyApplicationStatus = (id, status, rejectionNote = "") =>
  adminPatch(`/superadmin/agency-applications/${encodeURIComponent(id)}/status`, {
    status,
    rejectionNote,
  });
export const deleteApprovedAgency = (id) =>
  adminRemove(`/superadmin/agency-applications/${encodeURIComponent(id)}/agency`);
