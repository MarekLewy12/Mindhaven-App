import React, { useEffect, useMemo, useState } from "react";
import { Card, Button, Form, Spinner, Badge } from "react-bootstrap";
import { useOutletContext } from "react-router-dom";
import {
  Trophy,
  Star,
  Trash2,
  Pin,
  Sparkles,
  BookmarkCheck,
  NotebookPen,
  Footprints,
  Wand2,
  CalendarDays,
} from "lucide-react";
import {
  listSuccessVaultEntries,
  addSuccessVaultEntry,
  favoriteSuccessEntry,
  unfavoriteSuccessEntry,
  deleteSuccessEntry,
} from "../api/aiJournalService";
import { useNotification } from "../context/NotificationContext";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const SOURCE_META = {
  MANUAL: {
    label: "Dodano ręcznie",
    icon: NotebookPen,
    accent: "#6366f1",
  },
  NAVIGATOR_SPOKOJU: {
    label: "Navigator Spokoju",
    icon: Sparkles,
    accent: "#0ea5e9",
  },
  SKARBIEC_DOWODOW: {
    label: "Skarbiec Dowodów",
    icon: BookmarkCheck,
    accent: "#0ea5e9",
  },
  TRANSFORMATOR_ZMARTWIEN: {
    label: "Transformator Zmartwień",
    icon: Wand2,
    accent: "#ec4899",
  },
  GENERATOR_PERSPEKTYW: {
    label: "Generator Perspektyw",
    icon: Sparkles,
    accent: "#d946ef",
  },
  GENERATOR_KROKOW: {
    label: "Generator Małych Kroków",
    icon: Footprints,
    accent: "#f97316",
  },
  TRENER_PEWNOSCI: {
    label: "Trener Pewności",
    icon: BookmarkCheck,
    accent: "#6366f1",
  },
  KULTYWATOR_NADZIEI: {
    label: "Kultywator Nadziei",
    icon: Sparkles,
    accent: "#f59e0b",
  },
  PATH_CHAT: {
    label: "Rozmowa na ścieżce",
    icon: Sparkles,
    accent: "#a855f7",
  },
  DEFAULT: {
    label: "Inne źródło",
    icon: Trophy,
    accent: "#10b981",
  },
};

const PLACEHOLDER_PROMPTS = [
  "Z czego jesteś dziś dumny/a?",
  "Jaki mały krok naprzód udało Ci się zrobić?",
  "Opisz moment, w którym poczułeś/aś swoją siłę.",
  "Co dziś wywołało u Ciebie uśmiech?",
];

