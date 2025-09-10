import React from "react";
import { Form } from "react-bootstrap";
import { motion } from "framer-motion";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const Step4_Reaction = ({ formData, setFormData }) => {
  // Handler dla pola tekstowego
  const handleTextChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      coping_strategy: e.target.value,
    }));
  };

  // Handler dla suwaka
  const handleSliderChange = (value) => {
    setFormData((prevData) => ({
      ...prevData,
      strategy_effectiveness: value,
    }));
  };

  // Funkcja zwracająca opis słowny i kolor dla oceny skuteczności
  const getEffectivenessFeedback = (value) => {
    if (value <= 3) return { label: "Nieskuteczna", color: "#FF4500" };
    if (value <= 7) return { label: "Częściowo skuteczna", color: "#FFD700" };
    return { label: "Bardzo skuteczna", color: "#5DBB63" };
  };

  const feedback = getEffectivenessFeedback(formData.strategy_effectiveness);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="text-center">
        <h2 className="mb-3" style={{ color: "#0077b6" }}>
          Jak zareagowałeś/aś?
        </h2>
        <p
          className="text-muted mb-4"
          style={{ maxWidth: "600px", margin: "0 auto 1.5rem" }}
        >
          Zastanów się, co zrobiłeś/aś w odpowiedzi na swoje myśli i uczucia.
          Nie ma dobrych ani złych odpowiedzi.
        </p>
      </div>

      {/* Pole na opis reakcji */}
      <Form.Group controlId="copingStrategy" className="mb-5">
        <Form.Label
          className="mb-2"
          style={{ color: "#01497c", fontWeight: "600" }}
        >
          Twoja reakcja lub sposób poradzenia sobie:
        </Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          placeholder="np. Wziąłem/am kilka głębokich oddechów, unikałem/am rozmowy, poszedłem/am na spacer..."
          value={formData.coping_strategy}
          onChange={handleTextChange}
          className="shadow-sm"
          style={{
            borderColor: "#b2ebf2",
            borderRadius: "15px",
            padding: "1rem",
            "--bs-focus-ring-color": "rgba(0, 180, 216, .25)",
          }}
        />
      </Form.Group>

      {/* Suwak do oceny skuteczności */}
      <div className="text-center">
        <Form.Label
          className="mb-4"
          style={{ color: "#01497c", fontWeight: "600", fontSize: "1.1rem" }}
        >
          Jak skuteczna była Twoja reakcja w obniżeniu stresu?
        </Form.Label>
        <div style={{ maxWidth: "500px", margin: "0 auto" }}>
          <Slider
            min={1}
            max={10}
            value={formData.strategy_effectiveness}
            onChange={handleSliderChange}
            step={1}
            marks={{ 1: "1", 10: "10" }}
            railStyle={{ backgroundColor: "#e0f7fa", height: 8 }}
            trackStyle={{ backgroundColor: "#00b4d8", height: 8 }}
            handleStyle={{
              borderColor: "#0077b6",
              height: 24,
              width: 24,
              marginTop: -8,
              backgroundColor: "white",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
            dotStyle={{ display: "none" }}
          />
        </div>
        <div className="mt-4">
          <h4 style={{ color: feedback.color, fontWeight: "bold" }}>
            {formData.strategy_effectiveness} - {feedback.label}
          </h4>
        </div>
      </div>
    </motion.div>
  );
};

export default Step4_Reaction;
