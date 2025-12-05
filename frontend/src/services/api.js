import axios from "axios";
import authService from "./authService";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // adapte si ton backend a un autre port
});

api.interceptors.request.use((config) => {
  const stored = authService.getStoredAuth();
  if (stored?.token) {
    config.headers.Authorization = `Bearer ${stored.token}`;
  }
  return config;
});

export default api;
