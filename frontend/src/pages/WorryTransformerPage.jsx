import React from "react";
import { Container, Card } from "react-bootstrap";
import { Sparkles, Lock, Clock } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import WorryTransformer from "../components/tools/WorryTransformer";
import "../components/stressJournal/StressJournal.css";

const WorryTransformerPage = () => {
  const { refetchDashboardData, refetchDashboardDataSilent } = useOutletContext() || {};

  const handleSuccess = () => {
    const fn = typeof refetchDashboardDataSilent === 'function' ? refetchDashboardDataSilent : refetchDashboardData;
    if (typeof fn === 'function') {
      // Ciche odświeżenie paska XP bez wywoływania globalnego spinnera/layoutu
      fn();
    }
  };

  return (
    <div className="worry-transformer-page">
      <div className="sj-hero">
        <div className="sj-hero-inner text-center">
          <Sparkles size={56} className="sj-hero-icon" />
          <h1 className="sj-hero-title">Transformator Zmartwień</h1>
          <p className="sj-hero-sub">
            Wpisz swoje zmartwienie, a AI zaproponuje mantrę na uspokojenie,
            jeden mały krok do działania oraz pytanie do refleksji.
          </p>

          <div className="sj-info-chips" role="list" aria-label="Informacje o narzędziu">
            <span className="sj-chip" role="listitem">
              <Clock size={16} /> 1–3 min
            </span>
            <span className="sj-chip" role="listitem">
              <Lock size={16} /> prywatne
            </span>
            <span className="sj-chip" role="listitem">
              <Sparkles size={16} /> wsparcie AI
            </span>
          </div>
        </div>
      </div>

      <motion.div layout>
        <Container className="sj-container">
          <WorryTransformer onSuccess={handleSuccess} />
        </Container>
      </motion.div>
    </div>
  );
};

export default WorryTransformerPage;
