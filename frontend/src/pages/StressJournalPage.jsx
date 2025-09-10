import React from "react";
import { Container } from "react-bootstrap";
import StressJournalWizard from "../components/stressJournal/StressJournalWizard";
import { BookHeart } from "lucide-react";

const StressJournalPage = () => {
  return (
    <div className="page-layout" style={{ backgroundColor: "#f0f8ff" }}>
      <Container className="py-5">
        <div className="text-center mb-5">
          <BookHeart size={48} color="#0077b6" className="mb-3" />
          <h1 className="display-5 fw-bold" style={{ color: "#013a63" }}>
            Twój Dziennik Stresu
          </h1>
          <p className="lead text-muted">
            Zrozum swoje reakcje, aby odzyskać spokój. Krok po kroku.
          </p>
        </div>
        <StressJournalWizard />
      </Container>
    </div>
  );
};

export default StressJournalPage;
