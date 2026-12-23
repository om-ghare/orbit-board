import axios from "axios";

const apiBaseUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : null);

if (!apiBaseUrl) {
  throw new Error("Set VITE_API_URL to the deployed API base URL.");
}

const api = axios.create({
  baseURL: apiBaseUrl,
});

export default api;
