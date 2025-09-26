import React from "react";
import HeroSection from "../components/LandingPage/HeroSection";
import MemorySection from "../components/LandingPage/MemorySection";
import MissionSection from "../components/LandingPage/MissionSection";
import IntroSection from "../components/IntroSection";
import AdditionalInfo from "../components/AdditionalInfo";
import PathSelection from "../components/PathSelection";
import StepsSection from "../components/StepsSection";
import FinalCTASection from "../components/FinalCTASection";

const MainPage = () => {
  return (
    <main className="landing-page">
      <HeroSection />
      <IntroSection />
      <MemorySection />
      <AdditionalInfo />
      <MissionSection />
      <PathSelection />
      <StepsSection />
      <FinalCTASection />
    </main>
  );
};

export default MainPage;
