import React from "react";
import { Row, Col } from "react-bootstrap";
import { Info, CheckCircle2 } from "lucide-react";

const Bullet = ({ children }) => (
  <li className="mb-2 d-flex align-items-start">
    <span className="me-2" aria-hidden>
      <CheckCircle2 size={16} />
    </span>
    <span>{children}</span>
  </li>
);

const InfoSection = () => {
  return (
    <Row className="g-3 g-md-4 mb-2">
      <Col md={6}>
        <div className="h-100">
          <div className="d-flex align-items-center mb-2">
            <span className="me-2" aria-hidden>
              <Info size={18} />
            </span>
            <h4 className="mb-0">Dlaczego warto prowadzić dziennik wdzięczności?</h4>
          </div>
          <ul className="list-unstyled m-0">
            <Bullet>Pomaga docenić małe chwile i zatrzymać je na dłużej.</Bullet>
            <Bullet>Poprawia nastrój i obniża poziom napięcia.</Bullet>
            <Bullet>Wzmacnia uważność oraz pozytywne myślenie.</Bullet>
          </ul>
        </div>
      </Col>
      <Col md={6}>
        <div className="h-100">
          <div className="d-flex align-items-center mb-2">
            <span className="me-2" aria-hidden>
              <Info size={18} />
            </span>
            <h4 className="mb-0">Jak prowadzić dziennik wdzięczności?</h4>
          </div>
          <ul className="list-unstyled m-0">
            <Bullet>Zapisuj codziennie 3–5 rzeczy, za które jesteś wdzięczny/a.</Bullet>
            <Bullet>Dodawaj zarówno małe, jak i duże wydarzenia oraz odczucia.</Bullet>
            <Bullet>Znajdź stałą porę — np. wieczorem przed snem.</Bullet>
          </ul>
        </div>
      </Col>
    </Row>
  );
};

export default InfoSection;
