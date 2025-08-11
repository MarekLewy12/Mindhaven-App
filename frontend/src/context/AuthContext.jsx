import React, { createContext, useState, UserContext, useEffect } from "react";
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

  const API_URL = process.env.DJANGO_API_URL;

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
        localStorage.setItem("user", JSON.stringify("Zalogowany user"));
      }
    } catch (error) {
      setError("Błąd logowania: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // TODO: Rejestracja użytkownika...
};
