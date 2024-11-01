import React, { useState } from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import {
  ChatDots,
  PersonCircle,
  InfoCircle,
  Star,
} from "react-bootstrap-icons";
import SingleResponseChat from "../components/SingleResponseChat";

const AIchat = () => {
  const [selectedMode, setSelectedMode] = useState(null);

  const handleModeSelect = (mode) => {
    setSelectedMode(mode);
  };

  return (
    <div className="ai-chat-page">
      <Container>
        <div className="text-center mb-4">
          <img
            src="logo_bg.png"
            alt="Logo aplikacji"
            width="300"
            height="auto"
            className="mt-4"
          />
          <h1 className="display-4 mb-3">
            Witaj w czacie AI{" "}
            <span role="img" aria-label="wave" className="waving-hand">
              👋
            </span>
          </h1>
          <p className="lead">
            Moja aplikacja pozwala Ci wyrazić swoje emocje i otrzymać wsparcie w
            formie rozmowy z empatycznym czatem AI.
          </p>
          <p className="lead text-primary">
            Dla Ciebie czat jest bezpłatny ale dla mnie każde użycie przez
            użytkownika jest płatne, więc korzystaj z tego narzędzia tylko jeśli
            naprawdę czujesz taką potrzebę. Dziękuję ⭐
          </p>
        </div>

        <Row className="mb-5">
          <Col md={6} className="mb-4 mb-md-0">
            <div className="bg-white rounded-3 p-4 h-100 shadow-sm">
              <h2 className="h4 mb-3">Jak to działa?</h2>
              <ol>
                <li className="mb-2">
                  Wybierz tryb, który najlepiej odpowiada Twoim potrzebom
                </li>
                <li className="mb-2">
                  Wpisz z czym się zmagasz lub rozpocznij rozmowę
                </li>
                <li className="mb-2">
                  Kliknij "Wyślij" i poczekaj na odpowiedź AI
                </li>
              </ol>
            </div>
          </Col>
          <Col md={6}>
            <div className="bg-white rounded-3 p-4 h-100 shadow-sm">
              <h2 className="h4 mb-3">Dlaczego warto skorzystać?</h2>
              <ul className="list-unstyled">
                <li className="mb-2">
                  <Star className="me-2" />
                  Nic to Ciebie nie kosztuje
                </li>
                <li className="mb-2">
                  <Star className="me-2" />
                  Anonimowość i poufność rozmów
                </li>
                <li className="mb-2">
                  <Star className="me-2" />
                  Spersonalizowane porady i wskazówki
                </li>
                <li className="mb-2">
                  <Star className="me-2" />
                  Możliwość wyrażenia emocji bez oceniania
                </li>
                <li className="mb-2">
                  <Star className="me-2" />
                  Mówienie o swoich problemach, zamiast tłumienia ich w sobie,
                  jest głęboko uzdrawiające 🩷
                </li>
              </ul>
            </div>
          </Col>
        </Row>
        <p className="text-center display-6 mb-4">
          Wybierz proszę tryb, który Cię interesuje:
        </p>
        <Row className="g-4 justify-content-center mb-5">
          <Col xs={12} md={6} lg={5}>
            <Button
              variant="primary"
              size="lg"
              className="w-100 py-3"
              onClick={() => handleModeSelect("wygadanie")}
            >
              <ChatDots className="me-2" />
              Chcę się jednorazowo wygadać
            </Button>
          </Col>
          <Col xs={12} md={6} lg={5}>
            <Button
              variant="secondary"
              size="lg"
              className="w-100 py-3"
              onClick={() => handleModeSelect("rozmowa")}
            >
              <PersonCircle className="me-2" />
              Chcę przeprowadzić rozmowę
            </Button>
          </Col>
        </Row>

        {selectedMode && (
          <div className="text-center">
            {selectedMode === "wygadanie" ? <SingleResponseChat /> : "Rozmowa"}
          </div>
        )}
      </Container>
    </div>
  );
};

export default AIchat;
