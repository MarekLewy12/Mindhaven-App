import React, { useContext, useState } from "react";
import { Container, Row, Col, Button, Form, Spinner } from "react-bootstrap";
import {
  ChatDots,
  PersonCircle,
  InfoCircle,
  Star,
} from "react-bootstrap-icons";
import {
  Frown,
  Meh,
  HelpCircle,
  Cloud,
  AlertTriangle,
  UserMinus,
  Angry,
  Smile,
  CloudDrizzle,
  UserX,
  BedSingle,
  AlertOctagon,
  ShieldAlert,
} from "lucide-react";
import { UserContext } from "../context/UserContext";
import { CSSTransition, SwitchTransition } from "react-transition-group";

const AIchat = () => {
  const { name, setName, mood, setMood } = useContext(UserContext);
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedNeed, setSelectedNeed] = useState(null);
  const [userMessage, setUserMessage] = useState("");
  const [step, setStep] = useState(1);

  // AI response
  const [aiResponse, setAiResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleMoodSelection = (mood) => {
    setSelectedMood(mood);
    setMood(mood);
    setStep(2);
  };

  const handleNeedSelection = (need) => {
    setSelectedNeed(need);
    setStep(3);
    // AI chat
  };

  const handleMessageChange = (e) => {
    setUserMessage(e.target.value);
  };

  const handleSendMessage = async () => {
    console.log("User message:", userMessage);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mood: selectedMood,
          need: selectedNeed,
          message: userMessage,
        }),
      });

      const data = await response.json();
      console.log("AI response:", data.message);
      setAiResponse(data.message);
    } catch (error) {
      console.error("Error connecting to backend:", error);
      setAiResponse(
        "Przepraszam, wystąpił błąd podczas łączenia z serwerem. Spróbuj ponownie później.",
      );
    } finally {
      setLoading(false);
      setStep(4);
    }
  };

  const handleSendAnotherMessage = () => {
    setUserMessage("");
    setStep(3);
  };

  const handleChangeMoodOrNeed = () => {
    setSelectedMood(null);
    setSelectedNeed(null);
    setUserMessage("");
    setAiResponse("");
    setStep(1);
  };

  const getGreetingName = () => {
    if (!name || name.toLowerCase() === "anonim") {
      return "";
    } else {
      return name;
    }
  };

  return (
    <div className="ai-chat-page">
      <Container>
        <div className="text-center mb-4">
          <img
            src="logo_bg_no_margins.png"
            alt="Logo aplikacji"
            width="300"
            height="auto"
            className="mt-4"
          />
          <h1 className="display-4 m-3">
            Witaj w czacie AI {getGreetingName()}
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
                  Wybierz emocję, która najlepiej opisuje Twój obecny stan
                </li>
                <li className="mb-2">
                  Wybierz, czego potrzebujesz od asystenta
                </li>
                <li className="mb-2">Opisz swój problem w wiadomości</li>
                <li className="mb-2">
                  Kliknij "Wyślij" i poczekaj na odpowiedź AI
                </li>
              </ol>
            </div>
          </Col>
          <Col md={6}>
            <div className="bg-white rounded-3 p-4 h-100 shadow-sm">
              <h2 className="h4 mb-3">Dlaczego warto skorzystać?</h2>
              <ul className="list-unstyled text-start">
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
        <SwitchTransition>
          <CSSTransition
            key={step}
            timeout={300}
            classNames="fade"
            unmountOnExit
          >
            <div className="step-content">
              {step === 1 && (
                <>
                  <p className="display-5 text-center">Jak się dziś czujesz?</p>
                  <p
                    className="lead text-center"
                    style={{ fontSize: "1.8rem" }}
                  >
                    Wybierz emocję, która najlepiej opisuje Twój obecny stan:
                  </p>
                  <div className="mood-buttons-container">
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("smutek")}
                    >
                      Smutek <Frown className="ms-2" size={30} />
                    </button>
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("stres")}
                    >
                      Stres <AlertTriangle className="ms-2" size={30} />
                    </button>
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("złość")}
                    >
                      Złość <Angry className="ms-2" size={30} />
                    </button>
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("lęk")}
                    >
                      Niepokój <AlertOctagon className="ms-2" size={30} />
                    </button>
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("zmartwienie")}
                    >
                      Zmartwienie <CloudDrizzle className="ms-2" size={30} />
                    </button>
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("samotność")}
                    >
                      Samotność <UserMinus className="ms-2" size={30} />
                    </button>
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("rozczarowanie")}
                    >
                      Rozczarowanie <Meh className="ms-2" size={30} />
                    </button>
                    <button
                      className="btn mood-btn"
                      onClick={() => handleMoodSelection("zawstydzenie")}
                    >
                      Zawstydzenie <UserX className="ms-2" size={30} />
                    </button>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <p
                    className="lead text-center"
                    style={{ fontSize: "1.8rem" }}
                  >
                    Czego potrzebujesz od swojego asystenta?
                  </p>
                  <div className="need-buttons-container">
                    <button
                      className="btn need-btn"
                      onClick={() => handleNeedSelection("help")}
                    >
                      Chcę zrozumieć swoje uczucia i dowiedzieć się, jak sobie z
                      nimi poradzić
                    </button>
                    <button
                      className="btn need-btn"
                      onClick={() => handleNeedSelection("listen")}
                    >
                      Potrzebuję, aby ktoś mnie wysłuchał i zrozumiał
                    </button>
                    <button
                      className="btn need-btn"
                      onClick={() => handleNeedSelection("relax")}
                    >
                      Chcę się zrelaksować i odprężyć
                    </button>
                    <button
                      className="btn need-btn"
                      onClick={() => handleNeedSelection("motivation")}
                    >
                      Szukam motywacji i inspiracji
                    </button>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <p
                    className="lead text-center"
                    style={{ fontSize: "1.8rem" }}
                  >
                    Rozumiem, że czujesz <strong>{selectedMood}</strong>.
                    Opowiedz mi proszę więcej.
                  </p>
                  <Form className="message-form">
                    <Form.Group controlId="userMessage">
                      <Form.Control
                        as="textarea"
                        rows={5}
                        placeholder="Wpisz tutaj swoją wiadomość..."
                        value={userMessage}
                        onChange={handleMessageChange}
                      />
                    </Form.Group>
                    <Button
                      variant="primary"
                      onClick={handleSendMessage}
                      className="mt-3"
                      disabled={loading}
                    >
                      {loading ? (
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                      ) : null}
                      {loading ? "Wysyłanie..." : "Wyślij"}
                    </Button>
                  </Form>
                  <p className="text-center text-muted mt-2">
                    Twoja rozmowa jest anonimowa i poufna. Nie przechowuję
                    żadnych Twoich danych osobowych.
                  </p>
                </>
              )}
              {step === 4 && (
                <>
                  <div className="ai-response-container">
                    {loading ? (
                      <p>Ładowanie odpowiedzi...</p>
                    ) : (
                      <>
                        <p
                          className="lead text-center"
                          style={{ fontSize: "1.8rem" }}
                        >
                          Odpowiedź AI:
                        </p>
                        <div className="ai-response">
                          <p>{aiResponse}</p>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="response-buttons-container">
                    <Button
                      variant="secondary"
                      onClick={handleSendAnotherMessage}
                      className="m-2"
                    >
                      Wyślij kolejną wiadomość
                    </Button>
                    <Button
                      variant="outline-secondary"
                      onClick={handleChangeMoodOrNeed}
                      className="m-2"
                    >
                      Zmień emocję lub potrzebę
                    </Button>
                  </div>
                </>
              )}
            </div>
          </CSSTransition>
        </SwitchTransition>
      </Container>
    </div>
  );
};

export default AIchat;
