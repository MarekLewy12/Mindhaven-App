import React from "react";
import { Link } from "react-router-dom";
import { Card, Button, Container } from "react-bootstrap";

const ToolsSection = () => {
  const tools = [
    {
      title: "Navigator Spokoju (AI)",
      description:
        "Konwersacyjny przewodnik, który pomaga nazwać wzorce i dobrać mikro‑interwencję.",
      link: "/tools/ai-journal",
    },
    {
      title: "Inspirujące cytaty",
      description:
        "Inspirujące cytaty, które dodadzą Ci energii i motywacji do działania każdego dnia.",
      link: "/quotes",
    },
    {
      title: "Pozytywne artykuły",
      description:
        "Pozytywne artykuły, które poprawią Twój nastrój i pomogą Ci spojrzeć na życie z lepszej perspektywy.",
      link: "/positive-articles",
    },
    {
      title: "Galeria pozytywnych obrazów",
      description:
        "Galeria pozytywnych obrazów, które Cię zainspirują i dodadzą koloru Twojemu dniu.",
      link: "/positive-gallery",
    },
    {
      title: "Dziennik wdzięczności",
      description:
        "Dziennik wdzięczności, który pomoże Ci docenić małe rzeczy i cieszyć się codziennymi chwilami.",
      link: "/gratitude-journal",
    },
    {
      title: "Wsparcie AI",
      description:
        "Wsparcie AI, które pomoże Ci w trudnych chwilach i dostarczy cennych porad.",
      link: "/ai-chat",
    },
    {
      title: "Motywacyjne filmy",
      description:
        "Kolekcja motywacyjnych filmów, które dodadzą Ci energii i zainspirują do działania.",
      link: "/motivational-videos",
    },
  ];

  return (
    <div className="tools-section-content">
      <div className="text-center mb-5">
        <h2 className="mb-4">Moje narzędzia dla Ciebie</h2>
        <p className="text-muted fs-5">
          Tutaj znajdziesz starannie przygotowane narzędzia do poprawy Twojego
          samopoczucia i zdrowia psychicznego.
          <br />
          Miłego korzystania! 😊
        </p>
      </div>

      <div className="row g-4">
        {tools.map((tool, index) => (
          <div className="col-md-6 col-lg-4" key={index}>
            <Card className="h-100 shadow-sm border-0 tool-card">
              <Card.Body className="d-flex flex-column p-4">
                <Card.Title className="fw-bold text-primary mb-3">
                  {tool.title}
                </Card.Title>
                <Card.Text className="flex-grow-1 text-muted mb-4">
                  {tool.description}
                </Card.Text>
                <Link to={tool.link} className="mt-auto">
                  <Button variant="primary" className="w-100 rounded-pill">
                    Przejdź
                  </Button>
                </Link>
              </Card.Body>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToolsSection;
