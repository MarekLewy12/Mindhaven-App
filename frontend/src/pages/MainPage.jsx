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
  const visibilityMap = useRef({});

  useEffect(() => {
    const sections = document.querySelectorAll(
      "main.landing-page > section[id]"
    );

    sections.forEach((section) => {
      visibilityMap.current[section.id] = 0;
    });

    observer.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (visibilityMap.current[entry.target.id] !== undefined) {
            visibilityMap.current[entry.target.id] = entry.intersectionRatio;
          }
        });

        const [mostVisibleId, mostVisibleRatio] = Object.entries(
          visibilityMap.current
        ).reduce(
          (acc, [id, ratio]) =>
            ratio > acc[1] ? [id, ratio] : acc,
          [null, 0]
        );

        if (mostVisibleId && mostVisibleRatio > 0) {
          setActiveSection((prev) =>
            prev !== mostVisibleId ? mostVisibleId : prev
          );
        }
      },
      {
        rootMargin: "-60px 0px 0px 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    sections.forEach((section) => {
      observer.current?.observe(section);
    });

    setActiveSection("hero");

    return () => {
      sections.forEach((section) => {
        observer.current?.unobserve(section);
      });
      observer.current?.disconnect();
      visibilityMap.current = {};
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
