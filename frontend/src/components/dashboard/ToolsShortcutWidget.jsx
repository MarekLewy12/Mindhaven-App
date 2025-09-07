import React from "react";
import { Card, Button, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import { PenSquare, Wind } from "lucide-react";

const toolIcons = {
  "Dziennik Stresu": <PenSquare className="me-2" />,
  "Trener Relaksu": <Wind className="me-2" />,
  default: <PenSquare className="me-2" />,
};

const ToolsShortcutWidget = ({ tools }) => {
  return (
    <Card className="shadow-sm">
      <Card.Body className="p-4">
        <Card.Title className="mb-3">Twoje Narzędzia</Card.Title>
        {!tools || tools.length === 0 ? (
          <p className="text-muted">Dostępne narzędzia pojawią się tutaj.</p>
        ) : (
          <Row className="g-3">
            {tools.slice(0, 6).map((tool, index) => (
              <Col key={index} sm={6}>
                <Button
                  as={Link}
                  to={tool.url || "/tools"}
                  variant="outline-primary"
                  className="w-100 p-3 d-flex align-items-center justify-content-center"
                >
                  {toolIcons[tool.name] || toolIcons.default}
                  <span className="fw-bold">{tool.name}</span>
                </Button>
              </Col>
            ))}
          </Row>
        )}
      </Card.Body>
    </Card>
  );
};

export default ToolsShortcutWidget;
