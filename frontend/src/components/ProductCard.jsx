import { Link } from "react-router-dom";
import "./ProductCard.css";

function ProductCard({ product }) {
  const originalPrice = product.attributes.originalPrice / 100;
  const discountedPrice = product.price / 100;

  const discount = Math.round(
    ((originalPrice - discountedPrice) / originalPrice) * 100
  );

  return (
    <Link
      to={`/listings/${product.id}`}
      className="product-card"
      style={{ textDecoration: "none", color: "inherit" }}
    >
      <img
        src={`http://127.0.0.1:3001${product.images[0]}`}
        alt={product.title}
      />

      <span className="discount">
        -{discount}%
      </span>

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
          : "Available"}
      </p>
    </Link>
  );
}

export default ProductCard;