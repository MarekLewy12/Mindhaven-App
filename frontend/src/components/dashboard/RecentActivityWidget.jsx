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
} from "lucide-react";
import SectionHeader from "./SectionHeader";

const activityDetails = {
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

  STRESS_JOURNAL_ENTRY: {
    icon: <PenSquare size={18} className="text-primary" />,
    text: "Dodano wpis w Dzienniku Stresu",
  },
  LEVEL_UP: {
    icon: <Star size={18} className="text-warning" />,
    text: "Osiągnięto nowy poziom!",
  },
  BADGE_EARNED: {
    icon: <Award size={18} className="text-warning" />,
    text: "Zdobyto nową odznakę!",
  },
  AI_TOOL_SESSION_COMPLETED: {
    icon: <Wind size={18} className="text-info" />,
    text: "Ukończono sesję detoksu",
  },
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
