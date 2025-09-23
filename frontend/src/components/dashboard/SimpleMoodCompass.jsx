import React, { useState } from "react";
import { Card, Spinner } from "react-bootstrap";
import { Compass } from "lucide-react";
import SectionHeader from "./SectionHeader";
import axiosInstance from "../../api/axiosInstance";

const SimpleMoodCompass = ({ userName = "użytkowniku" }) => {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const moods = [
    { emoji: "😊", label: "Świetnie", value: "great" },
    { emoji: "🙂", label: "Dobrze", value: "good" },
    { emoji: "😐", label: "Średnio", value: "ok" },
    { emoji: "😟", label: "Kiepsko", value: "low" },
    { emoji: "😥", label: "Źle", value: "bad" },
  ];

  const submitMood = async () => {
    if (!selected || submitting) return;
    setSubmitting(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        mood: selected.value,
        source: "dashboard",
      };
      if (note.trim()) payload.note = note.trim();

      const { data } = await axiosInstance.post(
        "/tools/mood-checkin/",
        payload
      );
      // oczekiwane pola: xp_awarded, streak_days, micro_intervention
      setResult(data);
      setNote("");
    } catch (e) {
      setError("Nie udało się zapisać nastroju. Spróbuj ponownie.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      className="simple-mood-compass shadow-sm"
      style={{
        border: `4px solid var(--path-primary-color)`,
        boxShadow: `0 0 0 1px var(--path-primary-color, rgba(0,0,0,0.08))`,
        borderRadius: "12px",
      }}
    >
      <Card.Body className="p-3">
        <SectionHeader title="🧭 Jak się czujesz?" Icon={Compass} />

        <div className="text-center mb-3">
          <p className="mb-3 text-muted" style={{ fontSize: "0.9rem" }}>
            Wybierz nastrój:
          </p>

          <div
            className="d-flex justify-content-center gap-2 flex-wrap"
            role="radiogroup"
            aria-label="Wybór nastroju"
          >
            {moods.map((m) => {
              const isSelected = selected?.value === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  className={`mood-emoji-container btn ${isSelected ? "btn-primary" : "btn-light"}`}
                  onClick={() => setSelected(m)}
                  aria-pressed={isSelected}
                  aria-label={m.label}
                  style={{ minWidth: 64 }}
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
            <div
              className="mt-3 p-3 bg-light rounded-3 text-start"
              style={{ maxWidth: 520, margin: "0 auto" }}
            >
              <div className="d-flex align-items-center mb-2">
                <span style={{ fontSize: "1.5rem", marginRight: 8 }}>
                  {selected.emoji}
                </span>
                <strong>{selected.label}</strong>
              </div>

              <label
                htmlFor="mood-note"
                className="form-label mb-1"
                style={{ fontSize: 12 }}
              >
                Krótka notatka (opcjonalnie)
              </label>
              <input
                id="mood-note"
                className="form-control form-control-sm"
                placeholder="np. niewyspany, ale dzień lepszy niż wczoraj"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={submitting}
              />

              <div className="d-flex gap-2 mt-3">
                <button
                  className="btn btn-sm btn-primary"
                  onClick={submitMood}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Spinner as="span" size="sm" />
                  ) : (
                    "Zapisz nastrój"
                  )}
                </button>
                <button
                  className="btn btn-sm btn-outline-secondary"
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

              {error && (
                <div className="text-danger mt-2" style={{ fontSize: 12 }}>
                  {error}
                </div>
              )}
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
              XP za check-in naliczamy max raz na {result.cooldown.minutes} min.
              Następny bonus po:{" "}
              {new Date(result.cooldown.next_award_at).toLocaleTimeString()}
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default SimpleMoodCompass;
