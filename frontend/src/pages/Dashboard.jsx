import { useContext } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { useTransactions } from "../hooks/useTransactions";
import { calculateStats } from "../utils/dashboardStats";
import { formatPriceAZN } from "../utils/pricing";
import TransactionHistory from "../components/TransactionHistory";
import "./Dashboard.css";

function Dashboard() {
  const { currentUser } = useContext(UserContext);

  const { transactions, loading, error, refetch } =
    useTransactions();

  if (!currentUser) {
    return <p>Please select an account.</p>;
  }

  if (loading) return <p>Loading dashboard...</p>;

  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button onClick={refetch}>Retry</button>
      </div>
    );
  }

  const stats = calculateStats(transactions, currentUser.id);

  const isConsumer = currentUser.roles.includes("consumer");
  const isProvider = currentUser.roles.includes("provider");

  return (
    <div className="dashboard">
      <h1>My Dashboard</h1>

      <button onClick={refetch}>Refresh</button>

      {isConsumer && (
        <section>
          <h2>Customer Statistics</h2>

          <div className="stats-grid">
            <div className="stat-card">
              <h3>Packages Rescued</h3>
              <p>{stats.packagesRescued}</p>
            </div>

            <div className="stat-card">
              <h3>Total Savings</h3>
              <p>{formatPriceAZN(stats.totalSavings)}</p>
            </div>

            <div className="stat-card">
              <h3>Total Spending</h3>
              <p>{formatPriceAZN(stats.totalSpending)}</p>
            </div>

            <div className="stat-card">
              <h3>Collection Rate</h3>
              <p>{stats.collectionRate}%</p>
            </div>
          </div>

          <h2>Pending Reservations</h2>

          {stats.pending.length === 0 && (
            <p>No pending reservations.</p>
          )}

          {stats.pending.map((tx) => (
            <div className="dashboard-order" key={tx.id}>
              <h3>{tx.listing?.title || tx.listingId}</h3>
              <p>Quantity: {tx.quantity}</p>
              <p>Price: {formatPriceAZN(tx.totalPrice)}</p>
              <p>Status: Pending</p>

              <Link to={`/listings/${tx.listingId}`}>
                View Product
              </Link>
            </div>
          ))}

          <h2>Upcoming Reservations</h2>

          {stats.upcoming.length === 0 && (
            <p>No upcoming reservations.</p>
          )}

          {stats.upcoming.map((tx) => (
            <div className="dashboard-order" key={tx.id}>
              <h3>{tx.listing?.title || tx.listingId}</h3>

              <p>Quantity: {tx.quantity}</p>

              <p>Price: {formatPriceAZN(tx.totalPrice)}</p>

              <p>
                Status:{" "}
                {tx.status === "in_progress"
                  ? "Ready for Pickup"
                  : "Confirmed"}
              </p>

              <Link to={`/listings/${tx.listingId}`}>
                View Product
              </Link>
            </div>
          ))}
        </section>
      )}

      {isProvider && (
        <section>
          <h2>Business Statistics</h2>

          <div className="stats-grid">
            <div className="stat-card">
              <h3>Packages Sold</h3>
              <p>{stats.packagesSold}</p>
            </div>

            <div className="stat-card">
              <h3>Total Revenue</h3>
              <p>{formatPriceAZN(stats.businessRevenue)}</p>
            </div>

            <div className="stat-card">
              <h3>Pending Requests</h3>
              <p>{stats.businessPending.length}</p>
            </div>

            <div className="stat-card">
              <h3>Completed Orders</h3>
              <p>{stats.businessCompleted.length}</p>
            </div>
          </div>

          <h2>Incoming Requests</h2>

          {stats.businessPending.length === 0 && (
            <p>No pending customer requests.</p>
          )}

          {stats.businessPending.map((tx) => (
            <div className="dashboard-order" key={tx.id}>
              <h3>{tx.listing?.title || tx.listingId}</h3>
              <p>Customer: {tx.consumerId}</p>
              <p>Quantity: {tx.quantity}</p>
              <p>Price: {formatPriceAZN(tx.totalPrice)}</p>

              <Link to="/transactions">
                Manage Requests
              </Link>
            </div>
          ))}
        </section>
      )}

      <TransactionHistory
        key={currentUser.id}
        transactions={transactions}
        userId={currentUser.id}
      />

      <Link to="/transactions" className="dashboard-link">
        View All Transactions
      </Link>
    </div>
  );
}

export default Dashboard;