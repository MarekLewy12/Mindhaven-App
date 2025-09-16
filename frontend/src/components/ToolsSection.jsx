import React from "react";
import { Link } from "react-router-dom";
import { Brain, Shield, Heart, Waves, ArrowRight } from "lucide-react";

const ToolsSection = ({ pathCodeName }) => {
  // Definicje narzędzi dla każdej ścieżki
  const getToolsForPath = (pathCode) => {
    const commonTools = [
      {
        title: "Strefa Detoksu",
        description:
          "Chwila wytchnienia i relaksacji. Wybierz spośród programów uspokojenia, oddychania lub pauzy dla oczu.",
        link: "/detox",
        icon: Waves,
        category: "Relaksacja",
      },
    ];

    switch (pathCode) {
      case "OAZA_SPOKOJU":
        return [
          {
            title: "Navigator Spokoju",
            description:
              "Krokowy proces restrukturyzacji myśli lękowych. AI pomoże Ci zidentyfikować zniekształcenia poznawcze i stworzy spersonalizowany zestaw narzędzi.",
            link: "/tools/navigator-spokoju",
            icon: Brain,
            category: "Narzędzie AI",
          },
          {
            title: "Transformator Zmartwień",
            description:
              "Szybkie narzędzie, które przekształci Twoje zmartwienie w mantrę, mały krok do działania i pytanie do głębszej refleksji.",
            link: "/tools/worry-transformer",
            icon: Shield,
            category: "Narzędzie AI",
          },
          ...commonTools,
        ];

      case "PEWNY_KROK":
        return [
          {
            title: "Trener Pewności",
            description:
              "Interaktywny proces analizy Twoich sukcesów i mocnych stron. AI pomoże Ci zidentyfikować dowody Twojej kompetencji.",
            link: "/tools/trener-pewnosci",
            icon: Brain,
            category: "Narzędzie AI",
          },
          {
            title: "Skarbiec Dowodów",
            description:
              "Przekształć małe, codzienne sukcesy w mocne afirmacje własnej wartości i pytania wzmacniające poczucie pewności siebie.",
            link: "/tools/skarbiec-dowodow",
            icon: Shield,
            category: "Narzędzie AI",
          },
          ...commonTools,
        ];

      case "SZTUKA_OPTYMIZMU":
        return [
          {
            title: "Kultywator Nadziei",
            description:
              "Krokowy proces znajdowania pozytywów i nauki w trudnych sytuacjach. AI pomoże Ci zidentyfikować i przezwyciężyć filtr negatywności.",
            link: "/tools/kultywator-nadziei",
            icon: Brain,
            category: "Narzędzie AI",
          },
          {
            title: "Generator Perspektyw",
            description:
              "Transformuj negatywne myśli w trzy alternatywne, bardziej zrównoważone perspektywy. Odkryj nowe spojrzenia na wyzwania.",
            link: "/tools/generator-perspektyw",
            icon: Heart,
            category: "Narzędzie AI",
          },
          ...commonTools,
        ];

      default:
        return commonTools;
    }
  };

  const tools = getToolsForPath(pathCodeName);

  const getPathName = (pathCode) => {
    switch (pathCode) {
      case "OAZA_SPOKOJU":
        return "Oaza Spokoju";
      case "PEWNY_KROK":
        return "Pewny Krok";
      case "SZTUKA_OPTYMIZMU":
        return "Sztuka Optymizmu";
      default:
        return "Twoja ścieżka";
    }
  };

  const getThemeClass = (pathCode) => {
    switch (pathCode) {
      case "OAZA_SPOKOJU":
        return "theme-oaza_spokoju";
      case "PEWNY_KROK":
        return "theme-pewny_krok";
      case "SZTUKA_OPTYMIZMU":
        return "theme-sztuka_optymizmu";
      default:
        return "theme-default";
    }
  };

  return (
    <div className={`tools-section-content ${getThemeClass(pathCodeName)}`}>
      <div className="tools-grid">
        {tools.map((tool, index) => {
          const IconComponent = tool.icon;
          return (
            <div key={index} className="tool-card">
              <div className="tool-category-badge">{tool.category}</div>

              <div className="tool-icon-center">
                <IconComponent
                  size={32}
                  style={{ color: "var(--tool-accent-color)" }}
                />
              </div>

              <h3 className="tool-title">{tool.title}</h3>

              <div className="tool-content">
                <p className="tool-description">{tool.description}</p>
              </div>

              <Link to={tool.link} className="tool-button">
                Przejdź do narzędzia
                <ArrowRight size={18} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ToolsSection;
