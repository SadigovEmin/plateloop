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
