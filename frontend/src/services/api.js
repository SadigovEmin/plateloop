const API_URL = "http://127.0.0.1:3001/api";

export async function getUsers() {
  let users = [];
  let page = 1;

  while (true) {
    const response = await fetch(`${API_URL}/users?page=${page}`);

    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }

    const result = await response.json();

    users.push(...result.data);

    if (!result.pagination.hasNextPage) {
      break;
    }

    page++;
  }

  return users;
}