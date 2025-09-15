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

/**
 * Pobiera dane do panelu "Pamięć".
 * GET `/tools/ai-journal/memory/?current_id=...`
 *
 * @param {number|string|null} currentId - ID bieżącej sesji (opcjonalnie)
 */
export async function getAiJournalMemory(currentId = null) {
  try {
    const params = currentId ? { current_id: currentId } : undefined;
    const response = await axiosInstance.get("/tools/ai-journal/memory/", { params });
    return response.data;
  } catch (error) {
    console.error("getAiJournalMemory error:", error);
    throw error;
  }
}

/**
 * Czyści conversation_history dla danej sesji AI Journal.
 * POST `/tools/ai-journal/:id/clear_memory/`
 *
 * @param {number|string} id - ID sesji (AIJournalEntry.pk)
 */
export async function clearAiJournalMemory(id) {
  try {
    const response = await axiosInstance.post(`/tools/ai-journal/${id}/clear_memory/`);
    return response.data;
  } catch (error) {
    console.error("clearAiJournalMemory error:", error);
    throw error;
  }
}

/**
 * Czyści conversation_history dla wszystkich sesji użytkownika.
 * POST `/tools/ai-journal/clear_all_memory/`
 */
export async function clearAllAiJournalMemory() {
  try {
    const response = await axiosInstance.post(`/tools/ai-journal/clear_all_memory/`);
    return response.data;
  } catch (error) {
    console.error("clearAllAiJournalMemory error:", error);
    throw error;
  }
}

// --- Global Memory API (AIMemoryFragment) ---
export async function getMemoryFragments({ path, limit, pinned } = {}) {
  try {
    const params = {};
    if (path) params.path = path;
    if (limit) params.limit = limit;
    if (typeof pinned !== 'undefined') params.pinned = pinned;
    const { data } = await axiosInstance.get('/tools/memory/fragments/', { params });
    return data;
  } catch (error) {
    console.error('getMemoryFragments error:', error);
    throw error;
  }
}

export async function pinMemoryFragment(id) {
  try {
    const { data } = await axiosInstance.post(`/tools/memory/fragments/${id}/pin/`);
    return data;
  } catch (error) {
    console.error('pinMemoryFragment error:', error);
    throw error;
  }
}

export async function unpinMemoryFragment(id) {
  try {
    const { data } = await axiosInstance.post(`/tools/memory/fragments/${id}/unpin/`);
    return data;
  } catch (error) {
    console.error('unpinMemoryFragment error:', error);
    throw error;
  }
}

export async function deleteMemoryFragment(id) {
  try {
    const { data } = await axiosInstance.delete(`/tools/memory/fragments/${id}/`);
    return data;
  } catch (error) {
    console.error('deleteMemoryFragment error:', error);
    throw error;
  }
}

export async function clearAllMemoryFragments() {
  try {
    const { data } = await axiosInstance.post(`/tools/memory/fragments/clear_all/`);
    return data;
  } catch (error) {
    console.error('clearAllMemoryFragments error:', error);
    throw error;
  }
}

/**
 * Odpowiada w sesji AI Journal (kolejne etapy konwersacji).
 * POST `/tools/ai-journal/:id/respond/` z body { response }
 *
 * @async
 * @param {number|string} id - ID sesji (AIJournalEntry.pk)
 * @param {string} responseText - Odpowiedź użytkownika na pytanie AI
 * @returns {Promise<any>} Zwraca zaktualizowaną instancję sesji
 */
export async function respondAiJournalEntry(id, responseText) {
  try {
    const response = await axiosInstance.post(`/tools/ai-journal/${id}/respond/`, {
      response: responseText,
    });
    return response.data;
  } catch (error) {
    console.error("respondAiJournalEntry error:", error);
    throw error;
  }
}

// --- Path Chat API ---
export async function postPathChat({ message, pathCode, mode }) {
  try {
    const payload = { message };
    if (pathCode) payload.path_code = pathCode;
    if (mode) payload.mode = mode;
    const { data } = await axiosInstance.post('/tools/path-chat/', payload);
    return data;
  } catch (error) {
    console.error('postPathChat error:', error);
    throw error;
  }
}

// --- Transformator Zmartwień: zapis do pamięci ---
export async function saveWorryTransformerMemory({ userInput, mantra, pytanie, sourceTool }) {
  try {
    const payload = {
      user_input: userInput,
      mantra,
      pytanie,
    };
    if (sourceTool) payload.source_tool = sourceTool;
    const { data } = await axiosInstance.post('/tools/transformer/save-memory/', payload);
    return data;
  } catch (error) {
    console.error('saveWorryTransformerMemory error:', error);
    throw error;
  }
}
