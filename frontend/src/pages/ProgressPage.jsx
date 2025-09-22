import React, { useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";
import { BarChart2 } from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const LevelCard = ({ level, isCurrent, isUnlocked }) => (
  <div
    className={`card mb-2 ${isCurrent ? "border-primary" : ""} ${!isUnlocked ? "bg-light" : ""}`}
  >
    <div className="card-body">
      <h5 className="card-title">
        Poziom {level.level_number}: {level.name}
        {isCurrent && (
          <span className="badge bg-primary ms-2">Twój poziom</span>
        )}
      </h5>
      <p className="card-text">{level.description}</p>
      <small className="text-muted">
        Wymagane doświadczenie: {level.required_xp.toLocaleString("pl-PL")} XP
      </small>
    </div>
  </div>
);

const ProgressPage = () => {
  const [levels, setLevels] = useState([]);
  const [userExperience, setUserExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addNotification } = useNotification();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [levelsRes, expRes] = await Promise.all([
          axiosInstance.get("/gamification/levels/"),
          axiosInstance.get("/gamification/user-experience/"),
        ]);
        setLevels(Array.isArray(levelsRes.data) ? levelsRes.data : []);
        setUserExperience(
          Array.isArray(expRes.data) && expRes.data.length > 0
            ? expRes.data[0]
            : null
        );
      } catch (err) {
        const message = "Nie udało się pobrać danych o postępach. Spróbuj ponownie później.";
        setError(message);
        addNotification(message, "error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [addNotification]);

  if (loading) return <div>Ładowanie postępów...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  const currentLevelNumber = userExperience?.current_level || 1;
  const currentXp = userExperience?.total_xp || 0;

  return (
    <div className="container mt-4">
      <div className="d-flex align-items-center mb-4">
        <BarChart2 size={32} className="me-3 text-primary" />
        <div>
          <h1 className="h2 mb-0">Twoje Postępy</h1>
          <p className="text-muted mb-0">
            Śledź swoją podróż przez kolejne poziomy doświadczenia.
          </p>
        </div>
      </div>

      {userExperience && (
        <div className="card bg-primary-soft mb-4">
          <div className="card-body">
            <h4>
              Aktualnie posiadasz {currentXp.toLocaleString("pl-PL")} punktów
              doświadczenia.
            </h4>
            <p>Pracuj dalej, aby odblokować kolejne poziomy i nagrody!</p>
          </div>
        </div>
      )}

      {levels.map((level) => (
        <LevelCard
          key={level.id}
          level={level}
          isCurrent={level.level_number === currentLevelNumber}
          isUnlocked={level.required_xp <= currentXp}
        />
      ))}
    </div>
  );
};

export default ProgressPage;
