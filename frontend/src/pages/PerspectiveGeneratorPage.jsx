import React from "react";
import { Container } from "react-bootstrap";
import { Sparkles, Lock, Clock } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import PerspectiveGenerator from "../components/tools/PerspectiveGenerator";
import "../styles/aiJournal.css";

const PerspectiveGeneratorPage = () => {
  const { refetchDashboardData, refetchDashboardDataSilent } = useOutletContext() || {};
  const handleSuccess = () => {
    const fn = typeof refetchDashboardDataSilent === 'function' ? refetchDashboardDataSilent : refetchDashboardData;
    if (typeof fn === 'function') fn();
  };

  return (
    <div className="worry-transformer-page">
      <div className="aj-hero">
        <div className="aj-hero-inner text-center">
          <Sparkles size={56} className="aj-hero-icon" />
          <h1 className="aj-hero-title">Generator Perspektyw</h1>
          <p className="aj-hero-sub">
            Podaj jedną, negatywną myśl. AI wygeneruje trzy spojrzenia: realisty, optymisty i stoika.
          </p>
          <div className="sj-info-chips" role="list" aria-label="Informacje o narzędziu">
            <span className="sj-chip" role="listitem"><Clock size={16} /> 1–3 min</span>
            <span className="sj-chip" role="listitem"><Lock size={16} /> prywatne</span>
            <span className="sj-chip" role="listitem"><Sparkles size={16} /> wsparcie AI</span>
          </div>
        </div>
      </div>

      <motion.div layout>
        <Container className="aj-container">
          <PerspectiveGenerator onSuccess={handleSuccess} />
        </Container>
      </motion.div>
    </div>
  );
};

export default PerspectiveGeneratorPage;

