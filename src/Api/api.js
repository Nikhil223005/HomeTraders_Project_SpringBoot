
import axios from 'axios';

const BASE_URL = "https://hometraders-project-springboot-1.onrender.com";
 
const API = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const getProperties = () => API.get("/properties");

export const loginUser = (data) => API.post("/auth/login", data);

export default API;
