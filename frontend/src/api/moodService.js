import axiosInstance from "./axiosInstance";

/**
 * Pobiera historię nastrojów użytkownika z ostatniego miesiąca
 * @returns {Promise<Array>} Array z objektami {date: "YYYY-MM-DD", mood: "GOOD"}
 */
export async function getMoodHistory() {
  const response = await axiosInstance.get("/analytics/mood-history/");
  return response.data;
}
