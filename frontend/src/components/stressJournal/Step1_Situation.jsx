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
      <h2 className="mb-3 sj-title">Co się wydarzyło?</h2>
      <p className="sj-sub">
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
          className="shadow-sm sj-form-control"
        />
      </Form.Group>
    </motion.div>
  );
};

export default Step1_Situation;
