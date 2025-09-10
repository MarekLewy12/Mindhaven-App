import React from "react";
import { Card, ListGroup } from "react-bootstrap";
import { motion } from "framer-motion";
import { BookText, BarChart2, Smile, Zap, Brain, Sparkles, Activity } from "lucide-react";

const StressJournalSummary = ({ formData }) => {
  const getIntensityFeedback = (value) => {
    if (value <= 2) return { label: "Bardzo niski", color: "#5DBB63" };
    if (value <= 4) return { label: "Niski", color: "#ADD8E6" };
    if (value <= 6) return { label: "Średni", color: "#FFD700" };
    if (value <= 8) return { label: "Wysoki", color: "#FFA500" };
    return { label: "Bardzo wysoki", color: "#FF4500" };
  };

  const getEffectivenessFeedback = (value) => {
    if (value <= 3) return { label: "Nieskuteczna", color: "#FF4500" };
    if (value <= 7) return { label: "Częściowo skuteczna", color: "#FFD700" };
    return { label: "Bardzo skuteczna", color: "#5DBB63" };
  };

  const stressFeedback = getIntensityFeedback(formData.stress_level);
  const effectivenessFeedback = getEffectivenessFeedback(
    formData.strategy_effectiveness,
  );

  // Funkcja pomocnicza do renderowania wpisów, aby uniknąć pustych sekcji
  const renderListItem = (icon, label, value) => {
    if (!value || value.trim() === "") {
      return null;
    }
    return (
      <ListGroup.Item className="d-flex align-items-start border-0 px-0">
        <div className="me-3" style={{ color: "#0077b6" }}>
          {icon}
        </div>
        <div>
          <strong className="d-block" style={{ color: "#013a63" }}>
            {label}
          </strong>
          <p className="mb-0 text-muted">{value}</p>
        </div>
      </ListGroup.Item>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="text-center mb-4">
        <h2 className="mb-2" style={{ color: "#0077b6" }}>
          Podsumowanie Twojego wpisu
        </h2>
        <p className="text-muted">
          Spójrz na swoje myśli i uczucia. To ważny krok ku lepszemu zrozumieniu
          siebie.
        </p>
      </div>

      <Card
        className="shadow-sm"
        style={{
          borderColor: "#b2ebf2",
          borderRadius: "15px",
          backgroundColor: "#f8fcfd",
        }}
      >
        <Card.Body className="p-4">
          <ListGroup variant="flush">
            {renderListItem(
              <BookText size={20} />,
              "Opisana sytuacja",
              formData.situation_description,
            )}

            <ListGroup.Item className="d-flex align-items-start border-0 px-0">
              <div className="me-3" style={{ color: "#0077b6" }}>
                <BarChart2 size={20} />
              </div>
              <div>
                <strong className="d-block" style={{ color: "#013a63" }}>
                  Poziom odczuwanego stresu
                </strong>
                <p
                  className="mb-0 fw-bold"
                  style={{ color: stressFeedback.color }}
                >
                  {formData.stress_level}/10 - {stressFeedback.label}
                </p>
              </div>
            </ListGroup.Item>

            {renderListItem(
              <Smile size={20} />,
              "Twoje emocje",
              formData.emotional_reactions,
            )}
            {renderListItem(
              <Activity size={20} />,
              "Twoje reakcje fizyczne",
              formData.physical_reactions,
            )}
            {renderListItem(
              <Brain size={20} />,
              "Twoje myśli",
              formData.thought_patterns,
            )}
            {renderListItem(
              <Zap size={20} />,
              "Twoja reakcja / strategia",
              formData.coping_strategy,
            )}

            <ListGroup.Item className="d-flex align-items-start border-0 px-0">
              <div className="me-3" style={{ color: "#0077b6" }}>
                <BarChart2 size={20} />
              </div>
              <div>
                <strong className="d-block" style={{ color: "#013a63" }}>
                  Skuteczność Twojej reakcji
                </strong>
                <p
                  className="mb-0 fw-bold"
                  style={{ color: effectivenessFeedback.color }}
                >
                  {formData.strategy_effectiveness}/10 -{" "}
                  {effectivenessFeedback.label}
                </p>
              </div>
            </ListGroup.Item>

            {renderListItem(
              <Sparkles size={20} />,
              "Twoja lekcja / wniosek",
              formData.insights,
            )}

            <ListGroup.Item className="d-flex align-items-start border-0 px-0 pt-3 mt-2 border-top">
              <div className="me-3" style={{ color: "#0077b6" }}>
                <Sparkles size={20} />
              </div>
              <div>
                <strong className="d-block" style={{ color: "#013a63" }}>
                  Wsparcie Asystenta AI
                </strong>
                <p
                  className={`mb-0 fw-bold ${formData.ai_enabled ? "text-success" : "text-danger"}`}
                >
                  {formData.ai_enabled ? "Włączone" : "Wyłączone"}
                </p>
              </div>
            </ListGroup.Item>
          </ListGroup>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default StressJournalSummary;
