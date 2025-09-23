import axiosInstance from "./axiosInstance";

export async function fetchGratitudeEntries(page = 1) {
  const params = page ? { page } : undefined;
  const { data } = await axiosInstance.get("/tools/gratitude-journal/", {
    params,
  });
  return data;
}

export async function createGratitudeEntry(content) {
  const payload = { content };
  const { data } = await axiosInstance.post(
    "/tools/gratitude-journal/",
    payload
  );
  return data;
}

export async function answerGratitudeQuestion(entryId, response) {
  const { data } = await axiosInstance.post(
    `/tools/gratitude-journal/${entryId}/answer_question/`,
    { response }
  );
  return data;
}

export async function deleteGratitudeEntry(entryId) {
  const { data } = await axiosInstance.delete(
    `/tools/gratitude-journal/${entryId}/`
  );
  return data;
}

// Nowe funkcje dla obsługi AI i lepszej paginacji
export async function fetchGratitudeEntriesWithPagination(
  page = 1,
  pageSize = 10
) {
  const { data } = await axiosInstance.get("/tools/gratitude-journal/", {
    params: { page, page_size: pageSize },
  });
  return data;
}

export async function fetchSingleGratitudeEntry(entryId) {
  const { data } = await axiosInstance.get(
    `/tools/gratitude-journal/${entryId}/`
  );
  return data;
}
