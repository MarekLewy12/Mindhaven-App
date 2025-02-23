import { Col, Row } from "react-bootstrap";
import { InfoCircle, Star } from "react-bootstrap-icons";
import React from "react";

const InfoSection = () => {
  return (
    <Row className="mb-5">
      <Col md={6} className="mb-4 mb-md-0">
        <div className="bg-white rounded-3 p-4 h-100 shadow-sm purple-border">
          <h2>Dlaczego warto prowadzić dziennik wdzięczności?</h2>
          <ul className="list-unstyled">
            <li>
              <InfoCircle className="me-2" />
              Pomaga docenić małe chwile
            </li>
            <li>
              <InfoCircle className="me-2" />
              Poprawia nastrój i samopoczucie
            </li>
            <li>
              <InfoCircle className="me-2" />
              Uczy wdzięczności i pozytywnego myślenia
            </li>
          </ul>
        </div>
      </Col>
      <Col md={6}>
        <div className="bg-white rounded-3 p-4 h-100 shadow-sm purple-border">
          <h2>Jak prowadzić dziennik wdzięczności?</h2>
          <ul className="list-unstyled">
            <li>
              <Star className="me-2" />
              Zapisuj codziennie 3-5 rzeczy, za które jesteś wdzięczny/a
            </li>
            <li>
              <Star className="me-2" />
              Wpisuj zarówno małe jak i duże wydarzenia
            </li>
            <li>
              <Star className="me-2" />
              Znajdź na to regularną porę, np. wieczorem przed snem
            </li>
          </ul>
        </div>
      </Col>
    </Row>
  );
};

export default InfoSection;
