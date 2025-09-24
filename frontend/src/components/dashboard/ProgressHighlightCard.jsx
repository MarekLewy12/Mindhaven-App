import React, { useMemo, useEffect, useState } from "react";
import { Card, ProgressBar } from "react-bootstrap";
import {
  Flame,
  Target,
  Award,
  CheckCircle,
  Sparkles,
  BookOpen,
  Bookmark,
} from "lucide-react";
import { getMemoryFragments } from "../../api/aiJournalService";

const StatPill = ({ icon, label, value }) => (
  <div className="progress-pill" role="listitem">
    <span className="progress-pill__icon" aria-hidden="true">
      {icon}
    </span>
    <div>
      <div className="progress-pill__value">{value}</div>
      <div className="progress-pill__label">{label}</div>
    </div>
  </div>
);

const formatDays = (value) => {
  const n = Number(value) || 0;
  if (n === 1) return "1 dzień";
  if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) {
    return `${n} dni`;
  }
  return `${n} dni`;
};

const ProgressHighlightCard = ({
  stats = {},
  gamification = {},
  recentActivities = [],
  pathCodeName,
}) => {
  const variant = gamification?.variant_type || "POINTS_AND_LEVELS";
  const streak = stats?.daily_streak ?? 0;
  const completed = stats?.completed_exercises ?? 0;
  const badges = stats?.badges_earned ?? 0;

  const insightFromActivities = useMemo(() => {
    if (!Array.isArray(recentActivities)) return null;
    for (const activity of recentActivities) {
      if (!activity || activity.activity_type !== "MEMORY_FRAGMENT_CREATED") continue;
      const data = activity.activity_data || {};
      const memoryType = (data.memory_type || data.type || "").toUpperCase();
      if (memoryType !== "INSIGHT") continue;
      const text = data.summary || data.content || data.text || "";
      if (!text) continue;
      return {
        text,
        createdAt: activity.created_at,
      };
    }
    return null;
  }, [recentActivities]);

  const [fetchedInsight, setFetchedInsight] = useState(null);
  const [hasFetchedInsight, setHasFetchedInsight] = useState(false);

  useEffect(() => {
    setFetchedInsight(null);
    setHasFetchedInsight(false);
  }, [pathCodeName, variant]);

  useEffect(() => {
    if (variant !== "NARRATIVE_JOURNEY") return;
    if (insightFromActivities) return;
    if (hasFetchedInsight) return;
    if (!pathCodeName) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await getMemoryFragments({ path: pathCodeName, limit: 10 });
        const fragments = Array.isArray(data) ? data : data?.results || [];
        const insightFragment = fragments.find((fragment) =>
          String(fragment.memory_type || fragment.type || "").toUpperCase() === "INSIGHT"
        );
        if (!cancelled && insightFragment) {
          setFetchedInsight({
            text:
              insightFragment.summary ||
              insightFragment.content ||
              insightFragment.text ||
              "",
            createdAt: insightFragment.created_at,
          });
        }
      } catch (e) {
        // cicho ignorujemy – fallback zostanie zastosowany niżej
      } finally {
        if (!cancelled) {
          setHasFetchedInsight(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [variant, insightFromActivities, pathCodeName, hasFetchedInsight]);

  const narrativeInsight = insightFromActivities || fetchedInsight;

  const renderPointsCard = () => {
    const level = gamification?.current_level ?? 1;
    const xpCurrent = gamification?.xp_current ?? 0;
    const xpLevelStart = gamification?.xp_for_current_level ?? 0;
    const xpLevelEnd = gamification?.xp_for_next_level ?? xpCurrent + 1;
    const xpProgress = Math.max(0, xpCurrent - xpLevelStart);
    const xpRequired = Math.max(1, xpLevelEnd - xpLevelStart);
    const xpPercent = Math.min(100, Math.round((xpProgress / xpRequired) * 100));
    const xpToNext = Math.max(0, xpLevelEnd - xpCurrent);

    const seriesLabel = streak > 0 ? formatDays(streak) : "Brak serii";

    return (
      <Card
        className="progress-highlight-card progress-highlight-card--points shadow-sm"
        aria-labelledby="progress-highlight-title"
      >
        <Card.Body>
          <div className="progress-highlight-header">
            <div className="progress-highlight-badge" aria-hidden="true">
              <Flame size={20} />
            </div>
            <div>
              <h5 id="progress-highlight-title" className="mb-1">
                Twój Poziom i Postęp
              </h5>
              <p className="mb-0 text-muted">
                Każde ćwiczenie przybliża Cię do kolejnego poziomu. Tak trzymaj!
              </p>
            </div>
          </div>

          <div className="progress-highlight-stats" role="list">
            <StatPill
              icon={<Flame size={18} />}
              label="Seria dni"
              value={seriesLabel}
            />
            <StatPill
              icon={<Target size={18} />}
              label="XP do awansu"
              value={`${xpToNext} XP`}
            />
            <StatPill
              icon={<Sparkles size={18} />}
              label="Ukończone ćwiczenia"
              value={completed}
            />
          </div>

          <div className="progress-highlight-level">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="progress-level-label">Poziom {level}</span>
              <span className="progress-level-xp">
                {xpPercent}% poziomu • {xpToNext} XP do awansu
              </span>
            </div>
            <ProgressBar
              now={xpPercent}
              variant="info"
              className="progress-highlight-bar"
              aria-label={`Postęp poziomu ${level}`}
            />
          </div>

          <div className="progress-highlight-footer">
            <Target size={16} className="me-1 text-primary" aria-hidden="true" />
            <span>
              Każde ukończone ćwiczenie dodaje Ci siły i przybliża do awansu.
            </span>
          </div>
        </Card.Body>
      </Card>
    );
  };

  const renderBadgesCard = () => {
    const badgeGoal =
      gamification?.badges_goal ??
      gamification?.total_badges ??
      (Array.isArray(gamification?.recent_badges)
        ? Math.max(badges, gamification.recent_badges.length + 5)
        : 15);
    const nextBadgeName = gamification?.next_badge?.name;
    const badgesProgress = Math.min(
      100,
      Math.round(((badges || 0) / Math.max(1, badgeGoal)) * 100)
    );
    const remainingBadges = Math.max(0, badgeGoal - (badges || 0));
    const seriesLabel = streak > 0 ? formatDays(streak) : "Rozpocznij serię";

    return (
      <Card
        className="progress-highlight-card progress-highlight-card--badges shadow-sm"
        aria-labelledby="progress-highlight-title"
      >
        <Card.Body>
          <div className="progress-highlight-header">
            <div className="progress-highlight-badge" aria-hidden="true">
              <Award size={20} />
            </div>
            <div>
              <h5 id="progress-highlight-title" className="mb-1">
                Twoja Kolekcja i Wyzwania
              </h5>
              <p className="mb-0 text-muted">
                Każda zdobyta odznaka to dowód Twojego zaangażowania. Którą
                zdobędziesz jako następną?
              </p>
            </div>
          </div>

          <div className="progress-highlight-stats" role="list">
            <StatPill
              icon={<Award size={18} />}
              label="Zebrane odznaki"
              value={`${badges}/${badgeGoal}`}
            />
            <StatPill
              icon={<Flame size={18} />}
              label="Seria dni"
              value={seriesLabel}
            />
            <StatPill
              icon={<CheckCircle size={18} />}
              label="Ukończone ćwiczenia"
              value={completed}
            />
          </div>

          <div className="progress-highlight-level">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="progress-level-label">
                Postęp do kolejnej odznaki
              </span>
              <span className="progress-level-xp">
                Pozostało {remainingBadges} {remainingBadges === 1 ? "odznaka" : "odznak"}
              </span>
            </div>
            <ProgressBar
              now={badgesProgress}
              variant="warning"
              className="progress-highlight-bar"
              aria-label="Postęp kolekcji odznak"
            />
          </div>

          <div className="progress-highlight-footer">
            <Award size={16} className="me-1 text-warning" aria-hidden="true" />
            <span>
              {nextBadgeName
                ? `Kolejna odznaka na horyzoncie: ${nextBadgeName}.`
                : "Zgarnij kolejną odznakę wykonując dzisiejsze ćwiczenie."}
            </span>
          </div>
        </Card.Body>
      </Card>
    );
  };

  const renderNarrativeCard = () => {
    const chapter = gamification?.story_progress?.current_chapter;
    const chapterTitle = chapter?.title || "Nieznany rozdział";
    const chapterNumber = chapter?.chapter_number;

    const insightText =
      narrativeInsight?.text ||
      "Brak zapisanych wglądów — złap nowy fragment w narzędziu.";

    const streakNarration =
      streak > 0
        ? `Kontynuujesz swoją historię przez ${formatDays(streak)}.`
        : "Rozpocznij dziś nowy rozdział i zbuduj serię.";

    return (
      <Card
        className="progress-highlight-card progress-highlight-card--narrative shadow-sm"
        aria-labelledby="progress-highlight-title"
      >
        <Card.Body>
          <div className="progress-highlight-header">
            <div className="progress-highlight-badge" aria-hidden="true">
              <BookOpen size={20} />
            </div>
            <div>
              <h5 id="progress-highlight-title" className="mb-1">
                Dziennik Twojej Podróży
              </h5>
              <p className="mb-0 text-muted">
                Twoja ścieżka rozwija się z każdym dniem. Jaki będzie kolejny
                krok na Twojej mapie?
              </p>
            </div>
          </div>

          <div className="progress-highlight-stats" role="list">
            <StatPill
              icon={<Bookmark size={18} />}
              label="Aktualny rozdział"
              value={chapterNumber ? `#${chapterNumber} ${chapterTitle}` : chapterTitle}
            />
            <StatPill
              icon={<Flame size={18} />}
              label="Seria dni"
              value={formatDays(streak)}
            />
          </div>

          <div className="progress-highlight-insight">
            <span className="progress-highlight-insight__label">
              <Sparkles size={14} aria-hidden="true" /> Ostatni wgląd
            </span>
            <p className="progress-highlight-insight__text">{insightText}</p>
          </div>

          <div className="progress-highlight-footer">
            <Sparkles size={16} className="me-1 text-info" aria-hidden="true" />
            <span>{streakNarration}</span>
          </div>
        </Card.Body>
      </Card>
    );
  };

  if (variant === "BADGES_AND_ACHIEVEMENTS") {
    return renderBadgesCard();
  }

  if (variant === "NARRATIVE_JOURNEY") {
    return renderNarrativeCard();
  }

  return renderPointsCard();
};

export default ProgressHighlightCard;
