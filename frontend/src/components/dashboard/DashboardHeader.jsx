import React from "react";
import { motion } from "framer-motion";

const DashboardHeader = ({ userName, gamificationData }) => {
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

  return (
    <div className="dashboard-welcome-section text-center">
      <motion.h1
        className="display-5 fw-bold mb-3"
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

      <motion.p
        className="lead text-muted mb-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        {dynamicSubtitle}
      </motion.p>
    </div>
  );
};

export default DashboardHeader;
