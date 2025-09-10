import React from "react";
import { Form } from "react-bootstrap";
import { motion } from "framer-motion";

const Step1_Situation = ({ formData, setFormData }) => {
  const handleChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      situation_description: e.target.value,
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
        Co się wydarzyło?
      </h2>
      <p
        className="text-muted mb-4"
        style={{ maxWidth: "600px", margin: "0 auto 1.5rem" }}
      >
        Zacznijmy od prostego faktu, bez oceniania. Opisz krótko sytuację, która
        wywołała u Ciebie stres. Gdzie byłeś/aś? Co się działo?
      </p>

      <Form.Group controlId="situationDescription">
        <Form.Control
          as="textarea"
          rows={6}
          placeholder="Np. Miałem/am ważną prezentację w pracy i bałem/am się, że nie wypadnę dobrze..."
          value={formData.situation_description}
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

export default Step1_Situation;
