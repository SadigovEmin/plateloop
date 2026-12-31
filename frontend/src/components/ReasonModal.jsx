import { useState, useEffect } from "react";
import "../styles/forms.css";
import "./ReasonModal.css";

const NO_SHOW_PRESETS = [
  "Customer did not arrive before the pickup window ended.",
  "Order remained uncollected after closing time."
];

function ReasonModal({
  title,
  description,
  confirmLabel = "Confirm",
  required = false,
  placeholder = "Enter reason...",
  submitting = false,
  onConfirm,
  onClose
}) {
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [submitting, onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = reason.trim();

    if (required && trimmed.length < 3) {
      setValidationError(
        "Please provide a clear cancellation reason (at least 3 characters)."
      );
      return;
    }

    if (trimmed.length > 300) {
      setValidationError("Reason must be 300 characters or fewer.");
      return;
    }

    setValidationError("");
    onConfirm(trimmed || null);
  }

  return (
    <div
      className="tx-modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!submitting) {
          onClose();
        }
      }}
    >
      <div
        className="tx-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="tx-modal-header">
          <h3 id="tx-modal-title">{title}</h3>
          <button
            type="button"
            className="tx-modal-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
          >
            &times;
          </button>
        </div>

        <p className="tx-modal-description">{description}</p>

        {required && (
          <div className="tx-modal-presets">
            <span className="field-hint">Quick reasons:</span>
            <div className="tx-modal-preset-list">
              {NO_SHOW_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="tx-preset-chip"
                  disabled={submitting}
                  onClick={() => {
                    setReason(preset);
                    setValidationError("");
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="tx-transition-reason">
              {required ? "Cancellation Reason (Required)" : "Reason (Optional)"}
            </label>
            <textarea
              id="tx-transition-reason"
              rows={3}
              maxLength={300}
              placeholder={placeholder}
              value={reason}
              disabled={submitting}
              onChange={(event) => {
                setReason(event.target.value);
                setValidationError("");
              }}
            />
            <span className="field-hint">{reason.length}/300 characters</span>
            {validationError && (
              <span className="field-error" role="alert">
                {validationError}
              </span>
            )}
          </div>

          <div className="actions tx-modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Keep Reservation
            </button>
            <button
              type="submit"
              className="btn tx-btn-danger"
              disabled={submitting}
            >
              {submitting ? "Updating..." : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReasonModal;