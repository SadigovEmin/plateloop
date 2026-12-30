import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import {
  getListingAvailability,
  createTransaction
} from "../services/transactionApi";
import {
  formatPriceAZN,
  calculateDiscountPercent,
  calculateReservationTotals
} from "../utils/pricing";
import Message from "./Message";
import ReservationSummary from "./ReservationSummary";
import "../styles/forms.css";
import "./ReservationForm.css";

function formatWindowRange(startAt, endAt) {
  if (!startAt || !endAt) {
    return "Schedule unavailable";
  }

  const start = new Date(startAt);
  const end = new Date(endAt);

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

function ReservationFormContent({
  listing,
  currentUser,
  onReservationCreated
}) {
  const [availabilityState, setAvailabilityState] = useState({
    listingId: "",
    periods: [],
    error: null
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [quantityInput, setQuantityInput] = useState("1");
  const [pickupNote, setPickupNote] = useState("");
  const [validationError, setValidationError] = useState("");
  const [showSummary, setShowSummary] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedTransaction, setConfirmedTransaction] = useState(null);

  const listingId = listing.id;

  useEffect(() => {
    let ignore = false;

    async function fetchAvailability() {
      try {
        const periods = await getListingAvailability(listingId);
        if (!ignore) {
          setAvailabilityState({
            listingId,
            periods,
            error: null
          });
        }
      } catch (err) {
        if (!ignore) {
          setAvailabilityState({
            listingId,
            periods: [],
            error: err.message || "Failed to load pickup availability."
          });
        }
      }
    }

    fetchAvailability();

    return () => {
      ignore = true;
    };
  }, [listingId, refreshTrigger]);

  const loadingAvailability = availabilityState.listingId !== listingId;
  const periods = loadingAvailability ? [] : availabilityState.periods;
  const availabilityError = loadingAvailability ? null : availabilityState.error;

  const activePeriod =
    periods.find((period) => period.status === "active") || periods[0] || null;

  const isConsumer = Boolean(currentUser?.roles?.includes("consumer"));
  const isOwnListing = Boolean(
    currentUser && currentUser.id === listing.providerId
  );
  const isListingActive = listing.status === "active";

  const isWindowExpired = Boolean(
    activePeriod &&
      (activePeriod.expired || new Date(activePeriod.endAt) <= new Date())
  );
  const isWindowActive = activePeriod?.status === "active";
  const availableStock = activePeriod ? Number(activePeriod.availableQuantity) : 0;

  const originalPrice = listing.attributes?.originalPrice ?? listing.price;
  const discountPercent = calculateDiscountPercent(originalPrice, listing.price);

  const parsedQuantity = Number(quantityInput);
  const validQuantityForPreview =
    Number.isInteger(parsedQuantity) && parsedQuantity >= 1
      ? Math.min(parsedQuantity, Math.max(1, availableStock))
      : 1;

  const totals = calculateReservationTotals(
    originalPrice,
    listing.price,
    validQuantityForPreview
  );

  function validateForm() {
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return "Please enter a valid whole number of packages (at least 1).";
    }

    if (parsedQuantity > availableStock) {
      return `Only ${availableStock} ${
        availableStock === 1 ? "package is" : "packages are"
      } currently available.`;
    }

    if (pickupNote.trim().length > 300) {
      return "Pickup note must be 300 characters or fewer.";
    }

    return "";
  }

  function handleQuantityChange(event) {
    setQuantityInput(event.target.value);
    setValidationError("");
    setSubmitError("");
  }

  function handleReviewSubmit(event) {
    event.preventDefault();
    const errorMessage = validateForm();

    if (errorMessage) {
      setValidationError(errorMessage);
      return;
    }

    setValidationError("");
    setSubmitError("");
    setShowSummary(true);
  }

  async function handleConfirmReservation() {
    if (submitting || !currentUser || !activePeriod) {
      return;
    }

    const errorMessage = validateForm();
    if (errorMessage) {
      setValidationError(errorMessage);
      setShowSummary(false);
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    const trimmedNote = pickupNote.trim();

    try {
      const created = await createTransaction(currentUser.id, {
        listingId: listing.id,
        availabilityId: activePeriod.id,
        quantity: parsedQuantity,
        consumerNote: trimmedNote || null,
        requestDetails: trimmedNote ? { pickupNote: trimmedNote } : {}
      });

      setConfirmedTransaction(created);
      setShowSummary(false);
      setQuantityInput("1");
      setPickupNote("");
      setRefreshTrigger((count) => count + 1);

      if (onReservationCreated) {
        onReservationCreated(created);
      }
    } catch (err) {
      setSubmitError(
        err.message || "Could not submit your reservation. Please try again."
      );
      setShowSummary(false);
      setRefreshTrigger((count) => count + 1);
    } finally {
      setSubmitting(false);
    }
  }

  function renderContent() {
    if (!currentUser) {
      return (
        <Message type="info">
          Please select a customer account above to reserve food packages.
        </Message>
      );
    }

    if (!isConsumer) {
      return (
        <Message type="info">
          Business accounts cannot create reservations. Switch to a customer
          account to reserve packages.
        </Message>
      );
    }

    if (isOwnListing) {
      return (
        <Message type="info">
          You cannot reserve packages from your own listing.
        </Message>
      );
    }

    if (!isListingActive) {
      return (
        <Message type="info">
          This listing is currently {listing.status || "unavailable"} and cannot
          receive new reservations.
        </Message>
      );
    }

    if (loadingAvailability) {
      return <p className="field-hint">Checking available pickup window...</p>;
    }

    if (availabilityError) {
      return <Message type="error">{availabilityError}</Message>;
    }

    if (!activePeriod) {
      return (
        <Message type="info">
          No pickup window has been scheduled for this batch yet.
        </Message>
      );
    }

    if (isWindowExpired) {
      return (
        <Message type="info">
          This pickup window has expired. Reservations are closed for this
          batch.
        </Message>
      );
    }

    if (!isWindowActive) {
      return (
        <Message type="info">
          This pickup window is currently inactive and cannot be reserved.
        </Message>
      );
    }

    if (availableStock <= 0 || !activePeriod.requestable) {
      return (
        <Message type="info">
          Sold out — all available packages in this batch have been reserved.
        </Message>
      );
    }

    if (showSummary) {
      return (
        <ReservationSummary
          listing={listing}
          availability={activePeriod}
          quantity={parsedQuantity}
          totals={totals}
          pickupNote={pickupNote.trim()}
          submitting={submitting}
          onConfirm={handleConfirmReservation}
          onEdit={() => setShowSummary(false)}
        />
      );
    }

    return (
      <form className="form" onSubmit={handleReviewSubmit} noValidate>
        <div className="reservation-meta">
          <p>
            <strong>Pickup Window:</strong>{" "}
            {formatWindowRange(activePeriod.startAt, activePeriod.endAt)}
          </p>
          <p>
            <strong>Pickup Location:</strong>{" "}
            {listing.attributes?.pickupLocation || "Provided by business"}
          </p>
          <p>
            <strong>Available Stock:</strong> {availableStock}{" "}
            {availableStock === 1 ? "package" : "packages"} remaining
          </p>
        </div>

        <div className="form-field">
          <label htmlFor={`reserve-qty-${listing.id}`}>
            Number of Packages (1 – {availableStock})
          </label>
          <input
            id={`reserve-qty-${listing.id}`}
            type="number"
            min={1}
            max={availableStock}
            step={1}
            value={quantityInput}
            onChange={handleQuantityChange}
            aria-invalid={Boolean(validationError)}
          />
          {validationError && (
            <span className="field-error" role="alert">
              {validationError}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={`reserve-note-${listing.id}`}>
            Pickup Note (optional)
          </label>
          <textarea
            id={`reserve-note-${listing.id}`}
            rows={2}
            maxLength={300}
            placeholder="e.g., I will arrive around 18:15"
            value={pickupNote}
            onChange={(event) => {
              setPickupNote(event.target.value);
              setValidationError("");
            }}
          />
          <span className="field-hint">
            Optional instructions for the business ({pickupNote.length}/300).
          </span>
        </div>

        <div className="reservation-price-box" aria-live="polite">
          <div className="reservation-price-row">
            <span>Unit Price:</span>
            <span>
              <strong>{formatPriceAZN(listing.price)}</strong>{" "}
              {discountPercent > 0 && (
                <span className="field-hint">
                  (was {formatPriceAZN(originalPrice)}, {discountPercent}% off)
                </span>
              )}
            </span>
          </div>
          <div className="reservation-price-row">
            <span>Estimated Total ({validQuantityForPreview} pkg):</span>
            <strong>{totals.formattedTotalDiscounted}</strong>
          </div>
          <div className="reservation-price-row">
            <span>Potential Savings:</span>
            <span className="reservation-savings">
              {totals.formattedTotalSavings}
            </span>
          </div>
        </div>

        <div className="actions">
          <button type="submit" className="btn">
            Review Reservation
          </button>
        </div>
      </form>
    );
  }

  return (
    <section className="reservation-card" aria-labelledby="reservation-heading">
      <h3 id="reservation-heading">Reserve Food Packages</h3>

      {submitError && <Message type="error">{submitError}</Message>}

      {confirmedTransaction && (
        <Message type="success">
          <p>
            <strong>Reservation submitted!</strong> Reference ID:{" "}
            <code>{confirmedTransaction.id}</code> (Status:{" "}
            <strong>{confirmedTransaction.status}</strong>)
          </p>
          <p>
            Reserved{" "}
            <strong>
              {confirmedTransaction.quantity}{" "}
              {confirmedTransaction.quantity === 1 ? "package" : "packages"}
            </strong>{" "}
            — Authoritative Total:{" "}
            <strong>{formatPriceAZN(confirmedTransaction.totalPrice)}</strong>
            {typeof confirmedTransaction.savings === "number" &&
              confirmedTransaction.savings > 0 && (
                <>
                  {" "}
                  (Savings: {formatPriceAZN(confirmedTransaction.savings)})
                </>
              )}
          </p>
          <div className="actions">
            <Link to="/transactions" className="btn btn-secondary">
              View My Reservations
            </Link>
            {availableStock > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmedTransaction(null)}
              >
                Reserve More
              </button>
            )}
          </div>
        </Message>
      )}

      {renderContent()}
    </section>
  );
}

function ReservationForm({ listing, onReservationCreated }) {
  const { currentUser } = useContext(UserContext);

  if (!listing || typeof listing !== "object" || !listing.id) {
    return null;
  }

  const resetKey = `${listing.id}-${currentUser?.id || "guest"}`;

  return (
    <ReservationFormContent
      key={resetKey}
      listing={listing}
      currentUser={currentUser}
      onReservationCreated={onReservationCreated}
    />
  );
}

export default ReservationForm;