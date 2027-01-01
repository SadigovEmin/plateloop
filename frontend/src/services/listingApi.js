import { apiRequest, getAllPages } from "./client";

export function getActiveListings(providerId) {
  return getAllPages(
    `/listings?providerId=${encodeURIComponent(providerId)}&status=active`
  );
}

export async function getMyListings(providerId) {
  const statuses = ["active", "inactive", "archived"];

  const results = await Promise.all(
    statuses.map((status) =>
      getAllPages(
        `/listings?providerId=${encodeURIComponent(providerId)}&status=${status}`,
        providerId
      )
    )
  );

  return results.flat();
}

export async function createListing(userId, listing) {
  const result = await apiRequest("/listings", {
    method: "POST",
    userId,
    body: listing
  });

  return result.data;
}

export async function updateListing(userId, listingId, changes) {
  const result = await apiRequest(
    `/listings/${encodeURIComponent(listingId)}`,
    {
      method: "PATCH",
      userId,
      body: changes
    }
  );

  return result.data;
}

export async function archiveListing(userId, listingId) {
  const result = await apiRequest(
    `/listings/${encodeURIComponent(listingId)}`,
    {
      method: "DELETE",
      userId
    }
  );

  return result.data;
}
