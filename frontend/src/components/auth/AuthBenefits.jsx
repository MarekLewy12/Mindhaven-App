import React from "react";
import { motion } from "framer-motion";
import {
  Puzzle,
  BarChart2,
  Trophy,
  ClipboardCheck,
  ShieldCheck,
  Star,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Col } from "react-bootstrap";

const AuthBenefits = ({ variant = "register" }) => {
  const isLogin = variant === "login";

  const heading = isLogin
    ? "Witaj ponownie — kontynuuj swoją ścieżkę."
    : "Twoja podróż do lepszego samopoczucia";

  const subheading = isLogin
    ? "Szybko wróć do swoich narzędzi i zachowaj rytm małych, codziennych kroków."
    : "Dołącz i korzystaj z narzędzi, które pomogą Ci budować odporność psychiczną każdego dnia.";

  return (
    <Col lg={6} className="auth-benefits-column d-none d-lg-flex">
      <motion.div
        className="benefits-content"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
      >
        {!isLogin && (
          <div className="benefits-eyebrow">Dla nowych użytkowników</div>
        )}
        <h1 className="display-5 fw-bold gradient-heading mb-2">{heading}</h1>
        <p className="fs-5 mb-5" style={{ color: "#6b7280" }}>
          {subheading}
        </p>
        <ul className="benefits-list">
          {isLogin ? (
            <>
              <li className="benefit-item mb-4">
                <div className="benefit-icon">
                  <ClipboardCheck size={22} />
                </div>
                <div>
                  <h5 className="mb-1">Kontynuuj tam, gdzie przerwałeś</h5>
                  <p className="mb-0" style={{ color: "#6b7280" }}>
                    Szybki dostęp do ostatnich aktywności i narzędzi: Dziennik
                    Wdzięczności, Stress Journal, Reframing i więcej.
                  </p>
                </div>
              </li>
              <li className="benefit-item mb-4">
                <div className="benefit-icon">
                  <BarChart2 size={22} />
                </div>
                <div>
                  <h5 className="mb-1">Twój postęp na wyciągnięcie ręki</h5>
                  <p className="mb-0" style={{ color: "#6b7280" }}>
                    Podgląd trendów i statystyk pomaga utrzymać motywację i
                    świadomie planować kolejne kroki.
                  </p>
                </div>
              </li>
              <li className="benefit-item mb-4">
                <div className="benefit-icon">
                  <Trophy size={22} />
                </div>
                <div>
                  <h5 className="mb-1">Zachowaj serię i odznaki</h5>
                  <p className="mb-0" style={{ color: "#6b7280" }}>
                    Regularność się opłaca — utrzymuj rytm, zdobywaj punkty i
                    kolejne osiągnięcia.
                  </p>
                </div>
              </li>
              <li className="benefit-item">
                <div className="benefit-icon">
                  <Puzzle size={22} />
                </div>
                <div>
                  <h5 className="mb-1">Dzisiejsze priorytety</h5>
                  <p className="mb-0" style={{ color: "#6b7280" }}>
                    Sugerowane ćwiczenia na dziś dopasowane do Twojej ścieżki
                    (Oaza Spokoju, Pewny Krok, Sztuka Optymizmu).
                  </p>
                </div>
              </li>
            </>
          ) : (
            <>
              <li className="benefit-item mb-4">
                <div className="benefit-icon">
                  <Puzzle size={22} />
                </div>
                <div>
                  <h5 className="mb-1">Spersonalizowane narzędzia</h5>
                  <p className="mb-0" style={{ color: "#6b7280" }}>
                    Wybierz jedną z trzech ścieżek rozwoju:{" "}
                    <strong>Oaza Spokoju</strong>,<strong> Pewny Krok</strong>{" "}
                    lub <strong>Sztuka Optymizmu</strong>. Każda oferuje
                    unikalne narzędzia dopasowane do Twoich celów.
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
                    statystykom i wizualizacjom. Zobacz, jak małe kroki prowadzą
                    do wielkich zmian.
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
                    wciągającą, narracyjną podróżą. Twoje zaangażowanie jest
                    zawsze nagradzane!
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

              {/* Mini siatka szybkich korzyści */}
              <div className="d-flex flex-wrap gap-2 mt-4">
                {[
                  {
                    icon: <Sparkles size={16} />,
                    label: "Start w 1 minutę",
                  },
                  {
                    icon: <CheckCircle2 size={16} />,
                    label: "Proste ćwiczenia",
                  },
                  {
                    icon: <Star size={16} />,
                    label: "Bez reklam",
                  },
                  {
                    icon: <Trophy size={16} />,
                    label: "+XP i odznaki",
                  },
                ].map((item, idx) => (
                  <span
                    key={idx}
                    className="badge rounded-pill"
                    style={{
                      background: "#f8fafc",
                      color: "#111827",
                      border: "1px solid #e5e7eb",
                      padding: "0.6rem 0.8rem",
                      fontWeight: 600,
                    }}
                  >
                    <span
                      className="me-1"
                      style={{
                        display: "inline-block",
                        lineHeight: 1,
                        verticalAlign: "0.125em",
                      }}
                    >
                      {item.icon}
                    </span>
                    {item.label}
                  </span>
                ))}
              </div>

              {/* Box z zasadami prywatności i bezpieczeństwem */}
              <div
                className="mt-4 p-3"
                style={{
                  background: "#ffffffb3",
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                }}
              >
                <div className="d-flex align-items-start gap-2 mb-1">
                  <span
                    className="benefit-icon"
                    style={{ background: "#eef2ff", color: "#1d4ed8" }}
                  >
                    <ShieldCheck size={20} />
                  </span>
                  <div>
                    <strong>Twoje dane są bezpieczne</strong>
                    <ul className="mb-0 mt-2" style={{ color: "#6b7280" }}>
                      <li>Brak reklam i sprzedaży danych.</li>
                      <li>Masz kontrolę nad zgodą badawczą.</li>
                      <li>
                        Możesz pominąć wybór awatara lub zmienić go później.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Krótkie świadectwo/quote */}
              <p className="mt-3 mb-0" style={{ color: "#f8382bff" }}>
                Positive! to w 100% aplikacja nastawiona na pomoc - nie na zysk.
                🤗
              </p>
            </>
          )}
        </ul>
      </motion.div>
    </Col>
  );
};

export default AuthBenefits;
