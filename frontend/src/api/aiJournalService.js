import axiosInstance from "./axiosInstance";

/**
 * Tworzy nowy wpis w AI Journal.
 * Wysyła żądanie POST na endpoint `/tools/ai-journal/`.
 *
 * @async
 * @param {string} toolType - Typ narzędzia (np. identyfikator funkcji AI Journal).
 * @param {string} userInput - Treść/wnioski użytkownika przekazywane do AI.
 * @returns {Promise<any>} Zwraca `response.data` z API przy sukcesie.
 * @throws Rzuca błąd dalej po zalogowaniu w konsoli.
 */
export async function createAiJournalEntry(toolType, userInput) {
  try {
    const response = await axiosInstance.post("/tools/ai-journal/", {
      tool_type: toolType,
      user_input: userInput,
    });
    return response.data;
  } catch (error) {
    // Logujemy i propagujemy błąd, aby wyższe warstwy mogły go obsłużyć
    console.error("createAiJournalEntry error:", error);
    throw error;
  }
}

/**
 * Pobiera listę wpisów AI Journal.
 * Wysyła żądanie GET na endpoint `/tools/ai-journal/`.
 *
 * @async
 * @returns {Promise<Array>} Zwraca `response.data.results`.
 * @throws Rzuca błąd dalej po zalogowaniu w konsoli.
 */
export async function getAiJournalEntries() {
  try {
    const response = await axiosInstance.get("/tools/ai-journal/");
    return response.data.results;
  } catch (error) {
    console.error("getAiJournalEntries error:", error);
    throw error;
  }
}
