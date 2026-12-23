import { useState, useEffect } from "react";
import { UserContext } from "./UserContext";
import { getUsers } from "../services/api";

export default function UserProvider({ children }) {
  const [users, setUsers] = useState([]);

  const [selectedUserId, setSelectedUserId] = useState(
    () => localStorage.getItem("selectedUserId") || ""
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadUsers() {
      try {
        const data = await getUsers();

        if (!ignore) {
          setUsers(data);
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

    loadUsers();

    return () => {
      ignore = true;
    };
  }, []);

  const currentUser =
    users.find(user => user.id === selectedUserId) || null;

  function switchUser(id) {
    setSelectedUserId(id);
    localStorage.setItem("selectedUserId", id);
  }

  // Called after a profile is saved, so the new name appears everywhere.
  function updateUser(updatedUser) {
    setUsers((current) =>
      current.map((user) =>
        user.id === updatedUser.id ? { ...user, ...updatedUser } : user
      )
    );
  }

  return (
    <UserContext.Provider
      value={{
        users,
        currentUser,
        switchUser,
        updateUser,
        loading,
        error
      }}
    >
      {children}
    </UserContext.Provider>
  );
}