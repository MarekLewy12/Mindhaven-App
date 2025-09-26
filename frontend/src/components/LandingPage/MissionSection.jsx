import React from "react";
import { Container, Row, Col } from "react-bootstrap";

const missionPillars = [
  {
    title: "Prywatność jest fundamentalnym prawem.",
    description:
      "Twoje myśli, sukcesy i wyzwania należą tylko do Ciebie. Aplikacja ma Ci służyć, a nie zarabiać na Twoich danych. Dlatego w MindHaven nigdy nie będzie reklam ani sprzedaży informacji.",
  },
  {
    title: "Technologia ma wzmacniać, a nie uzależniać.",
    description:
      "AI z funkcją Pamięci to Twój osobisty partner w rozwoju. Ma Cię wspierać, pomagać w odkryciach i przypominać o Twojej sile, a nie walczyć o Twoją uwagę.",
  },
  {
    title: "Prawdziwa zmiana pochodzi z małych kroków.",
    description:
      "Dlatego zaprojektowałem spójny system narzędzi, który pomaga zamienić intencje w konkretne, codzienne działania, dając realne poczucie sprawczości i postępu.",
  },
];

const MissionSection = () => {
  return (
    <section
      id="mission"
      className="mission-section py-4 position-relative overflow-hidden"
    >
      <Container>
        <Row className="justify-content-center text-center">
          <Col lg={8}>
            <span className="mission-badge">Moja droga</span>
            <h2 className="display-5 fw-bold mission-title">Moja Misja i Filozofia</h2>
            <p className="mission-subtitle">Dlaczego stworzyłem MindHaven?</p>
            <p className="mission-lead">
              Stworzyłem MindHaven, ponieważ wierzę, że każdy zasługuje na bezpieczną
              przestrzeń do pracy nad swoim umysłem. W dzisiejszym świecie trudno o
              miejsce, które jest w 100% prywatne i wolne od komercyjnej presji.
              Chciałem zbudować coś innego.
            </p>
          </Col>
        </Row>

        <Row className="justify-content-center mt-4 mt-lg-5">
          <Col lg={10}>
            <div className="mission-pillars-wrapper">
              <h3 className="mission-pillars-heading">
                Moja filozofia opiera się na trzech filarach:
              </h3>
              <ul className="mission-pillars">
                {missionPillars.map((pillar, index) => (
                  <li key={index}>
                    <h4>{pillar.title}</h4>
                    <p>{pillar.description}</p>
                  </li>
                ))}
              </ul>
              <p className="mission-conclusion">
                Moim celem jest dalszy rozwój MindHaven w sposób zrównoważony,
                zawsze stawiając Twoje dobro i zaufanie na pierwszym miejscu.
              </p>
            </div>
          </Col>
        </Row>
      </Container>

      <div className="mission-glow" aria-hidden="true"></div>
    </section>
  );
};

export default MissionSection;
