import React, { useState } from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { BookHeart, Clock, Lock, Sparkles, Heart, Brain, BarChart2, Lightbulb, BookText, ChevronLeft } from "lucide-react";
import { motion } from "framer-motion";
import StressJournalWizard from "../components/stressJournal/StressJournalWizard";
import "../components/stressJournal/StressJournal.css";

const StressJournalNewPage = () => {
  const [sjStep, setSjStep] = useState(1);

  const infoSectionVariants = {
    visible: {
      opacity: 1,
      y: 0,
      height: "auto",
      transition: { duration: 0.5, ease: "easeOut" },
    },
    hidden: {
      opacity: 0,
      y: -20,
      height: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <div className="stress-journal-page">
      <div className="sj-hero">
        <div className="sj-hero-inner text-center">
          <BookHeart size={56} className="sj-hero-icon" />
          <h1 className="sj-hero-title">Nowy wpis — Dziennik Stresu</h1>
          <p className="sj-hero-sub">
            Przejdź krótki kreator i zapisz refleksję. To zajmie kilka minut.
          </p>
          <div className="sj-info-chips" role="list" aria-label="Informacje o narzędziu">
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

      <motion.div
        variants={infoSectionVariants}
        animate={sjStep === 1 ? "visible" : "hidden"}
        initial="visible"
        className="sj-section"
      >
        <div className="sj-info-grid">
          <div className="sj-info-col">
            <div className="sj-section-header">
              <Heart size={18} className="sj-section-icon" aria-hidden />
              <h2 className="sj-section-title">Dlaczego to działa</h2>
            </div>
            <div className="sj-benefits-grid">
              <div className="sj-benefit-card">
                <div className="b-icon" aria-hidden>
                  <Heart size={18} />
                </div>
                <div className="b-title">Ulga poprzez nazwanie</div>
                <div className="b-text">
                  Krótki opis sytuacji i uczuć zmniejsza ich intensywność — to
                  jak „oddanie głosu” emocjom.
                </div>
              </div>
              <div className="sj-benefit-card">
                <div className="b-icon" aria-hidden>
                  <Brain size={18} />
                </div>
                <div className="b-title">Świadomość wzorców</div>
                <div className="b-text">
                  Zauważenie powtarzających się myśli i reakcji to pierwszy krok
                  do zmiany.
                </div>
              </div>
              <div className="sj-benefit-card">
                <div className="b-icon" aria-hidden>
                  <BarChart2 size={18} />
                </div>
                <div className="b-title">Mierzalny postęp</div>
                <div className="b-text">
                  Ocena intensywności dziś pomoże dostrzec różnicę za tydzień.
                </div>
              </div>
            </div>
          </div>
          <div className="sj-info-col">
            <div className="sj-section-header">
              <Sparkles size={18} className="sj-section-icon" aria-hidden />
              <h2 className="sj-section-title">Jak to działa</h2>
            </div>
            <div className="sj-benefits-grid">
              <div className="sj-benefit-card">
                <div className="b-icon" aria-hidden>
                  <BookText size={18} />
                </div>
                <div className="b-title">Opisz sytuację</div>
                <div className="b-text">
                  Co się stało, gdzie i kiedy. Bez ocen — tylko fakty.
                </div>
              </div>
              <div className="sj-benefit-card">
                <div className="b-icon" aria-hidden>
                  <BarChart2 size={18} />
                </div>
                <div className="b-title">Oceń i nazwij</div>
                <div className="b-text">
                  Skala 1–10 oraz nazwanie emocji i myśli — dla jasności.
                </div>
              </div>
              <div className="sj-benefit-card">
                <div className="b-icon" aria-hidden>
                  <Lightbulb size={18} />
                </div>
                <div className="b-title">Reakcja i wniosek</div>
                <div className="b-text">
                  Co zrobiłeś/aś i jaka mała lekcja na przyszłość.
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div layout>
        <Container className="sj-container">
          <div className="d-flex justify-content-end mb-2">
            <Link to="/tools/stress-journal" className="sj-back-btn">
              <ChevronLeft size={16} /> Wróć do listy
            </Link>
          </div>
          <motion.div className="sj-card" layout>
            <StressJournalWizard onStepChange={setSjStep} />
          </motion.div>
        </Container>
      </motion.div>
    </div>
  );
};

export default StressJournalNewPage;
