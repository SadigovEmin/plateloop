import { useEffect, useState } from "react";
import { getProducts } from "../services/api";

function useListings(page, filters) {
  const [state, setState] = useState({
    products: [],
    totalPages: 1,
    error: null,
    loadedKey: ""
  });

  const [retry, setRetry] = useState(0);

  const requestKey = JSON.stringify({ page, filters, retry });

  useEffect(() => {
    let ignore = false;

    async function loadProducts() {
      try {
        const { page, filters } = JSON.parse(requestKey);

        const min = Number(filters.minPrice);
        const max = Number(filters.maxPrice);

        if (min < 0 || max < 0) {
          throw new Error("Price cannot be negative");
        }

        if (filters.maxPrice !== "" && min > max) {
          throw new Error("Invalid price range");
        }

        const result = await getProducts(page, filters);

        if (!ignore) {
          setState({
            products: result.data,
            totalPages: result.pagination.totalPages,
            error: null,
            loadedKey: requestKey
          });
        }
      } catch (err) {
        if (!ignore) {
          setState({
            products: [],
            totalPages: 1,
            error: err.message,
            loadedKey: requestKey
          });
        }
      }
    }

    loadProducts();

    return () => {
      ignore = true;
    };
  }, [requestKey]);

  function refetch() {
    setRetry((previous) => previous + 1);
  }

  const loading = state.loadedKey !== requestKey;

  return {
    products: loading ? [] : state.products,
    totalPages: state.totalPages,
    loading,
    error: loading ? null : state.error,
    refetch
  };
}

export default useListings;