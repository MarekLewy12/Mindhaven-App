import React from "react";
import HeroSection from "../components/LandingPage/HeroSection";
import IntroSection from "../components/IntroSection";
import AdditionalInfo from "../components/AdditionalInfo";
import PathSelection from "../components/PathSelection";

const MainPage = () => {
  return (
    <React.Fragment>
      <HeroSection />
      <IntroSection />
      <AdditionalInfo />
      <PathSelection />
    </React.Fragment>
  );
};

export default MainPage;
