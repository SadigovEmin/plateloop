import { apiRequest } from "./client";

export async function getAvailability(listingId) {
  const result = await apiRequest(
    `/listings/${encodeURIComponent(listingId)}/availability`
  );

  return result.data;
}

export async function createAvailability(userId, listingId, data) {
  const result = await apiRequest(
    `/listings/${encodeURIComponent(listingId)}/availability`,
    {
      method: "POST",
      userId,
      body: data
    }
  );

  return result.data;
}

export async function updateAvailability(userId, id, data) {
  const result = await apiRequest(
    `/availability/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      userId,
      body: data
    }
  );

  return result.data;
}
