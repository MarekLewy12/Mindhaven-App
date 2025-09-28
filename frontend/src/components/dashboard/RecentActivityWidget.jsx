import React from "react";
import { Card, ListGroup, Badge, Placeholder } from "react-bootstrap";
import {
  PenSquare,
  Award,
  BarChart3,
  Star,
  Wind,
  UserPlus,
  LogIn,
  LayoutDashboard,
  Activity,
  Sparkles,
  HeartHandshake,
  Smile,
  Trophy,
  Target,
  CheckCircle2,
  Bot,
  BookOpen,
  MessageSquarePlus,
  Hand,
} from "lucide-react";
import SectionHeader from "./SectionHeader";

const activityDetails = {
  // --- Użytkownik i System ---
  USER_REGISTERED: {
    icon: <UserPlus size={18} className="text-success" />,
    text: "Witaj w MindHaven! Konto zostało utworzone.",
  },
  FIRST_LOGIN_REWARDED: {
    icon: <LogIn size={18} className="text-info" />,
    text: "Nagroda za pierwsze logowanie!",
  },
  DASHBOARD_VISIT: {
    icon: <LayoutDashboard size={18} className="text-secondary" />,
    text: "Odwiedzono panel główny",
  },
  MOOD_CHECKIN_RECORDED: {
    icon: <Smile size={18} className="text-primary" />,
    text: "Zanotowano nastrój",
  },
  WELCOME_PANEL_VIEW: {
    icon: <Hand size={18} className="text-info" />,
    text: "Wyświetlono panel powitalny",
  },
  WELCOME_TOOL_CLICK: {
    icon: <Hand size={18} className="text-primary" />,
    text: "Rozpoczęto narzędzie z panelu powitalnego",
  },

  // --- Narzędzia AI i Czat ---
  AI_TOOL_SESSION_COMPLETED: {
    icon: <Wind size={18} className="text-info" />,
    text: "Ukończono ćwiczenie relaksacyjne",
  },
  AI_TOOL_ONE_SHOT_USED: {
    icon: <Sparkles size={18} className="text-primary" />,
    text: "Użyto szybkiego narzędzia AI",
  },
  PATH_CHAT_MESSAGE_SENT: {
    icon: <Bot size={18} className="text-secondary" />,
    text: "Wysłano wiadomość na czacie",
  },
  PATH_CHAT_SESSION_STARTED: {
    icon: <MessageSquarePlus size={18} className="text-primary" />,
    text: "Rozpoczęto nową sesję rozmowy",
  },
  PATH_CHAT_SESSION_ENDED: {
    icon: <CheckCircle2 size={18} className="text-success" />,
    text: "Zakończono sesję rozmowy",
  },
  PATH_CHAT_SESSION_MARKED_FOR_DISTILLATION: {
    icon: <Sparkles size={18} className="text-info" />,
    text: "Sesja wysłana do podsumowania",
  },
  PATH_CHAT_SESSION_DISTILLED: {
    icon: <Sparkles size={18} className="text-success" />,
    text: "Rozmowa została podsumowana",
  },
  PATH_CHAT_SESSION_AUTO_CLOSED: {
    icon: <CheckCircle2 size={18} className="text-warning" />,
    text: "Sesja zamknięta automatycznie",
  },
  MEMORY_FRAGMENT_CREATED: {
    icon: <Star size={18} className="text-info" />,
    text: "Utworzono fragment pamięci",
  },

  // --- Dziennik Wdzięczności ---
  GRATITUDE_JOURNAL_ENTRY_CREATED: {
    icon: <HeartHandshake size={18} className="text-danger" />,
    text: "Dodano wpis w Dzienniku Wdzięczności",
  },
  GRATITUDE_JOURNAL_ANSWER_RECORDED: {
    icon: <MessageSquarePlus size={18} className="text-danger" />,
    text: "Odpowiedziano na pytanie w dzienniku",
  },

  // --- Sejf Sukcesów ---
  SUCCESS_VAULT_MANUAL_ADDED: {
    icon: <Trophy size={18} className="text-warning" />,
    text: "Dodano sukces do Sejfu",
  },
  SUCCESS_VAULT_ACHIEVEMENT_RECORDED: {
    icon: <Trophy size={18} className="text-warning" />,
    text: "Osiągnięcie dodane do Sejfu",
  },
  SUCCESS_VAULT_FAVORITED: {
    icon: <Star size={18} className="text-warning" />,
    text: "Oznaczono sukces jako ulubiony",
  },

  // --- Generator Afirmacji ---
  AFFIRMATIONS_GENERATED: {
    icon: <Sparkles size={18} className="text-info" />,
    text: "Wygenerowano nowe afirmacje",
  },

  // --- Plany Działania ---
  ACTION_PLAN_CREATED: {
    icon: <Target size={18} className="text-primary" />,
    text: "Stworzono nowy plan działania",
  },
  ACTION_STEP_COMPLETED: {
    icon: <CheckCircle2 size={18} className="text-success" />,
    text: "Ukończono krok w planie działania",
  },

  // --- Grywalizacja ---
  LEVEL_UP: {
    icon: <Star size={18} className="text-warning" />,
    text: "Osiągnięto nowy poziom!",
  },
  BADGE_EARNED: {
    icon: <Award size={18} className="text-warning" />,
    text: "Zdobyto nową odznakę!",
  },
  STORY_PROGRESS: {
    icon: <BookOpen size={18} className="text-success" />,
    text: "Odkryto nowy rozdział historii!",
  },

  // --- Domyślny, awaryjny wpis ---
  default: {
    icon: <BarChart3 size={18} className="text-muted" />,
    text: "Zanotowano nową aktywność",
  },
};

