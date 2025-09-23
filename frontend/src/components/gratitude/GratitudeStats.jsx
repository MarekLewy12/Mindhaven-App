import React from "react";
import { Calendar, MessageCircle, Heart } from "lucide-react";

const GratitudeStats = ({
  entries = [],
  variantType = "POINTS_AND_LEVELS",
  compact = false,
}) => {
  const totalEntries = entries.length;
  const entriesWithAiQuestions = entries.filter(
    (entry) => entry.ai_question
  ).length;
  const entriesWithUserResponses = entries.filter(
    (entry) => entry.user_response_to_ai
  ).length;

  const getStatsDescription = () => {
    switch (variantType) {
      case "POINTS_AND_LEVELS":
        return "Każdy wpis i odpowiedź na pytanie AI zwiększa Twoje XP!";
      case "BADGES_AND_ACHIEVEMENTS":
        return "Regularne wpisy przybliżają Cię do kolejnych odznak!";
      case "NARRATIVE_JOURNEY":
        return "Każdy wpis rozwija Twoją osobistą historię wdzięczności!";
      default:
        return "Twoje postępy w prowadzeniu dziennika wdzięczności";
    }
  };

  if (totalEntries === 0) {
    return null; // Nie pokazujemy statystyk jeśli nie ma wpisów
  }

  if (compact) {
    return (
      <div className="gratitude-stats compact">
        <div className="compact-stats-row">
          <div className="compact-stat">
            <Heart size={16} />
            <span>
              <strong>{totalEntries}</strong> wpisów
            </span>
          </div>
          <div className="compact-stat">
            <MessageCircle size={16} />
            <span>
              <strong>{entriesWithUserResponses}</strong> odpowiedzi
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gratitude-stats-card card shadow-sm card-variant-activity mb-4">
      <div className="card-body">
        <h5 className="d-flex align-items-center mb-3">
          <Calendar size={20} className="me-2" />
          Twoje statystyki
        </h5>

        <div className="gratitude-stats-grid">
          <div className="stat-item">
            <div className="stat-icon">
              <Heart size={18} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{totalEntries}</div>
              <div className="stat-label">
                {totalEntries === 1
                  ? "wpis"
                  : totalEntries < 5
                    ? "wpisy"
                    : "wpisów"}
              </div>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon">
              <MessageCircle size={18} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{entriesWithAiQuestions}</div>
              <div className="stat-label">
                {entriesWithAiQuestions === 1 ? "pytanie" : "pytania"} AI
              </div>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon">
              <Calendar size={18} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{entriesWithUserResponses}</div>
              <div className="stat-label">
                {entriesWithUserResponses === 1 ? "odpowiedź" : "odpowiedzi"}
              </div>
            </div>
          </div>
        </div>

        <div className="stats-motivation">
          <p className="mb-0 text-muted small">{getStatsDescription()}</p>
        </div>
      </div>
    </div>
  );
};

export default GratitudeStats;
