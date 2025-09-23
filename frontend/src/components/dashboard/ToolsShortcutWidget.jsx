import React from "react";
import { Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  PenSquare,
  Wind,
  Wrench,
  Sparkles,
  Compass,
  ShieldCheck,
  Trophy,
  Sunrise,
} from "lucide-react";
import "./styles/Dashboard.css";
import SectionHeader from "./SectionHeader";

const toolIconMap = {
  "Navigator Spokoju (AI)": Compass,
  "Trener Relaksu": Wind,
  "Transformator Zmartwień": Sparkles,
  "Trener Pewności": ShieldCheck,
  "Skarbiec Dowodów": Trophy,
  "Kultywator Nadziei": Sunrise,
  "Generator Perspektyw": Sparkles,
  default: PenSquare,
};

const ToolsShortcutWidget = ({ tools }) => {
  const safeTools = Array.isArray(tools) ? tools.slice(0, 6) : [];

  return (
    <Card className="shadow-sm card-variant-tools h-100">
      <Card.Body className="p-4">
        <SectionHeader title="Narzędzia Twojej Ścieżki" Icon={Wrench} />
        {safeTools.length === 0 ? (
          <p className="text-muted mb-0">
            Dostępne narzędzia pojawią się tutaj, gdy zostaną przypisane do
            Twojej ścieżki.
          </p>
        ) : (
          <div className="dh-tools-grid">
            {safeTools.map((tool, index) => {
              const Icon = toolIconMap[tool.name] || toolIconMap.default;
              const badgeText =
                (typeof tool.xp_reward === "number" && tool.xp_reward > 0
                  ? `+${tool.xp_reward} XP`
                  : null) ||
                (tool.is_new ? "Nowe" : null) ||
                tool.badge ||
                null;

              return (
                <Link
                  key={index}
                  to={tool.url || "/tools"}
                  className="dh-tool-card"
                  aria-label={tool.name}
                >
                  {badgeText && <span className="dh-chip">{badgeText}</span>}
                  <span className="dh-tool-icon" aria-hidden>
                    <Icon size={18} />
                  </span>
                  <span className="dh-tool-title">{tool.name}</span>
                  <span className="dh-tool-sub">Wejdź i rozpocznij</span>
                </Link>
              );
            })}
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default ToolsShortcutWidget;
