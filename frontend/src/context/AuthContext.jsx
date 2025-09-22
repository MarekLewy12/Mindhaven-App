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
import { useNotification } from "./NotificationContext";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authTokens, setAuthTokens] = useState(() =>
    localStorage.getItem("authTokens")
      ? JSON.parse(localStorage.getItem("authTokens"))
      : null,
  );

  const { addNotification } = useNotification();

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

  const fetchProfileAndStatus = useCallback(async () => {
    if (!authTokens) return;
    try {
      // dane profilu
      const profileResponse = await axiosInstance.get("/profile/");
      const profileData = profileResponse.data;
      setProfile(profileData);
      setVariantType(profileData?.variant_type || null);
      setAiSupportEnabled(
        typeof profileData?.ai_support_default_enabled === "boolean"
          ? profileData.ai_support_default_enabled
          : true,
      );
      setWelcomePanelSeen(profileData.has_seen_welcome_panel);

      // status onboardingu
      const onboardingResponse = await getOnboardingStatus();
      const completed =
        typeof onboardingResponse.data?.onboarding_completed === "boolean"
          ? onboardingResponse.data.onboarding_completed
          : !!onboardingResponse.data?.onboardingCompleted;
      setOnboardingCompleted(completed);

      return { profile: profileData, onboardingCompleted: completed };
    } catch (e) {
      addNotification(
        "Nie udało się pobrać danych użytkownika. Zaloguj się ponownie.",
        "error",
      );
      logoutUser();
      return null;
    }
  }, [addNotification, authTokens, logoutUser]);

  useEffect(() => {
    fetchProfileAndStatus();
  }, [fetchProfileAndStatus]);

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
        addNotification("Zalogowano pomyślnie!", "success");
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
    avatarId = null,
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
        "Błąd rejestracji: Użytkownik o tym emailu lub nazwie już istnieje.",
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
          setProfile((prev) =>
            prev ? { ...prev, ai_support_default_enabled: enabled } : prev,
          );
          return true;
        } catch (e) {
          addNotification(
            "Nie udało się zapisać preferencji AI. Spróbuj ponownie później.",
            "error",
          );
          return false;
        }
      },
      refreshOnboardingStatus: async () => {
        const data = await fetchProfileAndStatus();
        return data ? data.onboardingCompleted : null;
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
      fetchProfileAndStatus,
      addNotification,
    ],
  );

  return (
    <AuthContext.Provider value={contextData}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
