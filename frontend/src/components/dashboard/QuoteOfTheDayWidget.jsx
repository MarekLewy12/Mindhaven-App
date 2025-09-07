import React from "react";
import { Card } from "react-bootstrap";
import { Sparkles } from "lucide-react";

const QuoteOfTheDayWidget = () => {
  return (
    <Card className="shadow-sm h-100">
      <Card.Body>
        <div className="d-flex align-items-center mb-2">
          <Sparkles size={18} className="text-primary me-2" />
          <h6 className="mb-0">Myśl na dziś</h6>
        </div>
        <blockquote className="blockquote mb-0" style={{ fontSize: "0.9rem" }}>
          <p className="mb-1 fst-italic">
            "Najlepszy czas na posadzenie drzewa był 20 lat temu. Drugi
            najlepszy czas jest teraz."
          </p>
          <footer
            className="blockquote-footer mt-1"
            style={{ fontSize: "0.8rem" }}
          >
            Przysłowie chińskie
          </footer>
        </blockquote>
      </Card.Body>
    </Card>
  );
};

export default QuoteOfTheDayWidget;
