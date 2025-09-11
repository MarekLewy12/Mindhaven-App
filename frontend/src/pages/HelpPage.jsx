import React from "react";
import { Card, Row, Col } from "react-bootstrap";
import { motion } from "framer-motion";
import { HelpCircle, Mail, MessageSquare, Book } from "lucide-react";

const HelpPage = () => {
  const helpSections = [
    {
      icon: Book,
      title: "Przewodnik użytkownika",
      description: "Dowiedz się jak korzystać z aplikacji",
      color: "text-info",
    },
    {
      icon: MessageSquare,
      title: "FAQ",
      description: "Najczęściej zadawane pytania",
      color: "text-success",
    },
    {
      icon: Mail,
      title: "Kontakt",
      description: "Skontaktuj się z nami",
      color: "text-warning",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4">
        <h2 className="d-flex align-items-center gap-3">
          <HelpCircle size={32} className="text-info" />
          Pomoc
        </h2>
        <p className="text-muted">Znajdź odpowiedzi na swoje pytania</p>
      </div>

      <Row className="g-4">
        {helpSections.map((section, index) => {
          const Icon = section.icon;
          return (
            <Col md={4} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="shadow-sm h-100 border-0">
                  <Card.Body className="text-center p-4">
                    <Icon size={48} className={`${section.color} mb-3`} />
                    <h5>{section.title}</h5>
                    <p className="text-muted mb-0">{section.description}</p>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          );
        })}
      </Row>

      <Card className="shadow-sm mt-4">
        <Card.Body className="text-center py-5">
          <HelpCircle size={64} className="text-muted mb-3" />
          <h5 className="text-muted">Strona w budowie</h5>
          <p className="text-muted mb-0">
            Wkrótce znajdziesz tutaj pełną dokumentację i wsparcie dla aplikacji
            MindHaven!
          </p>
        </Card.Body>
      </Card>
    </motion.div>
  );
};

export default HelpPage;
