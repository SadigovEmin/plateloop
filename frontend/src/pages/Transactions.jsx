import { useState, useEffect, useContext, useCallback } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { getAllTransactions } from "../services/transactionApi";
import { formatPriceAZN } from "../utils/pricing";
import TransactionCard from "../components/TransactionCard";
import TransactionActions from "../components/TransactionActions";
import TransactionFilters from "../components/TransactionFilters";
import Message from "../components/Message";
import "./Transactions.css";

const INITIAL_FILTERS = {
  search: "",
  status: "all",
  fromDate: "",
  toDate: "",
  sort: "newest"
};

const TRANSITION_SUCCESS_LABELS = {
  confirmed: "Reservation confirmed and package stock reserved.",
  rejected: "Reservation request rejected.",
  withdrawn: "Reservation request withdrawn.",
  in_progress: "Order marked as ready for pickup.",
  completed: "Food collection completed.",
  cancelled: "Reservation cancelled and available capacity updated."
};

function getPickupWindowBounds(tx) {
  const snapshot = tx?.listingSnapshot || {};
  const snapshotAttrs = snapshot.attributes || {};
  const availability = tx?.availability || snapshot.availability || {};

  const startAt =
    snapshot.pickupStart ||
    snapshot.pickupWindowStart ||
    snapshot.startAt ||
    snapshotAttrs.pickupStart ||
    availability.startAt ||
    null;

  const endAt =
    snapshot.pickupEnd ||
    snapshot.pickupWindowEnd ||
    snapshot.endAt ||
    snapshotAttrs.pickupEnd ||
    availability.endAt ||
    null;

  return { startAt, endAt };
}

function getTransactionSavingsKopeks(tx) {
  if (typeof tx.savings === "number") {
    return Math.max(0, tx.savings);
  }

  const snapshot = tx?.listingSnapshot || {};
  const snapshotAttrs = snapshot.attributes || {};
  const originalUnitPrice = snapshot.originalPrice ?? snapshotAttrs.originalPrice;

  const originalTotalKopeks =
    typeof tx.originalTotalPrice === "number"
      ? tx.originalTotalPrice
      : typeof originalUnitPrice === "number"
        ? originalUnitPrice * (Number(tx.quantity) || 0)
        : null;

  if (
    typeof originalTotalKopeks === "number" &&
    typeof tx.totalPrice === "number"
  ) {
    return Math.max(0, originalTotalKopeks - tx.totalPrice);
  }

  return 0;
}

function isPickupWindowEnded(tx) {
  const { endAt } = getPickupWindowBounds(tx);
  if (!endAt) {
    return false;
  }

  const endTimestamp = new Date(endAt).getTime();
  return !Number.isNaN(endTimestamp) && Date.now() >= endTimestamp;
}

function needsAttention(tx, currentUserId) {
  if (tx.status === "pending" && tx.providerId === currentUserId) {
    return true;
  }

  if (
    (tx.status === "confirmed" || tx.status === "in_progress") &&
    isPickupWindowEnded(tx)
  ) {
    return true;
  }

  return false;
}

