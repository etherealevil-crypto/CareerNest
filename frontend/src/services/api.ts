import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.FRONTEND_VITE_API_URL || "http://localhost:5000/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("careernest_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
