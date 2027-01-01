import { useEffect, useState } from "react";
import {
  getAvailability,
  createAvailability,
  updateAvailability
} from "../services/availabilityApi";

import "./AvailabilityForm.css";

function toLocalTime(value) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function AvailabilityForm({ listing, userId, onSuccess, onCancel }) {
  const [period, setPeriod] = useState(null);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadAvailability() {
      try {
        const data = await getAvailability(listing.id);

        if (!ignore && data.length > 0) {
          const existing = data[0];

          setPeriod(existing);
          setStartAt(toLocalTime(existing.startAt));
          setEndAt(toLocalTime(existing.endAt));
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setLoadFailed(true);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadAvailability();

    return () => {
      ignore = true;
    };
  }, [listing.id]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving || loadFailed) return;

    const start = new Date(startAt);
    const end = new Date(endAt);

    if (!startAt || !endAt) {
      setError("Both pickup times are required.");
      return;
    }

    if (start >= end) {
      setError("End time must be after start time.");
      return;
    }

    if (end.getTime() <= Date.now()) {
      setError("Pickup end time must be in the future.");
      return;
    }

    if (!period && start.getTime() <= Date.now()) {
      setError("Pickup start time must be in the future.");
      return;
    }

    const data = {
      startAt: start.toISOString(),
      endAt: end.toISOString(),
      capacity: listing.quantity,
      status: "active"
    };

    try {
      setSaving(true);
      setError("");

      if (period) {
        await updateAvailability(userId, period.id, data);
      } else {
        await createAvailability(userId, listing.id, data);
      }

      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading pickup information...</p>;
  }

  return (
    <form className="availability-form" onSubmit={handleSubmit}>
      <h2>Pickup Availability</h2>

      <h3>{listing.title}</h3>

      <p>Package quantity: {listing.quantity}</p>

      <label>
        Pickup Start
        <input
          type="datetime-local"
          value={startAt}
          onChange={(e) => setStartAt(e.target.value)}
          required
        />
      </label>

      <label>
        Pickup End
        <input
          type="datetime-local"
          value={endAt}
          onChange={(e) => setEndAt(e.target.value)}
          required
        />
      </label>

      <label>
        Capacity
        <input
          type="number"
          value={listing.quantity}
          readOnly
        />
      </label>

      {period?.expired && (
        <p>This pickup window has expired.</p>
      )}

      {error && (
        <p className="availability-error" role="alert">
          {error}
        </p>
      )}

      <div className="availability-actions">
        <button
          type="submit"
          disabled={saving || loadFailed || period?.expired}
        >
          {saving
            ? "Saving..."
            : period
            ? "Update Pickup Time"
            : "Create Pickup Time"}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default AvailabilityForm;
