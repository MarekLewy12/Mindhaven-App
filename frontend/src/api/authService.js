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

/**
 * Potwierdza reset hasła przy użyciu danych otrzymanych z linku resetującego.
 *
 * @param {{uid: string, token: string, new_password1: string, new_password2: string}} data - Dane wymagane do ustawienia nowego hasła.
 * @returns {Promise<import("axios").AxiosResponse>} Odpowiedź z backendu po próbie zmiany hasła.
 */
export const confirmPasswordReset = async (data) => {
  return axiosInstance.post("/password-reset/confirm/", data);
};
