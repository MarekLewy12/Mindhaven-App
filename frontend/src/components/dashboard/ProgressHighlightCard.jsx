import React, { useMemo } from "react";
import {
  Flame,
  Target,
  Award,
  CheckCircle,
  Sparkles,
  BookOpen,
  Bookmark,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import {
  DEFAULT_VARIANT,
  buildVariantPalette,
  HighlightCard,
  CardBody,
  Header,
  Badge,
  HeaderText,
  Title,
  Description,
  StatsGrid,
  StatPill,
  LevelSection,
  LevelMeta,
  LevelLabel,
  LevelInfo,
  StyledProgressBar,
  Insight,
  InsightLabel,
  InsightText,
  Footer,
  FooterIcon,
  FooterText,
} from "./styles/ProgressHighlightCard.styles";

const formatDays = (value) => {
  const n = Number(value) || 0;
  if (n === 1) return "1 dzień";
  if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) {
    return `${n} dni`;
  }
  return `${n} dni`;
};

const ProgressHighlightCard = ({ stats = {}, gamification = {} }) => {
  const { theme } = useTheme();
  const variant = gamification?.variant_type || DEFAULT_VARIANT;
  const palette = useMemo(
    () => buildVariantPalette(theme, variant),
    [theme, variant]
  );

  const streak = stats?.daily_streak ?? 0;
  const completed = stats?.completed_exercises ?? 0;
  const badges = stats?.badges_earned ?? 0;

  const renderPointsContent = () => {
    const level = gamification?.current_level ?? 1;
    const xpCurrent = gamification?.xp_current ?? 0;
    const xpLevelStart = gamification?.xp_for_current_level ?? 0;
    const xpLevelEnd = gamification?.xp_for_next_level ?? xpCurrent + 1;
    const xpProgress = Math.max(0, xpCurrent - xpLevelStart);
    const xpRequired = Math.max(1, xpLevelEnd - xpLevelStart);
    const xpPercent = Math.min(
      100,
      Math.round((xpProgress / xpRequired) * 100)
    );
    const xpToNext = Math.max(0, xpLevelEnd - xpCurrent);

    const seriesLabel = streak > 0 ? formatDays(streak) : "Brak serii";

    return (
      <>
        <Header>
          <Badge $palette={palette} aria-hidden="true">
            <Flame size={20} />
          </Badge>
          <HeaderText>
            <Title $palette={palette} id="progress-highlight-title">
              Twój Poziom i Postęp
            </Title>
            <Description $palette={palette}>
              Każde ćwiczenie przybliża Cię do kolejnego poziomu. Tak trzymaj!
            </Description>
          </HeaderText>
        </Header>

        <StatsGrid role="list">
          <StatPill
            icon={<Flame size={18} />}
            label="Seria dni"
            value={seriesLabel}
            palette={palette}
          />
          <StatPill
            icon={<Target size={18} />}
            label="XP do awansu"
            value={`${xpToNext} XP`}
            palette={palette}
          />
          <StatPill
            icon={<Sparkles size={18} />}
            label="Ukończone ćwiczenia"
            value={completed}
            palette={palette}
          />
        </StatsGrid>

        <LevelSection>
          <LevelMeta>
            <LevelLabel $palette={palette}>Poziom {level}</LevelLabel>
            <LevelInfo>
              {xpPercent}% poziomu • {xpToNext} XP do awansu
            </LevelInfo>
          </LevelMeta>
          <StyledProgressBar
            now={xpPercent}
            $palette={palette}
            aria-label={`Postęp poziomu ${level}`}
          />
        </LevelSection>

        <Footer>
          <FooterIcon $palette={palette} aria-hidden="true">
            <Target size={16} />
          </FooterIcon>
          <FooterText>
            Każde ukończone ćwiczenie dodaje Ci siły i przybliża do awansu.
          </FooterText>
        </Footer>
      </>
    );
  };

  const renderBadgesContent = () => {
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
      <>
        <Header>
          <Badge $palette={palette} aria-hidden="true">
            <Award size={20} />
          </Badge>
          <HeaderText>
            <Title $palette={palette} id="progress-highlight-title">
              Twoja Kolekcja i Wyzwania
            </Title>
            <Description $palette={palette}>
              Każda zdobyta odznaka to dowód Twojego zaangażowania. Którą
              zdobędziesz jako następną?
            </Description>
          </HeaderText>
        </Header>

        <StatsGrid role="list">
          <StatPill
            icon={<Award size={18} />}
            label="Zebrane odznaki"
            value={`${badges}/${badgeGoal}`}
            palette={palette}
          />
          <StatPill
            icon={<Flame size={18} />}
            label="Seria dni"
            value={seriesLabel}
            palette={palette}
          />
          <StatPill
            icon={<CheckCircle size={18} />}
            label="Ukończone ćwiczenia"
            value={completed}
            palette={palette}
          />
        </StatsGrid>

        <LevelSection>
          <LevelMeta>
            <LevelLabel $palette={palette}>
              Postęp do kolejnej odznaki
            </LevelLabel>
            <LevelInfo>
              Pozostało {remainingBadges}{" "}
              {remainingBadges === 1 ? "odznaka" : "odznak"}
            </LevelInfo>
          </LevelMeta>
          <StyledProgressBar
            now={badgesProgress}
            $palette={palette}
            aria-label="Postęp kolekcji odznak"
          />
        </LevelSection>

        <Footer>
          <FooterIcon $palette={palette} aria-hidden="true">
            <Award size={16} />
          </FooterIcon>
          <FooterText>
            {nextBadgeName
              ? `Kolejna odznaka na horyzoncie: ${nextBadgeName}.`
              : "Korzystaj z aplikacji żeby zdobywać odznaki!"}
          </FooterText>
        </Footer>
      </>
    );
  };

  const renderNarrativeContent = () => {
    const chapter = gamification?.story_progress?.current_chapter;
    const chapterTitle = chapter?.title || "Nieznany rozdział";
    const chapterNumber = chapter?.chapter_number;

    const insightText =
      "Wkrótce w tym miejscu pojawi się spersonalizowany przewodnik po Twojej pamięci.";

    const streakNarration =
      streak > 0
        ? `Kontynuujesz swoją historię przez ${formatDays(streak)}.`
        : "Rozpocznij dziś nowy rozdział i zbuduj serię.";

    return (
      <>
        <Header>
          <Badge $palette={palette} aria-hidden="true">
            <BookOpen size={20} />
          </Badge>
          <HeaderText>
            <Title $palette={palette} id="progress-highlight-title">
              Dziennik Twojej Podróży
            </Title>
            <Description $palette={palette}>
              Twoja ścieżka rozwija się z każdym dniem. Jaki będzie kolejny krok
              na Twojej mapie?
            </Description>
          </HeaderText>
        </Header>

        <StatsGrid role="list">
          <StatPill
            icon={<Bookmark size={18} />}
            label="Aktualny rozdział"
            value={
              chapterNumber ? `#${chapterNumber} ${chapterTitle}` : chapterTitle
            }
            palette={palette}
          />
          <StatPill
            icon={<Flame size={18} />}
            label="Seria dni"
            value={formatDays(streak)}
            palette={palette}
          />
        </StatsGrid>

        <Insight $palette={palette}>
          <InsightLabel $palette={palette}>
            <Sparkles size={14} aria-hidden="true" /> Ostatni wgląd
          </InsightLabel>
          <InsightText>{insightText}</InsightText>
        </Insight>

        <Footer>
          <FooterIcon $palette={palette} aria-hidden="true">
            <Sparkles size={16} />
          </FooterIcon>
          <FooterText>{streakNarration}</FooterText>
        </Footer>
      </>
    );
  };

  let content;
  if (variant === "BADGES_AND_ACHIEVEMENTS") {
    content = renderBadgesContent();
  } else if (variant === "NARRATIVE_JOURNEY") {
    content = renderNarrativeContent();
  } else {
    content = renderPointsContent();
  }

  return (
    <HighlightCard
      $palette={palette}
      aria-labelledby="progress-highlight-title"
      role="region"
    >
      <CardBody>{content}</CardBody>
    </HighlightCard>
  );
};

export default ProgressHighlightCard;
