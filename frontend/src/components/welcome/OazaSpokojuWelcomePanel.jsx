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
    aiTitle: "MindHaven Assistant czuwa nad Twoim spokojem",
    aiDescription:
      "MindHaven AI prowadzi Cię przez narzędzia tej ścieżki i dba, by podpowiedzi oraz wsparcie emocjonalne pojawiały się dokładnie wtedy, gdy ich potrzebujesz.",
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
      title: "Navigator Spokoju (AI)",
      text: "Konwersacyjny przewodnik: pomaga nazwać emocje i wzorce, a na końcu dobiera mini‑pakiet interwencji dopasowany do Ciebie.",
    },
    {
      icon: <Heart size={40} />,
      title: "Transformator Zmartwień",
      text: "Szybkie wsparcie AI: wpisz zmartwienie, a otrzymasz mantrę na uspokojenie, jeden mały krok do działania i pytanie do refleksji.",
    },
  ];

  const steps = [
    { step: "1", title: "Obserwuj", text: "Zacznij rozmowę z Navigatorem Spokoju — opowiedz krótko o sytuacji i uczuciach." },
    { step: "2", title: "Odkrywaj", text: "Z pomocą AI nazwij wzorzec myślowy i przejdź przez małe wyzwanie przeformułowania." },
    { step: "3", title: "Rozwijaj się", text: "Otrzymasz mini‑pakiet interwencji — technika, mikro‑eksperyment i pytanie‑kompas." },
  ];

  const taskPreview = {
    icon: <BookOpen size={22} className="me-2 task-icon" />,
    title: "Twoje pierwsze zadanie w Oazie Spokoju",
    text: "Zacznij od małego kroku. Otwórz Navigator Spokoju i opisz krótko sytuację, która dziś wywołała napięcie. Wystarczy kilka zdań.",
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
