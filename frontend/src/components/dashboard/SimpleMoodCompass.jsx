import React, { useState } from "react";
import { Card, Spinner } from "react-bootstrap";
import { Compass, Calendar } from "lucide-react";
import SectionHeader from "./SectionHeader";
import axiosInstance from "../../api/axiosInstance";
import { useOutletContext } from "react-router-dom";
import { useNotification } from "../../context/NotificationContext";

const SimpleMoodCompass = ({ userName = "użytkowniku", variant = "card" }) => {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Funkcja otwierania historii nastrojów z AppLayout
  const outlet = useOutletContext();
  const { openMoodHistory, refetchDashboardDataSilent, dashboardData } =
    outlet || {};
  const { addNotification } = useNotification();

  const variantType =
    dashboardData?.gamification?.variant_type || "POINTS_AND_LEVELS";

  const refreshDashboard = () => {
    if (typeof refetchDashboardDataSilent === "function") {
      refetchDashboardDataSilent();
    }
  };

  const moods = [
    { emoji: "😊", label: "Świetnie", value: "GREAT" },
    { emoji: "🙂", label: "Dobrze", value: "GOOD" },
    { emoji: "😐", label: "Średnio", value: "OK" },
    { emoji: "😟", label: "Kiepsko", value: "LOW" },
    { emoji: "😥", label: "Źle", value: "BAD" },
  ];

  const submitMood = async () => {
    if (!selected || submitting) return;
    setSubmitting(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        mood: selected.value,
        note: note.trim(),
        source: "dashboard",
      };

      const { data } = await axiosInstance.post(
        "/tools/mood-checkin/",
        payload
      );
      // oczekiwane pola: xp_awarded, streak_days, micro_intervention
      setResult(data);

      // Pokaż notyfikację zależnie od wariantu
      if (variantType === "POINTS_AND_LEVELS") {
        addNotification(
          `Nastrój zapisany! Zdobyłeś/aś XP za refleksję nad nastrojem.`,
          "success",
          4000
        );
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification(
          `Nastrój zapisany! Każda refleksja przybliża Cię do kolejnych osiągnięć.`,
          "success",
          4000
        );
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification(
          `Nastrój zapisany! Twoja podróż ku równowadze emocjonalnej trwa dalej.`,
          "success",
          4000
        );
      }

      // Odśwież dashboard
      refreshDashboard();

      setNote("");
    } catch (e) {
      setError("Nie udało się zapisać nastroju. Spróbuj ponownie.");
    } finally {
      setSubmitting(false);
    }
  };

  const isHero = variant === "hero";

  return (
    <Card
      className={`simple-mood-compass shadow-sm ${isHero ? "simple-mood-compass--hero" : ""}`}
    >
      <Card.Body className={isHero ? "p-4" : "p-3"}>
        <div className="mood-compass-header">
          <SectionHeader title="🧭 Jak się czujesz?" Icon={Compass} />
          <button
            type="button"
            className="mood-history-btn"
            onClick={() => openMoodHistory && openMoodHistory()}
            title="Zobacz historię nastrojów"
          >
            <Calendar size={14} />
            Historia
          </button>
        </div>

        {isHero && (
          <p className="mood-hero-subtitle text-muted">
            Krótki check-in każdego dnia pozwoli Ci lepiej zrozumieć swoje stany
            emocjonalne na przestrzeni czasu. Warto!
          </p>
        )}

        <div className="text-center mb-3">
          <p className="mb-3 text-muted" style={{ fontSize: "0.9rem" }}>
            Wybierz nastrój:
          </p>

          <div
            className="mood-emoji-grid"
            role="radiogroup"
            aria-label="Wybór nastroju"
          >
            {moods.map((m) => {
              const isSelected = selected?.value === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  className={`mood-emoji-container${isSelected ? " selected" : ""}`}
                  onClick={() => setSelected(m)}
                  aria-pressed={isSelected}
                  aria-label={m.label}
                  disabled={submitting}
                >
                  <span className="mood-emoji" style={{ fontSize: 24 }}>
                    {m.emoji}
                  </span>
                  <div className="mood-label" style={{ fontSize: 12 }}>
                    {m.label}
                  </div>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="mt-3 mood-note-wrapper">
              <div className="d-flex align-items-center mb-2">
                <span style={{ fontSize: "1.5rem", marginRight: 8 }}>
                  {selected.emoji}
                </span>
                <strong>{selected.label}</strong>
              </div>

              <label htmlFor="mood-note" className="mood-note-label">
                Krótka notatka (opcjonalnie)
              </label>
              <textarea
                id="mood-note"
                className="mood-note-input"
                placeholder="np. niewyspany, ale dzień lepszy niż wczoraj"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={submitting}
                rows={3}
              />

              <div className="mood-action-buttons">
                <button
                  type="button"
                  className="mood-action-btn mood-action-btn--save"
                  onClick={submitMood}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Spinner as="span" size="sm" variant="light" />
                  ) : (
                    "Zapisz nastrój"
                  )}
                </button>
                <button
                  type="button"
                  className="mood-action-btn mood-action-btn--cancel"
                  onClick={() => {
                    setSelected(null);
                    setNote("");
                    setResult(null);
                    setError("");
                  }}
                  disabled={submitting}
                >
                  Anuluj
                </button>
              </div>

              {error && <div className="mood-error-message">{error}</div>}
            </div>
          )}

          {result && (
            <div
              className="mt-3 p-3 rounded-3"
              style={{
                background: "#f6fff9",
                border: "1px solid #d8f3dc",
                maxWidth: 520,
                margin: "0 auto",
              }}
            >
              <div className="mb-1">
                <strong>Zapisane.</strong>{" "}
                {Number(result?.xp_awarded) > 0 && (
                  <>+{Number(result.xp_awarded)} XP</>
                )}{" "}
                {Number(result?.streak_days) > 0 && (
                  <>• seria {Number(result.streak_days)} dni</>
                )}
              </div>
              {result?.micro_intervention?.text && (
                <div style={{ fontSize: 14 }} className="text-muted">
                  {result.micro_intervention.text}
                </div>
              )}
            </div>
          )}
          {result?.cooldown?.active && (
            <div className="mt-2 text-muted" style={{ fontSize: 12 }}>
              nagrody za check-in są naliczane raz na {result.cooldown.minutes}{" "}
              min. Następny bonus po:{" "}
              {new Date(result.cooldown.next_award_at).toLocaleTimeString()}
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default SimpleMoodCompass;
