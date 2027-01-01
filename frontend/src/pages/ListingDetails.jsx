import ListingReviews from "../components/ListingReviews";
import { useContext, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProductById, API_URL } from "../services/api";
import { getPublicProfile } from "../services/profileApi";
import { UserContext } from "../context/UserContext";
import useFavorites from "../hooks/useFavorites";
import ReservationForm from "../components/ReservationForm";
import "./ListingDetails.css";

function ListingDetails() {
  const { id } = useParams();

  const { currentUser } = useContext(UserContext);
  const { toggleFavorite, isFavorite } = useFavorites();

  const [product, setProduct] = useState(null);
  const [provider, setProvider] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");
        setProvider(null);

        const data = await getProductById(id);

        if (!ignore) {
          setProduct(data);
        }

        if (data?.providerId) {
          try {
            const user = await getPublicProfile(data.providerId);

            if (!ignore) {
              setProvider(user);
            }
          } catch {
            if (!ignore) {
              setProvider(null);
            }
          }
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

    loadProduct();

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) return <p>Loading product...</p>;

  if (error) return <p>{error}</p>;

  if (!product) return <p>Product not found.</p>;

  if (product.status === "archived") {
    return <p>This product is archived.</p>;
  }

  const attributes = product.attributes || {};
  const originalPrice = attributes.originalPrice;
  const favorite = isFavorite(product.id);

  const discount = originalPrice
    ? Math.round(
        ((originalPrice - product.price) / originalPrice) * 100
      )
    : 0;

  const image = product.images?.[0];

  return (
    <>
      <div className="listing-details">
        <Link to="/">Back to Home</Link>

        <h1>{product.title}</h1>

        {image && (
          <img
            src={new URL(image, API_URL).href}
            alt={product.title}
            width="350"
          />
        )}

        <p>{product.description}</p>

        <button
          type="button"
          className="details-favorite"
          disabled={!currentUser}
          aria-pressed={favorite}
          onClick={() => toggleFavorite(product)}
        >
          {favorite
            ? "❤️ Remove from Favorites"
            : "🤍 Add to Favorites"}
        </button>

        <h2>Business Information</h2>

        <Link to={`/users/${product.providerId}`}>
          {provider?.name || product.providerId}
        </Link>

        <h2>Product Information</h2>

        {originalPrice > 0 && (
          <p>
            Original Price: {(originalPrice / 100).toFixed(2)} AZN
          </p>
        )}

        <p>Price: {(product.price / 100).toFixed(2)} AZN</p>

        <p>Discount: {discount}%</p>

        <p>Available Quantity: {product.availableQuantity}</p>

        <p>Pickup Location: {attributes.pickupLocation}</p>

        <p>
          Dietary Tags:{" "}
          {attributes.dietaryTags?.join(", ") || "None"}
        </p>

        <p>
          Allergens:{" "}
          {attributes.allergens?.join(", ") || "None"}
        </p>

        <p>
          Status:{" "}
          {product.expired
            ? "Expired"
            : product.availableQuantity === 0
            ? "Sold Out"
            : product.requestable
            ? "Available"
            : "Unavailable"}
        </p>
      </div>

      <ReservationForm listing={product} />

      <ListingReviews key={product.id} listingId={product.id} />
    </>
  );
}

export default ListingDetails;