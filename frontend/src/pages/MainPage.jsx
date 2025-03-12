import React from "react";
import Hero from "../components/Hero";
import IntroSection from "../components/IntroSection";
import AdditionalInfo from "../components/AdditionalInfo";
import WellBeingQuizInfo from "../components/WellBeingQuizInfo";
import AISupportInfo from "../components/AISupportInfo";
import GratitudeJournalInfo from "../components/gratitude/GratitudeJournalInfo";

const MainPage = () => {
  return (
    <React.Fragment>
      <Hero />
      <IntroSection />
      <AdditionalInfo />
      <WellBeingQuizInfo />
      <GratitudeJournalInfo />
      <AISupportInfo />
    </React.Fragment>
  );
};

export default MainPage;
