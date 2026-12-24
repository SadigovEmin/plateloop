import { API_URL } from "../services/api";

// Images such as /images/food.svg are served by the backend.
export function getImageUrl(path) {
  return path.startsWith("/") ? new URL(path, API_URL).href : path;
}
