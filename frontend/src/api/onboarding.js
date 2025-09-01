// HELPERS
import axiosInstance from "./axiosInstance";

/**
 * Sprawdza status onboardingu zalogowanego użytkownika.
 * @returns {Promise<Object>} Odpowiedź z onboarding_completed, path, variant.
 */
export const getOnboardingStatus = () => {
  return axiosInstance.get("/onboarding/status/");
};

/**
 * Pobiera listę dostępnych ścieżek rozwoju.
 * @returns {Promise<Array<Object>>} Lista ścieżek.
 */
export const getPaths = () => {
  return axiosInstance.get("/onboarding/paths/");
};

/**
 * Wysyła wybraną przez użytkownika ścieżkę na serwer.
 * @param {number} pathId - ID wybranej ścieżki.
 * @returns {Promise<Object>} Potwierdzenie ukończenia onboardingu.
 */
export const selectPath = (pathId) => {
  return axiosInstance.post("/onboarding/select-path/", { path_id: pathId });
};