import React, {
  createContext,
  useState,
  UseContext,
  useEffect,
  useMemo,
} from "react";
import axios from "axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  //tokeny
  const [authTokens, setAuthTokens] = useState(() =>
    localStorage.getItem("authTokens")
      ? JSON.parse(localStorage.getItem("authTokens"))
      : null,
  );

  const [user, setUser] = useState(() =>
    localStorage.getItem("authTokens") ? "Użytkownik" : null,
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL;

  // FUNKCJE
  const loginUser = async (email, password) => {
    // Logowanie użytkownika, zapisanie tokenów
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/token/`, {
        email,
        password,
      });
      if (response.status === 200) {
        // Jeżeli serwer zwrócił informację, że wszystko jest okej - zapisanie do localstorage tokenów i tymczaswo usera
        setAuthTokens(response.data);
        setUser("Zalogowany user");
        localStorage.setItem("authTokens", JSON.stringify(response.data));
        return true;
      }
    } catch (error) {
      setError("Błąd logowania: " + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (email, username, password) => {
    // Rejestracja użytkownika, zapisanie tokenów
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/register/`, {
        email,
        username,
        password,
      });
      if (response.status === 201) {
        // localstorage
        await loginUser(email, password);
        // Jeżeli rejestracja się powiodła, to automatyczne logowanie użytkownika
      }
    } catch (error) {
      setError("Błąd rejestracji: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = () => {
    // Wylogowanie użytkownika, usunięcie tokenów
    setAuthTokens(null);
    setUser(null);
    localStorage.removeItem("authTokens");
  };

  const contextData = useMemo(
    () => ({
      user,
      authTokens,
      loginUser,
      registerUser,
      logoutUser,
      loading,
      error,
    }),
    [user, authTokens, loading, error],
  );

  return (
    <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  // Hook do używania kontekstu autoryzacji
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth powinno być używane wewnątrz AuthProvider");
  }
  return context;
};
