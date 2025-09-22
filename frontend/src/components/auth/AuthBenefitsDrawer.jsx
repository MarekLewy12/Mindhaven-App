import React, { useEffect } from "react";
import { X } from "lucide-react";
import { AuthBenefitsContent } from "./AuthBenefits";

const AuthBenefitsDrawer = ({ open, onClose, variant = "register" }) => {
  useEffect(() => {
    if (!open) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <>
      <div
        className={`auth-benefits-drawer__overlay${open ? " open" : ""}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        id="auth-benefits-drawer"
        className={`auth-benefits-drawer${open ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Korzyści MindHaven"
        aria-hidden={!open}
      >
        <div className="auth-benefits-drawer__header">
          <h3 className="mb-0">Korzyści MindHaven</h3>
          <button
            type="button"
            className="auth-benefits-drawer__close"
            onClick={onClose}
            aria-label="Zamknij panel korzyści"
          >
            <X size={20} />
          </button>
        </div>
        <div className="auth-benefits-drawer__body">
          <AuthBenefitsContent variant={variant} animate={false} />
        </div>
      </aside>
    </>
  );
};

export default AuthBenefitsDrawer;
