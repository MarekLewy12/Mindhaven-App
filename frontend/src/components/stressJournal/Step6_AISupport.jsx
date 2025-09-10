import React from "react";
import { Form } from "react-bootstrap";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const Step6_AISupport = ({ formData, setFormData, defaultAiEnabled }) => {
  const handleToggle = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      ai_enabled: e.target.checked,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="text-center"
    >
      <div className="d-flex justify-content-center align-items-center mb-3">
        <Sparkles size={32} color="#0077b6" className="me-2" />
        <h2 className="mb-0" style={{ color: "#0077b6" }}>
          Dodatkowe Wsparcie?
        </h2>
      </div>

      <p
        className="text-muted mb-4"
        style={{ maxWidth: "600px", margin: "0 auto 1.5rem" }}
      >
        Nasz asystent AI może przeanalizować Twój wpis i zaproponować
        empatyczną, wspierającą perspektywę. Czy chcesz z niego skorzystać dla
        tej konkretnej sytuacji?
      </p>

      <div
        className="d-inline-flex align-items-center p-3 rounded-pill"
        style={{
          backgroundColor: "#e0f7fa",
          border: "1px solid #b2ebf2",
        }}
      >
        <Form.Check
          type="switch"
          id="ai-support-switch"
          checked={formData.ai_enabled}
          onChange={handleToggle}
          label={
            formData.ai_enabled
              ? "Tak, poproszę o wsparcie AI"
              : "Nie, dziękuję"
          }
          className="fs-5"
        />
      </div>

      <p className="text-muted mt-3 fst-italic small">
        Pamiętaj: Twoja domyślna preferencja to
        <strong style={{ color: defaultAiEnabled ? "#5DBB63" : "#FF4500" }}>
          {defaultAiEnabled ? " WŁĄCZONE" : " WYŁĄCZONE"}
        </strong>
        .
        <br />
        Możesz ją zmienić w dowolnej chwili w ustawieniach swojego profilu.
      </p>
    </motion.div>
  );
};

export default Step6_AISupport;
