import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import axios from "axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authTokens, setAuthTokens] = useState(() =>
    localStorage.getItem("authTokens")
      ? JSON.parse(localStorage.getItem("authTokens"))
      : null
  );

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL;

  const axiosInstance = useMemo(() => {
    const instance = axios.create({
      baseURL: API_URL,
    });

    instance.interceptors.request.use((config) => {
      const tokens = localStorage.getItem("authTokens")
        ? JSON.parse(localStorage.getItem("authTokens"))
        : null;
      if (tokens) {
        config.headers.Authorization = `Bearer ${tokens.access}`;
      }
      return config;
    });

    return instance;
  }, [API_URL]);

  const logoutUser = useCallback(() => {
    setAuthTokens(null);
    setProfile(null);
    localStorage.removeItem("authTokens");
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get("/profile/");
        setProfile(data);
      } catch (e) {
        console.error("Nie udało się pobrać profilu, wylogowywanie.", e);
        logoutUser();
      }
    };

    if (authTokens) {
      fetchProfile();
    }
  }, [authTokens, axiosInstance, logoutUser]);

  const loginUser = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/login/`, {
        email,
        password,
      });
      if (response.status === 200) {
        const tokens = response.data;
        setAuthTokens(tokens);
        localStorage.setItem("authTokens", JSON.stringify(tokens));
        return true;
      }
    } catch (error) {
      setError("Błąd logowania: Sprawdź email i hasło.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (email, username, password, studyConsent) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/register/`, {
        email,
        username,
        password,
        study_consent: studyConsent,
      });
      if (response.status === 201) {
        return await loginUser(email, password);
      }
    } catch (error) {
      setError(
        "Błąd rejestracji: Użytkownik o tym emailu lub nazwie już istnieje."
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  const contextData = useMemo(
    () => ({
      profile,
      authTokens,
      loginUser,
      registerUser,
      logoutUser,
      loading,
      error,
    }),
    [profile, authTokens, loading, error, logoutUser]
  );

  return (
    <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
