import { useState, useContext } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { useTransactions } from "../hooks/useTransactions";
import { formatPriceAZN } from "../utils/pricing";
import TransactionCard from "../components/TransactionCard";
import TransactionActions from "../components/TransactionActions";
import Message from "../components/Message";
import "./Transactions.css";

const TRANSITION_SUCCESS_LABELS = {
  confirmed: "Reservation confirmed and package stock reserved.",
  rejected: "Reservation request rejected.",
  withdrawn: "Reservation request withdrawn.",
  in_progress: "Order marked as ready for pickup.",
  completed: "Food collection completed.",
  cancelled: "Reservation cancelled and available capacity updated."
};

function getTransactionSavingsKopeks(tx) {
  if (typeof tx.savings === "number") {
    return Math.max(0, tx.savings);
  }

  if (
    typeof tx.originalTotalPrice === "number" &&
    typeof tx.totalPrice === "number"
  ) {
    return Math.max(0, tx.originalTotalPrice - tx.totalPrice);
  }

  return 0;
}

function TransactionsContent({ currentUser }) {
  const roles = currentUser.roles || [];
  const hasConsumerRole = roles.includes("consumer");
  const hasProviderRole = roles.includes("provider");
  const hasDualRoles = hasConsumerRole && hasProviderRole;

  const [roleFilter, setRoleFilter] = useState("all");
  const [feedback, setFeedback] = useState(null);

  const { transactions, loading, error, refetch } = useTransactions({
    role: roleFilter
  });

  const activeCount = transactions.filter(
    (tx) =>
      tx.status === "pending" ||
      tx.status === "confirmed" ||
      tx.status === "in_progress"
  ).length;

  const completedCount = transactions.filter(
    (tx) => tx.status === "completed"
  ).length;

  const totalSavedKopeks = transactions.reduce((sum, tx) => {
    if (tx.consumerId === currentUser.id && tx.status === "completed") {
      return sum + getTransactionSavingsKopeks(tx);
    }
    return sum;
  }, 0);

  function handleTransitionSuccess(updatedTransaction, nextStatus) {
    const label =
      TRANSITION_SUCCESS_LABELS[nextStatus] ||
      `Status updated to ${nextStatus}.`;

    setFeedback({
      type: "success",
      text: `#${updatedTransaction.id}: ${label}`
    });
    refetch();
  }

  function handleTransitionError(errorMessage, transaction) {
    setFeedback({
      type: "error",
      text: `#${transaction.id}: ${errorMessage}`
    });
    refetch();
  }

  return (
    <div className="transactions-page">
      <header className="transactions-header">
        <div>
          <h1>Transactions &amp; Reservations</h1>
          <p className="transactions-subtitle">
            Manage your surplus food reservations and pickup requests for{" "}
            <strong>{currentUser.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setFeedback(null);
            refetch();
          }}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {feedback && (
        <Message type={feedback.type}>
          <div className="tx-feedback-row">
            <span>{feedback.text}</span>
            <button
              type="button"
              className="tx-feedback-dismiss"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
            >
              Dismiss
            </button>
          </div>
        </Message>
      )}

      <section
        className="transactions-summary-bar"
        aria-label="Transaction summary"
      >
        <div className="tx-stat-box">
          <span className="tx-stat-label">Showing</span>
          <strong className="tx-stat-value">{transactions.length}</strong>
        </div>
        <div className="tx-stat-box">
          <span className="tx-stat-label">Active Reservations</span>
          <strong className="tx-stat-value">{activeCount}</strong>
        </div>
        <div className="tx-stat-box">
          <span className="tx-stat-label">Completed Pickups</span>
          <strong className="tx-stat-value">{completedCount}</strong>
        </div>
        {hasConsumerRole && (
          <div className="tx-stat-box">
            <span className="tx-stat-label">
              Actual Savings (Completed)
            </span>
            <strong className="tx-stat-value tx-stat-savings">
              {formatPriceAZN(totalSavedKopeks)}
            </strong>
          </div>
        )}
      </section>

      {hasDualRoles && (
        <div
          className="transactions-role-tabs"
          role="tablist"
          aria-label="Filter transactions by account role"
        >
          <button
            type="button"
            role="tab"
            aria-selected={roleFilter === "all"}
            className={`tx-role-tab ${roleFilter === "all" ? "active" : ""}`}
            onClick={() => setRoleFilter("all")}
          >
            All Activity
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={roleFilter === "consumer"}
            className={`tx-role-tab ${
              roleFilter === "consumer" ? "active" : ""
            }`}
            onClick={() => setRoleFilter("consumer")}
          >
            My Reservations (Customer)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={roleFilter === "provider"}
            className={`tx-role-tab ${
              roleFilter === "provider" ? "active" : ""
            }`}
            onClick={() => setRoleFilter("provider")}
          >
            Incoming Orders (Business)
          </button>
        </div>
      )}

      {loading && <p className="tx-state-text">Loading transactions...</p>}

      {!loading && error && (
        <Message type="error">
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" onClick={refetch}>
            Try Again
          </button>
        </Message>
      )}

      {!loading && !error && transactions.length === 0 && (
        <div className="tx-empty-state">
          <h3>No transactions found</h3>
          <p>
            {roleFilter === "provider"
              ? "No customers have reserved packages from your business listings yet."
              : "You do not have any food reservations yet. Browse available surplus packages to rescue food!"}
          </p>
          {hasConsumerRole && roleFilter !== "provider" && (
            <Link to="/" className="btn">
              Discover Food Packages
            </Link>
          )}
        </div>
      )}

      {!loading && !error && transactions.length > 0 && (
        <div className="transactions-list">
          {transactions.map((transaction) => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              currentUserId={currentUser.id}
              actions={
                <TransactionActions
                  transaction={transaction}
                  currentUserId={currentUser.id}
                  onTransitionSuccess={handleTransitionSuccess}
                  onTransitionError={handleTransitionError}
                />
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Transactions() {
  const { currentUser } = useContext(UserContext);

  if (!currentUser) {
    return (
      <div className="transactions-page">
        <h1>Transactions &amp; Reservations</h1>
        <Message type="info">
          Please select an account from the top menu to view your reservations
          and incoming orders.
        </Message>
      </div>
    );
  }

  return <TransactionsContent key={currentUser.id} currentUser={currentUser} />;
}

export default Transactions;