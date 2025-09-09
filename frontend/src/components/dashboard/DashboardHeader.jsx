import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon, Leaf, Sparkles, Award, TrendingUp } from "lucide-react";

const DashboardHeader = ({ userName, gamificationData, pathCodeName }) => {
  // Logika dla dynamicznego powitania zależnego od pory dnia
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return "Dzień dobry";
    } else if (hour < 18) {
      return "Cześć";
    } else {
      return "Dobry wieczór";
    }
  };

  const isNight = (() => {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
  })();

  // Logika dla dynamicznego podtytułu na podstawie danych gamification
  const getDynamicSubtitle = () => {
    if (!gamificationData) {
      return "Czas na kolejny krok w Twoim rozwoju 🌟";
    }

    switch (gamificationData.variant_type) {
      case "POINTS_AND_LEVELS":
        const xpToNextLevel = Math.max(
          0,
          (gamificationData.xp_for_next_level || 0) -
            (gamificationData.xp_current || 0)
        );

        if (xpToNextLevel > 0 && xpToNextLevel <= 50) {
          return `Zostało tylko ${xpToNextLevel} XP do awansu na następny poziom! 🚀`;
        } else if (xpToNextLevel > 0 && xpToNextLevel <= 200) {
          return `${xpToNextLevel} XP dzieli Cię od następnego poziomu. Kontynuuj świetną pracę! ⭐`;
        } else if (xpToNextLevel === 0) {
          return "Osiągnąłeś maksymalny poziom! Jesteś niesamowity! 🏆";
        } else {
          return `Poziom ${gamificationData.current_level || 1} - kontynuuj swoją podróż rozwoju! 💪`;
        }

      case "BADGES_AND_ACHIEVEMENTS":
        const lastBadge = gamificationData.recent_badges?.[0];
        if (lastBadge) {
          return `Gratulacje za ostatnie osiągnięcie: ${lastBadge.name}! 🏅`;
        }
        return "Czas zdobyć swoją pierwszą odznakę! Zacznij od dowolnego ćwiczenia 🎯";

      case "NARRATIVE_JOURNEY":
        const chapterNumber = gamificationData.chapter_number || 1;
        const chapterTitle =
          gamificationData.chapter_title || "Początek podróży";
        return `Rozdział ${chapterNumber}: ${chapterTitle} - kontynuuj swoją historię! 📖`;

      default:
        return "Czas na kolejny krok w Twoim rozwoju 🌟";
    }
  };

  // Warianty animacji dla kontenera (całego zdania)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1, // Opóźnienie między animacjami słów
      },
    },
  };

  // Warianty animacji dla pojedynczego słowa
  const wordVariants = {
    hidden: {
      opacity: 0,
      y: 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12,
      },
    },
  };

  // Przygotowanie tekstu powitania
  const greeting = getGreeting();
  const displayName = userName || "przyjacielu";
  const fullGreeting = `${greeting}, ${displayName}!`;
  const words = fullGreeting.split(" ");

  const dynamicSubtitle = getDynamicSubtitle();

  const getPathTagline = () => {
    switch (pathCodeName) {
      case "PEWNY_KROK":
        return "Twoje miejsce na pewne kroki.";
      case "SZTUKA_OPTYMIZMU":
        return "Twoja strefa sztuki optymizmu.";
      case "OAZA_SPOKOJU":
        return "Oto Twoja oaza spokoju.";
      default:
        return "Witaj w Positive!";
    }
  };

  // Wyliczenia gamifikacji – do lekkich informacji w hero
  const gamData = gamificationData || {};
  const { current_level, xp_current, xp_for_current_level, xp_for_next_level } = gamData;
  const levelStart = xp_for_current_level || 0;
  const levelEnd = xp_for_next_level || Math.max(levelStart + 1, xp_current || 0);
  const inLevel = Math.max(0, (xp_current || 0) - levelStart);
  const totalLevel = Math.max(1, levelEnd - levelStart);
  const progressPercent = Math.min(100, Math.round((inLevel / totalLevel) * 100));
  const xpToNext = Math.max(0, levelEnd - (xp_current || 0));

  return (
    <section className="dashboard-welcome-section">
      <div className="dashboard-hero-full">
        <div className="hero-full-bg" aria-hidden>
          <span className="bg-oasis-icon bg-oasis-icon--left"><Leaf size={56} /></span>
          <span className="bg-oasis-icon bg-oasis-icon--right"><Sparkles size={40} /></span>
        </div>
        <div className="hero-full-inner">
          <div className="hero-full-title">
            <span className="day-icon" aria-hidden>
              {isNight ? <Moon size={18} /> : <Sun size={18} />}
            </span>
            <motion.h1
              className="fw-bold mb-1"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {words.map((word, index) => (
                <motion.span
                  key={index}
                  variants={wordVariants}
                  style={{ display: "inline-block", marginRight: "0.3em" }}
                >
                  {word === displayName ? (
                    <span className="user-name-highlight">{word}</span>
                  ) : (
                    word
                  )}
                </motion.span>
              ))}
            </motion.h1>
          </div>
          <p className="hero-full-tagline mb-2">
            {getPathTagline()} {dynamicSubtitle}
          </p>
          <div className="hero-full-meta">
            {typeof current_level === "number" && (
              <span className="meta-chip"><Award size={14} /> Poziom {current_level}</span>
            )}
            {xpToNext > 0 && (
              <span className="meta-chip"><TrendingUp size={14} /> {xpToNext} XP do następnego poziomu</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardHeader;
