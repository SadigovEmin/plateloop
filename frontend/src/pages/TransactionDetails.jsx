import { useState, useEffect, useContext, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { getTransactionById } from "../services/transactionApi";
import {
  getTransactionReview,
  createReview,
  updateReview
} from "../services/reviewApi";
import { formatPriceAZN } from "../utils/pricing";
import TransactionActions from "../components/TransactionActions";
import Message from "../components/Message";
import "../styles/forms.css";
import "./TransactionDetails.css";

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
    return "—";
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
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
    return "Not specified";
  }

  const start = new Date(startAt);
  const end = new Date(endAt);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "Not specified";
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

function TransactionDetailsContent({ currentUser, transactionId }) {
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [existingReview, setExistingReview] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadTransaction = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const tx = await getTransactionById(currentUser.id, transactionId);
      setTransaction(tx);

      if (tx?.status === "completed" && tx?.consumerId === currentUser.id) {
        try {
          const review = await getTransactionReview(currentUser.id, tx.id);
          setExistingReview(review);
          if (review) {
            setRating(review.rating || 5);
            setComment(review.comment || "");
          } else {
            setRating(5);
            setComment("");
          }
        } catch {
          setExistingReview(null);
        }
      } else {
        setExistingReview(null);
      }
    } catch (err) {
      setError(err?.message || "Unable to load transaction details.");
      setTransaction(null);
    } finally {
      setLoading(false);
    }
  }, [currentUser.id, transactionId]);

  useEffect(() => {
    let ignore = false;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const tx = await getTransactionById(currentUser.id, transactionId);
        if (ignore) {
          return;
        }
        setTransaction(tx);

        if (tx?.status === "completed" && tx?.consumerId === currentUser.id) {
          try {
            const review = await getTransactionReview(currentUser.id, tx.id);
            if (!ignore) {
              setExistingReview(review);
              if (review) {
                setRating(review.rating || 5);
                setComment(review.comment || "");
              }
            }
          } catch {
            if (!ignore) {
              setExistingReview(null);
            }
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err?.message || "Unable to load transaction details.");
          setTransaction(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchInitial();

    return () => {
      ignore = true;
    };
  }, [currentUser.id, transactionId]);

  async function handleReviewSubmit(event) {
    event.preventDefault();
    if (submittingReview || !transaction) {
      return;
    }

    const numericRating = Number(rating);
    const trimmedComment = comment.trim();

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      setReviewError("Please select an integer rating between 1 and 5.");
      return;
    }

    if (trimmedComment.length < 3) {
      setReviewError("Please enter a review comment (at least 3 characters).");
      return;
    }

    setReviewError("");
    setReviewSuccess("");
    setSubmittingReview(true);

    try {
      let saved;
      if (existingReview) {
        saved = await updateReview(currentUser.id, existingReview.id, {
          rating: numericRating,
          comment: trimmedComment
        });
        setReviewSuccess("Your review has been updated.");
      } else {
        saved = await createReview(currentUser.id, {
          transactionId: transaction.id,
          rating: numericRating,
          comment: trimmedComment
        });
        setReviewSuccess("Thank you! Your review has been submitted.");
      }
      setExistingReview(saved);
    } catch (err) {
      setReviewError(err?.message || "Unable to save review.");
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) {
    return (
      <div className="tx-details-page">
        <p className="tx-state-text">Loading transaction details...</p>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="tx-details-page">
        <Link to="/transactions" className="tx-back-link">
          &larr; Back to Transactions
        </Link>
        <Message type="error">
          <p>{error || "Transaction not found."}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadTransaction}
          >
            Try Again
          </button>
        </Message>
      </div>
    );
  }

  const snapshot = transaction.listingSnapshot || {};
  const snapshotAttrs = snapshot.attributes || {};

  const statusKey = (transaction.status || "pending").toLowerCase();
  const statusLabel = STATUS_LABELS[statusKey] || transaction.status;
  const isConsumer = currentUser.id === transaction.consumerId;
  const isProvider = currentUser.id === transaction.providerId;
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
    "See business profile";

  const dietaryTags =
    snapshot.dietaryTags ||
    snapshotAttrs.dietaryTags ||
    transaction.listing?.attributes?.dietaryTags ||
    [];

  const allergens =
    snapshot.allergens ||
    snapshotAttrs.allergens ||
    transaction.listing?.attributes?.allergens ||
    [];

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

  const unitPriceKopeks =
    typeof transaction.unitPrice === "number"
      ? transaction.unitPrice
      : typeof snapshot.price === "number"
        ? snapshot.price
        : transaction.quantity > 0
          ? Math.round((transaction.totalPrice || 0) / transaction.quantity)
          : 0;

  const originalTotalKopeks =
    typeof transaction.originalTotalPrice === "number"
      ? transaction.originalTotalPrice
      : typeof (snapshot.originalPrice ?? snapshotAttrs.originalPrice) === "number"
        ? (snapshot.originalPrice ?? snapshotAttrs.originalPrice) *
          (Number(transaction.quantity) || 0)
        : null;

  const savingsKopeks =
    typeof transaction.savings === "number"
      ? Math.max(0, transaction.savings)
      : typeof originalTotalKopeks === "number" &&
          typeof transaction.totalPrice === "number"
        ? Math.max(0, originalTotalKopeks - transaction.totalPrice)
        : 0;

  const historyEntries =
    Array.isArray(transaction.statusHistory) &&
    transaction.statusHistory.length > 0
      ? transaction.statusHistory
      : [
          {
            status: transaction.status,
            changedAt: transaction.createdAt,
            changedBy: transaction.consumerId,
            note: "Reservation created"
          }
        ];

  return (
    <div className="tx-details-page">
      <div className="tx-details-topbar">
        <Link to="/transactions" className="tx-back-link">
          &larr; Back to Transactions
        </Link>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={loadTransaction}
        >
          Refresh
        </button>
      </div>

      {feedback && (
        <Message type={feedback.type}>
          <div className="tx-feedback-row">
            <span>{feedback.text}</span>
            <button
              type="button"
              className="tx-feedback-dismiss"
              onClick={() => setFeedback(null)}
            >
              Dismiss
            </button>
          </div>
        </Message>
      )}

      <header className="tx-details-hero">
        <div>
          <div className="tx-details-badges">
            <span className="tx-card-id">#{transaction.id}</span>
            {isConsumer && (
              <span className="tx-role-badge tx-role-consumer">
                My Reservation
              </span>
            )}
            {isProvider && (
              <span className="tx-role-badge tx-role-provider">
                Incoming Order
              </span>
            )}
            {isOverdue && (
              <span className="tx-overdue-badge">Pickup Window Ended</span>
            )}
          </div>
          <h1>{listingTitle}</h1>
          <p className="tx-details-sub">
            Reserved on {formatDateTime(transaction.createdAt)}
          </p>
        </div>

        <div className="tx-details-hero-right">
          <span className={`tx-status-badge tx-status-${statusKey}`}>
            {statusLabel}
          </span>
          <TransactionActions
            transaction={transaction}
            currentUserId={currentUser.id}
            onTransitionSuccess={(_, nextStatus) => {
              setFeedback({
                type: "success",
                text: `Status updated to ${
                  STATUS_LABELS[nextStatus] || nextStatus
                }.`
              });
              loadTransaction();
            }}
            onTransitionError={(errorMessage) => {
              setFeedback({
                type: "error",
                text: errorMessage
              });
              loadTransaction();
            }}
          />
        </div>
      </header>

      {isOverdue && (
        <Message type="info">
          The scheduled pickup window ({formatPickupWindow(transaction)})
          has ended while this transaction is still{" "}
          <strong>{statusLabel}</strong>.
        </Message>
      )}

      <div className="tx-details-grid">
        <section className="tx-details-card">
          <h2>Reservation &amp; Pickup Details</h2>
          <dl className="tx-dl">
            <div>
              <dt>Food Listing</dt>
              <dd>
                <Link to={`/listings/${transaction.listingId}`}>
                  {listingTitle}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Business (Provider)</dt>
              <dd>
                <Link to={`/users/${transaction.providerId}`}>
                  {providerName}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Customer (Consumer)</dt>
              <dd>
                <Link to={`/users/${transaction.consumerId}`}>
                  {consumerName}
                </Link>
              </dd>
            </div>
            <div>
              <dt>Pickup Window</dt>
              <dd>{formatPickupWindow(transaction)}</dd>
            </div>
            <div>
              <dt>Pickup Location</dt>
              <dd>{pickupLocation}</dd>
            </div>
            {dietaryTags.length > 0 && (
              <div>
                <dt>Dietary Tags</dt>
                <dd>{dietaryTags.join(", ")}</dd>
              </div>
            )}
            {allergens.length > 0 && (
              <div>
                <dt>Allergens</dt>
                <dd>{allergens.join(", ")}</dd>
              </div>
            )}
            {pickupNote && (
              <div>
                <dt>Customer Pickup Note</dt>
                <dd>{pickupNote}</dd>
              </div>
            )}
            {transaction.rejectionReason && (
              <div>
                <dt>Rejection Reason</dt>
                <dd className="tx-reason-highlight">
                  {transaction.rejectionReason}
                </dd>
              </div>
            )}
            {transaction.cancellationReason && (
              <div>
                <dt>Cancellation Reason</dt>
                <dd className="tx-reason-highlight">
                  {transaction.cancellationReason}
                </dd>
              </div>
            )}
          </dl>
        </section>

        <section className="tx-details-card">
          <h2>Locked Pricing Breakdown</h2>
          <p className="tx-pricing-caption">
            Prices are locked at reservation creation in qəpik and displayed in
            AZN.
          </p>
          <dl className="tx-dl">
            <div>
              <dt>Discounted Unit Price</dt>
              <dd>{formatPriceAZN(unitPriceKopeks)} / package</dd>
            </div>
            <div>
              <dt>Reserved Quantity</dt>
              <dd>
                {transaction.quantity}{" "}
                {transaction.quantity === 1 ? "package" : "packages"}
              </dd>
            </div>
            <div>
              <dt>Total Amount</dt>
              <dd className="tx-price-total">
                {formatPriceAZN(transaction.totalPrice)}
              </dd>
            </div>
            <div>
              <dt>
                {statusKey === "completed"
                  ? "Actual Food Rescue Savings"
                  : "Estimated Savings (Counted Upon Completion)"}
              </dt>
              <dd className="tx-savings-highlight">
                {formatPriceAZN(savingsKopeks)}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="tx-details-card">
        <h2>Status History Timeline</h2>
        <ol className="tx-timeline">
          {historyEntries.map((entry, index) => {
            const entryKey = (entry.status || "pending").toLowerCase();
            const entryLabel = STATUS_LABELS[entryKey] || entry.status;
            const entryTime =
              entry.changedAt || entry.timestamp || entry.at || null;
            const entryReason = entry.reason || entry.note || "";

            return (
              <li
                key={`${entry.status}-${entryTime || index}`}
                className="tx-timeline-item"
              >
                <div className="tx-timeline-dot" aria-hidden="true" />
                <div className="tx-timeline-content">
                  <div className="tx-timeline-top">
                    <span className={`tx-status-badge tx-status-${entryKey}`}>
                      {entryLabel}
                    </span>
                    <span className="tx-timeline-time">
                      {formatDateTime(entryTime)}
                    </span>
                  </div>
                  {entry.changedBy && (
                    <p className="tx-timeline-actor">
                      Updated by: <strong>{entry.changedBy}</strong>
                    </p>
                  )}
                  {entryReason && (
                    <p className="tx-timeline-reason">{entryReason}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {isConsumer && (
        <section className="tx-details-card">
          <h2>Consumer Review</h2>

          {statusKey === "cancelled" && (
            <Message type="info">
              Cancelled reservations are not eligible for reviews under
              FoodRescue rules.
            </Message>
          )}

          {statusKey !== "completed" && statusKey !== "cancelled" && (
            <Message type="info">
              Reviews become available after your food package collection is
              marked <strong>Completed</strong>.
            </Message>
          )}

          {statusKey === "completed" && (
            <form className="form" onSubmit={handleReviewSubmit} noValidate>
              {reviewSuccess && (
                <Message type="success">{reviewSuccess}</Message>
              )}
              {reviewError && <Message type="error">{reviewError}</Message>}

              <div className="form-field">
                <label htmlFor="tx-review-rating">Rating (1 to 5 Stars)</label>
                <select
                  id="tx-review-rating"
                  value={rating}
                  disabled={submittingReview}
                  onChange={(event) => setRating(Number(event.target.value))}
                >
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Good</option>
                  <option value={3}>3 - Average</option>
                  <option value={2}>2 - Below Expectations</option>
                  <option value={1}>1 - Poor</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="tx-review-comment">Your Review</label>
                <textarea
                  id="tx-review-comment"
                  rows={3}
                  maxLength={500}
                  placeholder="Share your experience with food quality and pickup smoothness..."
                  value={comment}
                  disabled={submittingReview}
                  onChange={(event) => setComment(event.target.value)}
                />
                <span className="field-hint">{comment.length}/500</span>
              </div>

              <div className="actions">
                <button
                  type="submit"
                  className="btn"
                  disabled={submittingReview}
                >
                  {submittingReview
                    ? "Saving Review..."
                    : existingReview
                      ? "Update Review"
                      : "Submit Review"}
                </button>
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
}

function TransactionDetails() {
  const { id } = useParams();
  const { currentUser } = useContext(UserContext);

  if (!currentUser) {
    return (
      <div className="tx-details-page">
        <h1>Transaction Details</h1>
        <Message type="info">
          Please select an account from the top menu to view transaction
          details.
        </Message>
      </div>
    );
  }

  return (
    <TransactionDetailsContent
      key={`${currentUser.id}-${id}`}
      currentUser={currentUser}
      transactionId={id}
    />
  );
}

export default TransactionDetails;