import React, { useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";
import { BookOpen } from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const JourneyPage = () => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addNotification } = useNotification();

  useEffect(() => {
    const fetchNarrativeStatus = async () => {
      try {
        const response = await axiosInstance.get(
          "/gamification/narrative/status/"
        );
        setProgress(response.data);
      } catch (err) {
        const message = "Nie udało się pobrać statusu Twojej podróży. Spróbuj ponownie później.";
        setError(message);
        addNotification(message, "error");
      } finally {
        setLoading(false);
      }
    };
    fetchNarrativeStatus();
  }, [addNotification]);

  if (loading) return <div>Ładowanie Twojej podróży...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!progress || !progress.current_chapter)
    return <div>Nie rozpoczęto jeszcze podróży.</div>;

  const { current_chapter } = progress;

  return (
    <div className="container mt-4">
      <div className="d-flex align-items-center mb-4">
        <BookOpen size={32} className="me-3 text-primary" />
        <div>
          <h1 className="h2 mb-0">Twoja Podróż</h1>
          <p className="text-muted mb-0">
            Odkrywaj kolejne etapy swojej historii.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-body p-4">
          <h3 className="card-title">
            Rozdział {current_chapter.chapter_number}: {current_chapter.title}
          </h3>
          <hr />
          <p className="card-text fs-5" style={{ whiteSpace: "pre-wrap" }}>
            {current_chapter.description}
          </p>
          <div className="mt-4">
            <small className="text-muted">
              Kontynuuj pracę z narzędziami, aby odblokować kolejny rozdział!
            </small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JourneyPage;
