import React from "react";
import { Container, Row, Col } from "react-bootstrap";

const memoryHighlights = [
  {
    icon: "🔒",
    title: "Prywatna i bezpieczna",
    description:
      "Twoje dane należą tylko do Ciebie. Ja dbam o wspieranie Ciebie i Twojego zdrowia psychicznego.",
  },
  {
    icon: "🧩",
    title: "Spójne wsparcie",
    description:
      "AI pamięta kontekst i rozwija się razem z Tobą, aby podpowiadać właściwe kroki.",
  },
  {
    icon: "🏆",
    title: "Sejf sukcesów",
    description:
      "Wracaj do chwil, które dodają Ci siły i pokazują Twoje postępy.",
  },
  {
    icon: "🧭",
    title: "Mądrzejsze narzędzia",
    description:
      "Każde ćwiczenie korzysta z Twojej historii, aby proponować trafniejsze działania.",
  },
];

const MemorySection = () => {
  return (
    <section
      id="memory"
      className="memory-section py-4 position-relative overflow-hidden"
    >
      <Container>
        <Row className="justify-content-center text-center">
          <Col lg={8}>
            <span className="memory-badge">Twoja Pamięć w MindHaven</span>
            <h2 className="display-4 fw-bold memory-title">
              Pamięć, która wspiera - zawsze prywatna, zawsze Twoja
            </h2>
            <p className="lead memory-lead">
              MindHaven zapamiętuje Twoje sukcesy, nastroje i ważne momenty, aby
              wracać do nich w odpowiednich chwilach. Ty decydujesz, co zostaje
              i co znika.
            </p>
          </Col>
        </Row>

        <Row className="g-4 mt-4 mt-lg-5">
          {memoryHighlights.map((item, index) => (
            <Col xs={12} md={6} key={index}>
              <div className="memory-card h-100">
                <div className="memory-icon" aria-hidden="true">
                  {item.icon}
                </div>
                <h5 className="memory-card-title">{item.title}</h5>
                <p className="memory-card-text">{item.description}</p>
              </div>
            </Col>
          ))}
        </Row>
      </Container>

      <div className="memory-background-shape" aria-hidden="true"></div>
    </section>
  );
};

export default MemorySection;
