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
  //tokeny
  const [authTokens, setAuthTokens] = useState(() =>
    localStorage.getItem("authTokens")
      ? JSON.parse(localStorage.getItem("authTokens"))
      : null
  );

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL;

  const axiosInstance = axios.create({
    baseURL: API_URL,
  });

  // interceptor, "szkolenie" dla axios aby zawsze dodawał najświeższe tokeny
  useEffect(() => {
    const requestInterceptor = axiosInstance.interceptors.request.use(
      (config) => {
        // pobranie tokenów
        const tokens = localStorage.getItem("authTokens")
          ? JSON.parse(localStorage.getItem("authTokens"))
          : null;
        if (tokens) {
          config.headers.Authorization = `Bearer ${tokens.access}`; // dodanie tokena do nagłówka
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    return () => {
      axiosInstance.interceptors.request.eject(requestInterceptor);
    };
  }, []);

  // Funkcja do pobierania profilu -> zoptymalizowana poprzez useCallback aby uniknąć niepotrzebnych renderów
  const fetchProfile = useCallback(async () => {
    if (authTokens) {
      try {
        const response = await axiosInstance.get("/profile/");
        if (response.status === 200) {
          setProfile(response.data);
        }
      } catch (error) {
        setError("Błąd pobierania profilu: " + error.message);
        // TODO: Możliwa potrzeba odświeżenia tokenów
        logoutUser();
      }
    }
  }, [authTokens]);

  // Pobranie profilu przy pierwszym renderze
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const loginUser = async (email, password) => {
    // Logowanie użytkownika, zapisanie tokenów
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/login/`, {
        email,
        password,
      });
      if (response.status === 200) {
        // Jeżeli serwer zwrócił informację, że wszystko jest okej - zapisanie do localstorage tokenów i tymczaswo usera
        setAuthTokens(response.data);
        localStorage.setItem("authTokens", JSON.stringify(response.data));

        await fetchProfile();

        return true;
      }
    } catch (error) {
      setError("Błąd logowania: " + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (email, username, password, studyConsent) => {
    // Rejestracja użytkownika, zapisanie tokenów
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/register/`, {
        email,
        username,
        password,
        studyConsent: studyConsent,
      });
      if (response.status === 201) {
        // localstorage
        await loginUser(email, password);
        // Jeżeli rejestracja się powiodła, to automatyczne logowanie użytkownika
        return true;
      }
    } catch (error) {
      setError("Błąd rejestracji: " + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = () => {
    // Wylogowanie użytkownika, usunięcie tokenów
    setAuthTokens(null);
    setProfile(null);
    localStorage.removeItem("authTokens");
  };

  const contextData = useMemo(
    () => ({
      profile,
      setProfile, // aby móc aktualizować profil
      authTokens,
      loginUser,
      registerUser,
      logoutUser,
      loading,
      error,
    }),
    [profile, authTokens, loading, error]
  );

  return (
    <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  // Hook do używania kontekstu autoryzacji
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth powinno być używane wewnątrz AuthProvider");
  }
  return context;
};
