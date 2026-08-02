import axios from "axios";

// Central Axios instance — every feature's api.ts should import this rather
// than creating its own client, so auth headers and interceptors stay in one place.
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api",
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
