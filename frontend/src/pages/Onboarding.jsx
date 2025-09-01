import React, { useEffect, useState } from "react";
import { Button, Modal, Alert, Spinner } from "react-bootstrap";
import { getPaths, selectPath } from "../api/onboarding";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const PRESENTATION = {
  // Opcjonalne mapowanie na ikony/kolory dla znanych kodów
  gratitude: { icon: "🌿", color: "success", bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
  mindfulness: { icon: "🕺", color: "primary", bg: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
  "mood-quizzes": { icon: "☀️", color: "warning", bg: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
};

const Onboarding = () => {
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { refreshOnboardingStatus, onboardingCompleted } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Pobranie ścieżek
    const fetch = async () => {
      try {
        const { data } = await getPaths();
        setPaths(Array.isArray(data) ? data : []);
      } catch (e) {
        setError("Nie udało się pobrać listy ścieżek.");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    if (onboardingCompleted === true) {
      navigate("/dashboard", { replace: true });
    }
  }, [onboardingCompleted, navigate]);

  const openConfirm = (path) => {
    setSelected(path);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await selectPath(selected.id);
      await refreshOnboardingStatus();
      navigate("/dashboard");
    } catch (e) {
      const msg = e?.response?.data?.detail || e?.response?.data?.non_field_errors?.[0] || e?.response?.data || "Nie udało się zapisać wyboru.";
      setError(typeof msg === "string" ? msg : "Nie udało się zapisać wyboru.");
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  const cardFor = (p) => {
    const preset = PRESENTATION[p.code_name] || {};
    return {
      icon: preset.icon || "🎯",
      color: preset.color || "info",
      bg: preset.bg || "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      title: p.display_name,
      description: p.description,
    };
  };

  return (
    <section id="onboarding" className="py-5 position-relative overflow-hidden section-paths">
      <div className="container">
        <div className="text-center mb-5">
          <div className="badge bg-primary-soft text-primary mb-3 px-3 py-2 rounded-pill">🎯 Onboarding</div>
          <h2 className="display-5 fw-bold mb-3">Wybierz swoją ścieżkę rozwoju</h2>
          <p className="lead text-muted fs-6 mx-auto" style={{ maxWidth: "700px" }}>
            To pomoże mi dopasować narzędzia i motywację do Twoich potrzeb. Potwierdź wybór, aby zakończyć onboarding.
          </p>
        </div>

        {error && (
          <div className="mb-3">
            <Alert variant="danger">{error}</Alert>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5"><Spinner animation="border" /></div>
        ) : (
          <div className="row g-4 mb-5">
            {paths.map((p) => {
              const c = cardFor(p);
              return (
                <div key={p.id} className="col-lg-4 col-md-6">
                  <div className="card path-card h-100 border-0 position-relative overflow-hidden">
                    <div className="card-header text-white text-center py-4 position-relative" style={{ background: c.bg }}>
                      <div className="path-icon display-3 mb-2">{c.icon}</div>
                      <h4 className="fw-bold mb-1">{c.title}</h4>
                    </div>
                    <div className="card-body p-4 d-flex flex-column">
                      <div className="flex-grow-1">
                        <p className="text-muted mb-0">{c.description}</p>
                      </div>
                    </div>
                    <div className="card-footer bg-transparent border-0 p-4 pt-0">
                      <Button className={`w-100 rounded-pill fw-bold btn-${c.color}`} variant={c.color} onClick={() => openConfirm(p)}>
                        Wybierz tę ścieżkę
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal show={confirmOpen} onHide={() => setConfirmOpen(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Potwierdź wybór ścieżki</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Czy na pewno chcesz wybrać: <strong>{selected?.display_name}</strong>? Tego wyboru nie można później zmienić.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setConfirmOpen(false)} disabled={submitting}>
            Anuluj
          </Button>
          <Button variant="primary" onClick={handleConfirm} disabled={submitting}>
            {submitting ? <Spinner size="sm" /> : "Potwierdź wybór"}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  );
};

export default Onboarding;
