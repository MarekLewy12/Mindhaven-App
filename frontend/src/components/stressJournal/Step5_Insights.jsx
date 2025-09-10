import React from "react";
import { Form } from "react-bootstrap";
import { motion } from "framer-motion";

const Step5_Insights = ({ formData, setFormData }) => {
  const handleChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      insights: e.target.value,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="text-center"
    >
      <h2 className="mb-3" style={{ color: "#0077b6" }}>
        Jaka płynie z tego lekcja?
      </h2>
      <p
        className="text-muted mb-4"
        style={{ maxWidth: "600px", margin: "0 auto 1.5rem" }}
      >
        Nawet najtrudniejsze sytuacje mogą nas czegoś nauczyć. Jaki mały wniosek
        możesz wyciągnąć z tego doświadczenia na przyszłość?
      </p>

      <Form.Group controlId="insights">
        <Form.Control
          as="textarea"
          rows={6}
          placeholder="Np. Następnym razem poproszę o pomoc wcześniej. Zauważyłem/am, że potrzebuję chwili przerwy, gdy czuję się przytłoczony/a..."
          value={formData.insights}
          onChange={handleChange}
          className="shadow-sm"
          style={{
            borderColor: "#b2ebf2",
            borderRadius: "15px",
            padding: "1rem",
            "--bs-focus-ring-color": "rgba(0, 180, 216, .25)",
          }}
        />
      </Form.Group>
    </motion.div>
  );
};

export default Step5_Insights;
