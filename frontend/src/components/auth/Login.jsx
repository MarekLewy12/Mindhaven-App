import React, { useState } from "react";
import { Form, Button, Spinner, Alert, InputGroup } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, KeyRound, Mail, Sparkles } from "lucide-react";
import AuthBenefitsDrawer from "./AuthBenefitsDrawer";
import PasswordResetModal from "./PasswordResetModal";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isBenefitsDrawerOpen, setBenefitsDrawerOpen] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const { loginUser, error, loading, refreshOnboardingStatus } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await loginUser(formData.email, formData.password);
    if (ok) {
      const completed = await refreshOnboardingStatus();
      if (completed === false) {
        navigate("/onboarding");
      } else {
        navigate("/dashboard");
      }
    }
  };

  return (
    <div className="auth-form-wrapper">
      <div className="text-center mb-5">
        <img
          src="/mindhaven_no_text.png"
          alt="Logo MindHaven"
          className="auth-logo"
        />
        <h2 className="mt-4 mb-2">Witaj z powrotem!</h2>
        <p className="text-muted">Zaloguj się, aby kontynuować swoją podróż.</p>
        <div className="d-md-none">
          <Button
            type="button"
            variant="outline-primary"
            size="sm"
            className="auth-benefits-toggle d-inline-flex align-items-center gap-2"
            onClick={() => setBenefitsDrawerOpen(true)}
            aria-controls="auth-benefits-drawer"
            aria-expanded={isBenefitsDrawerOpen}
          >
            <Sparkles size={16} />
            Zobacz korzyści MindHaven
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit} noValidate>
        <Form.Group className="mb-3" controlId="loginEmail">
          <Form.Label>Email</Form.Label>
          <InputGroup>
            <InputGroup.Text>
              <Mail size={18} />
            </InputGroup.Text>
            <Form.Control
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="twoj@email.com"
              required
            />
          </InputGroup>
        </Form.Group>

        <Form.Group controlId="loginPassword">
          <Form.Label>Hasło</Form.Label>
          <InputGroup>
            <InputGroup.Text>
              <KeyRound size={18} />
            </InputGroup.Text>
            <Form.Control
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              required
            />
            <Button
              type="button"
              variant="outline-secondary"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </Button>
          </InputGroup>
        </Form.Group>

        <div className="text-end mt-2 mb-4">
          <Button
            variant="link"
            className="small text-muted p-0"
            onClick={() => setShowResetModal(true)}
          >
            Nie pamiętasz hasła?
          </Button>
        </div>

        <Button type="submit" className="w-100 auth-button" disabled={loading}>
          {loading ? <Spinner size="sm" /> : "Zaloguj się"}
        </Button>

        <div className="text-center mt-4 text-muted">
          Nie masz jeszcze konta?{" "}
          <Button
            variant="link"
            className="p-0"
            onClick={() => navigate("/register")}
          >
            Zarejestruj się
          </Button>
        </div>
      </Form>
      <PasswordResetModal
        show={showResetModal}
        onHide={() => setShowResetModal(false)}
      />
      <AuthBenefitsDrawer
        open={isBenefitsDrawerOpen}
        onClose={() => setBenefitsDrawerOpen(false)}
        variant="login"
      />
    </div>
  );
};

export default Login;
