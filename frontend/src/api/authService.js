import axiosInstance from "./axiosInstance";

/**
 * Wysyła żądanie resetu hasła dla podanego adresu e-mail.
 *
 * @param {string} email - Adres e-mail użytkownika, który chce zresetować hasło.
 * @returns {Promise<import("axios").AxiosResponse>} Odpowiedź z backendu zawierająca wynik żądania resetu hasła.
 */
export const requestPasswordReset = async (email) => {
  return axiosInstance.post("/password-reset/", { email });
};
