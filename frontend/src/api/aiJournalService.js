import axiosInstance from "./axiosInstance";

export async function createAiJournalEntry(toolType, userInput) {
  const response = await axiosInstance.post("/tools/ai-journal/", {
    tool_type: toolType,
    user_input: userInput,
  });
  return response.data;
}

export async function getAiJournalEntries() {
  const response = await axiosInstance.get("/tools/ai-journal/");
  return response.data.results;
}

export async function getAiJournalMemory(currentId = null) {
  const params = currentId ? { current_id: currentId } : undefined;
  const response = await axiosInstance.get("/tools/ai-journal/memory/", {
    params,
  });
  return response.data;
}

export async function clearAiJournalMemory(id) {
  const response = await axiosInstance.post(
    `/tools/ai-journal/${id}/clear_memory/`
  );
  return response.data;
}

export async function clearAllAiJournalMemory() {
  const response = await axiosInstance.post(
    `/tools/ai-journal/clear_all_memory/`
  );
  return response.data;
}

export async function getMemoryFragments({ pathCode, limit, pinned } = {}) {
  const params = {};
  if (pathCode) params.path_code = pathCode;
  if (limit) params.limit = limit;
  if (typeof pinned !== "undefined") params.pinned = pinned;

  const { data } = await axiosInstance.get("/tools/memory/fragments/", {
    params,
  });
  return data;
}

export async function pinMemoryFragment(id) {
  const { data } = await axiosInstance.post(
    `/tools/memory/fragments/${id}/pin/`
  );
  return data;
}

export async function unpinMemoryFragment(id) {
  const { data } = await axiosInstance.post(
    `/tools/memory/fragments/${id}/unpin/`
  );
  return data;
}

export async function deleteMemoryFragment(id) {
  const { data } = await axiosInstance.delete(`/tools/memory/fragments/${id}/`);
  return data;
}

export async function clearAllMemoryFragments() {
  const { data } = await axiosInstance.post(
    `/tools/memory/fragments/clear_all/`
  );
  return data;
}

export async function listSuccessVaultEntries() {
  const { data } = await axiosInstance.get(`/tools/success-vault/`);
  return data;
}

export async function addSuccessVaultEntry(summary) {
  const { data } = await axiosInstance.post(`/tools/success-vault/`, {
    summary,
  });
  return data;
}

export async function favoriteSuccessEntry(id) {
  const { data } = await axiosInstance.post(
    `/tools/success-vault/${id}/favorite/`
  );
  return data;
}

export async function unfavoriteSuccessEntry(id) {
  const { data } = await axiosInstance.post(
    `/tools/success-vault/${id}/unfavorite/`
  );
  return data;
}

export async function deleteSuccessEntry(id) {
  const { data } = await axiosInstance.delete(`/tools/success-vault/${id}/`);
  return data;
}

// Action Plans API methods
export async function listActionPlans() {
  const { data } = await axiosInstance.get(`/tools/action-plans/`);
  return data;
}

export async function createActionPlan(title, goal) {
  const { data } = await axiosInstance.post(`/tools/action-plans/`, {
    title,
    goal,
  });
  return data;
}

export async function getActionPlan(id) {
  const { data } = await axiosInstance.get(`/tools/action-plans/${id}/`);
  return data;
}

export async function completeActionStep(planId, stepId) {
  const { data } = await axiosInstance.post(
    `/tools/action-plans/${planId}/steps/${stepId}/complete/`
  );
  return data;
}

export async function deleteActionPlan(id) {
  const { data } = await axiosInstance.delete(`/tools/action-plans/${id}/`);
  return data;
}

export async function respondAiJournalEntry(id, responseText) {
  const response = await axiosInstance.post(
    `/tools/ai-journal/${id}/respond/`,
    {
      response: responseText,
    }
  );
  return response.data;
}

export async function postPathChat({ message, pathCode, mode }) {
  const payload = { message };
  if (pathCode) payload.path_code = pathCode;
  if (mode) payload.mode = mode;

  const { data } = await axiosInstance.post("/tools/path-chat/", payload);
  return data;
}

export async function endPathChatSession({ sessionId, shouldDistill }) {
  const payload = {
    session_id: sessionId,
    should_distill: shouldDistill,
  };
  const { data } = await axiosInstance.post("/tools/path-chat/end/", payload);
  return data;
}

export async function saveWorryTransformerMemory({
  userInput,
  mantra,
  pytanie,
  krok,
  sourceTool,
}) {
  const toolLabels = {
    TRANSFORMATOR_ZMARTWIEN: "Transformator Zmartwień",
    SKARBIEC_DOWODOW: "Skarbiec Dowodów",
    GENERATOR_PERSPEKTYW: "Generator Perspektyw",
  };

  const parts = [];
  const label = sourceTool && toolLabels[sourceTool];
  if (label) parts.push(label);
  if (userInput) parts.push(`Wejście: ${userInput}`);
  if (mantra) parts.push(`Afirmacja: ${mantra}`);
  if (krok) parts.push(`Mikro-krok: ${krok}`);
  if (pytanie) parts.push(`Pytanie: ${pytanie}`);

  const summary = parts
    .map((chunk) => chunk?.trim?.())
    .filter(Boolean)
    .join(" | ")
    .slice(0, 280);

  if (!summary) {
    throw new Error("Brak danych do zapisania w Sejfie Sukcesów");
  }

  const { data } = await axiosInstance.post("/tools/success-vault/", {
    summary,
  });
  return data;
}

// Generator Afirmacji
export async function generateAffirmations() {
  const { data } = await axiosInstance.post("/tools/affirmation-generator/");
  return data;
}
