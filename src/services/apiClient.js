import axios from "axios";
import { normalizeApiError } from "./apiError.js";
import { store } from "../store/index.js";
import { logout, refreshCredentials } from "../store/slices/authSlice.js";

const baseURL = "http://localhost:8099/api";
const options = {
  baseURL,
  timeout: 60000,
  headers: { Accept: "application/json, application/problem+json" },
};

const apiClient = axios.create(options);
const refreshClient = axios.create(options);
const publicAuthRoutes = new Set([
  "/auth/login", "/auth/register", "/auth/verify-otp", "/auth/resend-otp",
  "/auth/google", "/auth/forgot-password", "/auth/reset-password", "/auth/refresh",
]);

function currentSession() {
  return localStorage.getItem("quickfood_session") ?? localStorage.getItem("quickfood_user");
}

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (config._retry && config._session !== currentSession()) {
    throw new Error("The session has changed");
  }
  if (token && !publicAuthRoutes.has(config.url)) {
    config._session = currentSession();
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

let pendingRefresh;

function resetSession() {
  store.dispatch(logout());
  window.location.assign("/login");
}

async function refreshSession(refreshToken) {
  try {
    const { data } = await refreshClient.post("/auth/refresh", { refreshToken });
    if (!data?.success || !data.data?.token || !data.data?.refreshToken) {
      throw new Error("Could not refresh your session");
    }
    if (localStorage.getItem("refreshToken") !== refreshToken) {
      throw new Error("The session has changed");
    }
    store.dispatch(refreshCredentials(data.data));
  } catch (error) {
    const failure = normalizeApiError(error);
    if ((failure.status === 401 || failure.status === 403)
      && localStorage.getItem("refreshToken") === refreshToken) {
      resetSession();
    }
    throw failure;
  }
}

apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const failure = normalizeApiError(error);
    const request = error.config;
    if (failure.status !== 401 || failure.code !== "AUTH_006" || !request
      || request._retry || publicAuthRoutes.has(request.url) || !request.headers?.get("Authorization")) {
      throw failure;
    }
    if (request._session !== currentSession()) {
      throw failure;
    }

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      resetSession();
      throw failure;
    }

    request._retry = true;
    const currentToken = localStorage.getItem("accessToken");
    if (request.headers.get("Authorization") === `Bearer ${currentToken}`) {
      if (pendingRefresh?.token !== refreshToken) {
        const refresh = { token: refreshToken };
        refresh.promise = refreshSession(refreshToken).finally(() => {
          if (pendingRefresh === refresh) {
            pendingRefresh = undefined;
          }
        });
        pendingRefresh = refresh;
      }
      await pendingRefresh.promise;
    }
    return apiClient(request);
  },
);

export default apiClient;
