import React from "react";
import { Form } from "react-bootstrap";
import { motion } from "framer-motion";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const Step2_Intensity = ({ formData, setFormData }) => {
  const handleChange = (value) => {
    setFormData((prevData) => ({
      ...prevData,
      stress_level: value,
    }));
  };

  // Funkcja zwracająca opis słowny i kolor na podstawie wartości suwaka
  const getIntensityFeedback = (value) => {
    if (value <= 2) return { label: "Bardzo niski", color: "#5DBB63" }; // Zielony
    if (value <= 4) return { label: "Niski", color: "#ADD8E6" }; // Jasnoniebieski
    if (value <= 6) return { label: "Średni", color: "#FFD700" }; // Złoty/Żółty
    if (value <= 8) return { label: "Wysoki", color: "#FFA500" }; // Pomarańczowy
    return { label: "Bardzo wysoki", color: "#FF4500" }; // Czerwono-pomarańczowy
  };

  const feedback = getIntensityFeedback(formData.stress_level);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="text-center"
    >
      <h2 className="mb-3" style={{ color: "#0077b6" }}>
        Jak silne to było?
      </h2>
      <p
        className="text-muted mb-5"
        style={{ maxWidth: "600px", margin: "0 auto 2.5rem" }}
      >
        Na skali od 1 do 10, jak intensywny był stres, który odczułeś/aś w tej
        sytuacji? To pomoże Ci później śledzić swoje postępy.
      </p>

      <div style={{ maxWidth: "500px", margin: "0 auto" }}>
        <Slider
          min={1}
          max={10}
          value={formData.stress_level}
          onChange={handleChange}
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
          {formData.stress_level} - {feedback.label}
        </h4>
      </div>
    </motion.div>
  );
};

export default Step2_Intensity;
