import { useState, useEffect, useContext, useCallback } from "react";
import { UserContext } from "../context/UserContext";
import { getAllTransactions } from "../services/transactionApi";

export function useTransactions(filters = {}) {
  const { currentUser } = useContext(UserContext);
  const userId = currentUser?.id || "";

  const [state, setState] = useState({
    transactions: [],
    error: null,
    loadedKey: ""
  });
  const [refreshCount, setRefreshCount] = useState(0);

  // Serialize filter values into a primitive string so inline filter objects
  // passed by components do not trigger infinite useEffect loops.
  const filterKey = JSON.stringify({
    role: filters.role || "all",
    status: filters.status || "",
    listingId: filters.listingId || "",
    from: filters.from || "",
    to: filters.to || "",
    sort: filters.sort || "",
    order: filters.order || ""
  });

  const requestKey = userId ? `${userId}|${filterKey}|${refreshCount}` : "";

  const refetch = useCallback(() => {
    setRefreshCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let ignore = false;

    async function fetchTransactions() {
      try {
        const parsedFilters = JSON.parse(filterKey);
        const data = await getAllTransactions(userId, parsedFilters);

        if (!ignore) {
          setState({
            transactions: data,
            error: null,
            loadedKey: requestKey
          });
        }
      } catch (err) {
        if (!ignore) {
          setState({
            transactions: [],
            error: err.message || "Failed to load transactions.",
            loadedKey: requestKey
          });
        }
      }
    }

    fetchTransactions();

    return () => {
      ignore = true;
    };
  }, [userId, filterKey, requestKey]);

  if (!userId) {
    return {
      transactions: [],
      loading: false,
      error: null,
      refetch
    };
  }

  const loading = state.loadedKey !== requestKey;

  return {
    transactions: loading ? [] : state.transactions,
    loading,
    error: loading ? null : state.error,
    refetch
  };
}