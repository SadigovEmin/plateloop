import { useContext } from "react";
import { NavLink } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import "./Navbar.css";

function Navbar() {
  const { currentUser } = useContext(UserContext);

  return (
    <nav className="navbar">
      <NavLink to="/">Home</NavLink>
      <NavLink to="/favorites">Favorites</NavLink>
      <NavLink to="/dashboard">Dashboard</NavLink>
      {currentUser && <NavLink to="/transactions">Transactions</NavLink>}
      {currentUser && <NavLink to="/profile">Profile</NavLink>}
    </nav>
  );
}

export default Navbar;