import React, { useEffect, useMemo, useState } from "react";
import { Card, Button, Form, Spinner, Badge } from "react-bootstrap";
import { useOutletContext } from "react-router-dom";
import {
  Footprints,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  CalendarDays,
  Target,
  Clock,
} from "lucide-react";
import {
  listActionPlans,
  createActionPlan,
  completeActionStep,
  deleteActionPlan,
} from "../api/aiJournalService";
import { useNotification } from "../context/NotificationContext";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const ActionPlanPage = () => {
  const { user, variantType } = useAuth();
  const { addNotification } = useNotification();
  const { refetchDashboardDataSilent } = useOutletContext() || {};
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formTitle, setFormTitle] = useState("");
  const [formGoal, setFormGoal] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState({});
  const [removing, setRemoving] = useState({});
  const [celebrating, setCelebrating] = useState(false);

  const refreshDashboard = () => {
    if (typeof refetchDashboardDataSilent === "function") {
      refetchDashboardDataSilent();
    }
  };

  useEffect(() => {
    let mounted = true;
    async function fetchPlans() {
      try {
        const data = await listActionPlans();
        if (mounted) setPlans(Array.isArray(data) ? data : []);
      } catch (e) {
        addNotification(
          "Nie udało się pobrać planów działania. Spróbuj ponownie.",
          "error"
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchPlans();
    return () => {
      mounted = false;
    };
  }, [addNotification]);

  const activePlans = useMemo(() => {
    return plans.filter((plan) => plan.status === "ACTIVE");
  }, [plans]);

  const totalSteps = useMemo(() => {
    return activePlans.reduce((sum, plan) => sum + plan.steps.length, 0);
  }, [activePlans]);

  const completedSteps = useMemo(() => {
    return activePlans.reduce(
      (sum, plan) => sum + plan.steps.filter((step) => step.is_done).length,
      0
    );
  }, [activePlans]);

  const handleCreatePlan = async (event) => {
    event.preventDefault();
    const trimmedTitle = formTitle.trim();
    const trimmedGoal = formGoal.trim();
    if (!trimmedTitle || !trimmedGoal) return;

    setSubmitting(true);
    try {
      const created = await createActionPlan(trimmedTitle, trimmedGoal);
      setPlans((prev) => [created, ...prev]);
      setFormTitle("");
      setFormGoal("");

      // Powiadomienia dostosowane do systemu grywalizacji
      if (variantType === "POINTS_AND_LEVELS") {
        addNotification("Stworzono plan działania! +10 XP", "success");
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification(
          "Stworzono plan działania! Sprawdź swoje odznaki.",
          "success"
        );
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification(
          "Stworzono plan działania! Twoja historia się rozwija.",
          "success"
        );
      } else {
        addNotification("Stworzono plan działania!", "success");
      }

      setCelebrating(true);
      setTimeout(() => setCelebrating(false), 1500);

      // Odśwież sidebar po otrzymaniu XP
      refreshDashboard();
    } catch (e) {
      addNotification("Nie udało się utworzyć planu działania.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteStep = async (plan, step) => {
    if (step.is_done) return;

    setCompleting((prev) => ({ ...prev, [step.id]: true }));
    try {
      const updated = await completeActionStep(plan.id, step.id);
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? updated : p)));

      // Powiadomienia dostosowane do systemu grywalizacji
      if (variantType === "POINTS_AND_LEVELS") {
        addNotification("Krok ukończony! +5 XP", "success");
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification("Krok ukończony! Sprawdź swoje odznaki.", "success");
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification("Krok ukończony! Twoja podróż trwa dalej.", "success");
      } else {
        addNotification("Krok ukończony!", "success");
      }

      // Odśwież sidebar po otrzymaniu XP
      refreshDashboard();
    } catch (e) {
      addNotification(
        "Nie udało się oznaczyć kroku jako ukończonego.",
        "error"
      );
    } finally {
      setCompleting((prev) => ({ ...prev, [step.id]: false }));
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Czy na pewno chcesz usunąć ten plan?")) return;

    setRemoving((prev) => ({ ...prev, [planId]: true }));
    try {
      await deleteActionPlan(planId);
      setPlans((prev) => prev.filter((p) => p.id !== planId));
      addNotification("Plan został usunięty.", "success");
    } catch (e) {
      addNotification("Nie udało się usunąć planu.", "error");
    } finally {
      setRemoving((prev) => ({ ...prev, [planId]: false }));
    }
  };

  const renderPlanCard = (plan) => {
    const completedCount = plan.steps.filter((step) => step.is_done).length;
    const totalCount = plan.steps.length;
    const progressPercent =
      totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
    const isCompleted = completedCount === totalCount && totalCount > 0;

    return (
      <Card key={plan.id} className="action-plan-card border-0 mb-3">
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div className="flex-grow-1">
              <h5 className="mb-1 fw-bold">{plan.title}</h5>
              <p className="text-muted mb-2 small">{plan.goal}</p>
              <div className="completion-stats">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <Target size={16} className="text-primary" />
                  <span className="small">
                    {completedCount} / {totalCount} kroków ukończonych
                  </span>
                  {isCompleted && (
                    <Badge bg="success" className="ms-2">
                      <CheckCircle2 size={12} className="me-1" />
                      Ukończony
                    </Badge>
                  )}
                </div>
                <div className="progress" style={{ height: "6px" }}>
                  <div
                    className="progress-bar"
                    role="progressbar"
                    style={{ width: `${progressPercent}%` }}
                    aria-valuenow={progressPercent}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  ></div>
                </div>
              </div>
            </div>
            <div className="ms-3">
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => handleDeletePlan(plan.id)}
                disabled={removing[plan.id]}
                className="border-0"
              >
                {removing[plan.id] ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  <Trash2 size={16} />
                )}
              </Button>
            </div>
          </div>

          <div className="steps-list">
            {plan.steps.map((step, index) => (
              <div
                key={step.id}
                className="step-item d-flex align-items-center"
              >
                <Button
                  variant="link"
                  className={`step-checkbox ${step.is_done ? "step-completed" : ""}`}
                  onClick={() => handleCompleteStep(plan, step)}
                  disabled={completing[step.id] || step.is_done}
                >
                  {completing[step.id] ? (
                    <Spinner animation="border" size="sm" />
                  ) : step.is_done ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <Circle size={20} />
                  )}
                </Button>
                <span
                  className={`flex-grow-1 ${step.is_done ? "step-done-text" : ""}`}
                >
                  {step.content}
                </span>
                {step.is_done && (
                  <small className="text-muted">
                    <Clock size={12} className="me-1" />
                    {new Date(step.done_at).toLocaleDateString("pl-PL")}
                  </small>
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 d-flex align-items-center text-muted small">
            <CalendarDays size={14} className="me-1" />
            Utworzony {new Date(plan.created_at).toLocaleDateString("pl-PL")}
          </div>
        </Card.Body>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <Card className="shadow-sm border-0 empty-state-card">
      <Card.Body className="text-center py-5">
        <Footprints size={48} className="mb-3 text-warning" />
        <h4>Stwórz swój pierwszy plan działania!</h4>
        <p className="text-muted">
          Podziel większe cele na małe, wykonalne kroki. AI pomoże Ci stworzyć
          strukturalny plan, który zwalczy prokrastynację i buduje poczucie
          sprawczości.
        </p>
      </Card.Body>
    </Card>
  );

  // Określ dynamiczną klasę motywu na podstawie ścieżki użytkownika
  const themeClass = user?.path ? `theme-${user.path}` : "theme-default";

  const renderStepCount = (completed, total) => {
    if (total === 0) {
      return (
        <div className="step-count text-muted small fw-semibold mt-3">
          Stwórz pierwszy plan, aby rozpocząć swoją podróż do celu.
        </div>
      );
    }

    if (completed === total) {
      return (
        <div className="step-count text-success small fw-semibold mt-3">
          Gratulacje! Ukończyłeś wszystkie {total} kroków!
        </div>
      );
    }

    return (
      <div className="step-count text-muted small fw-semibold mt-3">
        {completed === 0
          ? `Rozpocznij swój plan! (0 z ${total} kroków)`
          : `Ukończono ${completed} z ${total} kroków. Świetna robota!`}
      </div>
    );
  };

  return (
    <div className={`tools-page ${themeClass} action-plan-page`}>
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <div className="tools-hero-header">
            <div className="tools-hero-icon">
              <span className="tools-hero-icon-inner">
                <Footprints size={24} />
              </span>
            </div>
            <h1 className="hero-full-title">Generator Małych Kroków</h1>
            <p className="hero-full-tagline">
              Rozbij większe cele na małe, wykonalne kroki, które prowadzą do
              sukcesu.
            </p>
            <p className="tools-hero-description">
              AI pomoże Ci stworzyć strukturalny plan działania, który zwalczy
              prokrastynację i buduje trwałe poczucie sprawczości.
            </p>
          </div>
        </div>
      </section>

      <section className="tools-main-section">
        <Card className="border-0 mb-4 action-form-card">
          <Card.Body className="action-form-body">
            <div className="action-form-header">
              <div>
                <h2 className="mb-1">Stwórz nowy plan działania</h2>
                <small className="text-muted">
                  Opisz swój cel, a AI wygeneruje konkretne kroki do jego
                  realizacji.
                </small>
              </div>
            </div>
            <Form onSubmit={handleCreatePlan} className="action-form">
              {celebrating && <div className="success-confetti" aria-hidden />}

              <Form.Group controlId="planTitle" className="mb-3">
                <Form.Label className="fw-semibold">Tytuł planu</Form.Label>
                <Form.Control
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="np. Mój plan na więcej spokoju"
                  disabled={submitting}
                  className="action-input"
                />
              </Form.Group>

              <Form.Group controlId="planGoal" className="action-form-group">
                <Form.Label className="fw-semibold">Opisz swój cel</Form.Label>
                <div className="position-relative">
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={formGoal}
                    onChange={(e) => setFormGoal(e.target.value)}
                    placeholder="Opisz swój cel dokładnie..."
                    disabled={submitting}
                    className="action-textarea"
                  />
                </div>
              </Form.Group>

              <div className="d-flex justify-content-end mt-3">
                <Button
                  type="submit"
                  disabled={submitting || !formTitle.trim() || !formGoal.trim()}
                  className="d-flex align-items-center gap-2 primary-button"
                >
                  {submitting ? (
                    <>
                      <Spinner animation="border" size="sm" />
                      Generuję kroki...
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Wygeneruj plan działania
                    </>
                  )}
                </Button>
              </div>
            </Form>
            {renderStepCount(completedSteps, totalSteps)}
          </Card.Body>
        </Card>

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <Spinner animation="border" />
          </div>
        ) : activePlans.length === 0 ? (
          <>{renderEmptyState()}</>
        ) : (
          <div className="plans-grid">
            {activePlans.map((plan) => renderPlanCard(plan))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ActionPlanPage;
