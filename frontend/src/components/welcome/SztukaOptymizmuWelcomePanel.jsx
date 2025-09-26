import React from "react";
import WelcomePanelLayout from "./WelcomePanelLayout";
import "./styles/WelcomePanel.css";
import {
  Sunrise,
  BrainCircuit,
  Sparkles,
  Lightbulb,
  PenSquare,
  GalleryThumbnails,
  BookOpen,
  CheckCircle2,
  Eye,
  Rocket,
} from "lucide-react";

const SztukaOptymizmuWelcomePanel = ({ onProceed }) => {
  const hero = {
    icon: <Sunrise size={64} strokeWidth={1.5} />,
    greetingPrefix: "Witaj,",
    greetingSuffix: "w",
    highlight: "Sztuce Optymizmu",
    subtitle:
      "Trenuj swój umysł do dostrzegania piękna i możliwości w każdym dniu.",
    features: [
      { icon: <BrainCircuit size={20} />, label: "Pozytywne przeformułowanie" },
      { icon: <Sparkles size={20} />, label: "Źródła inspiracji" },
      { icon: <Lightbulb size={20} />, label: "Moc optymizmu" },
    ],
    learnTitleIcon: <BookOpen className="title-icon" />,
    learnTitle: "Czego się nauczysz?",
    learnBulletIcon: (
      <CheckCircle2 size={24} className="text-success flex-shrink-0 me-3" />
    ),
    toolsTitleIcon: <Sparkles className="title-icon" />,
    toolsTitle: "Twoje narzędzia radości",
    stepsTitleIcon: <Eye className="title-icon" />,
    stepsTitle: "Jak trenować optymizm?",
    aiTitleIcon: <Sparkles className="title-icon me-2" />,
    aiTitle: "MindHaven Assistant buduje Twoją galerię promyków",
    aiDescription:
      "Inteligentne wsparcie AI inspiruje do odkrywania pozytywnych perspektyw i zapisuje ważne wnioski, dzięki czemu optymizm staje się codziennym nawykiem.",
    fabIcon: <Rocket size={22} />,
  };

  const learnItems = [
    "Sztuki pozytywnego przeformułowywania trudnych sytuacji i znajdowania w nich lekcji.",
    "Umiejętności świadomego wyszukiwania i kolekcjonowania codziennych źródeł inspiracji.",
    "Mocy optymistycznego myślenia i jego realnego wpływu na Twoje samopoczucie i życie.",
  ];

  const tools = [
    {
      icon: <PenSquare size={40} />,
      title: "Dziennik Pozytywnego Przeformułowania",
      text: "Naucz się zmieniać perspektywę. Odkrywaj pozytywne aspekty i powody do wdzięczności w każdym, nawet najmniejszym wyzwaniu.",
    },
    {
      icon: <GalleryThumbnails size={40} />,
      title: "Kolekcjoner Promyków Nadziei",
      text: "Zbieraj codzienne źródła radości, inspiracji i nadziei, budując swoją osobistą galerię pozytywnej energii, do której zawsze możesz wrócić.",
    },
  ];

  const steps = [
    {
      step: "1",
      title: "Szukaj",
      text: "W każdym, nawet trudnym, doświadczeniu świadomie szukaj ukrytej lekcji, możliwości lub powodu do wdzięczności.",
    },
    {
      step: "2",
      title: "Doceniaj",
      text: "Praktykuj aktywne docenianie małych, dobrych chwil. Zapisuj je, aby wzmocnić ich pozytywny wpływ na Twój nastrój.",
    },
    {
      step: "3",
      title: "Kolekcjonuj",
      text: "Buduj swoją osobistą skarbnicę radości i nadziei, regularnie dodając nowe 'promyki' do swojej kolekcji.",
    },
  ];

  const finalCta = {
    title: "Zacznij swoją kolorową przygodę!",
    description:
      "Świat jest pełen możliwości. Nauczmy się je dostrzegać razem!",
    button: "Rozpocznij sztukę optymizmu",
  };

  return (
    <WelcomePanelLayout
      pageClass="sztuka-optymizmu-page"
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

export default SztukaOptymizmuWelcomePanel;
