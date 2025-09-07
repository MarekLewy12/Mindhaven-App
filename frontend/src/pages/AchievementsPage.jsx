import React from "react";
import { Card } from "react-bootstrap";
import { motion } from "framer-motion";
import { Award } from "lucide-react";

const AchievementsPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4">
        <h2 className="d-flex align-items-center gap-3">
          <Award size={32} className="text-warning" />
          Osiągnięcia
        </h2>
        <p className="text-muted">
          Kolekcja Twoich odznak i nagród za aktywność
        </p>
      </div>

      <Card className="shadow-sm">
        <Card.Body className="text-center py-5">
          <Award size={64} className="text-muted mb-3" />
          <h5 className="text-muted">Strona w budowie</h5>
          <p className="text-muted mb-0">
            Wkrótce będziesz mógł tutaj przeglądać wszystkie swoje osiągnięcia i
            odznaki.
          </p>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default AchievementsPage;
