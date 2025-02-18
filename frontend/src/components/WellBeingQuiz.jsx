import React, { useState } from "react";
import { Button, Form, ProgressBar } from "react-bootstrap";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const WellBeingQuiz = () => {
  const questions = [
    {
      id: 1,
      question: "Jak się dzisiaj czujesz?",
      description: "Oceń swój ogólny nastrój i samopoczucie",
      icon: "😊",
      type: "rating",
      min: 1,
      max: 10,
    },
    {
      id: 2,
      question: "Jak oceniasz poziom swojej energii?",
      description: "Oceń swoją energię i motywację do działania",
      icon: "⚡",
      type: "rating",
      min: 1,
      max: 10,
    },
    {
      id: 3,
      question: "Jak bardzo odczuwasz stres w tym dniu?",
      description: "Oceń swój poziom stresu i napięcia",
      icon: "😰",
      type: "rating",
      min: 1,
      max: 10,
    },
    {
      id: 4,
      question: "Jak oceniasz jakość swojego snu w ostatniej nocy?",
      description: "Oceń jakość swojego snu i regenerację",
      icon: "😴",
      type: "rating",
      min: 1,
      max: 10,
    },
    {
      id: 5,
      question: "Jak jesteś zadowolony z relacji z bliskimi?",
      description: "Oceń jakość swoich relacji z rodziną i przyjaciółmi",
      icon: "❤️",
      type: "rating",
      min: 1,
      max: 10,
    },
  ];

  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [feedback, setFeedback] = useState([]);

  const getEmoji = (value) => {
    if (value <= 3) return "😢";
    if (value <= 5) return "😕";
    if (value <= 7) return "🙂";
    return "😄";
  };

  const getFeedback = (questionId, rating) => {
    switch (questionId) {
      case 1:
        if (rating <= 4) {
          return "Twój nastrój wydaje się być niski. Spróbuj zrobić coś, co sprawia Ci radość! Porozmawiaj z bliskimi albo zrób coś, co lubisz.";
        }
        if (rating <= 7) {
          return "Nastrój umiarkowany - może spróbuj znaleźć trochę czasu dla siebie, aby lepiej zadbać o swoje samopoczucie.";
        } else {
          return "Widzę, że jesteś w świetnym nastroju! To świetnie, że czujesz się tak dobrze. Pamiętaj, aby cieszyć się każdą chwilą!";
        }
      case 2:
        if (rating <= 4) {
          return "Twoja energia wydaje się być niska. Spróbuj zrobić przerwę, zrelaksować się i zjeść coś pożywnego.";
        }
        if (rating <= 7) {
          return "Energia umiarkowana - może spróbuj zrobić krótką przerwę, aby zregenerować siły.";
        } else {
          return "Widzę, że masz dużo energii! To świetnie, że czujesz się tak dobrze. Może znajdź czas na aktywność fizyczną?";
        }
      case 3:
        if (rating <= 4) {
          return "Twój poziom stresu wydaje się być wysoki. Spróbuj zrobić głęboki oddech i zrelaksować się.";
        }
        if (rating <= 7) {
          return "Poziom stresu umiarkowany - może spróbuj zrobić przerwę, aby zrelaksować się.";
        } else {
          return "Widzę, że jesteś w świetnym nastroju! To świetnie, że czujesz się tak dobrze. Pamiętaj, aby cieszyć się każdą chwilą!";
        }
      case 4:
        if (rating <= 4) {
          return "Twój sen wydaje się być niskiej jakości. Spróbuj zrobić coś relaksującego przed snem.";
        }
        if (rating <= 7) {
          return "Jakość snu umiarkowana - może spróbuj zrobić krótką przerwę, aby zregenerować siły.";
        } else {
          return "Widzę, że masz dużo energii! To świetnie, że czujesz się tak dobrze. Może znajdź czas na aktywność fizyczną?";
        }
      case 5:
        if (rating <= 4) {
          return "Twoje relacje wydają się być niskiej jakości. Spróbuj spędzić więcej czasu z bliskimi.";
        }
        if (rating <= 7) {
          return "Relacje umiarkowane - może spróbuj zrobić krótką przerwę, aby zregenerować siły.";
        } else {
          return "Bardzo mnie cieszy, że masz dobre relacje z bliskimi. To ważne, aby mieć wsparcie ze strony innych.";
        }
    }
  };

  const handleAnswerChange = (e) => {
    setAnswers({
      ...answers,
      [questions[currentQuestion].id]: parseInt(e.target.value, 10),
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      const feedbackArr = questions.map((question) => {
        const rating = answers[question.id] || 5;
        return {
          question: question.question,
          rating,
          feedback: getFeedback(question.id, rating),
        };
      });
      setFeedback(feedbackArr);
      setCompleted(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentQuestion(0);
    setCompleted(false);
    setFeedback([]);
  };

  return (
    <div
      className="modal fade"
      id="wellBeingQuiz"
      tabIndex="-1"
      aria-labelledby="wellBeingQuizLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="wellBeingQuiz">
              Test samopoczucia 💞
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
              onClick={handleReset}
            ></button>
          </div>
          <div className="modal-body">
            {completed ? (
              <div>
                <h4 className="text-center mb-4">Twoje wyniki testu:</h4>
                <ul className="list-unstyled">
                  {feedback.map((item) => (
                    <li key={item.question} className="mb-4">
                      <h6>{item.question}</h6>
                      <p>Ocena: {item.rating}</p>
                      <p>{item.feedback}</p>
                    </li>
                  ))}
                </ul>
                <div className="alert alert-info">
                  Pamiętaj, że to tylko orientacyjne wyniki i jeśli czujesz się
                  źle, warto skonsultować się z odpowiednią osobą.
                </div>
              </div>
            ) : (
              <Form>
                <Form.Group
                  controlId={`question-${questions[currentQuestion].id}`}
                  className="mb-3 text-center"
                >
                  <Form.Label>
                    <h3>{questions[currentQuestion].question}</h3>
                  </Form.Label>
                  <p className="lead">
                    {questions[currentQuestion].description}{" "}
                    {questions[currentQuestion].icon}
                  </p>
                  <div
                    className="slider-container"
                    style={{ padding: "20px 10px" }}
                  >
                    <Slider
                      min={questions[currentQuestion].min}
                      max={questions[currentQuestion].max}
                      value={answers[questions[currentQuestion].id] || 5}
                      onChange={(value) => {
                        setAnswers({
                          ...answers,
                          [questions[currentQuestion].id]: value,
                        });
                      }}
                      railStyle={{ backgroundColor: "#e9ecef", height: 10 }}
                      trackStyle={{ backgroundColor: "#007bff", height: 10 }}
                      handleStyle={{
                        borderColor: "#007bff",
                        height: 24,
                        width: 24,
                        marginTop: -7,
                        backgroundColor: "#b382f3",
                        opacity: 1,
                      }}
                      marks={{
                        1: {
                          style: { right: "90%", transform: "translateY(25%)" },
                          label: "Słabo",
                        },
                        10: {
                          style: { left: "90%", transform: "translateY(25%)" },
                          label: "Świetnie",
                        },
                      }}
                      step={1}
                    />
                  </div>
                  <div className="mt-2">
                    <h4>
                      Ocena: {answers[questions[currentQuestion].id] || 5}{" "}
                      {getEmoji(answers[questions[currentQuestion].id] || 5)}
                    </h4>
                  </div>
                </Form.Group>
                <div className="d-flex justify-content-between">
                  <Button
                    variant="secondary"
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestion === 0}
                  >
                    Poprzednie
                  </Button>
                  <Button variant="primary" onClick={handleNextQuestion}>
                    {currentQuestion === questions.length - 1
                      ? "Zakończ"
                      : "Następne"}
                  </Button>
                </div>
                <ProgressBar
                  now={(currentQuestion / questions.length) * 100}
                  label={`${Math.round((currentQuestion / questions.length) * 100)}%`}
                  className="mt-4"
                />
              </Form>
            )}
          </div>
          <div className="modal-footer">
            {completed && (
              <Button
                variant="secondary"
                onClick={handleReset}
                data-bs-dismiss="modal"
              >
                Zamknij
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WellBeingQuiz;
