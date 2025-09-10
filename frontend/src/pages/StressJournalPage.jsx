import React from "react";
import { Container } from "react-bootstrap";
import StressJournalWizard from "../components/stressJournal/StressJournalWizard";
import { BookHeart } from "lucide-react";
import "../components/stressJournal/StressJournal.css";

const StressJournalPage = () => {
  return (
    <div className="stress-journal-page">
      <div className="sj-hero">
        <div className="sj-hero-inner text-center">
          <BookHeart size={56} className="sj-hero-icon" />
          <h1 className="sj-hero-title">Twój Dziennik Stresu</h1>
          <p className="sj-hero-sub">
            Zrozum swoje reakcje, aby odzyskać spokój. Krok po kroku.
          </p>
        </div>
      </div>

      <Container className="sj-container">
        <div className="sj-card">
          <StressJournalWizard />
        </div>
      </Container>
    </div>
  );
};

export default StressJournalPage;
