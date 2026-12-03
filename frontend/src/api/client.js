import axios from "axios";
import { ENV, STORAGE_KEYS } from "@/config/env";

const normalizeError = (error) => {
  if (!error.response) {
    return {
      status: 0,
      message: error.code === "ECONNABORTED"
        ? "Request timed out. Please check if backend services are running."
        : "Network error. Unable to reach the API server.",
      raw: error,
    };
  }

  const { status, data } = error.response;
  const fallbackByStatus = {
    401: "Authentication required or session expired.",
    403: "You are not authorized to perform this action.",
    404: "Requested resource was not found.",
    409: "Conflict with existing record.",
    500: "Internal server error occurred.",
    502: "Upstream microservice is unavailable (502 Bad Gateway).",
  };

  return {
    status,
    message: data?.message || fallbackByStatus[status] || "Request failed.",
    data,
    raw: error,
  };
};

const createClient = ({ baseURL = ENV.API_BASE_URL, tokenKey = null, onUnauthorized = null } = {}) => {
  const client = axios.create({
    baseURL,
    timeout: 10000,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use((config) => {
    if (tokenKey) {
      const token = localStorage.getItem(tokenKey);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const normalized = normalizeError(error);
      if (normalized.status === 401 && tokenKey) {
        localStorage.removeItem(tokenKey);
        if (onUnauthorized) onUnauthorized();
      }
      return Promise.reject(normalized);
    }
  );

  return client;
};

export const publicApi = createClient();

export const customerApi = createClient({
  tokenKey: STORAGE_KEYS.CUSTOMER_TOKEN,
  onUnauthorized: () => {
    localStorage.removeItem(STORAGE_KEYS.CUSTOMER_INFO);
    window.dispatchEvent(new CustomEvent("zomato:customer-unauthorized"));
  },
});

export const riderApi = createClient({
  tokenKey: STORAGE_KEYS.RIDER_TOKEN,
  onUnauthorized: () => {
    localStorage.removeItem(STORAGE_KEYS.RIDER_INFO);
    window.dispatchEvent(new CustomEvent("zomato:rider-unauthorized"));
  },
});
