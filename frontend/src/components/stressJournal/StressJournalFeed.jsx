import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Spinner } from "react-bootstrap";
import { Calendar, ArrowRight, Activity } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";

const formatDate = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
};

const mapStressLevel = (value) => {
  const map = {
    VERY_LOW: { label: "Bardzo niski", color: "#0ea5e9" },
    LOW: { label: "Niski", color: "#22c55e" },
    MEDIUM: { label: "Średni", color: "#f59e0b" },
    HIGH: { label: "Wysoki", color: "#ef4444" },
    VERY_HIGH: { label: "Bardzo wysoki", color: "#b91c1c" },
  };
  return map[value] || { label: value, color: "#6b7280" };
};

const StressJournalFeed = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axiosInstance.get("/tools/stressjournal/");
        if (mounted) setItems(Array.isArray(data) ? data : data?.results || []);
      } catch (err) {
        if (mounted)
          setError(
            "Nie udało się pobrać wpisów. Odśwież stronę lub spróbuj później."
          );
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="d-flex align-items-center gap-2 py-3">
        <Spinner animation="border" size="sm" />
        <span>Wczytywanie wpisów…</span>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (!items.length) {
    return (
      <div className="text-muted py-2">Brak wpisów. Dodaj pierwszy wpis.</div>
    );
  }

  return (
    <div className="sj-feed-grid">
      {items.map((item) => {
        const level = mapStressLevel(item.stress_level);
        const excerpt = (item.situation_description || "")
          .split(/\n+/)
          .join(" ")
          .slice(0, 180);
        return (
          <Link
            to={`/tools/stress-journal/${item.id}`}
            key={item.id}
            className="sj-feed-card"
          >
            <div className="sj-feed-card-top">
              <div className="sj-feed-level" style={{ color: level.color }}>
                <Activity size={16} /> {level.label}
              </div>
              <div className="sj-feed-date">
                <Calendar size={16} /> {formatDate(item.created_at)}
              </div>
            </div>
            <div className="sj-feed-body">
              <div className="sj-feed-title">Sytuacja</div>
              <div className="sj-feed-text">
                {excerpt}
                {excerpt.length >= 180 ? "…" : ""}
              </div>
            </div>
            <div className="sj-feed-cta">
              Zobacz szczegóły <ArrowRight size={16} />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default StressJournalFeed;

