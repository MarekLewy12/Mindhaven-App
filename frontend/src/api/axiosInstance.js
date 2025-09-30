import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor żądania
axiosInstance.interceptors.request.use(
  (config) => {
    const authTokensString = localStorage.getItem("authTokens");
    if (authTokensString) {
      const authTokens = JSON.parse(authTokensString);
      if (authTokens.access) {
        config.headers.Authorization = `Bearer ${authTokens.access}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers["Authorization"] = "Bearer " + token;
          return axiosInstance(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const authTokens = localStorage.getItem("authTokens")
        ? JSON.parse(localStorage.getItem("authTokens"))
        : null;

      if (authTokens?.refresh) {
        try {
          const rs = await axios.post(`${API_URL}/token/refresh/`, {
            refresh: authTokens.refresh,
          });

          const { access } = rs.data;
          const newAuthTokens = { ...authTokens, access };
          localStorage.setItem("authTokens", JSON.stringify(newAuthTokens));

          axiosInstance.defaults.headers.common["Authorization"] =
            "Bearer " + access;
          originalRequest.headers["Authorization"] = "Bearer " + access;

          processQueue(null, access);

          return axiosInstance(originalRequest);
        } catch (_error) {
          processQueue(_error, null);

          localStorage.removeItem("authTokens");
          // Only redirect if not already on login page
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          return Promise.reject(_error);
        } finally {
          isRefreshing = false;
        }
      } else {
        localStorage.removeItem("authTokens");
        // Only redirect if not already on login page
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
