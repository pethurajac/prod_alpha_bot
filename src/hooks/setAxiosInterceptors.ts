import { AxiosInstance, AxiosError } from "axios";
import { logout } from "../store/slices/authSlice";
import { store } from "../store";

export const setAxiosInterceptors = (api: AxiosInstance) => {
  let isLoggingOut = false;

  // ──────────────── REQUEST ────────────────
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");
      if (token) config.headers.Authorization = `Bearer ${token}`;

      // If FormData → skip JSON transform
      if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
        return config;
      }

      // If plain object → stringify
      if (
        config.data &&
        typeof config.data === "object" &&
        !(config.data instanceof FormData)
      ) {
        config.data = JSON.stringify(config.data);
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  // ──────────────── RESPONSE ────────────────
  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      console.error("❌ Response Error:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });

      if (error.response?.status === 401 && !isLoggingOut) {
        isLoggingOut = true;
        try {
          store.dispatch(logout())
          // 🔥 Remove token → force re-login
          localStorage.removeItem("loggedIn");
          localStorage.removeItem("token");
          localStorage.removeItem("auth");
          // window.location.href="/login";
        } finally {
          isLoggingOut = false;
        }
      }

      return Promise.reject(error);
    }
  );

  return api; // allow chaining
};
