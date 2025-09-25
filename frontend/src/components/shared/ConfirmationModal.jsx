import React from "react";
import { X } from "lucide-react";
import "../../styles/confirmationModal.css";

export default function ConfirmationModal({
  open,
  title,
  message,
  primaryLabel,
  primaryIcon,
  onPrimary,
  secondaryLabel,
  onSecondary,
  cancelLabel = "Anuluj",
  onCancel,
  loading = false,
}) {
  if (!open) {
    return null;
  }

  const handleBackdropClick = () => {
    if (!loading) {
      onCancel?.();
    }
  };

  const handlePrimary = () => {
    if (!loading) {
      onPrimary?.();
    }
  };

  const handleSecondary = () => {
    if (!loading) {
      onSecondary?.();
    }
  };

  const handleCancel = () => {
    if (!loading) {
      onCancel?.();
    }
  };

  return (
    <div className="mh-modal-backdrop" role="presentation" onClick={handleBackdropClick}>
      <div
        className="mh-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mh-modal-header">
          <h3 id="confirmation-modal-title">{title}</h3>
          <button
            type="button"
            className="mh-modal-close"
            onClick={handleCancel}
            aria-label="Zamknij okno"
            disabled={loading}
          >
            <X size={16} />
          </button>
        </div>
        {message && <div className="mh-modal-body">{message}</div>}
        <div className="mh-modal-actions">
          {primaryLabel && (
            <button
              type="button"
              className="mh-modal-primary"
              onClick={handlePrimary}
              disabled={loading}
            >
              {primaryIcon}
              <span>{primaryLabel}</span>
            </button>
          )}
          {secondaryLabel && (
            <button
              type="button"
              className="mh-modal-secondary"
              onClick={handleSecondary}
              disabled={loading}
            >
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            className="mh-modal-text"
            onClick={handleCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
