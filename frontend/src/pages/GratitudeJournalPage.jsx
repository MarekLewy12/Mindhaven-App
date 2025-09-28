import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { Heart, BookOpen, Loader2, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotification } from "../context/NotificationContext";

import SectionHeader from "../components/dashboard/SectionHeader";
import GratitudeInfoCards from "../components/gratitude/GratitudeInfoCards";
import GratitudeForm from "../components/gratitude/GratitudeForm";
import GratitudeEntry from "../components/gratitude/GratitudeEntry";
import GratitudeStats from "../components/gratitude/GratitudeStats";

import {
  fetchGratitudeEntries,
  createGratitudeEntry,
  answerGratitudeQuestion,
  deleteGratitudeEntry,
} from "../api/gratitudeJournalService";

import "../components/dashboard/styles/Dashboard.css";
import "../styles/gratitudeJournal.css";

const GratitudeJournalPage = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    hasNext: false,
    hasPrevious: false,
    totalCount: 0,
  });

  const outlet = useOutletContext();
  const { dashboardData, refetchDashboardDataSilent } = outlet || {};
  const pathCode = dashboardData?.user?.path_code_name || null;
  const variantType =
    dashboardData?.gamification?.variant_type || "POINTS_AND_LEVELS";
  const { addNotification } = useNotification();

  // Theme class dla stylowania
  const getThemeClass = (pathCode) => {
    switch (pathCode) {
      case "OAZA_SPOKOJU":
        return "theme-oaza_spokoju";
      case "PEWNY_KROK":
        return "theme-pewny_krok";
      case "SZTUKA_OPTYMIZMU":
        return "theme-sztuka_optymizmu";
      default:
        return "theme-default";
    }
  };

  // Pobieranie wpisów
  const loadEntries = async (page = 1) => {
    try {
      setLoading(true);
      const data = await fetchGratitudeEntries(page);

      if (data.results) {
        setEntries(data.results);
        setPagination({
          currentPage: page,
          hasNext: !!data.next,
          hasPrevious: !!data.previous,
          totalCount: data.count || 0,
        });
      } else {
        setEntries(data);
      }
    } catch (error) {
      console.error("Error loading entries:", error);
      addNotification("Błąd podczas ładowania wpisów", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  // Tworzenie nowego wpisu
  const handleCreateEntry = async (content) => {
    try {
      setSubmitting(true);
      const newEntry = await createGratitudeEntry(content);

      setEntries((prev) => [newEntry, ...prev]);

      // Notyfikacja o dodaniu wpisu
      if (variantType === "POINTS_AND_LEVELS") {
        addNotification("Wpis dodany! +10 XP 🎉", "success");
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification("Wpis dodany! Sprawdź swoje odznaki 🎉", "success");
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification(
          "Wpis dodany! Twoja historia się rozwija 🎉",
          "success"
        );
      } else {
        addNotification("Wpis dodany! 🎉", "success");
      }

      // Odśwież dane dashboardu
      if (refetchDashboardDataSilent) {
        refetchDashboardDataSilent();
      }
    } catch (error) {
      console.error("Error creating entry:", error);
      addNotification("Błąd podczas dodawania wpisu", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Odpowiadanie na pytanie AI
  const handleAnswerQuestion = async (entryId, response) => {
    try {
      const updatedEntry = await answerGratitudeQuestion(entryId, response);

      setEntries((prev) =>
        prev.map((entry) => (entry.id === entryId ? updatedEntry : entry))
      );

      // Notyfikacja o zapisaniu odpowiedzi
      if (variantType === "POINTS_AND_LEVELS") {
        addNotification("Odpowiedź zapisana! +5 XP ✨", "success");
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification(
          "Odpowiedź zapisana! Sprawdź swoje odznaki ✨",
          "success"
        );
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification(
          "Odpowiedź zapisana! Twoja podróż trwa dalej ✨",
          "success"
        );
      } else {
        addNotification("Odpowiedź zapisana! ✨", "success");
      }

      if (refetchDashboardDataSilent) {
        refetchDashboardDataSilent();
      }
    } catch (error) {
      console.error("Error answering question:", error);
      addNotification("Błąd podczas zapisywania odpowiedzi", "error");
    }
  };

  // Usuwanie wpisu
  const handleDeleteEntry = async (entryId) => {
    if (!window.confirm("Czy na pewno chcesz usunąć ten wpis?")) {
      return;
    }

    try {
      await deleteGratitudeEntry(entryId);
      setEntries((prev) => prev.filter((entry) => entry.id !== entryId));
      addNotification("Wpis usunięty", "success");
    } catch (error) {
      console.error("Error deleting entry:", error);
      addNotification("Błąd podczas usuwania wpisu", "error");
    }
  };

  return (
    <div className={`gratitude-journal-page ${getThemeClass(pathCode)}`}>
      {/* Hero nagłówek w stylu narzędzi AI */}
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <h1 className="hero-full-title">
            <span className="day-icon">
              <Heart size={18} />
            </span>
            Dziennik wdzięczności
          </h1>
          <p className="hero-full-tagline">
            Odkrywaj codziennie powody do radości. AI pomoże Ci pogłębić
            refleksję.
          </p>
        </div>
      </section>

      {/* Szeroki kontener na treść */}
      <section className="navigator-section">
        <div className="gratitude-main-content">
          {/* Kompaktowe karty info i statystyki */}
          <div className="gratitude-summary-row">
            <div className="summary-cards">
              <GratitudeInfoCards variantType={variantType} compact={true} />
            </div>
            <div className="summary-stats">
              <GratitudeStats
                entries={entries}
                variantType={variantType}
                compact={true}
              />
            </div>
          </div>

          {/* Formularz dodawania wpisu - teraz wyżej */}
          <div className="gratitude-form-section">
            <GratitudeForm
              onSubmit={handleCreateEntry}
              loading={submitting}
              variantType={variantType}
            />
          </div>
        </div>

        {/* Lista wpisów */}
        <div className="gratitude-entries-section">
          <SectionHeader
            title={`Twoje wpisy wdzięczności ${pagination.totalCount > 0 ? `(${pagination.totalCount})` : ""}`}
            Icon={BookOpen}
          />

          {loading ? (
            <div className="loading-spinner">
              <Loader2
                size={24}
                className="me-2"
                style={{ animation: "spin 1s linear infinite" }}
              />
              Ładowanie wpisów...
            </div>
          ) : entries.length > 0 ? (
            <div className="gratitude-entries-grid">
              <AnimatePresence>
                {entries.map((entry) => (
                  <GratitudeEntry
                    key={entry.id}
                    entry={entry}
                    onAnswerQuestion={handleAnswerQuestion}
                    onDelete={handleDeleteEntry}
                    variantType={variantType}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="gratitude-empty-state"
            >
              <div className="gratitude-empty-icon">
                <Heart size={32} />
              </div>
              <h3>Jeszcze nie masz żadnych wpisów</h3>
              <p>
                Zacznij od dodania pierwszego wpisu wdzięczności powyżej. <br />
                AI może zadać Ci pytanie, które pomoże pogłębić Twoją refleksję.
              </p>
            </motion.div>
          )}

          {/* Paginacja (jeśli potrzebna) */}
          {(pagination.hasNext || pagination.hasPrevious) && (
            <div className="d-flex justify-content-center mt-4">
              <div className="btn-group">
                {pagination.hasPrevious && (
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => loadEntries(pagination.currentPage - 1)}
                    disabled={loading}
                  >
                    Poprzednia strona
                  </button>
                )}
                {pagination.hasNext && (
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => loadEntries(pagination.currentPage + 1)}
                    disabled={loading}
                  >
                    Następna strona
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Przycisk odświeżania */}
        <div className="text-center mt-4">
          <button
            className="btn btn-light"
            onClick={() => loadEntries(pagination.currentPage)}
            disabled={loading}
          >
            <RefreshCw size={16} className="me-2" />
            Odśwież
          </button>
        </div>
      </section>
    </div>
  );
};

export default GratitudeJournalPage;
