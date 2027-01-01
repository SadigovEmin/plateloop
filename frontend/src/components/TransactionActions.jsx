import { useState } from "react";
import { updateTransactionStatus } from "../services/transactionApi";
import ReasonModal from "./ReasonModal";
import "./TransactionActions.css";

function hasPickupWindowEnded(transaction) {
  const snapshot = transaction?.listingSnapshot || {};
  const snapshotAttrs = snapshot.attributes || {};
  const availability = transaction?.availability || snapshot.availability || {};

  const endAt =
    snapshot.pickupEnd ||
    snapshot.pickupWindowEnd ||
    snapshot.endAt ||
    snapshotAttrs.pickupEnd ||
    availability.endAt ||
    null;

  if (!endAt) {
    return false;
  }

  const endTimestamp = new Date(endAt).getTime();
  if (Number.isNaN(endTimestamp)) {
    return false;
  }

  return Date.now() >= endTimestamp;
}

function formatTransitionError(err, nextStatus) {
  const rawMessage = err?.message || "Unable to update transaction status.";

  if (
    nextStatus === "confirmed" &&
    (err?.status === 409 ||
      /capacity|stock|available|insufficient|conflict/i.test(rawMessage))
  ) {
    return `Insufficient remaining stock to confirm this reservation (${rawMessage}). Available quantities have been refreshed.`;
  }

  return rawMessage;
}

function getPermittedActions(transaction, currentUserId) {
  if (!transaction || !currentUserId) {
    return [];
  }

  const status = (transaction.status || "").toLowerCase();
  const isProvider = currentUserId === transaction.providerId;
  const isConsumer = currentUserId === transaction.consumerId;

  if (status === "pending") {
    if (isProvider) {
      return [
        {
          nextStatus: "confirmed",
          label: "Confirm Reservation",
          variant: "primary"
        },
        {
          nextStatus: "rejected",
          label: "Reject",
          variant: "danger",
          modal: {
            title: "Reject Reservation Request",
            description:
              "This pending reservation will be declined. No package capacity was locked.",
            confirmLabel: "Reject Request",
            required: false,
            placeholder: "Optional note for the customer..."
          }
        }
      ];
    }

    if (isConsumer) {
      return [
        {
          nextStatus: "withdrawn",
          label: "Withdraw Request",
          variant: "secondary"
        }
      ];
    }
  }

  if (status === "confirmed") {
    if (isProvider) {
      return [
        {
          nextStatus: "in_progress",
          label: "Mark Ready for Pickup",
          variant: "primary"
        },
        {
          nextStatus: "cancelled",
          label: "Cancel Reservation",
          variant: "danger",
          modal: {
            title: "Cancel Confirmed Reservation",
            description:
              "Cancelling will release the reserved packages back into this batch's available stock.",
            confirmLabel: "Cancel Reservation",
            required: false,
            placeholder: "Optional reason for cancelling..."
          }
        }
      ];
    }

    if (isConsumer) {
      return [
        {
          nextStatus: "cancelled",
          label: "Cancel Reservation",
          variant: "danger",
          modal: {
            title: "Cancel Your Reservation",
            description:
              "Cancelling will release your reserved packages back to the business.",
            confirmLabel: "Cancel Reservation",
            required: false,
            placeholder: "Optional reason for cancelling..."
          }
        }
      ];
    }
  }

  if (status === "in_progress" && isProvider) {
    const actions = [
      {
        nextStatus: "completed",
        label: "Mark Food Collected",
        variant: "primary"
      }
    ];

    if (hasPickupWindowEnded(transaction)) {
      actions.push({
        nextStatus: "cancelled",
        label: "Cancel (Uncollected / No-Show)",
        variant: "danger",
        modal: {
          title: "Cancel Uncollected Ready-for-Pickup Order",
          description:
            "The pickup window has ended. A cancellation reason is required. Cancelled reservations do not count as completed collections, savings, or reviewable orders.",
          confirmLabel: "Confirm Cancellation",
          required: true,
          placeholder:
            "Explain why the ready-for-pickup order is being cancelled..."
        }
      });
    }

    return actions;
  }

  return [];
}

function TransactionActions({
  transaction,
  currentUserId,
  onTransitionSuccess,
  onTransitionError
}) {
  const [submittingStatus, setSubmittingStatus] = useState("");
  const [activeModalAction, setActiveModalAction] = useState(null);

  const actions = getPermittedActions(transaction, currentUserId);

  if (actions.length === 0) {
    return null;
  }

  async function executeTransition(nextStatus, reason = null) {
    if (submittingStatus) {
      return;
    }

    setSubmittingStatus(nextStatus);

    try {
      const updated = await updateTransactionStatus(
        currentUserId,
        transaction.id,
        nextStatus,
        reason
      );
      setActiveModalAction(null);

      if (onTransitionSuccess) {
        onTransitionSuccess(updated, nextStatus);
      }
    } catch (err) {
      setActiveModalAction(null);
      const friendlyMessage = formatTransitionError(err, nextStatus);

      if (onTransitionError) {
        onTransitionError(friendlyMessage, transaction, nextStatus);
      }
    } finally {
      setSubmittingStatus("");
    }
  }

  return (
    <>
      <div className="tx-actions-group">
        {actions.map((action) => {
          const isBusy = submittingStatus === action.nextStatus;
          const buttonClass =
            action.variant === "primary"
              ? "btn tx-btn-sm"
              : action.variant === "danger"
                ? "btn tx-btn-sm tx-btn-danger"
                : "btn btn-secondary tx-btn-sm";

          return (
            <button
              key={`${action.nextStatus}-${action.label}`}
              type="button"
              className={buttonClass}
              disabled={Boolean(submittingStatus)}
              onClick={() => {
                if (action.modal) {
                  setActiveModalAction(action);
                } else {
                  executeTransition(action.nextStatus, null);
                }
              }}
            >
              {isBusy ? "Updating..." : action.label}
            </button>
          );
        })}
      </div>

      {activeModalAction && (
        <ReasonModal
          title={activeModalAction.modal.title}
          description={activeModalAction.modal.description}
          confirmLabel={activeModalAction.modal.confirmLabel}
          required={activeModalAction.modal.required}
          placeholder={activeModalAction.modal.placeholder}
          submitting={Boolean(submittingStatus)}
          onConfirm={(reason) =>
            executeTransition(activeModalAction.nextStatus, reason)
          }
          onClose={() => setActiveModalAction(null)}
        />
      )}
    </>
  );
}

export default TransactionActions;