import { formatPriceAZN } from "../utils/pricing";

function formatPickupWindow(startAt, endAt) {
  if (!startAt || !endAt) {
    return "Schedule not specified";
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

function ReservationSummary({
  listing,
  availability,
  quantity,
  totals,
  pickupNote,
  submitting,
  onConfirm,
  onEdit
}) {
  const pickupLocation =
    listing.attributes?.pickupLocation || "Location provided by business";

  return (
    <div className="reservation-summary" aria-label="Reservation summary">
      <h4>Review Your Reservation</h4>

      <dl className="reservation-summary-list">
        <div>
          <dt>Food Package</dt>
          <dd>{listing.title}</dd>
        </div>
        <div>
          <dt>Quantity</dt>
          <dd>
            {quantity} {quantity === 1 ? "package" : "packages"} (
            {formatPriceAZN(listing.price)} each)
          </dd>
        </div>
        <div>
          <dt>Pickup Window</dt>
          <dd>{formatPickupWindow(availability.startAt, availability.endAt)}</dd>
        </div>
        <div>
          <dt>Pickup Location</dt>
          <dd>{pickupLocation}</dd>
        </div>
        {pickupNote && (
          <div>
            <dt>Pickup Note</dt>
            <dd>{pickupNote}</dd>
          </div>
        )}
        <div>
          <dt>Original Total</dt>
          <dd>{totals.formattedTotalOriginal}</dd>
        </div>
        <div>
          <dt>Estimated Total</dt>
          <dd>
            <strong>{totals.formattedTotalDiscounted}</strong>
          </dd>
        </div>
        <div>
          <dt>Potential Savings</dt>
          <dd className="reservation-savings">{totals.formattedTotalSavings}</dd>
        </div>
      </dl>

      <p className="field-hint">
        Final price is locked by the server when your reservation is submitted.
      </p>

      <div className="actions">
        <button
          type="button"
          className="btn"
          onClick={onConfirm}
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Confirm Reservation"}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onEdit}
          disabled={submitting}
        >
          Edit Details
        </button>
      </div>
    </div>
  );
}

export default ReservationSummary;