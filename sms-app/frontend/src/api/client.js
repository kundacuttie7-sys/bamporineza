/**
 * ES Module | src/api/client.js
 * Configured Axios instance for all API calls to the backend.
 *
 * Complex logic:
 * - Request interceptor: automatically attaches the JWT from localStorage as
 *   "Authorization: Bearer <token>" on every outgoing request.
 * - Response interceptor: on 401 (token expired or invalid), clears localStorage
 *   and redirects to /login without requiring any component to handle it.
 */

import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5555/api" });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sms_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 response, clear session and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("sms_token");
      localStorage.removeItem("sms_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
