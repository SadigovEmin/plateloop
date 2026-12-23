import { useContext } from "react";
import { UserContext } from "./context/UserContext";

function App() {
  const {
    users,
    currentUser,
    switchUser,
    loading,
    error
  } = useContext(UserContext);

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <h1>PlateLoop</h1>

      <h2>Select Account</h2>

      <select
        aria-label="Select account"
        value={currentUser?.id || ""}
        onChange={(e) => switchUser(e.target.value)}
      >
        <option value="">Select a user</option>

        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} - {user.id}
          </option>
        ))}
      </select>

      {currentUser && (
        <div>
          <h2>Welcome, {currentUser.name}</h2>
          <p>ID: {currentUser.id}</p>
          <p>Location: {currentUser.location}</p>
          <p>Roles: {currentUser.roles.join(", ")}</p>
        </div>
      )}

      <p>Total users: {users.length}</p>
    </div>
  );
}

export default App;