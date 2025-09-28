import React from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  Shield,
  Heart,
  Waves,
  ArrowRight,
  BookHeart,
  Trophy,
  Sparkles,
  Footprints,
} from "lucide-react";

const ToolsSection = ({ pathCodeName }) => {
  // Definicje narzędzi dla każdej ścieżki
  const getToolsForPath = (pathCode) => {
    const mvpPlusTools = [
      {
        title: "Sejf Twoich Sukcesów",
        description:
          "Twoje osobiste repozytorium osiągnięć i sukcesów. Dostęp do dowodów swojej siły w trudnych momentach.",
        link: "/tools/success-vault",
        icon: Trophy,
        category: "MVP+",
      },
      {
        title: "Generator Afirmacji",
        description:
          "Przekształca Twoje sukcesy w spersonalizowane afirmacje oparte na autentycznych doświadczeniach.",
        link: "/tools/affirmation-generator",
        icon: Sparkles,
        category: "MVP+",
      },
      {
        title: "Generator Małych Kroków",
        description:
          "Rozbija większe cele na małe, wykonalne kroki. Zwalcza prokrastynację i buduje poczucie sprawczości.",
        link: "/tools/action-plans",
        icon: Footprints,
        category: "MVP+",
      },
    ];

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
          ...mvpPlusTools,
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
          {
            title: "Dziennik Wdzięczności",
            description:
              "Codzienna praktyka zapisywania momentów wdzięczności. Pomaga budować spokój przez docenianie pozytywów i wzmacnia poczucie równowagi.",
            link: "/tools/gratitude-journal?path=oaza_spokoju",
            icon: BookHeart,
            category: "Praktyka",
          },
          ...commonTools,
        ];

      case "PEWNY_KROK":
        return [
          ...mvpPlusTools,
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
          {
            title: "Dziennik Wdzięczności",
            description:
              "Codzienne zapisywanie swoich osiągnięć i sukcesów za które jesteś wdzięczny. Wzmacnia pewność siebie przez uświadamianie własnej wartości.",
            link: "/tools/gratitude-journal?path=pewny_krok",
            icon: BookHeart,
            category: "Praktyka",
          },
          ...commonTools,
        ];

      case "SZTUKA_OPTYMIZMU":
        return [
          ...mvpPlusTools,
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
          {
            title: "Dziennik Wdzięczności",
            description:
              "Zbieraj codzienne promyki radości i powody do wdzięczności. Trenuj optymistyczne myślenie przez świadome docenianie dobrych chwil.",
            link: "/tools/gratitude-journal?path=sztuka_optymizmu",
            icon: BookHeart,
            category: "Praktyka",
          },
          ...commonTools,
        ];

      default:
        return [...mvpPlusTools, ...commonTools];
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
