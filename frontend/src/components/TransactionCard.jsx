import { Link } from "react-router-dom";
import { formatPriceAZN } from "../utils/pricing";
import "./TransactionCard.css";

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "Ready for Pickup",
  completed: "Completed",
  withdrawn: "Withdrawn",
  rejected: "Rejected",
  cancelled: "Cancelled",
  expired: "Expired",
  no_show: "No-Show"
};

const ACTIVE_STATUSES = new Set(["pending", "confirmed", "in_progress"]);

function getPickupWindowBounds(transaction) {
  const snapshot = transaction?.listingSnapshot || {};
  const snapshotAttrs = snapshot.attributes || {};
  const availability = transaction?.availability || snapshot.availability || {};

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

function formatDateTime(isoString) {
  if (!isoString) {
    return null;
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatPickupWindow(transaction) {
  const { startAt, endAt } = getPickupWindowBounds(transaction);
  if (!startAt || !endAt) {
    return null;
  }

  const start = new Date(startAt);
  const end = new Date(endAt);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  const datePart = start.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
  const startTime = start.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
  const endTime = end.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  return `${datePart}, ${startTime} – ${endTime}`;
}

function isPickupWindowOverdue(transaction) {
  const statusKey = (transaction?.status || "").toLowerCase();
  if (!ACTIVE_STATUSES.has(statusKey)) {
    return false;
  }

  const { endAt } = getPickupWindowBounds(transaction);
  if (!endAt) {
    return false;
  }

  const endTimestamp = new Date(endAt).getTime();
  if (Number.isNaN(endTimestamp)) {
    return false;
  }

  return Date.now() >= endTimestamp;
}

function TransactionCard({ transaction, currentUserId, actions = null }) {
  if (!transaction) {
    return null;
  }

  const snapshot = transaction.listingSnapshot || {};
  const snapshotAttrs = snapshot.attributes || {};

  const isConsumerView = currentUserId === transaction.consumerId;
  const isProviderView = currentUserId === transaction.providerId;

  const statusKey = (transaction.status || "pending").toLowerCase();
  const statusLabel = STATUS_LABELS[statusKey] || transaction.status;
  const isOverdue = isPickupWindowOverdue(transaction);

  const listingTitle =
    snapshot.title ||
    transaction.listing?.title ||
    transaction.listingTitle ||
    `Food Package (${transaction.listingId})`;

  const pickupLocation =
    snapshot.pickupLocation ||
    snapshotAttrs.pickupLocation ||
    transaction.listing?.attributes?.pickupLocation ||
    transaction.pickupLocation ||
    null;

  const pickupWindow = formatPickupWindow(transaction);

  const consumerName =
    transaction.consumer?.name ||
    transaction.consumerName ||
    transaction.consumerId;

  const providerName =
    transaction.provider?.name ||
    transaction.providerName ||
    transaction.providerId;

  const pickupNote =
    transaction.consumerNote || transaction.requestDetails?.pickupNote || "";

  const createdLabel = formatDateTime(transaction.createdAt);

  return (
    <article
      className={`tx-card ${isOverdue ? "tx-card-overdue" : ""}`}
      aria-labelledby={`tx-title-${transaction.id}`}
    >
      <header className="tx-card-header">
        <div className="tx-card-title-group">
          <div className="tx-card-meta-row">
            <span className="tx-card-id">#{transaction.id}</span>
            {isConsumerView && (
              <span className="tx-role-badge tx-role-consumer">
                My Reservation
              </span>
            )}
            {isProviderView && (
              <span className="tx-role-badge tx-role-provider">
                Incoming Order
              </span>
            )}
            {isOverdue && (
              <span className="tx-overdue-badge">Pickup Window Ended</span>
            )}
          </div>
          <h3 id={`tx-title-${transaction.id}`} className="tx-card-title">
            {listingTitle}
          </h3>
        </div>

        <span className={`tx-status-badge tx-status-${statusKey}`}>
          {statusLabel}
        </span>
      </header>

      <div className="tx-card-body">
        <div className="tx-detail-grid">
          <p className="tx-detail-item">
            <span className="tx-detail-label">Quantity:</span>{" "}
            <strong>
              {transaction.quantity}{" "}
              {transaction.quantity === 1 ? "package" : "packages"}
            </strong>
          </p>

          <p className="tx-detail-item">
            <span className="tx-detail-label">Total Price:</span>{" "}
            <strong>{formatPriceAZN(transaction.totalPrice)}</strong>
            {typeof transaction.savings === "number" &&
              transaction.savings > 0 && (
                <span className="tx-savings-tag">
                  {" "}
                  (Saved {formatPriceAZN(transaction.savings)})
                </span>
              )}
          </p>

          {isConsumerView && (
            <p className="tx-detail-item">
              <span className="tx-detail-label">Provider:</span> {providerName}
            </p>
          )}

          {isProviderView && (
            <p className="tx-detail-item">
              <span className="tx-detail-label">Customer:</span> {consumerName}
            </p>
          )}

          {!isConsumerView && !isProviderView && (
            <p className="tx-detail-item">
              <span className="tx-detail-label">Parties:</span> {consumerName} →{" "}
              {providerName}
            </p>
          )}

          {pickupWindow && (
            <p className="tx-detail-item">
              <span className="tx-detail-label">Pickup Window:</span>{" "}
              {pickupWindow}
            </p>
          )}

          {pickupLocation && (
            <p className="tx-detail-item">
              <span className="tx-detail-label">Pickup Location:</span>{" "}
              {pickupLocation}
            </p>
          )}

          {createdLabel && (
            <p className="tx-detail-item">
              <span className="tx-detail-label">Reserved On:</span>{" "}
              {createdLabel}
            </p>
          )}
        </div>

        {isOverdue && isProviderView && statusKey === "in_progress" && (
          <p className="tx-card-overdue-hint">
            The pickup window has ended. Confirm if the customer collected the
            food, or cancel with a reason if uncollected.
          </p>
        )}

        {pickupNote && (
          <p className="tx-card-note">
            <span className="tx-detail-label">Pickup Note:</span> {pickupNote}
          </p>
        )}

        {transaction.rejectionReason && (
          <p className="tx-card-reason">
            <span className="tx-detail-label">Rejection Reason:</span>{" "}
            {transaction.rejectionReason}
          </p>
        )}

        {transaction.cancellationReason && (
          <p className="tx-card-reason">
            <span className="tx-detail-label">Cancellation Reason:</span>{" "}
            {transaction.cancellationReason}
          </p>
        )}

        {transaction.noShowReason && (
          <p className="tx-card-reason">
            <span className="tx-detail-label">No-Show Note:</span>{" "}
            {transaction.noShowReason}
          </p>
        )}
      </div>

      <footer className="tx-card-footer">
        <Link
          to={`/transactions/${transaction.id}`}
          className="btn btn-secondary tx-details-link"
        >
          View Details
        </Link>

        {actions && <div className="tx-card-actions">{actions}</div>}
      </footer>
    </article>
  );
}

export default TransactionCard;