const formatTimeAgo = (dateString) => {
  // Walidacja wejścia
  if (!dateString) return "chwilę temu";

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "chwilę temu";

  // Oblicz różnicę w sekundach
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  // Definicje jednostek czasu w sekundach
  const timeUnits = [
    { unit: "lat", seconds: 31536000, format: (n) => `${n} lat temu` },
    { unit: "miesięcy", seconds: 2592000, format: (n) => `${n} mies. temu` },
    { unit: "dni", seconds: 86400, format: (n) => `${n} dni temu` },
    { unit: "godzin", seconds: 3600, format: (n) => `${n} godz. temu` },
    { unit: "minut", seconds: 60, format: (n) => `${n} min. temu` },
  ];

  // Znajdź odpowiednią jednostkę czasu
  for (const { seconds, format } of timeUnits) {
    const value = Math.floor(diffInSeconds / seconds);
    if (value >= 1) {
      return format(value);
    }
  }

  // Jeśli mniej niż minuta
  return "przed chwilą";
};

const RecentActivityWidget = ({ activities, loading = false }) => {
  const isEmpty = !loading && (!activities || activities.length === 0);

  return (
    <Card className="shadow-sm card-variant-activity">
      <Card.Body className="p-4">
        <SectionHeader title="Ostatnia aktywność" Icon={Activity} />

        {loading ? (
          <ListGroup variant="flush" className="recent-activity-skeleton">
            {[...Array(4)].map((_, index) => (
              <ListGroup.Item
                key={`skeleton-${index}`}
                className="d-flex justify-content-between align-items-center px-0"
              >
                <div className="d-flex align-items-center w-100">
                  <Placeholder
                    animation="glow"
                    className="me-3 rounded-circle recent-activity-skeleton-icon"
                    style={{ width: 36, height: 36 }}
                  />
                  <div className="flex-grow-1">
                    <Placeholder as="p" animation="glow" className="mb-1">
                      <Placeholder xs={8} />
                    </Placeholder>
                    <Placeholder as="div" animation="glow">
                      <Placeholder xs={4} />
                    </Placeholder>
                  </div>
                  <Placeholder.Button
                    variant="light"
                    size="sm"
                    className="ms-3 recent-activity-skeleton-badge"
                  />
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        ) : isEmpty ? (
          <Card.Text className="text-muted">
            Twoje ostatnie działania pojawią się tutaj, gdy zaczniesz korzystać
            z narzędzi.
          </Card.Text>
        ) : (
          <ListGroup variant="flush">
            {(activities || []).slice(0, 5).map((activity, index) => {
              const details =
                activityDetails[activity.activity_type] ||
                activityDetails.default;
              return (
                <ListGroup.Item
                  key={activity.id || index}
                  className="d-flex justify-content-between align-items-center px-0"
                >
                  <div className="d-flex align-items-center">
                    <div aria-hidden="true" className="me-3">
                      {details.icon}
                    </div>
                    <div>
                      <p className="mb-0">{details.text}</p>
                      <small className="text-muted">
                        {formatTimeAgo(activity.created_at)}
                      </small>
                    </div>
                  </div>
                  {Number(activity.xp_earned) > 0 && (
                    <Badge bg="success" pill>
                      + {activity.xp_earned} XP
                    </Badge>
                  )}
                </ListGroup.Item>
              );
            })}
          </ListGroup>
        )}
      </Card.Body>
    </Card>
  );
};

export default RecentActivityWidget;
