import React from "react";
import { Modal, Button, Badge, Card } from "react-bootstrap";

const AppUpdatesModal = ({ show, onHide }) => {
  const updates = [
    {
      id: 1,
      date: "2025-05-20",
      type: "feature",
      title: "Rozpoczęcie refaktoryzacji",
      description:
        "Rozpocząłem pracę nad zmianą UI i UX aplikacji, aby była bardziej 'grywalizacyjna'",
      changes: [
        "Nowy gradientowy design",
        "Animacje Framer Motion",
        "Responsywny layout",
        "Nowe logo i branding",
      ],
    },
  ];

  const getTypeColor = (type) => {
    switch (type) {
      case "feature":
        return "success";
      case "bugfix":
        return "warning";
      case "improvement":
        return "primary";
      default:
        return "secondary";
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "feature":
        return "🚀";
      case "bugfix":
        return "🔧";
      case "improvement":
        return "⚡";
      default:
        return "📄";
    }
  };

  const translateType = (type) => {
    switch (type) {
      case "feature":
        return "Nowa funkcjonalność";
      case "bugfix":
        return "Poprawka błędu";
      case "improvement":
        return "Ulepszenie";
      default:
        return "Aktualizacja";
    }
  };

  return (
    <React.Fragment>
      <Modal
        show={show}
        onHide={onHide}
        size="lg"
        centered
        animation={true}
        backdropTransition={300}
        dialogTransitionTimeout={300}
        className="updates-modal"
      >
        <div>
          <Modal.Header className="pb-0">
            <Modal.Title className="text-white d-flex align-items-baseline">
              <span className="me-2">🆕</span>
              <p>Aktualizacje aplikacji MindHaven</p>
            </Modal.Title>
          </Modal.Header>

          <Modal.Body className="px-4">
            <div className="updates-container">
              {updates.map((update, index) => (
                <div>
                  <Card className="update-card mb-3 border-0">
                    <Card.Body className="p-4">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="d-flex align-items-center">
                          <span className="update-icon me-2">
                            {getTypeIcon(update.type)}
                          </span>
                          <div>
                            <h5 className="mb-1 fw-bold">{update.title}</h5>
                            <small className="text-muted">{update.date}</small>
                          </div>
                        </div>
                        <div className="d-flex gap-2">
                          <Badge
                            bg={getTypeColor(update.type)}
                            className="text-capitalize"
                          >
                            {translateType(update.type)}
                          </Badge>
                          <Badge bg="outline-secondary" text="dark">
                            {update.version}
                          </Badge>
                        </div>
                      </div>

                      <p className="text-muted mb-3">{update.description}</p>

                      <div className="changes-list">
                        <h6 className="mb-2 fw-semibold">
                          Wprowadzone zmiany:
                        </h6>
                        <ul className="list-unstyled">
                          {update.changes.map((change, changeIndex) => (
                            <li
                              key={changeIndex}
                              className="mb-1 d-flex align-items-start"
                            >
                              <span className="text-success me-2">✓</span>
                              <span>{change}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Card.Body>
                  </Card>
                </div>
              ))}
            </div>
          </Modal.Body>

          <Modal.Footer className="border-0 pt-0">
            <Button variant="outline-primary" onClick={onHide}>
              <i className="bi bi-x-circle me-2"></i>
              Zamknij
            </Button>
          </Modal.Footer>
        </div>
      </Modal>
    </React.Fragment>
  );
};

export default AppUpdatesModal;
