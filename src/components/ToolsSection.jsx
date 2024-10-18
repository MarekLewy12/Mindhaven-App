import React from "react";
import { Link } from "react-router-dom";
import { Card, Button } from "react-bootstrap";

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
    <div id="tools-section" className="tools-section mt-4">
      <h3 className="mb-4">Moje narzędzia dla Ciebie</h3>
      <div className="row">
        {tools.map((tool, index) => (
          <div className="col-md-4 mb-4" key={index}>
            <Card className="h-100">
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
  );
};

export default ToolsSection;
