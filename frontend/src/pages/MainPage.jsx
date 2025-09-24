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
    <React.Fragment>
      <HeroSection />
      <MemorySection />
      <IntroSection />
      <AdditionalInfo />
      <MissionSection />
      <PathSelection />
      <StepsSection />
      <FinalCTASection />
    </React.Fragment>
  );
};

export default MainPage;
