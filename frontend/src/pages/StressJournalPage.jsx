import React, { useState } from "react";
import { Container } from "react-bootstrap";
import StressJournalWizard from "../components/stressJournal/StressJournalWizard";
import { BookHeart, Heart, Brain, BarChart2, Sparkles, Clock, Lock, Lightbulb, BookText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import "../components/stressJournal/StressJournal.css";

const StressJournalPage = () => {
  const [sjStep, setSjStep] = useState(1);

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

      {/* Sekcja informacyjna: dlaczego i jak to działa (tylko na kroku 1/6) */}
      <AnimatePresence initial={false} mode="wait">
        {sjStep === 1 && (
          <motion.div
            key="sj-info"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="sj-section"
            layout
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
                      Krótki opis sytuacji i uczuć zmniejsza ich intensywność —
                      to jak „oddanie głosu” emocjom.
                    </div>
                  </div>
                  <div className="sj-benefit-card">
                    <div className="b-icon" aria-hidden>
                      <Brain size={18} />
                    </div>
                    <div className="b-title">Świadomość wzorców</div>
                    <div className="b-text">
                      Zauważenie powtarzających się myśli i reakcji to pierwszy
                      krok do zmiany.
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
        )}
      </AnimatePresence>

      <motion.div layout>
        <Container className="sj-container">
          <motion.div className="sj-card" layout>
            <StressJournalWizard onStepChange={setSjStep} />
          </motion.div>
        </Container>
      </motion.div>
    </div>
  );
};

export default StressJournalPage;
