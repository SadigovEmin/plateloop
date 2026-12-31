import { useState } from "react";
import useListings from "../hooks/useListings";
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
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);

  const {
    products,
    totalPages,
    loading,
    error,
    refetch
  } = useListings(page, filters);

  function handleChange(e) {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }));

    setPage(1);
  }

  function resetFilters() {
    setFilters({ ...initialFilters });
    setPage(1);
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

      {error && (
        <div>
          <p>{error}</p>
          <button onClick={refetch}>Retry</button>
        </div>
      )}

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
          setPage={setPage}
        />
      )}
    </div>
  );
}

export default Home;