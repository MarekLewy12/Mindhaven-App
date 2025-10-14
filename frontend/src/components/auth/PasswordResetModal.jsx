import React, { useState } from "react";
import {
  Modal,
  Form,
  Button,
  Spinner,
  Alert,
  InputGroup,
} from "react-bootstrap";
import { Mail, X } from "lucide-react";

import { requestPasswordReset } from "../../api/authService";
import { useNotification } from "../../context/NotificationContext";

const PasswordResetModal = ({ show, onHide }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { addNotification } = useNotification();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await requestPasswordReset(email);
      setMessage(
        "Jeśli konto istnieje, wysłaliśmy na podany adres e-mail instrukcje resetu hasła."
      );
      addNotification("Link do resetowania hasła został wysłany.");
      setTimeout(() => {
        onHide();
      }, 3000);
    } catch (_error) {
      setError("Wystąpił błąd. Spróbuj ponownie.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header>
        <Modal.Title>Resetowanie hasła</Modal.Title>
        <Button
          type="button"
          variant="link"
          className="p-0 border-0"
          onClick={onHide}
          aria-label="Zamknij modal"
        >
          <X size={18} />
        </Button>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {message && <Alert variant="success">{message}</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}
          <Form.Group controlId="passwordResetEmail" className="mb-3">
            <Form.Label>Adres e-mail</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <Mail size={18} />
              </InputGroup.Text>
              <Form.Control
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="twoj@email.com"
                required
              />
            </InputGroup>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button
            type="button"
            variant="outline-secondary"
            onClick={onHide}
            disabled={loading}
          >
            Anuluj
          </Button>
          <Button type="submit" variant="primary" disabled={loading || !email}>
            {loading ? <Spinner size="sm" /> : "Wyślij link"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default PasswordResetModal;
