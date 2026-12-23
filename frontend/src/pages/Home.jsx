import { useState, useEffect } from "react";
import { getProducts } from "../services/api";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import Filters from "../components/Filters";

const initialFilters = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  available: "",
  dietary: "",
  discount: "",
  sort: "createdAt-desc"
};

function Home() {
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadProducts() {
      try {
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
          setProducts(result.data);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      ignore = true;
    };
  }, [page, filters]);

  function handleChange(e) {
    const { name, value } = e.target;

    setFilters({ ...filters, [name]: value });
    setPage(1);
    setLoading(true);
    setError(null);
  }

  function resetFilters() {
    setFilters({ ...initialFilters });
    setPage(1);
    setLoading(true);
    setError(null);
  }

  function changePage(newPage) {
    setPage(newPage);
    setLoading(true);
    setError(null);
  }

  return (
    <div className="home">
      <h1>Discover Food</h1>

      <Filters
        filters={filters}
        handleChange={handleChange}
        resetFilters={resetFilters}
      />

      {loading && <p>Loading products...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p>No products found.</p>
      )}

      {!loading && !error && (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          setPage={changePage}
        />
      )}
    </div>
  );
}

export default Home;