import React from "react";
import { Link } from "react-router-dom";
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
import "./styles/Dashboard.css";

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
    description: "Szybki reset i chwila ulgi dzięki dźwiękom i mikro-praktykom.",
    color: "#22d3ee",
    link: "/detox",
  },
  {
    icon: Heart,
    title: "Dziennik Wdzięczności",
    description: "Zapisz trzy dobre rzeczy z dziś i wzmacniaj pozytywne nawyki.",
    color: "#ef4444",
    link: "/tools/gratitude-journal",
  },
];

const DashboardToolsPanel = ({ pathTools }) => {
  const safePathTools = Array.isArray(pathTools) ? pathTools : [];

  return (
    <section className="dashboard-tools-panel card border-0 shadow-sm">
      <div className="card-body">
        <SectionHeader title="Twoje narzędzia" Icon={Wrench} />
        <p className="dashboard-tools-panel__subtitle text-muted">
          Wybierz kolejną akcję: zacznij od narzędzia ścieżki, sięgnij po
          uniwersalne wsparcie lub odpal krótki rytuał.
        </p>

        {safePathTools.length > 0 ? (
          <div className="dashboard-tools-panel__grid">
            {safePathTools.map((tool, index) => {
              const Icon = toolIconMap[tool.name] || toolIconMap.default;
              const accent = tool.color || "var(--theme-accent-color, #3b82f6)";
              const badgeText =
                (typeof tool.xp_reward === "number" && tool.xp_reward > 0
                  ? `+${tool.xp_reward} XP`
                  : null) ||
                (tool.is_new ? "Nowe" : null) ||
                tool.badge ||
                null;

              return (
                <Link
                  key={`path-tool-${index}`}
                  to={tool.url || "/tools"}
                  className="tools-panel-card"
                >
                  <span
                    className="tools-panel-card__icon"
                    style={{
                      backgroundColor: `${accent}1a`,
                      color: accent,
                    }}
                    aria-hidden
                  >
                    <Icon size={20} />
                  </span>
                  <span className="tools-panel-card__title">{tool.name}</span>
                  <span className="tools-panel-card__desc">
                    {tool.short_description || tool.description || "Otwórz i zacznij działać"}
                  </span>
                  {badgeText && (
                    <span className="tools-panel-card__badge">{badgeText}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="tools-panel-empty text-muted">
            Dostępne narzędzia ścieżki pojawią się tutaj, gdy zostaną Ci
            przypisane.
          </div>
        )}

        <div className="dashboard-tools-panel__group">
          <div className="dashboard-tools-panel__group-header">
            <SectionHeader title="Uniwersalne wsparcie" Icon={Sparkles} />
          </div>
          <div className="dashboard-tools-panel__grid dashboard-tools-panel__grid--secondary">
            {universalTools.map((tool, index) => (
              <Link
                key={`universal-${index}`}
                to={tool.link}
                className="tools-panel-card"
              >
                <span
                  className="tools-panel-card__icon"
                  style={{
                    backgroundColor: `${tool.color}12`,
                    color: tool.color,
                  }}
                  aria-hidden
                >
                  <tool.icon size={20} />
                </span>
                <span className="tools-panel-card__title">{tool.title}</span>
                <span className="tools-panel-card__desc">{tool.description}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="dashboard-tools-panel__group">
          <div className="dashboard-tools-panel__group-header">
            <SectionHeader title="Codzienne rytuały" Icon={Heart} />
          </div>
          <div className="dashboard-tools-panel__grid dashboard-tools-panel__grid--secondary">
            {ritualTools.map((tool, index) => (
              <Link
                key={`ritual-${index}`}
                to={tool.link}
                className="tools-panel-card"
              >
                <span
                  className="tools-panel-card__icon"
                  style={{
                    backgroundColor: `${tool.color}15`,
                    color: tool.color,
                  }}
                  aria-hidden
                >
                  <tool.icon size={20} />
                </span>
                <span className="tools-panel-card__title">{tool.title}</span>
                <span className="tools-panel-card__desc">{tool.description}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardToolsPanel;
