import React from "react";
import { Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { Trophy, Sparkles, Footprints } from "lucide-react";
import SectionHeader from "./SectionHeader";

const MVPToolsPlaceholders = () => {
  const tools = [
    {
      icon: Trophy,
      title: "Sejf Twoich Sukcesów",
      description:
        "Twoje osobiste repozytorium osiągnięć i sukcesów. Dostęp do dowodów swojej siły w trudnych momentach.",
      color: "#10b981",
      link: "/tools/success-vault",
      comingSoon: false,
    },
    {
      icon: Sparkles,
      title: "Generator Afirmacji",
      description:
        "Przekształca Twoje sukcesy w spersonalizowane afirmacje oparte na autentycznych doświadczeniach.",
      color: "#3b82f6",
      link: "/tools/affirmation-generator",
      comingSoon: false,
    },
    {
      icon: Footprints,
      title: "Generator Małych Kroków",
      description:
        "Rozbija większe cele na małe, wykonalne kroki. Zwalcza prokrastynację i buduje poczucie sprawczości.",
      color: "#f59e0b",
      link: "/tools/action-plans",
      comingSoon: false,
    },
  ];

  return (
    <Card className="mvp-tools-card border-0 shadow-sm">
      <Card.Body className="p-4">
        <SectionHeader title="Twoje Uniwersalne Narzędzia" Icon={Sparkles} />

        <div className="mvp-tools-grid">
          {tools.map((tool, index) => (
            <div key={index} className="mvp-tool-placeholder">
              <div
                className="tool-icon-wrapper"
                style={{ backgroundColor: `${tool.color}15` }}
              >
                <tool.icon size={24} style={{ color: tool.color }} />
              </div>
              <h6 className="tool-title">{tool.title}</h6>
              <p className="tool-description">{tool.description}</p>
              {tool.comingSoon ? (
                <span className="coming-soon-badge">Wkrótce</span>
              ) : (
                <Button
                  as={Link}
                  to={tool.link}
                  variant="success"
                  className="mt-3"
                  size="sm"
                >
                  Otwórz narzędzie
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card.Body>
    </Card>
  );
};

export default MVPToolsPlaceholders;
