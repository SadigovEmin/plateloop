import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPriceAZN } from "../utils/pricing";

function TransactionHistory({ transactions, userId }) {
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");

  const filtered = transactions.filter(
    (tx) => status === "all" || tx.status === status
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    if (sort === "highest") {
      return b.totalPrice - a.totalPrice;
    }

    if (sort === "lowest") {
      return a.totalPrice - b.totalPrice;
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <section>
      <h2>Transaction History</h2>

      <div className="history-filters">
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="in_progress">Ready for Pickup</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
          <option value="expired">Expired</option>
        </select>

        <select
          aria-label="Sort transactions"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="highest">Highest Price</option>
          <option value="lowest">Lowest Price</option>
        </select>
      </div>

      <p>Total transactions: {sorted.length}</p>

      {sorted.length === 0 && (
        <p>No transactions found.</p>
      )}

      {sorted.map((tx) => (
        <div className="dashboard-order" key={tx.id}>
          <h3>{tx.listing?.title || tx.listingId}</h3>

          <p>
            {tx.consumerId === userId
              ? "My Reservation"
              : "Incoming Order"}
          </p>

          <p>Quantity: {tx.quantity}</p>

          <p>Total: {formatPriceAZN(tx.totalPrice)}</p>

          <p>
            Status:{" "}
            {tx.status === "in_progress"
              ? "Ready for Pickup"
              : tx.status}
          </p>

          <p>
            Date: {new Date(tx.createdAt).toLocaleDateString()}
          </p>

          <Link to={`/listings/${tx.listingId}`}>
            View Product
          </Link>
        </div>
      ))}
    </section>
  );
}

export default TransactionHistory;