import { Link } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../context/UserContext";
import useFavorites from "../hooks/useFavorites";
import "./ProductCard.css";

function ProductCard({ product }) {
  const { currentUser } = useContext(UserContext);
  const { toggleFavorite, isFavorite } = useFavorites();

  const originalPrice = product.attributes.originalPrice / 100;
  const discountedPrice = product.price / 100;

  const discount = Math.round(
    ((originalPrice - discountedPrice) / originalPrice) * 100
  );

  const favorite = isFavorite(product.id);

  return (
    <div className="product-card">
      <button
        type="button"
        className="favorite-button"
        disabled={!currentUser}
        aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={favorite}
        onClick={() => toggleFavorite(product)}
      >
        {favorite ? "❤️" : "🤍"}
      </button>

      <Link
        to={`/listings/${product.id}`}
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <img
          src={`http://127.0.0.1:3001${product.images[0]}`}
          alt={product.title}
        />

        <span className="discount">-{discount}%</span>

        <h3>{product.title}</h3>

        <div className="price">
          <del>{originalPrice.toFixed(2)} AZN</del>
          <strong>{discountedPrice.toFixed(2)} AZN</strong>
        </div>

        <p>Available: {product.availableQuantity}</p>

        <p>{product.attributes.pickupLocation}</p>

        <p>
          {product.expired
            ? "Expired"
            : product.availableQuantity === 0
            ? "Sold Out"
            : product.requestable
            ? "Available"
            : "Unavailable"}
        </p>
      </Link>
    </div>
  );
}

export default ProductCard;