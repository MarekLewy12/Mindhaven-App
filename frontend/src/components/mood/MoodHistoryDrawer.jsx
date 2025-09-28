import React from "react";
import { X, Calendar, TrendingUp } from "lucide-react";

const MOOD_LABELS = {
  GREAT: { emoji: "😊", label: "Świetnie", color: "#10b981" },
  GOOD: { emoji: "🙂", label: "Dobrze", color: "#22c55e" },
  OK: { emoji: "😐", label: "Średnio", color: "#eab308" },
  LOW: { emoji: "😟", label: "Kiepsko", color: "#f97316" },
  BAD: { emoji: "😥", label: "Źle", color: "#ef4444" },
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const formatDateShort = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
  });
};

const MoodHistoryDrawer = ({ open, onClose, moodHistory, loading }) => {
  return (
    <div
      className={`aj-drawer ${open ? "open" : ""}`}
      role="dialog"
      aria-label="Historia nastrojów"
    >
      <div className="aj-drawer-header">
        <div className="aj-drawer-title">
          <Calendar size={18} /> Historia nastrojów
        </div>
        <button
          className="aj-drawer-close"
          onClick={onClose}
          aria-label="Zamknij"
        >
          <X size={18} />
        </button>
      </div>

      <div className="aj-drawer-content">
        {loading && (
          <div className="text-center py-4">
            <div>Wczytywanie historii nastrojów...</div>
          </div>
        )}

        {!loading && (!moodHistory || moodHistory.length === 0) && (
          <div className="text-center py-4 text-muted">
            <Calendar size={48} className="mb-3 opacity-50" />
            <div>Brak zapisanych nastrojów z ostatniego miesiąca.</div>
            <div className="mt-2" style={{ fontSize: "0.9rem" }}>
              Zacznij zapisywać swoje nastroje już dziś!
            </div>
          </div>
        )}

        {!loading && moodHistory && moodHistory.length > 0 && (
          <div>
            <div className="mb-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <TrendingUp size={16} className="text-primary" />
                <strong style={{ fontSize: "0.95rem" }}>
                  Ostatnie {moodHistory.length} wpisów
                </strong>
              </div>
              <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>
                Dane z ostatniego miesiąca
              </div>
            </div>

            <div className="mood-history-list">
              {moodHistory.map((entry, index) => {
                const moodData = MOOD_LABELS[entry.mood] || {
                  emoji: "❓",
                  label: entry.mood,
                  color: "#6b7280",
                };

                return (
                  <div key={index} className="mood-history-item">
                    <div className="mood-history-date">
                      {formatDateShort(entry.date)}
                    </div>
                    <div className="mood-history-mood">
                      <span
                        className="mood-emoji"
                        style={{ fontSize: "1.5rem" }}
                      >
                        {moodData.emoji}
                      </span>
                      <div className="mood-info">
                        <div className="mood-label">{moodData.label}</div>
                        <div className="mood-date-full">
                          {formatDate(entry.date)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {moodHistory.length >= 10 && (
              <div
                className="mt-3 p-3 rounded-3"
                style={{
                  background: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  💡 Regularnie zapisuj swoje nastroje, aby lepiej poznać swoje
                  wzorce emocjonalne.
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodHistoryDrawer;
