import React from "react";
import { Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { PenSquare, Wind, Wrench } from "lucide-react";
import "./styles/Dashboard.css";
import SectionHeader from "./SectionHeader";

const toolIconMap = {
  "Dziennik Stresu": PenSquare,
  "Trener Relaksu": Wind,
  default: PenSquare,
};

const ToolsShortcutWidget = ({ tools }) => {
  const safeTools = Array.isArray(tools) ? tools.slice(0, 6) : [];

  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        <SectionHeader title="Twoje narzędzia" Icon={Wrench} />
        {safeTools.length === 0 ? (
          <p className="text-muted mb-0">
            Dostępne narzędzia pojawią się tutaj, gdy zostaną przypisane do
            Twojej ścieżki.
          </p>
        ) : (
          <div className="dh-tools-grid">
            {safeTools.map((tool, index) => (
              <Link
                key={index}
                to={tool.url || "/tools"}
                className="dh-tool-card"
                aria-label={tool.name}
              >
                <span className="dh-tool-icon" aria-hidden>
                  {(() => {
                    const Icon = toolIconMap[tool.name] || toolIconMap.default;
                    return <Icon size={18} />;
                  })()}
                </span>
                <span className="dh-tool-title">{tool.name}</span>
                <span className="dh-tool-sub">Wejdź i rozpocznij</span>
              </Link>
            ))}
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default ToolsShortcutWidget;
