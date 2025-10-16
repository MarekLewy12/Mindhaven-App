import React from "react";
import {
  Wrench,
  Trophy,
  Sparkles,
  Footprints,
  CloudRain,
  Heart,
  Compass,
  ShieldCheck,
  Sparkles as SparklesIcon,
  Wind,
  Sunrise,
  Target,
} from "lucide-react";
import SectionHeader from "./SectionHeader";
import {
  PanelContainer,
  PanelBody,
  Subtitle,
  ToolsGrid,
  ToolCard,
  ToolIcon,
  ToolTitle,
  ToolDescription,
  ToolBadge,
  GroupContainer,
  GroupHeader,
  EmptyState,
  RitualCard,
  RitualContent,
  RitualTitle,
  RitualDescription,
} from "./styles/DashboardToolsPanel.styles";

// Helper do konwersji hex na rgba
const withAlpha = (color, alpha = 1) => {
  if (!color) return `rgba(59, 130, 246, ${alpha})`;
  if (color.startsWith("rgba")) return color;
  if (color.startsWith("rgb")) {
    return color.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
  }
  if (color.startsWith("#")) {
    const hex = color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return color;
};

const toolIconMap = {
  "Navigator Spokoju": Compass,
  "Navigator Spokoju (AI)": Compass,
  "Trener Relaksu": Wind,
  "Transformator Zmartwień": SparklesIcon,
  "Trener Pewności": ShieldCheck,
  "Skarbiec Dowodów": Trophy,
  "Kultywator Nadziei": Sunrise,
  "Generator Perspektyw": SparklesIcon,
  default: Target,
};

const universalTools = [
  {
    icon: Trophy,
    title: "Sejf Twoich Sukcesów",
    description:
      "Zapisuj dowody swoich osiągnięć, by wracać do nich, kiedy potrzebujesz wsparcia.",
    color: "#10b981",
    link: "/tools/success-vault",
  },
  {
    icon: Sparkles,
    title: "Generator Afirmacji",
    description:
      "Buduj spersonalizowane afirmacje na podstawie własnych doświadczeń.",
    color: "#6366f1",
    link: "/tools/affirmation-generator",
  },
  {
    icon: Footprints,
    title: "Generator Małych Kroków",
    description:
      "Rozbij duże cele na proste kroki i odmierzaj postęp bez presji.",
    color: "#f59e0b",
    link: "/tools/action-plans",
  },
];

const ritualTools = [
  {
    icon: CloudRain,
    title: "Strefa Detoksu",
    description:
      "Szybki reset i chwila ulgi dzięki dźwiękom i mikro-praktykom.",
    color: "#22d3ee",
    link: "/detox",
  },
  {
    icon: Heart,
    title: "Dziennik Wdzięczności",
    description:
      "Zapisz trzy dobre rzeczy z dziś i wzmacniaj pozytywne nawyki.",
    color: "#ef4444",
    link: "/tools/gratitude-journal",
  },
];

const DashboardToolsPanel = ({ pathTools }) => {
  const safePathTools = Array.isArray(pathTools) ? pathTools : [];

  return (
    <PanelContainer>
      <PanelBody>
        <SectionHeader title="Twoje narzędzia" Icon={Wrench} />
        <Subtitle>
          Wybierz kolejną akcję: zacznij od narzędzia ścieżki, sięgnij po
          uniwersalne wsparcie lub odpal krótki rytuał.
        </Subtitle>

        {safePathTools.length > 0 ? (
          <ToolsGrid $primary>
            {safePathTools.map((tool, index) => {
              const Icon = toolIconMap[tool.name] || toolIconMap.default;
              const accent = tool.color || "#3b82f6";
              const badgeText =
                (typeof tool.xp_reward === "number" && tool.xp_reward > 0
                  ? `+${tool.xp_reward} XP`
                  : null) ||
                (tool.is_new ? "Nowe" : null) ||
                tool.badge ||
                null;

              return (
                <ToolCard
                  key={`path-tool-${index}`}
                  to={tool.url || "/tools"}
                  $variant="primary"
                >
                  <ToolIcon
                    $color={accent}
                    $bgColor={withAlpha(accent, 0.14)}
                    $variant="primary"
                    aria-hidden
                  >
                    <Icon size={24} />
                  </ToolIcon>
                  <ToolTitle $variant="primary">{tool.name}</ToolTitle>
                  <ToolDescription $variant="primary">
                    {tool.short_description ||
                      tool.description ||
                      "Otwórz i zacznij działać"}
                  </ToolDescription>
                  {badgeText && <ToolBadge>{badgeText}</ToolBadge>}
                </ToolCard>
              );
            })}
          </ToolsGrid>
        ) : (
          <EmptyState>
            Dostępne narzędzia ścieżki pojawią się tutaj, gdy zostaną Ci
            przypisane.
          </EmptyState>
        )}

        <GroupContainer>
          <GroupHeader>
            <SectionHeader title="Uniwersalne wsparcie" Icon={Sparkles} />
          </GroupHeader>
          <ToolsGrid $secondary>
            {universalTools.map((tool, index) => (
              <ToolCard
                key={`universal-${index}`}
                to={tool.link}
                $variant="secondary"
              >
                <ToolIcon
                  $color={tool.color}
                  $bgColor={withAlpha(tool.color, 0.12)}
                  $variant="secondary"
                  aria-hidden
                >
                  <tool.icon size={20} />
                </ToolIcon>
                <ToolTitle $variant="secondary">{tool.title}</ToolTitle>
                <ToolDescription $variant="secondary">
                  {tool.description}
                </ToolDescription>
              </ToolCard>
            ))}
          </ToolsGrid>
        </GroupContainer>

        <GroupContainer>
          <GroupHeader>
            <SectionHeader title="Codzienne rytuały" Icon={Heart} />
          </GroupHeader>
          <ToolsGrid $compact>
            {ritualTools.map((tool, index) => (
              <RitualCard key={`ritual-${index}`} to={tool.link}>
                <ToolIcon
                  $color={tool.color}
                  $bgColor={withAlpha(tool.color, 0.15)}
                  $variant="ritual"
                  aria-hidden
                >
                  <tool.icon size={20} />
                </ToolIcon>
                <RitualContent>
                  <RitualTitle>{tool.title}</RitualTitle>
                  <RitualDescription>{tool.description}</RitualDescription>
                </RitualContent>
              </RitualCard>
            ))}
          </ToolsGrid>
        </GroupContainer>
      </PanelBody>
    </PanelContainer>
  );
};

export default DashboardToolsPanel;
