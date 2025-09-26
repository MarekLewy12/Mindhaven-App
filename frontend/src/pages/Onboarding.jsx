import React, { useEffect, useState } from "react";
import { Button, Modal, Alert, Spinner } from "react-bootstrap";
import { getPaths, selectPath } from "../api/onboarding";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import PathCard from "../components/PathCard";

const Onboarding = () => {
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { refreshOnboardingStatus, onboardingCompleted, profile } = useAuth();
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

  // bezpośrednio na panel powitalny zgodnie z odpowiedzią backendu.

  const openConfirm = (path) => {
    setSelected(path);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await selectPath(selected.id);
      await refreshOnboardingStatus();
      navigate(data?.next_route || "/welcome-panel", {
        replace: true,
        state: {
          pathCodeName: data?.selected_path_code || selected?.code_name || null,
          userName: profile?.display_name || profile?.username || null,
        },
      });
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        e?.response?.data?.non_field_errors?.[0] ||
        e?.response?.data ||
        "Nie udało się zapisać wyboru.";
      setError(typeof msg === "string" ? msg : "Nie udało się zapisać wyboru.");
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <section
      id="onboarding"
      className="py-5 position-relative overflow-hidden section-paths onboarding-section"
    >
      <div className="container onboarding-container">
        <div className="text-center mb-5">
          <div className="badge bg-primary-soft text-primary mb-3 px-3 py-2 rounded-pill">
            🎯 Onboarding
          </div>
          <h2 className="display-5 fw-bold mb-3">
            Wybierz swoją ścieżkę rozwoju
          </h2>
          <p
            className="lead text-muted fs-6 mx-auto"
            style={{ maxWidth: "700px" }}
          >
            To pomoże mi dopasować narzędzia i motywację do Twoich potrzeb.
            Potwierdź wybór, aby zakończyć onboarding.
          </p>
        </div>

        {error && (
          <div className="mb-3">
            <Alert variant="danger">{error}</Alert>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" />
          </div>
        ) : (
          <div className="row g-4 mb-5">
            {paths.map((path) => {
              return (
                <div key={path.id} className="col-lg-4 col-md-6">
                  <PathCard
                    icon={path.icon}
                    title={path.display_name}
                    subtitle={path.subtitle}
                    description={path.description}
                    features={path.features}
                    idealFor={path.ideal_for}
                    color={path.color_theme}
                    bgGradient={path.bg_gradient}
                    buttonText="Wybierz tę ścieżkę"
                    onButtonClick={() => openConfirm(path)}
                  />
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
          Czy na pewno chcesz wybrać: <strong>{selected?.display_name}</strong>?
          Tego wyboru nie można później zmienić.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setConfirmOpen(false)}
            disabled={submitting}
          >
            Anuluj
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? <Spinner size="sm" /> : "Potwierdź wybór"}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  );
};

export default Onboarding;
