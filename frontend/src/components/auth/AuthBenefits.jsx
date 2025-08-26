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
        <p className="fs-5 mb-5 text-white-75">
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
              <p className="mb-0 text-white-75">
                Wybierz swoją ścieżkę i ćwicz to, czego naprawdę potrzebujesz.
              </p>
            </div>
          </li>
          <li className="benefit-item mb-4">
            <div className="benefit-icon">
              <BarChart2 size={22} />
            </div>
            <div>
              <h5 className="mb-1">Śledzenie postępów</h5>
              <p className="mb-0 text-white-75">
                Obserwuj, jak rośnie Twoja odporność dzięki czytelnym
                statystykom.
              </p>
            </div>
          </li>
          <li className="benefit-item mb-4">
            <div className="benefit-icon">
              <Trophy size={22} />
            </div>
            <div>
              <h5 className="mb-1">Grywalizacja</h5>
              <p className="mb-0 text-white-75">
                Odznaki i wyzwania, które dodają motywacji na co dzień.
              </p>
            </div>
          </li>
          <li className="benefit-item">
            <div className="benefit-icon">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <h5 className="mb-1">Udział w badaniu</h5>
              <p className="mb-0 text-white-75">
                Twój anonimowy udział wspiera naukę o dobrostanie psychicznym.
              </p>
            </div>
          </li>
        </ul>
      </motion.div>
    </Col>
  );
};

export default AuthBenefits;
