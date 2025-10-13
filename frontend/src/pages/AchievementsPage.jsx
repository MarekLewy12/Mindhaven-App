import React, { useEffect, useMemo, useState } from "react";
import { Spinner, Alert } from "react-bootstrap";
import { motion } from "framer-motion";
import { Award } from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import BadgeCard from "../components/achievements/BadgeCard";
import "../components/achievements/BadgeCard.css";

const AchievementsPage = () => {
  const [allBadges, setAllBadges] = useState([]);
  const [userBadges, setUserBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const toArray = (data) =>
    Array.isArray(data) ? data : (data?.results ?? []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const fetchData = async () => {
      try {
        const [allRes, userRes] = await Promise.all([
          axiosInstance.get("/gamification/badges/", {
            signal: controller.signal,
          }),
          axiosInstance.get("/gamification/user-badges/", {
            signal: controller.signal,
          }),
        ]);

        setAllBadges(toArray(allRes.data));
        setUserBadges(toArray(userRes.data));
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err?.response?.data?.detail ||
          err?.message ||
          "Błąd pobierania danych odznak";
        setError(message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  const displayedBadges = useMemo(() => {
    const earnedIds = new Set(
      (userBadges || [])
        .map((ub) => ub?.badge?.id)
        .filter((id) => typeof id === "number" || typeof id === "string")
    );
    return (allBadges || []).map((b) => ({
      ...b,
      isEarned: earnedIds.has(b.id),
    }));
  }, [allBadges, userBadges]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {loading && (
        <div className="d-flex align-items-center gap-2 mb-3">
          <Spinner animation="border" size="sm" />
          <span>Ładowanie odznak…</span>
        </div>
      )}

      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      {!loading && !error && (
        <>
          <div className="achievements-header">
            <div className="achievements-icon" aria-hidden="true">
              <Award size={36} />
            </div>
            <h2 className="achievements-title">Osiągnięcia</h2>
            <p className="achievements-subtitle">
              Kolekcja Twoich odznak i nagród za aktywność
            </p>
          </div>

          <div className="achievements-grid">
            {displayedBadges.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
};

export default AchievementsPage;
