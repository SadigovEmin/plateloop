import { useState, useEffect } from "react";
import { getCategories } from "../services/api";

function Filters({ filters, handleChange, resetFilters }) {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadCategories();
  }, []);

  return (
    <div className="filters">

      <input
        type="text"
        name="search"
        placeholder="Search products..."
        aria-label="Search products"
        value={filters.search}
        onChange={handleChange}
      />

      <select
        name="category"
        aria-label="Category"
        value={filters.category}
        onChange={handleChange}
      >
        <option value="">All Categories</option>

        {categories.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>

      <input
        type="number"
        name="minPrice"
        placeholder="Min Price"
        aria-label="Minimum price"
        min="0"
        step="0.01"
        value={filters.minPrice}
        onChange={handleChange}
      />

      <input
        type="number"
        name="maxPrice"
        placeholder="Max Price"
        aria-label="Maximum price"
        min="0"
        step="0.01"
        value={filters.maxPrice}
        onChange={handleChange}
      />

      <select
        name="available"
        aria-label="Availability"
        value={filters.available}
        onChange={handleChange}
      >
        <option value="">All Availability</option>
        <option value="true">Available</option>
        <option value="false">Unavailable</option>
      </select>

      <select
        name="dietary"
        aria-label="Dietary"
        value={filters.dietary}
        onChange={handleChange}
      >
        <option value="">All Dietary</option>
        <option value="vegetarian">Vegetarian</option>
      </select>

      <select
        name="discount"
        aria-label="Minimum discount"
        value={filters.discount}
        onChange={handleChange}
      >
        <option value="">All Discounts</option>
        <option value="10">10% or more</option>
        <option value="20">20% or more</option>
        <option value="30">30% or more</option>
        <option value="50">50% or more</option>
        <option value="70">70% or more</option>
      </select>

      <select
        name="sort"
        aria-label="Sort products"
        value={filters.sort}
        onChange={handleChange}
      >
        <option value="createdAt-desc">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="title-asc">Name: A-Z</option>
        <option value="title-desc">Name: Z-A</option>
      </select>

      <button onClick={resetFilters}>
        Reset Filters
      </button>

      {error && <p>{error}</p>}
    </div>
  );
}

export default Filters;