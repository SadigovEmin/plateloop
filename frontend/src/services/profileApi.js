import { apiRequest } from "./client";

export async function getMyProfile(userId) {
  const result = await apiRequest("/users/me", { userId });
  return result.data;
}

export async function updateMyProfile(userId, changes) {
  const result = await apiRequest("/users/me", {
    method: "PATCH",
    body: changes,
    userId
  });

  return result.data;
}
