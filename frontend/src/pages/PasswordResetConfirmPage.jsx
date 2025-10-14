import React, { useState } from "react";
import {
  Form,
  Button,
  Spinner,
  Alert,
  InputGroup,
  Card,
  Container,
  ProgressBar,
} from "react-bootstrap";
import { KeyRound, Eye, EyeOff, CheckCircle, ShieldCheck } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { confirmPasswordReset } from "../api/authService";

const getPasswordStrength = (password) => {
  if (!password) {
    return {
      percent: 0,
      label: "Wprowadź hasło",
      barVariant: "secondary",
      textClass: "text-muted",
    };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) {
    return {
      percent: 40,
      label: "Słabe",
      barVariant: "danger",
      textClass: "text-danger",
    };
  }

  if (score <= 4) {
    return {
      percent: 70,
      label: "Dobre",
      barVariant: "warning",
      textClass: "text-warning",
    };
  }

  return {
    percent: 100,
    label: "Silne",
    barVariant: "success",
    textClass: "text-success",
  };
};

const PasswordResetConfirmPage = () => {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [passwords, setPasswords] = useState({
    new_password1: "",
    new_password2: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const passwordStrength = getPasswordStrength(passwords.new_password1);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (passwords.new_password1 !== passwords.new_password2) {
      setMessage("");
      setError("Hasła muszą być identyczne.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await confirmPasswordReset({
        uid,
        token,
        ...passwords,
      });
      setMessage(
        "Hasło zostało zmienione. Za 5 sekund nastąpi przekierowanie do strony logowania."
      );
      setTimeout(() => {
        navigate("/login");
      }, 5000);
    } catch (submitError) {
      const errorResponse = submitError.response?.data;
      const fallbackMessage =
        errorResponse?.detail ||
        errorResponse?.token?.[0] ||
        errorResponse?.uid?.[0] ||
        errorResponse?.new_password2?.[0] ||
        errorResponse?.new_password1?.[0] ||
        "Nieprawidłowy lub wygasły link resetujący.";
      setError(fallbackMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="password-reset-confirm-page py-5 d-flex align-items-start"
      style={{ minHeight: "100vh", paddingTop: "6vh" }}
    >
      <Container className="d-flex justify-content-center">
        <Card
          className="password-reset-card shadow-sm border-0 w-100"
          style={{ maxWidth: 560 }}
        >
          <Card.Body className="p-4 p-md-5">
            <div className="text-center mb-4">
              <img
                src="/mindhaven_no_text.png"
                alt="Logo MindHaven"
                height={56}
                className="mb-3"
              />
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary mb-3" style={{ width: 64, height: 64 }}>
                <ShieldCheck size={28} />
              </div>
              <h2 className="fw-semibold mb-2">Ustaw nowe hasło</h2>
              <p className="text-muted mb-0">
                Wprowadź nowe hasło, aby dokończyć proces resetowania.
              </p>
            </div>

            {message ? (
              <Alert variant="success" className="d-flex align-items-center gap-2">
                <CheckCircle size={20} />
                <span>{message}</span>
              </Alert>
            ) : (
              <Form onSubmit={handleSubmit}>
                {error && <Alert variant="danger">{error}</Alert>}

                <Form.Group controlId="newPassword" className="mb-3">
                  <Form.Label className="fw-semibold">Nowe hasło</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <KeyRound size={18} />
                    </InputGroup.Text>
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="new_password1"
                      value={passwords.new_password1}
                      onChange={handleInputChange}
                      placeholder="Wprowadź nowe hasło"
                      required
                    />
                    <Button
                      type="button"
                      variant="outline-secondary"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </Button>
                  </InputGroup>
                  {passwords.new_password1 && (
                    <div className="mt-3">
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Siła hasła</span>
                        <span className={`fw-semibold ${passwordStrength.textClass}`}>
                          {passwordStrength.label}
                        </span>
                      </div>
                      <ProgressBar
                        now={passwordStrength.percent}
                        variant={passwordStrength.barVariant}
                        style={{ height: 6 }}
                      />
                    </div>
                  )}
                </Form.Group>

                <Form.Group controlId="confirmNewPassword" className="mb-4">
                  <Form.Label className="fw-semibold">Powtórz hasło</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <KeyRound size={18} />
                    </InputGroup.Text>
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="new_password2"
                      value={passwords.new_password2}
                      onChange={handleInputChange}
                      placeholder="Powtórz nowe hasło"
                      required
                    />
                    <Button
                      type="button"
                      variant="outline-secondary"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </Button>
                  </InputGroup>
                </Form.Group>

                <Button
                  type="submit"
                  className="w-100"
                  disabled={
                    loading ||
                    !passwords.new_password1 ||
                    !passwords.new_password2 ||
                    passwords.new_password1 !== passwords.new_password2
                  }
                >
                  {loading ? <Spinner size="sm" /> : "Zmień hasło"}
                </Button>
              </Form>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default PasswordResetConfirmPage;
