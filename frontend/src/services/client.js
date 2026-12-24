import { API_URL } from "./api";

// Shared helper for my services. It sends JSON, adds the X-User-Id header
// and turns backend errors into Error objects with a code and field details.
export async function apiRequest(path, { method = "GET", body, userId } = {}) {
  const headers = {};

  if (userId) {
    headers["X-User-Id"] = userId;
  }

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.error.message);
    error.code = result.error.code;
    error.details = result.error.details || {};
    throw error;
  }

  return result;
}

// The API returns lists page by page, so we keep asking until the last page.
export async function getAllPages(path, userId) {
  const separator = path.includes("?") ? "&" : "?";
  const items = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await apiRequest(
      `${path}${separator}limit=100&page=${page}`,
      { userId }
    );

    items.push(...result.data);
    hasNextPage = result.pagination.hasNextPage;
    page++;
  }

  return items;
}
