import "./styles/WelcomePanel.css";
import WelcomePanelLayout from "./WelcomePanelLayout";
import { Wind, ShieldCheck, Feather, BarChart3, Heart, CheckCircle2, BookOpen, Eye, Sparkles, Award, Rocket } from "lucide-react";

const OazaSpokojuWelcomePanel = ({ onProceed }) => {
  const hero = {
    icon: <Wind size={64} strokeWidth={1.5} />,
    greetingPrefix: "Witaj,",
    greetingSuffix: "w Twojej",
    highlight: "Oazie Spokoju",
    subtitle: "Oto Twoja osobista przestrzeń, gdzie każdy oddech prowadzi do równowagi, a każde ćwiczenie buduje Twoją wewnętrzną siłę.",
    features: [
      { icon: <ShieldCheck size={20} />, label: "Zarządzanie stresem" },
      { icon: <Feather size={20} />, label: "Techniki relaksacyjne" },
      { icon: <Award size={20} />, label: "Budowanie równowagi" },
    ],
    learnTitleIcon: <BookOpen className="title-icon" />,
    learnTitle: "Czego się nauczysz?",
    learnSubtitle: "Na tej ścieżce skupimy się na praktycznych umiejętnościach, które pomogą Ci odnaleźć spokój.",
    learnBulletIcon: <CheckCircle2 size={24} className="text-success flex-shrink-0 me-3" />,
    toolsTitleIcon: <Sparkles className="title-icon" />,
    toolsTitle: "Twoje narzędzia spokoju",
    toolsSubtitle: "Oto dwa główne narzędzia, które będą Ci towarzyszyć w tej podróży.",
    stepsTitleIcon: <Eye className="title-icon" />,
    stepsTitle: "Jak budować swoją oazę spokoju?",
    stepsSubtitle: "Proces opiera się na trzech prostych, powtarzalnych krokach.",
    aiTitleIcon: <Sparkles className="title-icon me-2" />,
    fabIcon: <Rocket size={22} />,
  };

  const learnItems = [
    "Rozpoznawać swoje unikalne reakcje na stres i napięcie",
    "Odkrywać i testować skuteczne strategie radzenia sobie",
    "Świadomie budować swoją osobistą oazę wewnętrznego spokoju",
  ];

  const tools = [
    {
      icon: <BarChart3 size={40} />,
      title: "Dziennik Stresu i Strategii",
      text: "Twoje prywatne laboratorium do obserwacji. Zapisuj sytuacje, odkrywaj wzorce myślowe i sprawdzaj, jakie strategie radzenia sobie działają dla Ciebie najlepiej.",
    },
    {
      icon: <Heart size={40} />,
      title: "Kieszonkowy Trener Relaksu",
      text: "Twoja apteczka pierwszej pomocy na trudne chwile. Znajdziesz tu krótkie, prowadzone ćwiczenia oddechowe i relaksacyjne, które przynoszą ulgę tu i teraz.",
    },
  ];

  const steps = [
    { step: "1", title: "Obserwuj", text: "Codziennie notuj swoje doświadczenia ze stresem w Dzienniku. Zauważaj, co czujesz i myślisz." },
    { step: "2", title: "Odkrywaj", text: "Testuj różne techniki z Trenera Relaksu. Sprawdzaj, które z nich przynoszą Ci największą ulgę." },
    { step: "3", title: "Rozwijaj się", text: "Buduj swoją osobistą bibliotekę skutecznych technik, by z czasem reagować na stres ze spokojem i pewnością." },
  ];

  const taskPreview = {
    icon: <BookOpen size={22} className="me-2 task-icon" />,
    title: "Twoje pierwsze zadanie w Oazie Spokoju",
    text: "Zacznij od małego kroku. Otwórz swój Dziennik Stresu i zapisz jedną, nawet drobną sytuację z dzisiaj, która wywołała w Tobie napięcie. Nie musi być idealnie — liczy się sam gest.",
  };

  const finalCta = {
    title: "Gotowy na swoją podróż ku spokojowi?",
    description: "Zrób pierwszy, świadomy krok. Rozpocznij budowanie swojej osobistej oazy już teraz.",
    button: "Rozpocznij budowanie swojej oazy",
  };

  return (
    <WelcomePanelLayout
      pageClass="oaza-page"
      hero={hero}
      learnItems={learnItems}
      tools={tools}
      commonTools={true}
      steps={steps}
      variantIntro={true}
      aiSection={true}
      taskPreview={taskPreview}
      finalCta={finalCta}
      onProceed={onProceed}
      showFab={true}
      fabLabel="Szybki start"
      fabHref="/dashboard"
    />
  );
};

export default OazaSpokojuWelcomePanel;
