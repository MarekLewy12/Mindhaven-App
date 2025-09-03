import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import axiosInstance from "../api/axiosInstance";
import { getOnboardingStatus } from "../api/onboarding";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authTokens, setAuthTokens] = useState(() =>
    localStorage.getItem("authTokens")
      ? JSON.parse(localStorage.getItem("authTokens"))
      : null
  );

  const [profile, setProfile] = useState(null);
  const [variantType, setVariantType] = useState(null);
  const [aiSupportEnabled, setAiSupportEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [onboardingCompleted, setOnboardingCompleted] = useState(null);
  const [welcomePanelSeen, setWelcomePanelSeen] = useState(null);

  const logoutUser = useCallback(() => {
    setAuthTokens(null);
    setProfile(null);
    setOnboardingCompleted(null);
    setWelcomePanelSeen(null);
    localStorage.removeItem("authTokens");
    localStorage.removeItem("welcomePanelSeen");
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get("/profile/");
        setProfile(data);
        setVariantType(data?.variant_type || null);
        setAiSupportEnabled(
          typeof data?.ai_support_default_enabled === "boolean"
            ? data.ai_support_default_enabled
            : true
        );
        setWelcomePanelSeen(data.has_seen_welcome_panel); // czy odwiedził panel?
      } catch (e) {
        console.error("Nie udało się pobrać profilu, wylogowywanie.", e);
        logoutUser();
      }
    };

    const fetchOnboarding = async () => {
      try {
        const { data } = await getOnboardingStatus();
        const completed =
          typeof data?.onboarding_completed === "boolean"
            ? data.onboarding_completed
            : !!data?.onboardingCompleted;
        setOnboardingCompleted(completed);
      } catch (e) {
        // tu działa interceptor
        console.warn("Nie udało się pobrać statusu onboardingu.", e);
        setOnboardingCompleted(null);
      }
    };

    if (authTokens) {
      fetchProfile();
      fetchOnboarding();
    }
  }, [authTokens, logoutUser]);

  const markWelcomeAsSeen = useCallback(() => {
    setWelcomePanelSeen(true);
  }, []);

  const loginUser = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post("/token/", {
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

  const registerUser = async (
    email,
    username,
    password,
    studyConsent,
    avatarId = null
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post("/register/", {
        email,
        username,
        password,
        study_consent: studyConsent,
        avatar_id: avatarId,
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
      variantType,
      aiSupportEnabled,
      authTokens,
      loginUser,
      registerUser,
      logoutUser,
      loading,
      error,
      onboardingCompleted,
      welcomePanelSeen,
      markWelcomeAsSeen,
      updateAiSupportEnabled: async (enabled) => {
        try {
          await axiosInstance.patch("/profile/", {
            ai_support_default_enabled: enabled,
          });
          setAiSupportEnabled(enabled);
          setProfile((prev) => (prev ? { ...prev, ai_support_default_enabled: enabled } : prev));
          return true;
        } catch (e) {
          console.error("Nie udało się zapisać preferencji AI", e);
          return false;
        }
      },
      refreshOnboardingStatus: async () => {
        try {
          const { data } = await getOnboardingStatus();
          const completed =
            typeof data?.onboarding_completed === "boolean"
              ? data.onboarding_completed
              : !!data?.onboardingCompleted;
          setOnboardingCompleted(completed);
          return completed;
        } catch (e) {
          console.warn("Refresh onboardingu nieudany", e);
          setOnboardingCompleted(null);
          return null;
        }
      },
    }),
    [
      profile,
      variantType,
      aiSupportEnabled,
      authTokens,
      loading,
      error,
      logoutUser,
      onboardingCompleted,
      welcomePanelSeen,
      markWelcomeAsSeen,
    ]
  );

  return (
    <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
