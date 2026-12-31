import { apiRequest } from "./client";

export async function getTransactionReview(userId, transactionId) {
  const params = new URLSearchParams({ transactionId });
  const result = await apiRequest(`/reviews?${params.toString()}`, { userId });
  const list = Array.isArray(result.data) ? result.data : [];
  return list[0] || null;
}

export async function createReview(userId, payload) {
  const result = await apiRequest("/reviews", {
    method: "POST",
    body: payload,
    userId
  });
  return result.data;
}

export async function updateReview(userId, reviewId, payload) {
  const result = await apiRequest(`/reviews/${reviewId}`, {
    method: "PATCH",
    body: payload,
    userId
  });
  return result.data;
}