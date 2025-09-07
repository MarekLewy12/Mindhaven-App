import React from "react";
import { Card } from "react-bootstrap";
import { motion } from "framer-motion";
import { Settings } from "lucide-react";

const SettingsPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4">
        <h2 className="d-flex align-items-center gap-3">
          <Settings size={32} className="text-secondary" />
          Ustawienia
        </h2>
        <p className="text-muted">Dostosuj aplikację do swoich potrzeb</p>
      </div>

      <Card className="shadow-sm">
        <Card.Body className="text-center py-5">
          <Settings size={64} className="text-muted mb-3" />
          <h5 className="text-muted">Strona w budowie</h5>
          <p className="text-muted mb-0">
            Wkrótce będziesz mógł tutaj konfigurować swoje preferencje i
            ustawienia konta.
          </p>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default SettingsPage;
