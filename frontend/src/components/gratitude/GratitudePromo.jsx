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
import SectionHeader from "../dashboard/SectionHeader";

export default function GratitudePromo({ variant = "default" }) {
  const navigate = useNavigate();

  return (
    <section className={variant === "dashboard" ? "" : "mt-3"}>
      <div className="card shadow-sm card-variant-activity">
        <div className="card-body">
          <SectionHeader title="Dziennik wdzięczności" Icon={Sparkles} />
          <div
            className="mt-2"
            style={{
              display: "flex",
              gap: 16,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div className="text-secondary" style={{ flex: 1, minWidth: 260 }}>
              Zapisuj chwile, za które jesteś wdzięczny/a. Już 2 minuty dziennie
              może znacząco poprawić Twój nastrój i dobrostan.
            </div>
            <button
              type="button"
              className="gratitude-journal-btn"
              onClick={() => navigate("/gratitude-journal")}
            >
              <NotebookPen size={16} className="me-1" /> Przejdź do dziennika
            </button>
          </div>

          <div
            className="mt-3"
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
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

          <div
            className="mt-3"
            style={{ display: "flex", gap: 16, flexWrap: "wrap" }}
          >
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="d-flex align-items-start">
                <span className="me-2" aria-hidden>
                  <Heart size={18} />
                </span>
                <div>
                  <div className="fw-bold">Lepsze samopoczucie</div>
                  <div className="text-secondary">
                    Badania pokazują, że praktyka wdzięczności zmniejsza stres i
                    zwiększa poczucie szczęścia.
                  </div>
                </div>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="d-flex align-items-start">
                <span className="me-2" aria-hidden>
                  <NotebookPen size={18} />
                </span>
                <div>
                  <div className="fw-bold">Łatwy start</div>
                  <div className="text-secondary">
                    Wystarczą 3 rzeczy dziennie - może to być uśmiech
                    przyjaciela czy dobra kawa.
                  </div>
                </div>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="d-flex align-items-start">
                <span className="me-2" aria-hidden>
                  <Calendar size={18} />
                </span>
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
      </div>
    </section>
  );
}
