import { apiRequest } from "./client";

function buildTransactionQuery(page = 1, filters = {}) {
  const params = new URLSearchParams();
  params.set("page", page);
  params.set("limit", filters.limit || 20);

  if (filters.role && filters.role !== "all") {
    params.set("role", filters.role);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.listingId) {
    params.set("listingId", filters.listingId);
  }

  if (filters.from) {
    params.set("from", filters.from);
  }

  if (filters.to) {
    params.set("to", filters.to);
  }

  if (filters.sort) {
    params.set("sort", filters.sort);
  }

  if (filters.order) {
    params.set("order", filters.order);
  }

  return params.toString();
}

export async function getTransactions(userId, page = 1, filters = {}) {
  const queryString = buildTransactionQuery(page, filters);
  return apiRequest(`/transactions?${queryString}`, { userId });
}

// Fetches every page so dashboard statistics and history views cover all records (M09.04).
export async function getAllTransactions(userId, filters = {}) {
  const allItems = [];
  let page = 1;

  while (true) {
    const result = await getTransactions(userId, page, { ...filters, limit: 100 });
    allItems.push(...result.data);

    if (!result.pagination?.hasNextPage) {
      break;
    }

    page += 1;
  }

  return allItems;
}

export async function getTransactionById(userId, transactionId) {
  const result = await apiRequest(`/transactions/${transactionId}`, { userId });
  return result.data;
}

export async function createTransaction(userId, payload) {
  const result = await apiRequest("/transactions", {
    method: "POST",
    body: payload,
    userId
  });
  return result.data;
}

export async function updateTransactionStatus(
  userId,
  transactionId,
  status,
  reason = null
) {
  const result = await apiRequest(`/transactions/${transactionId}/status`, {
    method: "PATCH",
    body: {
      status,
      reason: reason && reason.trim() ? reason.trim() : null
    },
    userId
  });
  return result.data;
}

export async function getListingAvailability(listingId) {
  const result = await apiRequest(`/listings/${listingId}/availability`);
  return result.data;
}

export async function checkListingAvailability(
  listingId,
  availabilityId,
  quantity,
  userId
) {
  const params = new URLSearchParams({
    availabilityId,
    quantity: String(quantity)
  });

  const result = await apiRequest(
    `/listings/${listingId}/availability/check?${params.toString()}`,
    { userId }
  );
  return result.data;
}