import React from "react";
import { Card, ProgressBar } from "react-bootstrap";
import { Award, BookOpen, TrendingUp } from "lucide-react";
import SectionHeader from "./SectionHeader";

const GamificationWidget = ({ gamification }) => {
  if (!gamification) {
    return (
      <Card className="shadow-sm card-variant-progress h-100">
        <Card.Body className="p-4">
          <SectionHeader title="Twój postęp" Icon={TrendingUp} />
          <p className="text-muted">
            Twoje postępy wkrótce pojawią się tutaj. Zacznij korzystać z
            narzędzi, aby rozpocząć swoją podróż!
          </p>
        </Card.Body>
      </Card>
    );
  }

  const renderGamificationContent = () => {
    switch (gamification.variant_type) {
      case "POINTS_AND_LEVELS":
        const currentXp = gamification.xp_current || 0;
        const levelStartXp = gamification.xp_for_current_level || 0;
        const levelEndXp = gamification.xp_for_next_level || currentXp;

        const totalXpForLevel = Math.max(1, levelEndXp - levelStartXp);
        const xpInCurrentLevel = Math.max(0, currentXp - levelStartXp);
        const progressPercent = Math.min(
          100,
          Math.round((xpInCurrentLevel / totalXpForLevel) * 100)
        );

        const xpToNextLevel = Math.max(0, levelEndXp - currentXp);

        return (
          <>
            <div className="d-flex justify-content-between align-items-end">
              <div>
                <h5 className="mb-0">
                  {gamification.level_name || "Poziom"}{" "}
                  {gamification.current_level ?? 1}
                </h5>
                <p className="text-muted mb-0">Aktualny poziom</p>
              </div>
              <p className="text-muted mb-0 small">
                {xpInCurrentLevel.toLocaleString("pl-PL")} /{" "}
                {totalXpForLevel.toLocaleString("pl-PL")} XP
              </p>
            </div>
            <ProgressBar
              now={progressPercent}
              variant="info"
              className="my-3"
              aria-label={`Postęp poziomu: ${progressPercent}%`}
            />
            <p className="text-center text-muted small mb-0">
              {xpToNextLevel > 0
                ? `${xpToNextLevel.toLocaleString("pl-PL")} XP do następnego poziomu!`
                : "Osiągnięto maksymalny poziom!"}
            </p>
          </>
        );

      case "BADGES_AND_ACHIEVEMENTS":
        const lastBadge = gamification.recent_badges?.[0];
        return (
          <div className="text-center">
            {lastBadge ? (
              <>
                <div aria-hidden="true">
                  <Award size={40} className="text-warning mb-2" />
                </div>
                <h5 className="mb-1">Ostatnie osiągnięcie</h5>
                <p className="fw-bold mb-0">{lastBadge.name}</p>

                {lastBadge.description && (
                  <p className="text-muted small mt-1">
                    {lastBadge.description}
                  </p>
                )}
              </>
            ) : (
              <>
                <div aria-hidden="true">
                  <Award size={40} className="text-muted mb-2" />
                </div>
                <h5 className="mb-1">Twoje Osiągnięcia</h5>
                <p className="text-muted">
                  Zacznij wykonywać ćwiczenia, aby zdobyć swoją pierwszą
                  odznakę!
                </p>
              </>
            )}
          </div>
        );

      case "NARRATIVE_JOURNEY":
        return (
          <div className="text-center">
            <div aria-hidden="true">
              <BookOpen size={40} className="text-success mb-2" />
            </div>
            <h5 className="mb-1">Twoja Podróż</h5>
            <p className="fw-bold mb-0">
              Rozdział{" "}
              {gamification.story_progress?.current_chapter?.chapter_number ||
                1}
              :{" "}
              {gamification.story_progress?.current_chapter?.title ||
                "Początek podróży"}
            </p>
            {gamification.story_progress?.current_chapter?.description && (
              <p className="text-muted small fst-italic mt-1">
                "{gamification.story_progress.current_chapter.description}"
              </p>
            )}
          </div>
        );

      default:
        return <p className="text-muted">Twoje postępy pojawią się tutaj.</p>;
    }
  };

  return (
    <Card className="shadow-sm card-variant-progress h-100">
      <Card.Body className="p-4">
        <SectionHeader title="Twój postęp" Icon={TrendingUp} />
        {renderGamificationContent()}
      </Card.Body>
    </Card>
  );
};

export default GamificationWidget;