const SuccessVaultPage = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const { refetchDashboardDataSilent } = useOutletContext() || {};
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formValue, setFormValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toggling, setToggling] = useState({});
  const [removing, setRemoving] = useState({});
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [placeholderActive, setPlaceholderActive] = useState(true);
  const [celebrating, setCelebrating] = useState(false);

  const variantType = user?.gamification_variant || null;

  const refreshDashboard = () => {
    if (typeof refetchDashboardDataSilent === "function") {
      refetchDashboardDataSilent();
    }
  };

  useEffect(() => {
    let mounted = true;
    async function fetchEntries() {
      try {
        const data = await listSuccessVaultEntries();
        if (mounted) setEntries(Array.isArray(data) ? data : []);
      } catch (e) {
        addNotification(
          "Nie udało się pobrać Sejfu Sukcesów. Spróbuj ponownie.",
          "error"
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchEntries();
    return () => {
      mounted = false;
    };
  }, [addNotification]);

  useEffect(() => {
    if (formValue) {
      setPlaceholderActive(false);
      return undefined;
    }
    setPlaceholderActive(true);
    let fadeTimeout;
    const id = setInterval(() => {
      setPlaceholderActive(false);
      fadeTimeout = setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_PROMPTS.length);
        setPlaceholderActive(true);
      }, 250);
    }, 6000);
    return () => {
      clearInterval(id);
      clearTimeout(fadeTimeout);
    };
  }, [formValue]);

  const pinnedEntries = useMemo(
    () => entries.filter((entry) => entry.is_favorite),
    [entries]
  );

  const derivedEntries = useMemo(() => {
    const sorted = [...entries].sort((a, b) => {
      const lhs = new Date(a.created_at).getTime();
      const rhs = new Date(b.created_at).getTime();
      return rhs - lhs;
    });

    return sorted.filter((entry) => !entry.is_favorite);
  }, [entries]);

  const groupedEntries = useMemo(() => {
    const groups = new Map();
    derivedEntries.forEach((entry) => {
      const date = new Date(entry.created_at);
      const key = date.toLocaleDateString("pl-PL", {
        year: "numeric",
        month: "long",
      });
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(entry);
    });
    return groups;
  }, [derivedEntries]);

  const totalCount = entries.length;

  const handleAddEntry = async (event) => {
    event.preventDefault();
    const trimmed = formValue.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      const created = await addSuccessVaultEntry(trimmed);
      setEntries((prev) => [created, ...prev]);
      setFormValue("");

      // Notyfikacja dostosowana do wariantu grywalizacji
      if (variantType === "POINTS_AND_LEVELS") {
        addNotification("Sukces dodany do Sejfu! +10 XP 🎉", "success");
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification(
          "Sukces dodany do Sejfu! Sprawdź swoje odznaki 🎉",
          "success"
        );
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification(
          "Sukces dodany do Sejfu! Twoja historia się rozwija 🎉",
          "success"
        );
      } else {
        addNotification("Sukces dodany do Sejfu! 🎉", "success");
      }

      setCelebrating(true);
      setTimeout(() => setCelebrating(false), 1500);

      // Odśwież sidebar po otrzymaniu nagrody
      refreshDashboard();
    } catch (e) {
      addNotification("Nie udało się dodać sukcesu.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFavorite = async (entry) => {
    const { id, is_favorite } = entry;
    setToggling((prev) => ({ ...prev, [id]: true }));
    try {
      const updated = is_favorite
        ? await unfavoriteSuccessEntry(id)
        : await favoriteSuccessEntry(id);
      setEntries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
      );
      addNotification(
        is_favorite ? "Usunięto z ulubionych." : "Dodano do ulubionych!",
        "success"
      );
    } catch (e) {
      addNotification("Nie udało się zaktualizować wpisu.", "error");
    } finally {
      setToggling((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDelete = async (entry) => {
    if (!window.confirm("Na pewno usunąć ten zapis?")) return;
    const { id } = entry;
    setRemoving((prev) => ({ ...prev, [id]: true }));
    try {
      await deleteSuccessEntry(id);
      setEntries((prev) => prev.filter((item) => item.id !== id));
      addNotification("Usunięto sukces z Sejfu.", "success");
    } catch (e) {
      addNotification("Nie udało się usunąć wpisu.", "error");
    } finally {
      setRemoving((prev) => ({ ...prev, [id]: false }));
    }
  };

  const parseSections = (summary) => {
    if (!summary) return { headline: "", sections: [] };
    const parts = summary.split("|").map((part) => part.trim());
    const sections = [];
    let headline = summary;

    parts.forEach((part) => {
      const [label, ...rest] = part.split(":");
      if (!rest.length) return;
      const value = rest.join(":").trim();
      if (!value) return;
      const normalized = label.trim().toLowerCase();
      if (normalized.includes("wejście")) headline = value;
      else if (normalized.includes("afirmacja"))
        sections.push({ type: "affirmation", value });
      else if (normalized.includes("mikro"))
        sections.push({ type: "micro", value });
      else if (normalized.includes("pytanie"))
        sections.push({ type: "question", value });
      else sections.push({ type: "note", value: part.trim() });
    });

    if (sections.length === 0) {
      headline = summary;
    }

    return { headline, sections };
  };

  const resolveSourceKey = (entry, headline) => {
    if (entry.source_tool && entry.source_tool !== "MANUAL") {
      return entry.source_tool;
    }
    const text = `${headline} ${entry.summary}`.toLowerCase();
    if (text.includes("navigator spokoju")) return "NAVIGATOR_SPOKOJU";
    if (text.includes("trener pewnosci") || text.includes("trener pewności"))
      return "TRENER_PEWNOSCI";
    if (text.includes("kultywator nadziei")) return "KULTYWATOR_NADZIEI";
    if (text.includes("skarbiec dowod")) return "SKARBIEC_DOWODOW";
    if (text.includes("transformator")) return "TRANSFORMATOR_ZMARTWIEN";
    if (text.includes("generator perspektyw")) return "GENERATOR_PERSPEKTYW";
    if (text.includes("generator małych krok")) return "GENERATOR_KROKOW";
    return entry.source_tool || "MANUAL";
  };

  const renderSectionBlock = (section, index) => {
    const iconMap = {
      affirmation: {
        icon: Sparkles,
        label: "Afirmacja",
        className: "section-affirmation",
      },
      micro: {
        icon: Footprints,
        label: "Mikro-krok",
        className: "section-micro",
      },
      question: {
        icon: NotebookPen,
        label: "Pytanie do refleksji",
        className: "section-question",
      },
      note: {
        icon: BookmarkCheck,
        label: "Notatka",
        className: "section-note",
      },
    };

    const meta = iconMap[section.type] || iconMap.note;
    const Icon = meta.icon;
    return (
      <div
        key={`${meta.label}-${index}`}
        className={`success-section ${meta.className}`}
      >
        <div className="section-header">
          <Icon size={16} /> <span>{meta.label}</span>
        </div>
        <p>{section.value}</p>
      </div>
    );
  };

  const renderEntryCard = (entry) => {
    const { id, summary, created_at, is_favorite, memory_type } = entry;
    const createdDate = created_at
      ? new Date(created_at).toLocaleString("pl-PL", {
          day: "2-digit",
          month: "long",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

    const { headline, sections } = parseSections(summary);
    const resolvedSource = resolveSourceKey(entry, headline);
    const meta = SOURCE_META[resolvedSource] || SOURCE_META.DEFAULT;
    const Icon = meta.icon || SOURCE_META.DEFAULT.icon;

    return (
      <Card key={id} className="success-entry-card">
        <Card.Body>
          <div className="success-entry-header">
            <div className="d-flex align-items-start gap-3">
              <div
                className="success-entry-icon"
                style={{
                  color: meta.accent,
                }}
                aria-hidden
              >
                <Icon size={18} />
              </div>
              <div>
                <h6 className="mb-1">{headline || summary}</h6>
                <div className="entry-meta text-muted small">
                  {createdDate && (
                    <span>
                      <CalendarDays size={12} className="me-1" />
                      {createdDate}
                    </span>
                  )}
                  <span>• {meta.label}</span>
                  <span>• Typ: {memory_type}</span>
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Button
                variant={is_favorite ? "warning" : "outline-secondary"}
                size="sm"
                onClick={() => handleToggleFavorite(entry)}
                disabled={toggling[id]}
              >
                {toggling[id] ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  <>
                    <Pin size={16} className="me-1" />
                    {is_favorite ? "Odepnij" : "Przypnij"}
                  </>
                )}
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => handleDelete(entry)}
                disabled={removing[id]}
              >
                {removing[id] ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  <>
                    <Trash2 size={16} className="me-1" /> Usuń
                  </>
                )}
              </Button>
            </div>
          </div>

          {sections.length > 0 && (
            <div className="success-entry-sections mt-3">
              {sections.map((section, index) =>
                renderSectionBlock(section, index)
              )}
            </div>
          )}
        </Card.Body>
      </Card>
    );
  };

  const renderPinnedSlider = () => (
    <div className="pinned-slider">
      <div className="d-flex align-items-center gap-2 mb-3">
        <Star size={18} className="text-warning" />
        <h5 className="mb-0">Przypięte sukcesy</h5>
        <Badge bg="warning" text="dark">
          {pinnedEntries.length}
        </Badge>
      </div>
      <div className="pinned-track">
        {pinnedEntries.map((entry) => (
          <div key={entry.id} className="pinned-item">
            {renderEntryCard(entry)}
          </div>
        ))}
      </div>
    </div>
  );

  const renderEmptyState = () => (
    <Card className="shadow-sm border-0 empty-state-card">
      <Card.Body className="text-center py-5">
        <Trophy size={48} className="mb-3 text-success" />
        <h4>Zacznij budować swoją kolekcję sukcesów!</h4>
        <p className="text-muted">
          To tutaj zgromadzisz wszystkie Twoje osiągnięcia, dowody siły i
          momenty dumy. Zapisz swój pierwszy sukces, aby rozpocząć budowanie
          swojej wewnętrznej twierdzy.
        </p>
      </Card.Body>
    </Card>
  );

  // Określ dynamiczną klasę motywu na podstawie ścieżki użytkownika
  const themeClass = user?.path ? `theme-${user.path}` : "theme-default";

  const renderSuccessCount = (count) => {
    const getDowodyForm = (num) => {
      if (num === 1) return "dowód";
      if (
        num % 10 >= 2 &&
        num % 10 <= 4 &&
        (num % 100 < 10 || num % 100 >= 20)
      ) {
        return "dowody";
      }
      return "dowodów";
    };

    if (count === 0) {
      return (
        <div className="success-count text-muted small fw-semibold mt-3">
          Zacznij budować swoją kolekcję dowodów na własną siłę.
        </div>
      );
    }

    if (count === 1) {
      return (
        <div className="success-count text-muted small fw-semibold mt-3">
          Gratulacje! To Twój pierwszy dowód siły.
        </div>
      );
    }

    return (
      <div className="success-count text-muted small fw-semibold mt-3">
        Zgromadzono już {count} {getDowodyForm(count)} Twojej siły!
      </div>
    );
  };

  return (
    <div className={`tools-page ${themeClass} success-vault-page`}>
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <div className="tools-hero-header">
            <div className="tools-hero-icon">
              <span className="tools-hero-icon-inner">
                <Trophy size={24} />
              </span>
            </div>
            <h1 className="hero-full-title">Sejf Twoich Sukcesów</h1>
            <p className="hero-full-tagline">
              Twój sejf skrywa realne dowody sprawczości. Wracaj do nich zawsze,
              gdy potrzebujesz inspiracji.
            </p>
            <p className="tools-hero-description">
              Przypinaj najważniejsze zwycięstwa i korzystaj z nich, gdy pojawią
              się wątpliwości.
            </p>
          </div>
        </div>
      </section>

      <section className="tools-main-section">
        <Card className="border-0 mb-4 success-form-card">
          <Card.Body className="success-form-body">
            <div className="success-form-header">
              <div>
                <h2 className="mb-1">Dodaj nowy sukces</h2>
                <small className="text-muted">
                  Zapisz małe zwycięstwo, aby wrócić do niego w odpowiednim
                  momencie.
                </small>
              </div>
            </div>
            <Form onSubmit={handleAddEntry} className="success-form">
              {celebrating && <div className="success-confetti" aria-hidden />}
              <Form.Group
                controlId="successSummary"
                className="success-form-group"
              >
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                  placeholder=""
                  disabled={submitting}
                  className={`success-textarea ${placeholderActive ? "placeholder-on" : "placeholder-off"}`}
                />
                {!formValue && (
                  <span
                    className={`placeholder-hint ${placeholderActive ? "hint-on" : "hint-off"}`}
                  >
                    {PLACEHOLDER_PROMPTS[placeholderIndex]}
                  </span>
                )}
              </Form.Group>
              <div className="d-flex justify-content-end mt-3">
                <Button
                  type="submit"
                  variant="success"
                  disabled={submitting || !formValue.trim()}
                >
                  {submitting ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Zapisywanie...
                    </>
                  ) : (
                    "Dodaj do Sejfu"
                  )}
                </Button>
              </div>
            </Form>
            {renderSuccessCount(totalCount)}
          </Card.Body>
        </Card>

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <Spinner animation="border" />
          </div>
        ) : totalCount === 0 ? (
          <>{renderEmptyState()}</>
        ) : (
          <div className="success-vault-grid">
            {pinnedEntries.length > 0 && renderPinnedSlider()}

            {Array.from(groupedEntries.entries()).length === 0 ? (
              <Card className="shadow-sm border-0">
                <Card.Body className="text-center py-5">
                  <Sparkles size={36} className="text-muted mb-3" />
                  <h5>Nie znaleziono wpisów dla wybranych filtrów.</h5>
                  <p className="text-muted mb-0">
                    Zmień kryteria filtrowania lub dodaj nowy sukces.
                  </p>
                </Card.Body>
              </Card>
            ) : (
              Array.from(groupedEntries.entries()).map(
                ([month, monthEntries]) => (
                  <div key={month} className="monthly-group">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <CalendarDays size={18} className="text-success" />
                      <h5 className="mb-0 text-capitalize">{month}</h5>
                      <Badge bg="success">{monthEntries.length}</Badge>
                    </div>
                    <div className="success-grid">
                      {monthEntries.map((entry) => renderEntryCard(entry))}
                    </div>
                  </div>
                )
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default SuccessVaultPage;
