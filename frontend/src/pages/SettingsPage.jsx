import React, { useEffect, useState, useMemo } from "react";
import { Card, Button, Spinner, Alert } from "react-bootstrap";
import { motion } from "framer-motion";
import { Settings, CheckCircle, User } from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { useOutletContext } from "react-router-dom";
import "../styles/SettingsPage.css";

const SettingsPage = () => {
  const { profile, refreshOnboardingStatus } = useAuth();
  const { addNotification } = useNotification();
  const { refetchDashboardDataSilent } = useOutletContext() || {};

  const [avatars, setAvatars] = useState([]);
  const [avatarsLoading, setAvatarsLoading] = useState(true);
  const [currentAvatarId, setCurrentAvatarId] = useState(null);
  const [selectedAvatarId, setSelectedAvatarId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Pobranie listy awatarów przy montowaniu komponentu
  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        const { data } = await axiosInstance.get("/avatars/");
        setAvatars(Array.isArray(data) ? data : []);
      } catch (e) {
        setError("Nie udało się pobrać listy awatarów.");
      } finally {
        setAvatarsLoading(false);
      }
    };
    fetchAvatars();
  }, []);

  useEffect(() => {
    if (profile?.avatar_url) {
      // ID awatara z URL (np. z '/static/avatars/avatar_3.png' -> 3)
      const match = profile.avatar_url.match(/avatar_(\d+)\.png/);
      if (match && match[1]) {
        const id = parseInt(match[1], 10);
        setCurrentAvatarId(id);
        setSelectedAvatarId(id);
      }
    }
  }, [profile]);

  // czy użytkownik dokonał zmian
  const hasChanged = useMemo(() => {
    return selectedAvatarId !== currentAvatarId;
  }, [selectedAvatarId, currentAvatarId]);

  // Funkcja do zapisu zmian
  const handleSaveChanges = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await axiosInstance.patch("/profile/", {
        avatar_id: selectedAvatarId,
      });
      // odświeżanie danych profilu
      await refreshOnboardingStatus();

      // odświeżanie danych dashboardu
      if (typeof refetchDashboardDataSilent === "function") {
        refetchDashboardDataSilent();
      }

      addNotification("Awatar został zaktualizowany!", "success");
    } catch (e) {
      setError("Wystąpił błąd podczas zapisywania zmian.");
      addNotification("Nie udało się zaktualizować awatara.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="settings-page-wrapper"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Professional Centered Header */}
      <div className="settings-header">
        <div className="settings-title-wrapper">
          <Settings size={36} className="settings-title-icon" />
          <h1 className="settings-title">Ustawienia</h1>
        </div>
        <p className="settings-subtitle">
          Dostosuj aplikację do swoich potrzeb
        </p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Avatar Selection Section */}
      <section className="settings-section">
        <Card className="settings-section-card shadow-sm">
          <Card.Body className="p-4">
            <div className="settings-section-header">
              <User size={24} className="settings-section-icon" />
              <h3 className="settings-section-title">Zmień swój awatar</h3>
            </div>
            <div className="avatar-selection-grid">
              {avatarsLoading ? (
                <Spinner size="sm" />
              ) : (
                avatars.map((avatar) => {
                  const isSelected = selectedAvatarId === avatar.id;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      onClick={() => setSelectedAvatarId(avatar.id)}
                      className={`avatar-option p-1 bg-transparent border-0 ${
                        isSelected ? "selected" : ""
                      }`}
                      aria-label={`Wybierz awatar: ${avatar.label}`}
                      title={avatar.label}
                    >
                      <img
                        src={avatar.url}
                        alt={avatar.label}
                        className="avatar-image"
                      />
                    </button>
                  );
                })
              )}
            </div>
          </Card.Body>
          <div className="settings-card-footer">
            <Button
              onClick={handleSaveChanges}
              disabled={!hasChanged || submitting}
            >
              {submitting ? (
                <Spinner size="sm" className="me-2" />
              ) : (
                <CheckCircle size={18} className="me-2" />
              )}
              {submitting ? "Zapisywanie..." : "Zapisz zmiany"}
            </Button>
          </div>
        </Card>
      </section>

      {/* Coming Soon Section */}
      <section className="settings-section">
        <Card className="settings-section-card shadow-sm">
          <Card.Body className="p-0">
            <div className="settings-coming-soon">
              <h3 className="settings-coming-soon-title">
                Więcej ustawień wkrótce
              </h3>
              <p className="settings-coming-soon-text">
                W przyszłości tutaj będzie można konfigurować m.in. preferowany
                model AI, powiadomienia oraz wiele innych opcji personalizacji.
              </p>
            </div>
          </Card.Body>
        </Card>
      </section>
    </motion.div>
  );
};

export default SettingsPage;
