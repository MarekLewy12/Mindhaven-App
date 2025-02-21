import React, { useState, useEffect } from "react";
import InspirationalQuotes from "../components/Quotes";
import { Container, Row, Col, Button } from "react-bootstrap";
import { InfoCircle, Star, Trash } from "react-bootstrap-icons";
import { motion, AnimatePresence } from "framer-motion";

const QuotesPage = () => {
  const initialQuotes = [
    {
      text: "Najlepszy czas na posadzenie drzewa był 20 lat temu. Drugi najlepszy czas jest teraz.",
      author: "Przysłowie chińskie",
      isUserAdded: false,
    },
    {
      text: "Nie pozwól, aby wczorajsze porażki zasłoniły dzisiejsze sukcesy.",
      author: "Will Rogers",
      isUserAdded: false,
    },
    {
      text: "Każdy dzień jest nową szansą, aby zmienić swoje życie.",
      author: "Nieznany autor",
      isUserAdded: false,
    },
    {
      text: "Sukces to suma małych wysiłków powtarzanych dzień po dniu.",
      author: "Robert Collier",
      isUserAdded: false,
    },
    {
      text: "Nie poddawaj się, bo nigdy nie wiesz, jak blisko jesteś sukcesu.",
      author: "Nieznany autor",
      isUserAdded: false,
    },
  ];

  const [quotes, setQuotes] = useState(() => {
    const savedQuotes = localStorage.getItem("quotes");
    return savedQuotes ? JSON.parse(savedQuotes) : initialQuotes;
  });

  const [newQuote, setNewQuote] = useState({ text: "", author: "" });

  useEffect(() => {
    localStorage.setItem("quotes", JSON.stringify(quotes));
  }, [quotes]);

  const handleAddQuote = (e) => {
    e.preventDefault();
    if (newQuote.text && newQuote.author) {
      setQuotes([...quotes, { ...newQuote, isUserAdded: true }]);
      setNewQuote({ text: "", author: "" });
    }
  };

  const handleDeleteQuote = (index) => {
    const updatedQuotes = quotes.filter((_, i) => i !== index);
    setQuotes(updatedQuotes);
  };

  return (
    <div className="page-layout">
      <Container>
        <div className="text-center">
          <img
            src="logo_bg_no_margins.png"
            alt="Logo aplikacji"
            width="300"
            height="auto"
            className="mt-4"
          />
          <h1 className="display-4">Inspirujące cytaty</h1>
          <p className="lead">
            Znajdź inspirację i motywację w moich starannie wyselekcjonowanych
            cytatach.
          </p>
          <p>
            Znajdziesz tutaj również mały bonus w postaci przycisku
            pozytywności!
          </p>
        </div>

        <Row className="mb-5">
          <Col md={6} className="mb-4 mb-md-0">
            <div className="bg-white rounded-3 p-4 h-100 shadow-sm purple-border">
              <h2 className="mb-3">Dlaczego warto czytać cytaty?</h2>
              <ul className="list-unstyled">
                <li className="mb-2">
                  <InfoCircle className="me-2" />
                  Dodają energii i motywacji
                </li>
                <li className="mb-2">
                  <InfoCircle className="me-2" />
                  Pomagają w trudnych chwilach
                </li>
                <li className="mb-2">
                  <InfoCircle className="me-2" />
                  Inspirują do działania
                </li>
              </ul>
            </div>
          </Col>
          <Col md={6}>
            <div className="bg-white rounded-3 p-4 h-100 shadow-sm purple-border">
              <h2 className="h4 mb-3">Jak korzystać z cytatów?</h2>
              <ul className="list-unstyled">
                <li className="mb-2">
                  <Star className="me-2" />
                  Czytaj codziennie rano dla dobrego startu dnia
                </li>
                <li className="mb-2">
                  <Star className="me-2" />
                  Dziel się nimi z przyjaciółmi i rodziną
                </li>
                <li className="mb-2">
                  <Star className="me-2" />
                  Zapisuj ulubione cytaty w dzienniku
                </li>
              </ul>
            </div>
          </Col>
        </Row>

        <div className="bg-white rounded-3 p-4 shadow-sm mb-4 purple-border">
          <InspirationalQuotes />
        </div>

        <div className="bg-light rounded-3 p-4 shadow-sm mb-4 purple-border">
          <h4 className="mb-3 text-center">Wspierające cytaty 💪</h4>
          <ul className="list-unstyled">
            <AnimatePresence>
              {quotes.map((quote, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="mb-3 d-flex justify-content-between align-items-center"
                >
                  <blockquote className="blockquote mb-0">
                    <p className="mb-0">{quote.text}</p>
                    <footer className="blockquote-footer">
                      {quote.author}
                    </footer>
                  </blockquote>
                  {quote.isUserAdded && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteQuote(index)}
                    >
                      <Trash />
                    </Button>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        <div className="bg-white rounded-3 p-4 shadow-sm mb-4 purple-border">
          <h4 className="mb-3 text-center">Dodaj swój cytat</h4>
          <p className="text-center text-info">
            Dodane przez Ciebie cytaty nie znikną po odświeżeniu strony!
          </p>
          <form onSubmit={handleAddQuote}>
            <div className="mb-3">
              <label htmlFor="quoteText" className="form-label">
                Cytat
              </label>
              <textarea
                className="form-control"
                id="quoteText"
                rows="3"
                placeholder="Wpisz swój cytat"
                value={newQuote.text}
                onChange={(e) =>
                  setNewQuote({ ...newQuote, text: e.target.value })
                }
              ></textarea>
            </div>
            <div className="mb-3">
              <label htmlFor="quoteAuthor" className="form-label">
                Autor
              </label>
              <input
                type="text"
                className="form-control"
                id="quoteAuthor"
                placeholder="Wpisz autora cytatu"
                value={newQuote.author}
                onChange={(e) =>
                  setNewQuote({ ...newQuote, author: e.target.value })
                }
              />
            </div>
            <Button variant="primary" type="submit">
              Dodaj cytat
            </Button>
          </form>
        </div>
      </Container>
    </div>
  );
};

export default QuotesPage;
