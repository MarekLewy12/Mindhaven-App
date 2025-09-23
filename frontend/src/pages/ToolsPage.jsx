import React from "react";
import {
  Wrench,
  Target,
  Star,
  Lightbulb,
  Wind,
  Trophy,
  Sunrise,
  Shield,
  Heart,
  Brain,
} from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { Spinner, Card, Row, Col } from "react-bootstrap";
import ToolsSection from "../components/ToolsSection";

const ToolsPage = () => {
  const outlet = useOutletContext();
  const { dashboardData } = outlet || {};

  const pathCodeName = dashboardData?.user?.path_code_name;

  const getPathInfo = (pathCode) => {
    switch (pathCode) {
      case "OAZA_SPOKOJU":
        return {
          name: "Oaza Spokoju",
          icon: <Wind size={24} />,
          subtitle: "Zbuduj wewnętrzną równowagę i spokój",
          description:
            "Specjalistyczne narzędzia do zarządzania stresem i osiągnięcia emocjonalnej stabilności.",
          color: "#0e7490",
          gradient:
            "linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #0e7490 100%)",
          benefits: [
            {
              icon: <Shield size={18} />,
              text: "Skuteczne radzenie sobie ze stresem",
            },
            {
              icon: <Brain size={18} />,
              text: "Głębsza świadomość własnych emocji",
            },
            {
              icon: <Heart size={18} />,
              text: "Naturalne techniki uspokojenia",
            },
          ],
        };
      case "PEWNY_KROK":
        return {
          name: "Pewny Krok",
          icon: <Trophy size={24} />,
          subtitle: "Rozwiń prawdziwą pewność siebie",
          description:
            "Zaawansowane metody budowania samoświadomości i wiary we własne możliwości.",
          color: "#ea580c",
          gradient:
            "linear-gradient(135deg, #f97316 0%, #ea580c 50%, #c2410c 100%)",
          benefits: [
            {
              icon: <Target size={18} />,
              text: "Identyfikacja unikalnych mocnych stron",
            },
            {
              icon: <Trophy size={18} />,
              text: "Wzmocnienie pozytywnego postrzegania siebie",
            },
            {
              icon: <Star size={18} />,
              text: "Świadome świętowanie własnych sukcesów",
            },
          ],
        };
      case "SZTUKA_OPTYMIZMU":
        return {
          name: "Sztuka Optymizmu",
          icon: <Sunrise size={24} />,
          subtitle: "Rozwijaj pozytywną perspektywę życia",
          description:
            "Innowacyjne podejście do treningu optymistycznego myślenia i znajdowania radości w codzienności.",
          color: "#c026d3",
          gradient:
            "linear-gradient(135deg, #d946ef 0%, #c026d3 50%, #a21caf 100%)",
          benefits: [
            {
              icon: <Lightbulb size={18} />,
              text: "Transformacja negatywnych myśli",
            },
            {
              icon: <Heart size={18} />,
              text: "Kultywowanie codziennej wdzięczności",
            },
            {
              icon: <Sunrise size={18} />,
              text: "Odkrywanie źródeł inspiracji i nadziei",
            },
          ],
        };
      default:
        return {
          name: "Twoja ścieżka",
          icon: <Wrench size={24} />,
          subtitle: "Spersonalizowane narzędzia rozwoju",
          description:
            "Profesjonalne rozwiązania dostosowane do Twojego indywidualnego profilu.",
          color: "#6366f1",
          gradient:
            "linear-gradient(135deg, #8b5cf6 0%, #6366f1 50%, #4f46e5 100%)",
          benefits: [],
        };
    }
  };

  const pathInfo = getPathInfo(pathCodeName);

  return (
    <div
      className={`tools-page ${pathCodeName ? `theme-${pathCodeName.toLowerCase()}` : "theme-default"}`}
    >
      {/* Enhanced Hero Section with Benefits */}
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <div className="tools-hero-header">
            <div className="tools-hero-icon">
              <span className="tools-hero-icon-inner">{pathInfo.icon}</span>
            </div>
            <h1 className="hero-full-title">
              Narzędzia ścieżki: {pathInfo.name}
            </h1>
            <p className="hero-full-tagline">{pathInfo.subtitle}</p>
            <p className="tools-hero-description">{pathInfo.description}</p>
          </div>

          {/* Benefits integrated in hero */}
          {pathInfo.benefits.length > 0 && (
            <div className="tools-benefits-integrated">
              <h3 className="tools-benefits-title">
                Kluczowe korzyści dla Twojego rozwoju
              </h3>
              <div className="tools-benefits-grid">
                {pathInfo.benefits.map((benefit, index) => (
                  <div key={index} className="tools-benefit-item">
                    <div
                      className="tools-benefit-icon"
                      style={{ color: pathInfo.color }}
                    >
                      {benefit.icon}
                    </div>
                    <span className="tools-benefit-text">{benefit.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Tools Section */}
      <section className="tools-main-section">
        <div className="tools-section-header">
          <h2 className="tools-section-title">
            <Wrench
              size={28}
              className="me-3"
              style={{ color: pathInfo.color }}
            />
            Profesjonalne narzędzia
          </h2>
          <p className="tools-section-description">
            Każde rozwiązanie zostało opracowane z myślą o maksymalnej
            skuteczności na Twojej ścieżce. Rozpocznij od narzędzia, które
            rezonuje z Twoimi aktualnymi celami.
          </p>
        </div>
        <ToolsSection pathCodeName={pathCodeName} />
      </section>
    </div>
  );
};

export default ToolsPage;
