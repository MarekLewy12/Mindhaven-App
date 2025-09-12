import React from "react";
import { Container } from "react-bootstrap";
import { Trophy, Lock, Clock, Sparkles } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import EvidenceVault from "../components/tools/EvidenceVault";
import "../styles/aiJournal.css";

const EvidenceVaultPage = () => {
  const { refetchDashboardData, refetchDashboardDataSilent } = useOutletContext() || {};
  const handleSuccess = () => {
    const fn = typeof refetchDashboardDataSilent === 'function' ? refetchDashboardDataSilent : refetchDashboardData;
    if (typeof fn === 'function') fn();
  };

  return (
    <div className="worry-transformer-page">
      <div className="aj-hero">
        <div className="aj-hero-inner text-center">
          <Trophy size={56} className="aj-hero-icon" />
          <h1 className="aj-hero-title">Skarbiec Dowodów</h1>
          <p className="aj-hero-sub">
            Wpisz jeden mały sukces lub komplement. AI wygeneruje afirmację wartości,
            mikro‑wyzwanie oraz pytanie wzmacniające.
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
          <EvidenceVault onSuccess={handleSuccess} />
        </Container>
      </motion.div>
    </div>
  );
};

export default EvidenceVaultPage;

