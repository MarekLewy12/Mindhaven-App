import React from "react";
import { Form, Row, Col } from "react-bootstrap";
import { motion } from "framer-motion";

const Step3_Emotions = ({ formData, setFormData }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="text-center"
    >
      <h2 className="mb-3 sj-title">Co czułeś/aś i myślałeś/aś?</h2>
      <p className="sj-sub">
        Nazwanie emocji i myśli to ważny krok do zrozumienia siebie. Nie oceniaj
        ich, po prostu je zauważ.
      </p>

      <Row>
        {/* Pole na Emocje */}
        <Col md={4}>
          <Form.Group controlId="emotionalReactions">
            <Form.Label className="mb-2 sj-label">
              Jakie emocje Ci towarzyszyły?
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="emotional_reactions"
              placeholder="np. lęk, złość, smutek, bezradność, frustracja..."
              value={formData.emotional_reactions}
              onChange={handleChange}
              className="shadow-sm sj-form-control"
            />
          </Form.Group>
        </Col>

        {/* Pole na Myśli */}
        <Col md={4}>
          <Form.Group controlId="thoughtPatterns">
            <Form.Label className="mb-2 sj-label">
              Jakie myśli krążyły Ci po głowie?
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="thought_patterns"
              placeholder="np. „Nie dam rady”, „To niesprawiedliwe”, „Co oni sobie o mnie pomyślą?”..."
              value={formData.thought_patterns}
              onChange={handleChange}
              className="shadow-sm sj-form-control"
            />
          </Form.Group>
        </Col>

        {/* Pole na Reakcje Fizyczne */}
        <Col md={4}>
          <Form.Group controlId="physicalReactions">
            <Form.Label className="mb-2 sj-label">
              Jakie reakcje fizyczne zauważyłeś/aś?
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="physical_reactions"
              placeholder="np. napięcie mięśni, przyspieszone bicie serca, ból brzucha, potliwość..."
              value={formData.physical_reactions}
              onChange={handleChange}
              className="shadow-sm sj-form-control"
            />
          </Form.Group>
        </Col>
      </Row>
    </motion.div>
  );
};

export default Step3_Emotions;
