import React from "react";
import { Link } from "react-router-dom";
import { Card, Button, Container } from "react-bootstrap";

const ToolsSection = () => {
  const tools = [
    {
      title: "Dziennik wdzięczności",
      description:
        "Dziennik wdzięczności, który pomoże Ci docenić małe rzeczy i cieszyć się codziennymi chwilami.",
      link: "/gratitude-journal",
    },
  ];

  return (
    <div className="tools-section-content">
      <div className="text-center mb-4">
        <h2 className="mb-2">Narzędzia</h2>
        <p className="text-muted">W tym badaniu dostępny jest Dziennik wdzięczności.</p>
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
