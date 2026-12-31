export const API_URL = "http://127.0.0.1:3001/api";

export async function getUsers() {
  let users = [];
  let page = 1;

  while (true) {
    const response = await fetch(
      `${API_URL}/users?page=${page}`
    );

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

export async function getProducts(page = 1, filters = {}) {
  const params = new URLSearchParams();

  params.set("page", page);
  params.set("limit", 12);

  if (filters.search) {
    params.set("search", filters.search.trim());
  }

  if (filters.category) {
    params.set("categoryId", filters.category);
  }

  if (filters.minPrice) {
    params.set("minPrice", Math.round(filters.minPrice * 100));
  }

  if (filters.maxPrice) {
    params.set("maxPrice", Math.round(filters.maxPrice * 100));
  }

  if (filters.available) {
    params.set("available", filters.available);
  }

  if (filters.dietary) {
    params.set("dietaryTag", filters.dietary);
  }

  if (filters.discount) {
    params.set("minDiscount", filters.discount);
  }

  if (filters.sort) {
    const [sort, order] = filters.sort.split("-");

    params.set("sort", sort);
    params.set("order", order);
  }

  const response = await fetch(
    `${API_URL}/listings?${params}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return await response.json();
}

export async function getCategories() {
  const response = await fetch(`${API_URL}/categories`);

  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }

  const result = await response.json();

  return result.data;
}

export async function getProductById(id) {
  const response = await fetch(
    `${API_URL}/listings/${encodeURIComponent(id)}`
  );

  if (!response.ok) {
    throw new Error("Product not found");
  }

  const result = await response.json();

  return result.data;
}