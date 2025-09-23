import React from "react";
import { Card, ProgressBar } from "react-bootstrap";
import { Award, BookOpen } from "lucide-react";

const UserProfileWidget = ({ user, gamification }) => {
  if (!user) {
    return null;
  }

  const renderGamificationDetails = () => {
    if (!gamification) {
      return null;
    }

    switch (gamification.variant_type) {
      case "POINTS_AND_LEVELS":
        const rawPercent =
          gamification.xp_needed > 0
            ? (gamification.xp_current / gamification.xp_needed) * 100
            : 100;
        const progressPercent = Math.max(0, Math.min(rawPercent, 100));

        const xp = Math.max(0, Number(gamification.xp_current || 0));
        const need = Math.max(1, Number(gamification.xp_needed || 1));
        const pct = Math.min(100, Math.round((xp / need) * 100));

        return (
          <div className="mt-3">
            <div className="d-flex justify-content-between align-items-center mb-1 text-muted small">
              <strong>
                {(gamification.level_name || "Poziom") +
                  " " +
                  (gamification.current_level ?? 1)}
              </strong>
              <span>
                {xp.toLocaleString("pl-PL")} / {need.toLocaleString("pl-PL")} XP
              </span>
            </div>
            <ProgressBar
              now={pct}
              variant="info"
              style={{ height: "8px" }}
              aria-label={`Postęp poziomu: ${pct}%`}
            />
          </div>
        );

      case "BADGES_AND_ACHIEVEMENTS":
        const badgeCount = gamification.recent_badges?.length || 0;
        return (
          <div className="mt-3 text-center text-muted">
            <Award size={24} className="mb-1 text-warning" />
            <p className="mb-0">
              <strong>Zdobyte odznaki: {badgeCount}</strong>
            </p>
          </div>
        );

      case "NARRATIVE_JOURNEY":
        return (
          <div className="mt-3 text-center text-muted">
            <BookOpen size={24} className="mb-1 text-success" />
            <p className="mb-0">
              <strong>
                Rozdział{" "}
                {gamification.story_progress?.current_chapter?.chapter_number ||
                  1}
              </strong>
            </p>
            <p className="small fst-italic mb-0">
              "
              {gamification.story_progress?.current_chapter?.title ||
                "Początek podróży"}
              "
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="shadow-sm">
      <Card.Body className="text-center">
        <img
          src={user.avatar_url || "/mindhaven_no_text.png"}
          alt={`Awatar ${user.display_name || "użytkownika"}`}
          className="rounded-circle mb-3"
          style={{
            width: "80px",
            height: "80px",
            objectFit: "cover",
            border: "3px solid #dee2e6",
          }}
          loading="lazy"
        />
        <h5 className="card-title mb-0">{user.display_name || "Witaj!"}</h5>

        {renderGamificationDetails()}
      </Card.Body>
    </Card>
  );
};

export default UserProfileWidget;
