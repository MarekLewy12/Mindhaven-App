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
    `/tools/ai-journal/${id}/clear_memory/`,
  );
  return response.data;
}

export async function clearAllAiJournalMemory() {
  const response = await axiosInstance.post(
    `/tools/ai-journal/clear_all_memory/`,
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
    `/tools/memory/fragments/${id}/pin/`,
  );
  return data;
}

export async function unpinMemoryFragment(id) {
  const { data } = await axiosInstance.post(
    `/tools/memory/fragments/${id}/unpin/`,
  );
  return data;
}

export async function deleteMemoryFragment(id) {
  const { data } = await axiosInstance.delete(
    `/tools/memory/fragments/${id}/`,
  );
  return data;
}

export async function clearAllMemoryFragments() {
  const { data } = await axiosInstance.post(
    `/tools/memory/fragments/clear_all/`,
  );
  return data;
}

export async function respondAiJournalEntry(id, responseText) {
  const response = await axiosInstance.post(`/tools/ai-journal/${id}/respond/`, {
    response: responseText,
  });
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
  sourceTool,
}) {
  const payload = {
    user_input: userInput,
    mantra,
    pytanie,
  };
  if (sourceTool) payload.source_tool = sourceTool;

  const { data } = await axiosInstance.post(
    "/tools/transformer/save-memory/",
    payload,
  );
  return data;
}
