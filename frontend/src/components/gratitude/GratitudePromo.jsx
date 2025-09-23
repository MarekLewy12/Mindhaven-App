import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  NotebookPen,
  Heart,
  Lock,
  Clock,
  Calendar,
} from "lucide-react";

export default function GratitudePromo({ variant = "default" }) {
  const navigate = useNavigate();

  return (
    <section
      className={
        variant === "dashboard"
          ? "gratitude-promo-section"
          : "gratitude-promo-section mt-3"
      }
    >
      <div className="card shadow-sm card-variant-activity">
        <div className="card-body gratitude-promo-body">
          {/* Nagłówek w stylu DetoxPromoCard - bez pionowej linii, większa ikona */}
          <div className="d-flex align-items-center gap-2 mb-2" aria-hidden>
            <span className="detox-icon">
              <Sparkles size={22} />
            </span>
            <h3 className="detox-title mb-0">Dziennik wdzięczności</h3>
          </div>
          <div className="gratitude-promo-row mt-2">
            <div className="text-secondary gratitude-promo-description">
              Zapisuj chwile, za które jesteś wdzięczny/a. Już 2 minuty dziennie
              może znacząco poprawić Twój nastrój i dobrostan.
            </div>
            <button
              type="button"
              className="gratitude-journal-btn gratitude-promo-cta"
              onClick={() => navigate("/gratitude-journal")}
            >
              <NotebookPen size={16} className="me-1" /> Przejdź do dziennika
            </button>
          </div>

          <div className="gratitude-promo-badges mt-3">
            <span className="promo-badge">
              <Lock size={14} className="me-1" /> prywatne
            </span>
            <span className="promo-badge">
              <Clock size={14} className="me-1" /> ~2 min
            </span>
            <span className="promo-badge">
              <Calendar size={14} className="me-1" /> codzienny rytuał
            </span>
          </div>

          <div className="gratitude-benefits mt-3">
            <div className="gratitude-benefit">
              <div className="gratitude-benefit-icon" aria-hidden>
                <span className="me-2" aria-hidden>
                  <Heart size={18} />
                </span>
              </div>
              <div>
                <div className="fw-bold">Lepsze samopoczucie</div>
                <div className="text-secondary">
                  Badania pokazują, że praktyka wdzięczności zmniejsza stres i
                  zwiększa poczucie szczęścia.
                </div>
              </div>
            </div>

            <div className="gratitude-benefit">
              <div className="gratitude-benefit-icon" aria-hidden>
                <span className="me-2" aria-hidden>
                  <NotebookPen size={18} />
                </span>
              </div>
              <div>
                <div className="fw-bold">Łatwy start</div>
                <div className="text-secondary">
                  Wystarczą 3 rzeczy dziennie - może to być uśmiech przyjaciela
                  czy dobra kawa.
                </div>
              </div>
            </div>

            <div className="gratitude-benefit">
              <div className="gratitude-benefit-icon" aria-hidden>
                <span className="me-2" aria-hidden>
                  <Calendar size={18} />
                </span>
              </div>
              <div>
                <div className="fw-bold">Pozytywny nawyk</div>
                <div className="text-secondary">
                  Kilka minut wieczorem wykształci nawyk dostrzegania dobra w
                  codzienności.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
