import { useEffect, useState } from "react";
import { getCategories } from "../services/api";
import { createListing, updateListing } from "../services/listingApi";
import "./ListingForm.css";

const initialForm = {
  title: "",
  description: "",
  categoryId: "",
  originalPrice: "",
  price: "",
  quantity: "",
  pickupLocation: "",
  dietaryTags: "",
  allergens: ""
};

function ListingForm({ userId, onSuccess, onCancel, listing }) {
  const [form, setForm] = useState(() => {
    if (!listing) return initialForm;

    return {
      title: listing.title,
      description: listing.description,
      categoryId: listing.categoryId,
      originalPrice: listing.attributes.originalPrice / 100,
      price: listing.price / 100,
      quantity: listing.quantity,
      pickupLocation: listing.attributes.pickupLocation || "",
      dietaryTags: listing.attributes.dietaryTags?.join(", ") || "",
      allergens: listing.attributes.allergens?.join(", ") || ""
    };
  });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const data = await getCategories();

        if (!ignore) {
          setCategories(data);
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

    loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  }

  function parseTags(value) {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (submitting) return;

    const originalPrice = Math.round(Number(form.originalPrice) * 100);
    const price = Math.round(Number(form.price) * 100);
    const quantity = Number(form.quantity);

    if (form.title.trim().length < 3) {
      setError("Title must contain at least 3 characters.");
      return;
    }

    if (!form.description.trim()) {
      setError("Description is required.");
      return;
    }

    if (!form.categoryId) {
      setError("Please select a category.");
      return;
    }

    if (originalPrice <= 0 || price <= 0) {
      setError("Prices must be positive.");
      return;
    }

    if (price >= originalPrice) {
      setError("Discounted price must be lower than original price.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (!form.pickupLocation.trim()) {
      setError("Pickup location is required.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      price,
      quantity,
      status: listing?.status || "active",
      images: listing?.images || ["/images/food-rescue.svg"],
      attributes: {
        originalPrice,
        pickupLocation: form.pickupLocation.trim(),
        dietaryTags: parseTags(form.dietaryTags),
        allergens: parseTags(form.allergens)
      }
    };

    try {
      setSubmitting(true);
      setError("");

      const created = listing
        ? await updateListing(userId, listing.id, payload)
        : await createListing(userId, payload);

      onSuccess(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const discount =
    Number(form.originalPrice) > Number(form.price) &&
    Number(form.price) > 0
      ? Math.round(
          ((Number(form.originalPrice) - Number(form.price)) /
            Number(form.originalPrice)) * 100
        )
      : 0;

  return (
    <form className="listing-form" onSubmit={handleSubmit}>
      <h2>{listing ? "Edit Listing" : "Create New Listing"}</h2>

      <label>
        Product Title
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Fresh bread package"
          minLength={3}
          maxLength={120}
          required
        />
      </label>

      <label>
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe your food package"
          maxLength={2000}
          required
        />
      </label>

      <label>
        Category
        <select
          name="categoryId"
          value={form.categoryId}
          onChange={handleChange}
          required
          disabled={loading}
        >
          <option value="">Select a category</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Original Price (AZN)
        <input
          type="number"
          name="originalPrice"
          value={form.originalPrice}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          required
        />
      </label>

      <label>
        Discounted Price (AZN)
        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          required
        />
      </label>

      {discount > 0 && (
        <p className="listing-discount">
          Discount: {discount}%
        </p>
      )}

      <label>
        Quantity
        <input
          type="number"
          name="quantity"
          value={form.quantity}
          onChange={handleChange}
          min="1"
          step="1"
          required
        />
      </label>

      <label>
        Pickup Location
        <input
          name="pickupLocation"
          value={form.pickupLocation}
          onChange={handleChange}
          placeholder="Campus Road, Counter 1"
          required
        />
      </label>

      <label>
        Dietary Tags
        <input
          name="dietaryTags"
          value={form.dietaryTags}
          onChange={handleChange}
          placeholder="vegetarian, vegan"
        />
      </label>

      <label>
        Allergens
        <input
          name="allergens"
          value={form.allergens}
          onChange={handleChange}
          placeholder="milk, eggs"
        />
      </label>

      {error && (
        <p className="listing-error" role="alert">
          {error}
        </p>
      )}

      <div className="listing-form-actions">
        <button
          type="submit"
          disabled={submitting || loading || !categories.length}
        >
          {submitting ? "Saving..." : listing ? "Save Changes" : "Create Listing"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ListingForm;
