import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner, Alert } from "react-bootstrap";
import PathCard from "./PathCard";
import { getPaths } from "../api/onboarding";
import { useNotification } from "../context/NotificationContext";

const PathSelection = () => {
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalPath, setModalPath] = useState(null); // dane modala
  const { addNotification } = useNotification();

  useEffect(() => {
    const fetchPaths = async () => {
      try {
        const { data } = await getPaths();
        setPaths(Array.isArray(data) ? data : []);
      } catch (e) {
        const message =
          "Nie udało się załadować dostępnych ścieżek. Spróbuj odświeżyć stronę.";
        setError(message);
        addNotification(message, "error");
      } finally {
        setLoading(false);
      }
    };
    fetchPaths();
  }, [addNotification]);

  const openModal = (path) => setModalPath(path);
  const closeModal = () => setModalPath(null);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
        <p className="mt-3">Ładowanie ścieżek rozwoju...</p>
      </div>
    );
  }

  if (error) {
    return (
      <section className="py-5">
        <div className="container">
          <Alert variant="danger">{error}</Alert>
        </div>
      </section>
    );
  }

  return (
    <>
      <section
        id="path-selection"
        className="py-5 position-relative overflow-hidden section-paths"
      >
        <div className="container">
          <div className="text-center mb-5">
            <div className="badge bg-primary-soft text-primary mb-3 px-3 py-2 rounded-pill">
              🎯 Personalizacja
            </div>
            <h2 className="display-4 fw-bold mb-4">
              Wybierz swoją <span className="text-info">ścieżkę rozwoju</span>
            </h2>
            <p
              className="lead text-muted fs-5 mx-auto mb-3"
              style={{ maxWidth: "600px" }}
            >
              Każda ścieżka to inna droga – wybierz tę, która Cię przyciąga.
            </p>
            <p className="text-muted mx-auto" style={{ maxWidth: "800px" }}>
              Twój wybór ścieżki aktywuje unikalny zestaw narzędzi AI i
              mechanizmów grywalizacji. To fundament Twojego spersonalizowanego
              doświadczenia w MindHaven.
            </p>
          </div>

          <div className="row g-4 mb-5">
            {paths.map((path) => (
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
                  buttonText="Dowiedz się więcej"
                  onButtonClick={() => openModal(path)}
                />
              </div>
            ))}
          </div>

          {/* Benefits section */}
          <div className="benefits-container p-4 p-lg-5 mb-5">
            <div className="row align-items-center g-4 g-lg-5">
              <div className="col-lg-6">
                <h3 className="fw-bold mb-4">
                  💚 Dlaczego warto wybrać swój kierunek?
                </h3>
                <div className="benefits-list">
                  <div className="benefit-item d-flex mb-3">
                    <div className="benefit-icon me-3">
                      <i className="bi bi-person-check-fill text-primary fs-4"></i>
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">
                        Spersonalizowane doświadczenie
                      </h6>
                      <small className="text-muted">
                        Każda ścieżka ma unikalne mechanizmy motywacyjne
                        dopasowane do różnych osobowości
                      </small>
                    </div>
                  </div>
                  <div className="benefit-item d-flex mb-3">
                    <div className="benefit-icon me-3">
                      <i className="bi bi-graph-up text-success fs-4"></i>
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Lepsze rezultaty</h6>
                      <small className="text-muted">
                        Skupienie na wybranej metodzie pozwala na głębszy rozwój
                        i trwałe zmiany
                      </small>
                    </div>
                  </div>
                  <div className="benefit-item d-flex mb-3">
                    <div className="benefit-icon me-3">
                      <i className="bi bi-shield-check text-warning fs-4"></i>
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">Trwałe nawyki</h6>
                      <small className="text-muted">
                        Grywalizacja sprawia, że dbanie o zdrowie psychiczne
                        staje się przyjemne i naturalne
                      </small>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-6 text-center">
                <div
                  className="motivation-visual p-4 rounded-4 animate-float"
                  style={{
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    boxShadow: "0 20px 40px rgba(102, 126, 234, 0.3)",
                  }}
                >
                  <div className="text-white">
                    <h4 className="fw-bold mb-3">
                      💚 Każdy Twój krok jest ważny
                    </h4>
                    <p className="mb-4 opacity-90">
                      Zacznij budować odporność psychiczną już dziś. Każdy mały
                      krok przybliża Cię do lepszego samopoczucia i większej
                      pewności siebie.
                    </p>
                    <div className="row text-center">
                      <div className="col-4">
                        <div className="fw-bold fs-4">3</div>
                        <small>ścieżki</small>
                      </div>
                      <div className="col-4">
                        <div className="fw-bold fs-4">100%</div>
                        <small>anonimowo</small>
                      </div>
                      <div className="col-4">
                        <div className="fw-bold fs-4">💚</div>
                        <small>wspólnie</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Modal show={!!modalPath} onHide={closeModal} centered size="lg">
        {modalPath && (
          <>
            <Modal.Header
              closeButton
              style={{
                background: modalPath.bg_gradient,
                color: "white",
                border: 0,
              }}
            >
              <Modal.Title>
                <span className="me-2">{modalPath.icon}</span>{" "}
                {modalPath.display_name}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {/* Podejście i filozofia */}
              <h5 className="mb-2">Podejście i filozofia</h5>
              {modalPath.philosophy ? (
                <p className="text-muted">{modalPath.philosophy}</p>
              ) : (
                <p className="text-muted">Szczegóły filozofii będą wkrótce dostępne.</p>
              )}

              <hr />

              {/* Narzędzia na ścieżce */}
              <h6 className="mb-2">Twoje narzędzia na tej ścieżce</h6>
              {Array.isArray(modalPath.tools_in_path) && modalPath.tools_in_path.length > 0 ? (
                <ul className="mb-3">
                  {modalPath.tools_in_path.map((tool, idx) => (
                    <li key={idx}>
                      <strong>{tool?.name}</strong>
                      {tool?.desc ? (
                        <span className="text-muted"> — {tool.desc}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">Brak zdefiniowanych narzędzi dla tej ścieżki.</p>
              )}

              <hr />

              {/* Jak będzie wyglądać motywacja? */}
              <h6 className="mb-2">Jak będzie wyglądać motywacja?</h6>
              {modalPath.gamification_example ? (
                <p className="text-muted mb-0">{modalPath.gamification_example}</p>
              ) : (
                <p className="text-muted mb-0">Opis mechaniki motywacyjnej będzie wkrótce dostępny.</p>
              )}

              {/* Podsumowanie */}
              <div className="mt-4 p-3 rounded" style={{ background: "var(--bg-input)" }}>
                <strong>Idealna dla Ciebie, jeśli:</strong> {modalPath.ideal_for}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={closeModal}>
                Zamknij
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
};

export default PathSelection;
