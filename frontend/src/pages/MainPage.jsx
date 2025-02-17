import React from "react";
import Hero from "../components/Hero";
import IntroSection from "../components/IntroSection";
import AdditionalInfo from "../components/AdditionalInfo";
import AISupportInfo from "../components/AISupportInfo";

const MainPage = () => {
  return (
    <React.Fragment>
      <Hero />
      <IntroSection />
      <AdditionalInfo />
      <AISupportInfo />
    </React.Fragment>
  );
};

export default MainPage;