function TransactionsContent({ currentUser }) {
  const roles = currentUser.roles || [];
  const hasConsumerRole = roles.includes("consumer");
  const hasProviderRole = roles.includes("provider");
  const hasDualRoles = hasConsumerRole && hasProviderRole;

  const [roleFilter, setRoleFilter] = useState("all");
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const loadAllTransactions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const records = await getAllTransactions(currentUser.id, {
        role: roleFilter
      });
      setTransactions(records);
    } catch (err) {
      setError(err?.message || "Failed to load transactions.");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser.id, roleFilter]);

  useEffect(() => {
    let ignore = false;

    async function fetchTransactions() {
      setLoading(true);
      setError("");

      try {
        const records = await getAllTransactions(currentUser.id, {
          role: roleFilter
        });
        if (!ignore) {
          setTransactions(records);
        }
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Failed to load transactions.");
          setTransactions([]);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchTransactions();

    return () => {
      ignore = true;
    };
  }, [currentUser.id, roleFilter]);

  function handleFilterChange(field, value) {
    setFilters((previous) => ({
      ...previous,
      [field]: value
    }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
  }

  // Full-dataset FoodRescue statistics (M09.04, FR10, M07.06)
  const attentionCount = transactions.filter((tx) =>
    needsAttention(tx, currentUser.id)
  ).length;

  const activeCount = transactions.filter(
    (tx) =>
      tx.status === "pending" ||
      tx.status === "confirmed" ||
      tx.status === "in_progress"
  ).length;

  const completedTransactions = transactions.filter(
    (tx) => tx.status === "completed"
  );

  const completedCount = completedTransactions.length;

  const packagesRescued = completedTransactions.reduce(
    (sum, tx) => sum + (Number(tx.quantity) || 0),
    0
  );

  const totalSavedKopeks = completedTransactions.reduce((sum, tx) => {
    if (tx.consumerId === currentUser.id) {
      return sum + getTransactionSavingsKopeks(tx);
    }
    return sum;
  }, 0);

  const providerRevenueKopeks = completedTransactions.reduce((sum, tx) => {
    if (tx.providerId === currentUser.id) {
      return sum + (Number(tx.totalPrice) || 0);
    }
    return sum;
  }, 0);

  // Filter and sort full dataset (M09.02, M09.03)
  const searchQuery = filters.search.trim().toLowerCase();

  const filteredTransactions = transactions
    .filter((tx) => {
      if (filters.status === "attention") {
        if (!needsAttention(tx, currentUser.id)) {
          return false;
        }
      } else if (filters.status === "active") {
        if (
          tx.status !== "pending" &&
          tx.status !== "confirmed" &&
          tx.status !== "in_progress"
        ) {
          return false;
        }
      } else if (filters.status !== "all" && tx.status !== filters.status) {
        return false;
      }

      if (filters.fromDate && tx.createdAt) {
        const createdDay = tx.createdAt.slice(0, 10);
        if (createdDay < filters.fromDate) {
          return false;
        }
      }

      if (filters.toDate && tx.createdAt) {
        const createdDay = tx.createdAt.slice(0, 10);
        if (createdDay > filters.toDate) {
          return false;
        }
      }

      if (searchQuery) {
        const snapshot = tx.listingSnapshot || {};
        const snapshotAttrs = snapshot.attributes || {};
        const haystack = [
          tx.id,
          snapshot.title,
          tx.listing?.title,
          tx.listingTitle,
          tx.consumer?.name,
          tx.consumerName,
          tx.provider?.name,
          tx.providerName,
          snapshot.pickupLocation,
          snapshotAttrs.pickupLocation,
          tx.listing?.attributes?.pickupLocation,
          tx.pickupLocation
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(searchQuery)) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      if (filters.sort === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }

      if (filters.sort === "pickup_soonest") {
        const aStart = new Date(
          getPickupWindowBounds(a).startAt || Number.MAX_SAFE_INTEGER
        );
        const bStart = new Date(
          getPickupWindowBounds(b).startAt || Number.MAX_SAFE_INTEGER
        );
        return aStart - bStart;
      }

      if (filters.sort === "price_desc") {
        return (b.totalPrice || 0) - (a.totalPrice || 0);
      }

      if (filters.sort === "savings_desc") {
        return getTransactionSavingsKopeks(b) - getTransactionSavingsKopeks(a);
      }

      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

  function handleTransitionSuccess(updatedTransaction, nextStatus) {
    const label =
      TRANSITION_SUCCESS_LABELS[nextStatus] ||
      `Status updated to ${nextStatus}.`;

    setFeedback({
      type: "success",
      text: `#${updatedTransaction.id}: ${label}`
    });
    loadAllTransactions();
  }

  function handleTransitionError(errorMessage, transaction) {
    setFeedback({
      type: "error",
      text: `#${transaction.id}: ${errorMessage}`
    });
    loadAllTransactions();
  }

  return (
    <div className="transactions-page">
      <header className="transactions-header">
        <div>
          <h1>Transactions &amp; History</h1>
          <p className="transactions-subtitle">
            Monitor active reservations, pending approvals, and historical
            collections for <strong>{currentUser.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setFeedback(null);
            loadAllTransactions();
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

      {!loading && !error && attentionCount > 0 && (
        <div
          className="tx-attention-banner"
          role="region"
          aria-label="Pending actions"
        >
          <div>
            <strong>
              {attentionCount}{" "}
              {attentionCount === 1
                ? "transaction requires"
                : "transactions require"}{" "}
              your attention
            </strong>
            <p>
              Includes pending reservation requests awaiting confirmation or
              orders whose pickup window has ended.
            </p>
          </div>
          <button
            type="button"
            className="btn tx-btn-sm"
            onClick={() =>
              handleFilterChange(
                "status",
                filters.status === "attention" ? "all" : "attention"
              )
            }
          >
            {filters.status === "attention"
              ? "Show All Records"
              : "Filter Needs Attention"}
          </button>
        </div>
      )}

      <section
        className="transactions-summary-bar"
        aria-label="Transaction statistics"
      >
        <div className="tx-stat-box">
          <span className="tx-stat-label">Needs Attention</span>
          <strong className="tx-stat-value">{attentionCount}</strong>
        </div>
        <div className="tx-stat-box">
          <span className="tx-stat-label">Active &amp; Upcoming</span>
          <strong className="tx-stat-value">{activeCount}</strong>
        </div>
        <div className="tx-stat-box">
          <span className="tx-stat-label">Completed Pickups</span>
          <strong className="tx-stat-value">{completedCount}</strong>
        </div>
        <div className="tx-stat-box">
          <span className="tx-stat-label">Packages Rescued</span>
          <strong className="tx-stat-value">{packagesRescued}</strong>
        </div>
        {hasConsumerRole ? (
          <div className="tx-stat-box">
            <span className="tx-stat-label">Actual Savings (Completed)</span>
            <strong className="tx-stat-value tx-stat-savings">
              {formatPriceAZN(totalSavedKopeks)}
            </strong>
          </div>
        ) : (
          <div className="tx-stat-box">
            <span className="tx-stat-label">Completed Revenue</span>
            <strong className="tx-stat-value tx-stat-savings">
              {formatPriceAZN(providerRevenueKopeks)}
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

      {!loading && !error && transactions.length > 0 && (
        <TransactionFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
          totalCount={transactions.length}
          filteredCount={filteredTransactions.length}
        />
      )}

      {loading && <p className="tx-state-text">Loading transactions...</p>}

      {!loading && error && (
        <Message type="error">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadAllTransactions}
          >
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

      {!loading &&
        !error &&
        transactions.length > 0 &&
        filteredTransactions.length === 0 && (
          <div className="tx-empty-state">
            <h3>No matching transactions</h3>
            <p>
              No reservations or historical records match your current filter
              criteria.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          </div>
        )}

      {!loading && !error && filteredTransactions.length > 0 && (
        <div className="transactions-list">
          {filteredTransactions.map((transaction) => (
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
        <h1>Transactions &amp; History</h1>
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