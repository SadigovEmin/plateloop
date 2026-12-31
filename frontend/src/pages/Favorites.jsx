import { useContext, useEffect, useState } from "react";
import { UserContext } from "../context/UserContext";
import { getProductById } from "../services/api";
import useFavorites from "../hooks/useFavorites";
import ProductCard from "../components/ProductCard";

function Favorites() {
  const { currentUser } = useContext(UserContext);
  const { favorites, toggleFavorite } = useFavorites();

  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadFavorites() {
      setLoading(true);

      const results = await Promise.all(
        favorites.map(async (product) => {
          try {
            const data = await getProductById(product.id);
            return [product.id, data];
          } catch {
            return [product.id, null];
          }
        })
      );

      if (!ignore) {
        setProducts(Object.fromEntries(results));
        setLoading(false);
      }
    }

    loadFavorites();

    return () => {
      ignore = true;
    };
  }, [favorites, retry]);

  if (!currentUser) {
    return <p>Please select an account to view favorites.</p>;
  }

  if (loading) return <p>Loading favorites...</p>;

  return (
    <div>
      <h1>My Favorites</h1>

      <p>Total favorites: {favorites.length}</p>

      {favorites.length === 0 && (
        <p>You have no favorite products yet.</p>
      )}

      <div className="products-grid">
        {favorites.map((favorite) => {
          const product = products[favorite.id];

          if (!product || product.status === "archived") {
            return (
              <div className="product-card" key={favorite.id}>
                <h3>{favorite.title}</h3>

                {product ? (
                  <p>Product unavailable</p>
                ) : (
                  <>
                    <p>Could not load product.</p>

                    <button
                      type="button"
                      onClick={() => setRetry((previous) => previous + 1)}
                    >
                      Retry
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => toggleFavorite(favorite)}
                >
                  Remove from Favorites
                </button>
              </div>
            );
          }

          return (
            <ProductCard key={product.id} product={product} />
          );
        })}
      </div>
    </div>
  );
}

export default Favorites;