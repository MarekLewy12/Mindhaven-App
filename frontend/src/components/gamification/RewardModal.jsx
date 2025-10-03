import React, { useEffect, useState, useMemo } from "react";
import { Modal, Button, ProgressBar, Spinner, Badge } from "react-bootstrap";
import { Trophy, Star, BookOpen } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import { BADGE_PLACEHOLDER_SRC } from "../../utils/badgeAssets";

const RewardModal = ({
  show,
  onClose,
  xpBreakdown = { base: 10, bonus: 0 },
}) => {
  const { variantType } = useAuth();
  const [loading, setLoading] = useState(false);
  const [gamification, setGamification] = useState(null);
  const [xpCount, setXpCount] = useState(0);

  useEffect(() => {
    if (!show) return;
    let mounted = true;
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.get("/dashboard/");
        if (mounted) setGamification(data?.gamification || null);
      } catch (e) {
        // pomijamy błąd, modal i tak zadziała w trybie tekstowym
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchDashboard();
    // animacja naliczania XP
    setXpCount(0);
    const total = xpBreakdown.base + (xpBreakdown.bonus || 0);
    const duration = 600; // ms
    const steps = Math.max(20, Math.min(80, total));
    const stepTime = Math.max(10, Math.floor(duration / steps));
    let current = 0;
    const timer = setInterval(() => {
      current += Math.ceil(total / steps);
      if (current >= total) {
        current = total;
        clearInterval(timer);
      }
      setXpCount(current);
    }, stepTime);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [show]);

  const xpTotal = useMemo(
    () => xpBreakdown.base + (xpBreakdown.bonus || 0),
    [xpBreakdown]
  );

  const renderPointsVariant = () => {
    const levelName = gamification?.level_name;
    const xpCurrent = gamification?.xp_current ?? 0;
    const xpForCurrent = gamification?.xp_for_current_level ?? 0;
    const xpForNext = gamification?.xp_for_next_level ?? Math.max(xpCurrent, 1);
    const span = Math.max(xpForNext - xpForCurrent, 1);
    const progress = Math.min(
      100,
      Math.max(0, Math.round(((xpCurrent - xpForCurrent) / span) * 100))
    );

    return (
      <>
        <div className="d-flex align-items-center mb-2">
          <Trophy className="me-2" />
          <h5 className="mb-0">Świetna robota! Zdobywasz</h5>
        </div>
        <div className="mb-2">
          <Badge bg="success" className="fs-6">
            +{xpCount} XP
          </Badge>
          <span className="ms-2 text-muted small">
            ({xpBreakdown.base} bazowe
            {xpBreakdown?.bonus ? ` + ${xpBreakdown.bonus} bonus` : ""})
          </span>
        </div>
        <div className="mb-1 small text-muted">
          {levelName ? `Obecny poziom: ${levelName}` : "Postęp"}
        </div>
        <ProgressBar
          now={progress}
          label={`${progress}%`}
          animated
          style={{ height: 12 }}
        />
      </>
    );
  };

  const renderBadgesVariant = () => {
    const latestBadge = gamification?.recent_badges?.[0] || null;
    const badgeIcon = latestBadge?.icon_url || BADGE_PLACEHOLDER_SRC;
    return (
      <>
        <div className="d-flex align-items-center mb-2">
          <Star className="me-2" />
          <h5 className="mb-0">Dziękujemy za Twój wpis!</h5>
        </div>
        {latestBadge ? (
          <div className="d-flex align-items-center">
            <img
              src={badgeIcon}
              alt={latestBadge.name}
              width={40}
              height={40}
              className="me-2"
            />
            <div>
              <div className="fw-semibold">
                Najnowsza odznaka: {latestBadge.name}
              </div>
              <div className="text-muted small">
                Jesteś coraz bliżej kolejnych osiągnięć!
              </div>
            </div>
          </div>
        ) : (
          <p className="mb-0 text-muted">
            Jesteś o krok bliżej do kolejnej odznaki. Kontynuuj serię wpisów, a
            wkrótce ją zdobędziesz!
          </p>
        )}
      </>
    );
  };

  const renderNarrativeVariant = () => (
    <>
      <div className="d-flex align-items-center mb-2">
        <BookOpen className="me-2" />
        <h5 className="mb-0">Twoja historia się rozwija…</h5>
      </div>
      <p className="mb-0 text-muted">
        Każdy wpis to kolejny krok w Twojej podróży.{" "}
        {gamification?.story_progress?.current_chapter?.title
          ? `Obecny rozdział: ${gamification.story_progress.current_chapter.title}`
          : "Dziękujemy."}
      </p>
    </>
  );

  const content = () => {
    switch (variantType) {
      case "POINTS_AND_LEVELS":
        return renderPointsVariant();
      case "BADGES_AND_ACHIEVEMENTS":
        return renderBadgesVariant();
      case "NARRATIVE_JOURNEY":
        return renderNarrativeVariant();
      default:
        return renderPointsVariant();
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Gratulacje!</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="d-flex align-items-center gap-2">
            <Spinner animation="border" size="sm" /> Ładowanie danych nagrody…
          </div>
        ) : (
          content()
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose}>
          Wróć do wpisu
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            onClose?.();
            window.location.href = "/dashboard";
          }}
        >
          Przejdź do panelu
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default RewardModal;
