import axios from "axios";
import { json } from "react-router-dom";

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

// TODO: logika odświeżania tokenu kiedy niebawem wygaśnie...

export default axiosInstance;