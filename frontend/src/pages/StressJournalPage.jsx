import React from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import StressJournalFeed from "../components/stressJournal/StressJournalFeed";
import {
  BookHeart,
  Sparkles,
  Clock,
  Lock,
} from "lucide-react";
import { motion } from "framer-motion";
import "../components/stressJournal/StressJournal.css";

const StressJournalPage = () => {
  return (
    <div className="stress-journal-page">
      <div className="sj-hero">
        <div className="sj-hero-inner text-center">
          <BookHeart size={56} className="sj-hero-icon" />
          <h1 className="sj-hero-title">Twój Dziennik Stresu</h1>
          <p className="sj-hero-sub">
            Krótka, kojąca praktyka refleksji. Opisz sytuację, nazwij uczucia,
            zaznacz intensywność i wyciągnij prosty wniosek na przyszłość.
          </p>

          <div
            className="sj-info-chips"
            role="list"
            aria-label="Informacje o narzędziu"
          >
            <span className="sj-chip" role="listitem">
              <Clock size={16} /> 3–7 min
            </span>
            <span className="sj-chip" role="listitem">
              <Lock size={16} /> prywatne
            </span>
            <span className="sj-chip" role="listitem">
              <Sparkles size={16} /> wsparcie AI (opcjonalnie)
            </span>
          </div>
        </div>
      </div>

      <motion.div layout>
        <Container className="sj-container">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h3 className="sj-title m-0">Twoje wpisy</h3>
            <Link className="sj-add-btn" to="/tools/stress-journal/new">Dodaj nowy wpis</Link>
          </div>
          <motion.div className="sj-card" layout>
            <StressJournalFeed />
          </motion.div>
        </Container>
      </motion.div>
    </div>
  );
};

export default StressJournalPage;
