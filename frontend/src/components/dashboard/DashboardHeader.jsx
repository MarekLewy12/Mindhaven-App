import React from "react";
import { Sun, Moon, Leaf, Sparkles, Award, TrendingUp } from "lucide-react";
import {
  HeroSection,
  HeroInner,
  TitleRow,
  DayIcon,
  UserName,
  Tagline,
  Meta,
  MetaChip,
} from "./DashboardHeader.styles";

const DashboardHeader = ({ userName, gamificationData, pathCodeName }) => {
  // Logika dla dynamicznego powitania zależnego od pory dnia
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return "Dzień dobry";
    } else if (hour < 18) {
      return "Cześć";
    } else {
      return "Dobry wieczór";
    }
  };

  const isNight = (() => {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
  })();

  // Logika dla dynamicznego podtytułu na podstawie danych gamification
  const getDynamicSubtitle = () => {
    if (!gamificationData) {
      return "Czas na kolejny krok w Twoim rozwoju 🌟";
    }

    switch (gamificationData.variant_type) {
      case "POINTS_AND_LEVELS":
        const xpToNextLevel = Math.max(
          0,
          (gamificationData.xp_for_next_level || 0) -
            (gamificationData.xp_current || 0)
        );

        if (xpToNextLevel > 0 && xpToNextLevel <= 50) {
          return `Zostało tylko ${xpToNextLevel} XP do awansu na następny poziom! 🚀`;
        } else if (xpToNextLevel > 0 && xpToNextLevel <= 200) {
          return `${xpToNextLevel} XP dzieli Cię od następnego poziomu. Kontynuuj świetną pracę! ⭐`;
        } else if (xpToNextLevel === 0) {
          return "Osiągnąłeś maksymalny poziom! Jesteś niesamowity! 🏆";
        } else {
          return `Poziom ${gamificationData.current_level || 1} - kontynuuj swoją podróż rozwoju! 💪`;
        }

      case "BADGES_AND_ACHIEVEMENTS":
        const lastBadge = gamificationData.recent_badges?.[0];
        if (lastBadge) {
          return `Gratulacje za ostatnie osiągnięcie: ${lastBadge.name}! 🏅`;
        }
        return "Czas zdobyć swoją pierwszą odznakę! Zacznij od dowolnego ćwiczenia 🎯";

      case "NARRATIVE_JOURNEY":
        const storyProgress = gamificationData.story_progress;
        const chapterNumber =
          storyProgress?.current_chapter?.chapter_number || 1;
        const chapterTitle =
          storyProgress?.current_chapter?.title || "Początek podróży";
        return `Rozdział ${chapterNumber}: ${chapterTitle} - kontynuuj swoją historię! 📖`;

      default:
        return "Czas na kolejny krok w Twoim rozwoju 🌟";
    }
  };

  // Przygotowanie tekstu powitania
  const greeting = getGreeting();
  const displayName = userName || "przyjacielu";
  const fullGreeting = `${greeting}, ${displayName}!`;

  const dynamicSubtitle = getDynamicSubtitle();

  const getPathTagline = () => {
    switch (pathCodeName) {
      case "PEWNY_KROK":
        return "Twoje miejsce na pewne kroki.";
      case "SZTUKA_OPTYMIZMU":
        return "Twoja strefa sztuki optymizmu.";
      case "OAZA_SPOKOJU":
        return "Oto Twoja oaza spokoju.";
      default:
        return "Witaj w MindHaven!";
    }
  };

  // Wyliczenia gamifikacji – do lekkich informacji w hero
  const gamData = gamificationData || {};
  const { current_level, xp_current, xp_for_current_level, xp_for_next_level } =
    gamData;
  const levelStart = xp_for_current_level || 0;
  const levelEnd =
    xp_for_next_level || Math.max(levelStart + 1, xp_current || 0);
  const inLevel = Math.max(0, (xp_current || 0) - levelStart);
  const totalLevel = Math.max(1, levelEnd - levelStart);
  const progressPercent = Math.min(
    100,
    Math.round((inLevel / totalLevel) * 100)
  );
  const xpToNext = Math.max(0, levelEnd - (xp_current || 0));

  return (
    <section className="dashboard-welcome-section">
      <HeroSection>
        <div className="hero-full-bg" aria-hidden>
          <span className="bg-oasis-icon bg-oasis-icon--left">
            <Leaf size={56} />
          </span>
          <span className="bg-oasis-icon bg-oasis-icon--right">
            <Sparkles size={40} />
          </span>
        </div>
        <HeroInner>
          <TitleRow>
            <DayIcon aria-hidden>
              {isNight ? <Moon size={18} /> : <Sun size={18} />}
            </DayIcon>
            <h1 className="fw-bold mb-1">
              {greeting},{" "}
              {displayName ? <UserName>{displayName}</UserName> : displayName}!
            </h1>
          </TitleRow>
          <Tagline className="mb-2">
            {getPathTagline()} {dynamicSubtitle}
          </Tagline>
          <Meta>
            {/* Wyświetlanie meta informacji zależnie od wariantu gamifikacji */}
            {gamificationData?.variant_type === "POINTS_AND_LEVELS" && (
              <>
                {typeof current_level === "number" && (
                  <MetaChip>
                    <Award size={14} /> Poziom {current_level}
                  </MetaChip>
                )}
                {xpToNext > 0 && (
                  <MetaChip>
                    <TrendingUp size={14} /> {xpToNext} XP do następnego poziomu
                  </MetaChip>
                )}
              </>
            )}

            {gamificationData?.variant_type === "NARRATIVE_JOURNEY" && (
              <>
                {gamificationData.story_progress?.current_chapter
                  ?.chapter_number > 0 && (
                  <MetaChip>
                    📖 Rozdział{" "}
                    {
                      gamificationData.story_progress.current_chapter
                        .chapter_number
                    }
                  </MetaChip>
                )}
                {gamificationData.story_progress?.progress_in_chapter?.percent >
                  0 && (
                  <MetaChip>
                    ⏳{" "}
                    {Math.round(
                      gamificationData.story_progress.progress_in_chapter
                        .percent
                    )}
                    % rozdziału
                  </MetaChip>
                )}
              </>
            )}

            {gamificationData?.variant_type === "BADGES_AND_ACHIEVEMENTS" && (
              <>
                {gamificationData.recent_badges &&
                  gamificationData.recent_badges.length > 0 && (
                    <MetaChip>
                      🏅 Ostatnia odznaka:{" "}
                      {gamificationData.recent_badges[0].name}
                    </MetaChip>
                  )}
                {(!gamificationData.recent_badges ||
                  gamificationData.recent_badges.length === 0) && (
                  <MetaChip>🎯 Zdobądź swoją pierwszą odznakę!</MetaChip>
                )}
              </>
            )}
          </Meta>
        </HeroInner>
      </HeroSection>
    </section>
  );
};

export default DashboardHeader;
