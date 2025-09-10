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
        <Sparkles size={32} className="me-2 sj-hero-icon" />
        <h2 className="mb-0 sj-title">Dodatkowe Wsparcie?</h2>
      </div>

      <p className="sj-sub">
        Nasz asystent AI może przeanalizować Twój wpis i zaproponować
        empatyczną, wspierającą perspektywę. Czy chcesz z niego skorzystać dla
        tej konkretnej sytuacji?
      </p>

      <div
        className="d-inline-flex align-items-center p-3 rounded-pill sj-switch"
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
        <strong className={defaultAiEnabled ? "text-success" : "text-danger"}>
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
