import axios from "axios";
import { shouldEmitUnauthorized } from "@/lib/authSession";
import { getCsrfToken } from "@/lib/csrf";

// Local dev uses backend on localhost:3000.
// Cloudflare Pages: set VITE_API_URL in the dashboard to your backend URL.
const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.PROD ? "" : "http://localhost:3000");

function usesDirectNgrok(baseUrl: string): boolean {
  if (!baseUrl.includes("ngrok")) return false;
  if (typeof window === "undefined") return false;
  try {
    return new URL(baseUrl).origin !== window.location.origin;
  } catch {
    return false;
  }
}

const MUTATING_METHODS = new Set(["post", "put", "patch", "delete"]);

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    ...(usesDirectNgrok(API_BASE_URL)
      ? { "ngrok-skip-browser-warning": "true" }
      : {}),
  },
});

axiosClient.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase();
  if (!method || !MUTATING_METHODS.has(method)) {
    return config;
  }

  const url = config.url ?? "";
  if (url.includes("/auth/login")) {
    return config;
  }

  const csrfToken = getCsrfToken();
  if (csrfToken) {
    config.headers.set("X-CSRF-Token", csrfToken);
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url as string | undefined;
    if (error.response?.status === 401 && shouldEmitUnauthorized(url)) {
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
    return Promise.reject(error);
  },
);
