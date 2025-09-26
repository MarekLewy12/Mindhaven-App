import React, { useEffect, useRef } from "react";
import HeroSection from "../components/LandingPage/HeroSection";
import MemorySection from "../components/LandingPage/MemorySection";
import MissionSection from "../components/LandingPage/MissionSection";
import IntroSection from "../components/IntroSection";
import AdditionalInfo from "../components/AdditionalInfo";
import PathSelection from "../components/PathSelection";
import StepsSection from "../components/StepsSection";
import FinalCTASection from "../components/FinalCTASection";

const MainPage = ({ setActiveSection }) => {
  const observer = useRef(null);

  useEffect(() => {
    observer.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-60px 0px 0px 0px", // wysokość navbara
        threshold: 0.5,
      }
    );

    const sections = document.querySelectorAll(
      "main.landing-page > section[id]"
    );

    for (const section of sections) {
      if (observer.current) {
        observer.current.observe(section);
      }
    }

    return () => {
      for (const section of sections) {
        if (observer.current) {
          observer.current.unobserve(section);
        }
      }
    };
  }, [setActiveSection]);

  return (
    <main className="landing-page">
      <HeroSection id="hero" />
      <IntroSection />
      <MemorySection id="memory" />
      <AdditionalInfo id="features" />
      <MissionSection />
      <PathSelection id="path-selection" />
      <StepsSection />
      <FinalCTASection />
    </main>
  );
};

export default MainPage;
