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
      <h2 className="mb-3" style={{ color: "#0077b6" }}>
        Co czułeś/aś i myślałeś/aś?
      </h2>
      <p
        className="text-muted mb-4"
        style={{ maxWidth: "600px", margin: "0 auto 1.5rem" }}
      >
        Nazwanie emocji i myśli to ważny krok do zrozumienia siebie. Nie oceniaj
        ich, po prostu je zauważ.
      </p>

      <Row>
        {/* Pole na Emocje */}
        <Col md={6}>
          <Form.Group controlId="emotionalReactions">
            <Form.Label
              className="mb-2"
              style={{ color: "#01497c", fontWeight: "600" }}
            >
              Jakie emocje Ci towarzyszyły?
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="emotional_reactions"
              placeholder="np. lęk, złość, smutek, bezradność, frustracja..."
              value={formData.emotional_reactions}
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
        </Col>

        {/* Pole na Myśli */}
        <Col md={6}>
          <Form.Group controlId="thoughtPatterns">
            <Form.Label
              className="mb-2"
              style={{ color: "#01497c", fontWeight: "600" }}
            >
              Jakie myśli krążyły Ci po głowie?
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="thought_patterns"
              placeholder="np. „Nie dam rady”, „To niesprawiedliwe”, „Co oni sobie o mnie pomyślą?”..."
              value={formData.thought_patterns}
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
        </Col>
      </Row>
    </motion.div>
  );
};

export default Step3_Emotions;
