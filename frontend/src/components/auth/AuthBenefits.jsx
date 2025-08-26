import React from "react";
import { motion } from "framer-motion";
import { Puzzle, BarChart2, Trophy, ClipboardCheck } from "lucide-react";
import { Col } from "react-bootstrap";

const AuthBenefits = () => {
  return (
    <Col lg={6} className="auth-benefits-column d-none d-lg-flex">
      <motion.div
        className="benefits-content"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
      >
        <h1 className="display-5 fw-bold gradient-heading mb-4">
          Twoja podróż do lepszego samopoczucia.
        </h1>
        <p className="fs-5 mb-5" style={{ color: "#6b7280" }}>
          Dołącz i korzystaj z narzędzi, które pomogą Ci budować odporność
          psychiczną każdego dnia.
        </p>
        <ul className="benefits-list">
          <li className="benefit-item mb-4">
            <div className="benefit-icon">
              <Puzzle size={22} />
            </div>
            <div>
              <h5 className="mb-1">Spersonalizowane narzędzia</h5>
              <p className="mb-0" style={{ color: "#6b7280" }}>
                Wybierz jedną z trzech ścieżek rozwoju:{" "}
                <strong>Oaza Spokoju</strong>, <strong>Pewny Krok</strong> lub{" "}
                <strong>Sztuka Optymizmu</strong>. Każda oferuje unikalne
                narzędzia dopasowane do Twoich celów.
              </p>
            </div>
          </li>
          <li className="benefit-item mb-4">
            <div className="benefit-icon">
              <BarChart2 size={22} />
            </div>
            <div>
              <h5 className="mb-1">Śledzenie postępów</h5>
              <p className="mb-0" style={{ color: "#6b7280" }}>
                Obserwuj, jak rośnie Twoja odporność dzięki czytelnym
                statystykom i wizualizacjom. Zobacz, jak małe kroki prowadzą do
                wielkich zmian.
              </p>
            </div>
          </li>
          <li className="benefit-item mb-4">
            <div className="benefit-icon">
              <Trophy size={22} />
            </div>
            <div>
              <h5 className="mb-1">Motywująca grywalizacja</h5>
              <p className="mb-0" style={{ color: "#6b7280" }}>
                Zdobywaj punkty, kolekcjonuj unikalne odznaki lub podążaj
                wciągającą, narracyjną podróżą. Twoje zaangażowanie jest zawsze
                nagradzane!
              </p>
            </div>
          </li>
          <li className="benefit-item">
            <div className="benefit-icon">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <h5 className="mb-1">Udział w ważnym badaniu</h5>
              <p className="mb-0" style={{ color: "#6b7280" }}>
                Twoje <strong>anonimowe</strong> doświadczenia pomogą mi
                zrozumieć, co naprawdę działa w budowaniu siły psychicznej.
              </p>
              <p className="mt-2" style={{ color: "#3336ffff" }}>
                Twoja prywatność jest moim priorytetem. 🌞
              </p>
            </div>
          </li>
        </ul>
      </motion.div>
    </Col>
  );
};

export default AuthBenefits;
