import React, { useState, useMemo, useEffect } from "react";
import { Button, Spinner, Alert, Card } from "react-bootstrap";
import { useOutletContext } from "react-router-dom";
import { Sparkles, RefreshCw, Heart, Award } from "lucide-react";
import {
  generateAffirmations,
  listSuccessVaultEntries,
} from "../api/aiJournalService";
import { useNotification } from "../context/NotificationContext";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const AffirmationGeneratorPage = () => {
  const { user, variantType } = useAuth();
  const { addNotification } = useNotification();
  const { refetchDashboardDataSilent } = useOutletContext() || {};
  const [affirmations, setAffirmations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successCount, setSuccessCount] = useState(0);
  const [checkingCount, setCheckingCount] = useState(true);

  const refreshDashboard = () => {
    if (typeof refetchDashboardDataSilent === "function") {
      refetchDashboardDataSilent();
    }
  };

  const themeClass = useMemo(() => {
    if (!user?.selected_path) return "";
    const pathMap = {
      CALM_OASIS: "theme-oaza_spokoju",
      CONFIDENT_STEP: "theme-pewny_krok",
      OPTIMISM_ART: "theme-sztuka_optymizmu",
    };
    return pathMap[user.selected_path] || "";
  }, [user?.selected_path]);

  // Personalizacja z imieniem użytkownika
  const userName = user?.first_name || user?.username;
  const heroTitle = userName
    ? `Twoje spersonalizowane afirmacje, ${userName}`
    : "Twoje spersonalizowane afirmacje";

  // Sprawdzanie liczby sukcesów przy ładowaniu
  useEffect(() => {
    const checkSuccessCount = async () => {
      try {
        const entries = await listSuccessVaultEntries();
        setSuccessCount(entries.length);
      } catch (err) {
        console.error("Błąd sprawdzania sukcesów:", err);
        setSuccessCount(0);
      } finally {
        setCheckingCount(false);
      }
    };

    checkSuccessCount();
  }, []);

  const hasEnoughSuccesses = successCount >= 3;

  const handleGenerateAffirmations = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await generateAffirmations();
      setAffirmations(response.afirmacje || []);

      // Powiadomienia dostosowane do systemu grywalizacji
      if (variantType === "POINTS_AND_LEVELS") {
        addNotification(
          `Wygenerowano afirmacje! +${response.xp_awarded || 15} XP`,
          "success"
        );
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification(
          "Wygenerowano afirmacje! Sprawdź swoje odznaki.",
          "success"
        );
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification(
          "Te słowa to Twoja osobista mantra, wykuta z Twoich doświadczeń.",
          "success"
        );
      } else {
        addNotification("Wygenerowano spersonalizowane afirmacje!", "success");
      }

      // Odśwież sidebar po otrzymaniu XP
      refreshDashboard();
    } catch (err) {
      const errorData = err.response?.data;
      const errorMsg =
        errorData?.detail || "Nie udało się wygenerować afirmacji.";

      if (
        errorData?.current_count !== undefined &&
        errorData?.required_count !== undefined
      ) {
        const friendlyMsg = `Potrzebujesz więcej sukcesów! (${errorData.current_count}/${errorData.required_count})`;
        addNotification(friendlyMsg, "warning");
      } else {
        addNotification(
          errorMsg.includes("co najmniej")
            ? "Potrzebujesz więcej sukcesów w Sejfie!"
            : errorMsg,
          "error"
        );
      }

      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const renderAffirmations = () => {
    if (affirmations.length === 0) return null;

    return (
      <div className="affirmations-grid">
        {affirmations.map((affirmation, index) => (
          <Card key={index} className="affirmation-card">
            <Card.Body>
              <div className="affirmation-icon">
                <Sparkles size={24} />
              </div>
              <p className="affirmation-text">{affirmation}</p>
            </Card.Body>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className={`tools-page ${themeClass} affirmation-generator-page`}>
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <div className="tools-hero-header">
            <div className="tools-hero-icon">
              <span className="tools-hero-icon-inner">
                <Sparkles size={24} />
              </span>
            </div>
            <h1 className="tools-hero-title">{heroTitle}</h1>
            <p className="tools-hero-description">
              Aplikacja stworzy unikalne afirmacje oparte na Twoich
              autentycznych doświadczeniach
            </p>
          </div>
        </div>
      </section>

      <section className="dashboard-tools-section">
        <div className="container-fluid">
          <div className="row justify-content-center">
            <div className="col-xl-8 col-lg-10">
              {/* Error Alert */}
              {error && (
                <Alert variant="warning" className="mb-4">
                  <div className="d-flex align-items-center">
                    <Heart size={20} className="me-2" />
                    <div>
                      <strong>Potrzebujesz więcej sukcesów!</strong>
                      <br />
                      {error}
                    </div>
                  </div>
                </Alert>
              )}

              {/* Stan braku wystarczających sukcesów */}
              {!checkingCount && !hasEnoughSuccesses && (
                <div className="text-center mt-5 mb-4">
                  <h5 className="mb-3">Zbierzmy najpierw Twoje skarby!</h5>
                  <p className="mb-2 text-muted">
                    Generator Afirmacji tworzy spersonalizowane słowa mocy na
                    podstawie Twoich autentycznych sukcesów. Masz obecnie{" "}
                    <strong>{successCount}</strong> sukcesów, a potrzebujesz co
                    najmniej <strong>3</strong>.
                  </p>
                  <p className="mb-4 text-muted">
                    Dodaj kilka wpisów do Sejfu Sukcesów lub ukończ sesję w
                    innym narzędziu, aby odblokować pełną moc tego generatora.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      (window.location.href = "/tools/success-vault")
                    }
                  >
                    <Award size={16} className="me-2" />
                    Przejdź do Sejfu Sukcesów
                  </Button>
                </div>
              )}

              {/* Sekcja wprowadzająca - ukryta gdy brak wystarczających sukcesów */}
              {hasEnoughSuccesses && (
                <div className="generator-intro mb-4 text-center">
                  <h3>Gotowy na słowa mocy?</h3>
                  <p className="text-muted">
                    Na podstawie Twoich sukcesów i osiągnięć aplikacja stworzy
                    unikalne afirmacje, które będą prawdziwie Twoje - nie
                    generyczne frazesy, ale słowa mocy oparte na Twoich
                    autentycznych doświadczeniach.
                  </p>
                </div>
              )}

              {/* Główny przycisk generowania */}
              {(checkingCount || hasEnoughSuccesses) && (
                <div className="text-center mb-4">
                  <Button
                    onClick={handleGenerateAffirmations}
                    disabled={loading || checkingCount || !hasEnoughSuccesses}
                    size="lg"
                    className="generator-main-button"
                  >
                    {loading ? (
                      <>
                        <Spinner
                          animation="border"
                          size="sm"
                          className="me-2"
                        />
                        Generuję afirmacje...
                      </>
                    ) : affirmations.length > 0 ? (
                      <>
                        <RefreshCw size={20} className="me-2" />
                        Wygeneruj nowe afirmacje
                      </>
                    ) : (
                      <>
                        <Sparkles size={20} className="me-2" />
                        Wygeneruj moje afirmacje na dziś
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* Sekcja z afirmacjami */}
              {renderAffirmations()}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AffirmationGeneratorPage;
