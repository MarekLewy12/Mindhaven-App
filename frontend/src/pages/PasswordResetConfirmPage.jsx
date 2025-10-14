import React, { useState } from "react";
import {
  Form,
  Button,
  Spinner,
  Alert,
  InputGroup,
} from "react-bootstrap";
import { KeyRound, Eye, EyeOff, CheckCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { confirmPasswordReset } from "../api/authService";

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
    <div className="password-reset-confirm-page d-flex justify-content-center align-items-center py-5">
      <div className="password-reset-confirm-card p-4 shadow-sm rounded w-100" style={{ maxWidth: 420 }}>
        <h2 className="mb-3 text-center">Ustaw nowe hasło</h2>
        <p className="text-muted text-center mb-4">
          Wprowadź nowe hasło, aby dokończyć proces resetowania.
        </p>

        {message ? (
          <Alert variant="success" className="d-flex align-items-center gap-2">
            <CheckCircle size={20} />
            <span>{message}</span>
          </Alert>
        ) : (
          <Form onSubmit={handleSubmit}>
            {error && <Alert variant="danger">{error}</Alert>}

            <Form.Group controlId="newPassword" className="mb-3">
              <Form.Label>Nowe hasło</Form.Label>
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
            </Form.Group>

            <Form.Group controlId="confirmNewPassword" className="mb-4">
              <Form.Label>Powtórz hasło</Form.Label>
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
              disabled={loading || !passwords.new_password1 || !passwords.new_password2}
            >
              {loading ? <Spinner size="sm" /> : "Zmień hasło"}
            </Button>
          </Form>
        )}
      </div>
    </div>
  );
};

export default PasswordResetConfirmPage;
