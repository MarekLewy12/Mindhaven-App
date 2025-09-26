import React, { useEffect, useState } from "react";
import { Form, Button, Spinner, Alert, InputGroup } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, KeyRound, Mail, User, Sparkles } from "lucide-react";
import AuthBenefitsDrawer from "./AuthBenefitsDrawer";
import axiosInstance from "../../api/axiosInstance";

const PasswordStrengthMeter = ({ password }) => {
  const getStrength = () => {
    let score = 0;
    if (!password || password.length < 8) return 0;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };
  const strength = getStrength();
  const labels = ["Słabe", "Średnie", "Dobre", "Silne"];
  const colors = ["#dc3545", "#fd7e14", "#ffc107", "#28a745"];
  return (
    <>
      <div className="password-strength-meter mt-2">
        <div
          className="strength-bar"
          style={{
            width: `${(strength / 4) * 100}%`,
            backgroundColor: colors[strength - 1] || "#e9ecef",
          }}
        />
      </div>
      {password && (
        <small
          className="d-block text-end"
          style={{ color: colors[strength - 1] }}
        >
          {labels[strength - 1]}
        </small>
      )}
    </>
  );
};

const Register = () => {
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    consent: false,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const {
    registerUser,
    error: apiError,
    loading,
    refreshOnboardingStatus,
  } = useAuth();
  const navigate = useNavigate();
  const [avatars, setAvatars] = useState([]);
  const [avatarsLoading, setAvatarsLoading] = useState(false);
  const [avatarsError, setAvatarsError] = useState(null);
  const [isBenefitsDrawerOpen, setBenefitsDrawerOpen] = useState(false);
  const [selectedAvatarId, setSelectedAvatarId] = useState(null);
  const selectedAvatarLabel = selectedAvatarId
    ? avatars.find((a) => a.id === selectedAvatarId)?.label ||
      `Awatar ${selectedAvatarId}`
    : null;

  useEffect(() => {
    const fetchAvatars = async () => {
      setAvatarsLoading(true);
      setAvatarsError(null);
      try {
        const { data } = await axiosInstance.get("/avatars/");
        setAvatars(Array.isArray(data) ? data : []);
      } catch (e) {
        setAvatarsError("Nie udało się pobrać listy awatarów.");
        setAvatars([]);
      } finally {
        setAvatarsLoading(false);
      }
    };
    fetchAvatars();
  }, []);

  const handleInputChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.username.trim())
      newErrors.username = "Podaj nazwę użytkownika.";
    if (!formData.email.trim()) newErrors.email = "Podaj adres email.";
    if (formData.password.length < 8)
      newErrors.password = "Hasło musi mieć co najmniej 8 znaków.";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Hasła nie są takie same.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = await registerUser(
      formData.email,
      formData.username,
      formData.password,
      formData.consent,
      selectedAvatarId
    );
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
      <div className="text-center mb-4">
        <img
          src="/mindhaven_no_text.png"
          alt="Logo MindHaven"
          className="auth-logo"
        />
        <h2 className="mt-4 mb-2">Utwórz nowe konto</h2>
        <p className="text-muted">
          Dołącz już dziś i zacznij budować swoją odporność psychiczną.{" "}
          <strong>To nic nie kosztuje!</strong>
        </p>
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

      {apiError && <Alert variant="danger">{apiError}</Alert>}

      {avatarsError && <Alert variant="warning">{avatarsError}</Alert>}

      <Form onSubmit={handleSubmit} noValidate>
        <Form.Group className="mb-3" controlId="regUsername">
          <Form.Label>Nazwa użytkownika</Form.Label>
          <InputGroup>
            <InputGroup.Text>
              <User size={18} />
            </InputGroup.Text>
            <Form.Control
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Twoja nazwa"
              required
              isInvalid={!!errors.username}
            />
            <Form.Control.Feedback type="invalid">
              {errors.username}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3" controlId="regEmail">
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
              isInvalid={!!errors.email}
            />
            <Form.Control.Feedback type="invalid">
              {errors.email}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-3" controlId="regAvatar">
          <Form.Label>Wybierz awatar (opcjonalnie)</Form.Label>
          <div className="d-flex flex-wrap gap-3">
            {avatarsLoading && <Spinner size="sm" />}
            {!avatarsLoading &&
              avatars.length > 0 &&
              avatars.map((a) => {
                const isSelected = selectedAvatarId === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() =>
                      setSelectedAvatarId((prev) =>
                        prev === a.id ? null : a.id
                      )
                    }
                    className={`p-1 bg-transparent border-0`}
                    aria-pressed={isSelected}
                    aria-label={`${isSelected ? "Odznacz" : "Wybierz"} awatar: ${a.label || a.id}`}
                    title={a.label || `Awatar ${a.id}`}
                  >
                    <img
                      src={a.url}
                      alt={a.label || `Awatar ${a.id}`}
                      className="rounded-circle"
                      style={{
                        width: 64,
                        height: 64,
                        objectFit: "cover",
                        border: isSelected
                          ? "3px solid #0d6efd"
                          : "2px solid #f7e844ff",
                        boxShadow: isSelected
                          ? "0 0 0 2px rgba(13,110,253,.25)"
                          : "none",
                      }}
                    />
                  </button>
                );
              })}
          </div>
          {selectedAvatarLabel && (
            <small className="text-muted d-block mt-2">
              Wybrano awatar: {selectedAvatarLabel}
            </small>
          )}
        </Form.Group>

        <Form.Group className="mb-3" controlId="regPassword">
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
              placeholder="Minimum 8 znaków"
              required
              isInvalid={!!errors.password}
            />
            <Button
              type="button"
              variant="outline-secondary"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </Button>
            <Form.Control.Feedback type="invalid">
              {errors.password}
            </Form.Control.Feedback>
          </InputGroup>
          <PasswordStrengthMeter password={formData.password} />
        </Form.Group>

        <Form.Group className="mb-3" controlId="regConfirmPassword">
          <Form.Label>Potwierdź hasło</Form.Label>
          <InputGroup>
            <InputGroup.Text>
              <KeyRound size={18} />
            </InputGroup.Text>
            <Form.Control
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Powtórz hasło"
              required
              isInvalid={!!errors.confirmPassword}
            />
            <Form.Control.Feedback type="invalid">
              {errors.confirmPassword}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>

        <Form.Group className="mb-4">
          <Form.Check
            type="checkbox"
            name="consent"
            checked={formData.consent}
            onChange={handleInputChange}
            isInvalid={!!errors.consent}
            label={
              <span>
                Zgadzam się na <strong>anonimowe</strong> przetwarzanie moich
                danych w ramach badania do pracy inżynierskiej twórcy. 🩷
              </span>
            }
            // zgoda jest opcjonalna; brak required
          />
          {errors.consent && (
            <div className="invalid-feedback d-block">{errors.consent}</div>
          )}
        </Form.Group>

        <Button type="submit" className="w-100 auth-button" disabled={loading}>
          {loading ? <Spinner size="sm" /> : "Utwórz konto"}
        </Button>

        <div className="text-center mt-4 text-muted">
          Masz już konto?{" "}
          <Button
            variant="link"
            className="p-0"
            onClick={() => navigate("/login")}
          >
            Zaloguj się
          </Button>
        </div>
      </Form>
      <AuthBenefitsDrawer
        open={isBenefitsDrawerOpen}
        onClose={() => setBenefitsDrawerOpen(false)}
        variant="register"
      />
    </div>
  );
};

export default Register;
