import { useContext, useEffect, useState } from "react";
import { UserContext } from "./UserContext";
import { FavoritesContext } from "./FavoritesContext";

function FavoritesProvider({ children }) {
  const { currentUser } = useContext(UserContext);

  const userId = currentUser?.id;

  return (
    <UserFavorites key={userId || "guest"} userId={userId}>
      {children}
    </UserFavorites>
  );
}

function UserFavorites({ children, userId }) {
  const storageKey = `favorites-${userId}`;

  const [favorites, setFavorites] = useState(() => {
    if (!userId) return [];

    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (userId) {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    }
  }, [favorites, storageKey, userId]);

  function toggleFavorite(product) {
    if (!userId) return;

    setFavorites((previous) => {
      const exists = previous.some((item) => item.id === product.id);

      if (exists) {
        return previous.filter((item) => item.id !== product.id);
      }

      return [...previous, product];
    });
  }

  function isFavorite(id) {
    return favorites.some((item) => item.id === id);
  }

  return (
    <FavoritesContext.Provider
      value={{ favorites, toggleFavorite, isFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export default FavoritesProvider;