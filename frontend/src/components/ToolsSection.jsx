import React from "react";
import { Link } from "react-router-dom";
import { Card, Button, Container } from "react-bootstrap";

const ToolsSection = () => {
  const tools = [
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
    <div id="tools-section" className="page-layout mt-4">
      <Container>
        <div className="text-center mb-4">
          <img
            src="logo_bg_no_margins.png"
            alt="Logo aplikacji"
            width="300"
            height="auto"
            className="mt-4"
          />

          <h2 className="mb-4 mt-4">Moje narzędzia dla Ciebie</h2>
          <p className="display-7">
            Tutaj znajdziesz starannie przygotowane przeze mnie narzędzia do
            poprawy Twojego samopoczucia, zdrowia psychicznego i ogólnie do
            poprawy Twojego dnia.
            <br />
            <br />
            Miłego korzystania! 😊
          </p>
          <div className="row">
            {tools.map((tool, index) => (
              <div className="col-md-4 mb-4" key={index}>
                <Card className="h-100 shadow border border-primary">
                  <Card.Body className="d-flex flex-column">
                    <Card.Title>{tool.title}</Card.Title>
                    <Card.Text className="flex-grow-1">
                      {tool.description}
                    </Card.Text>
                    <Link to={tool.link}>
                      <Button variant="primary" className="w-100 mt-auto">
                        Przejdź
                      </Button>
                    </Link>
                  </Card.Body>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default ToolsSection;
