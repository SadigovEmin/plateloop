import { useContext } from "react";
import { Routes, Route } from "react-router-dom";
import { UserContext } from "./context/UserContext";

import Home from "./pages/Home";
import Favorites from "./pages/Favorites";
import Dashboard from "./pages/Dashboard";
import BusinessPanel from "./pages/BusinessPanel";
import Transactions from "./pages/Transactions";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import ListingDetails from "./pages/ListingDetails";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import TransactionDetails from "./pages/TransactionDetails";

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
      <Navbar />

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

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listings/:id" element={<ListingDetails />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/business" element={<BusinessPanel />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions/:id" element={<TransactionDetails />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users/:userId" element={<PublicProfile />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;