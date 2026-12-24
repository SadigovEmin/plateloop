import { getAllPages } from "./client";

export function getActiveListings(providerId) {
  return getAllPages(`/listings?providerId=${providerId}&status=active`);
}
