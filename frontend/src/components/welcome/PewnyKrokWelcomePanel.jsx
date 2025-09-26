import React from "react";
import WelcomePanelLayout from "./WelcomePanelLayout";
import "./styles/WelcomePanel.css";
import {
  ShieldCheck,
  CheckCircle,
  Sparkles,
  TrendingUp,
  Trophy,
  MessageSquarePlus,
  BookOpen,
  CheckCircle2,
  Rocket,
} from "lucide-react";

const PewnyKrokWelcomePanel = ({ onProceed }) => {
  const hero = {
    icon: <ShieldCheck size={64} strokeWidth={1.5} />,
    greetingPrefix: "Witaj,",
    greetingSuffix: "na ścieżce",
    highlight: "Pewnego kroku",
    subtitle:
      "Odkryj swoją wewnętrzną siłę i zbuduj niezachwianą pewność siebie.",
    features: [
      { icon: <CheckCircle size={20} />, label: "Docenianie osiągnięć" },
      { icon: <Sparkles size={20} />, label: "Wzmacnianie atutów" },
      { icon: <TrendingUp size={20} />, label: "Budowanie pewności" },
    ],
    learnTitleIcon: <BookOpen className="title-icon" />,
    learnTitle: "Co zyskasz na tej ścieżce?",
    learnBulletIcon: (
      <CheckCircle2 size={24} className="text-success flex-shrink-0 me-3" />
    ),
    toolsTitleIcon: <Sparkles className="title-icon" />,
    toolsTitle: "Twoje narzędzia sukcesu",
    stepsTitleIcon: <TrendingUp className="title-icon" />,
    stepsTitle: "Twoja droga do pewności siebie",
    aiTitleIcon: <Sparkles className="title-icon me-2" />,
    aiTitle: "MindHaven Assistant wzmacnia każde Twoje osiągnięcie",
    aiDescription:
      "Automatyczne wsparcie AI analizuje Twoje zapisy i proponuje pytania pogłębiające refleksję, aby transformować sukcesy w trwałą pewność siebie.",
    fabIcon: <Rocket size={22} />,
  };

  const learnItems = [
    "Nauczysz się świadomie dostrzegać i doceniać swoje codzienne, małe i duże osiągnięcia.",
    "Odkryjesz i nauczysz się wykorzystywać swoje unikalne, naturalne mocne strony.",
    "Zbudujesz fundament trwałej pewności siebie, która jest oparta na realnych faktach i doświadczeniach.",
  ];

  const tools = [
    {
      icon: <Trophy size={40} />,
      title: "Dziennik Osiągnięć",
      text: "Twoja osobista kronika sukcesów. Zapisuj tu swoje zwycięstwa, analizuj, jakie mocne strony Ci w tym pomogły, i buduj pozytywny, oparty na faktach obraz siebie.",
    },
    {
      icon: <MessageSquarePlus size={40} />,
      title: "Generator Pozytywnych Przekonań",
      text: "Narzędzie do pracy z wewnętrznym krytykiem. Twórz osobiste, wspierające afirmacje, które krok po kroku wzmocnią Twoją pewność siebie każdego dnia.",
    },
  ];

  const steps = [
    {
      step: "1",
      title: "Zauważaj",
      text: "Codziennie poświęć chwilę, by dostrzec i zapisać swoje małe oraz duże zwycięstwa. Żaden sukces nie jest zbyt mały!",
    },
    {
      step: "2",
      title: "Analizuj",
      text: "Zastanów się, jakie Twoje naturalne talenty i mocne strony pomogły Ci osiągnąć ten sukces. Nazwij je po imieniu.",
    },
    {
      step: "3",
      title: "Wzmacniaj",
      text: "Regularnie wracaj do swoich zapisów. Przekształcaj wątpliwości w solidne dowody na to, że jesteś silniejszy, niż myślisz.",
    },
  ];

  const finalCta = {
    title: "Czas na pierwszy pewny krok!",
    description: "Jesteś silniejszy, niż myślisz. Udowodnijmy to razem!",
    button: "Zacznij budować swoją pewność",
  };

  return (
    <WelcomePanelLayout
      pageClass="pewny-krok-page"
      hero={hero}
      learnItems={learnItems}
      tools={tools}
      steps={steps}
      variantIntro={true}
      aiSection={true}
      finalCta={finalCta}
      onProceed={onProceed}
      showFab={true}
      fabLabel="Szybki start"
      fabHref="/dashboard"
    />
  );
};

export default PewnyKrokWelcomePanel;
