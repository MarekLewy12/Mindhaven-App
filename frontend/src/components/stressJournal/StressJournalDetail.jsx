import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Alert, Spinner, Button } from "react-bootstrap";
import { ChevronLeft, Bot, CheckCircle2, Clock } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import "./StressJournal.css";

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
    VERY_LOW: "Bardzo niski",
    LOW: "Niski",
    MEDIUM: "Średni",
    HIGH: "Wysoki",
    VERY_HIGH: "Bardzo wysoki",
  };
  return map[value] || value;
};

const StressJournalDetail = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    const fetchItem = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axiosInstance.get(`/tools/stressjournal/${id}/`);
        if (mounted) setItem(data);
      } catch (err) {
        if (mounted)
          setError("Nie udało się pobrać wpisu. Sprawdź adres lub spróbuj później.");
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchItem();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="d-flex align-items-center gap-2 py-3">
        <Spinner animation="border" size="sm" />
        <span>Wczytywanie wpisu…</span>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (!item) return null;

  return (
    <div className="sj-detail">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/tools/stress-journal">
          <Button variant="outline-secondary" size="sm">
            <ChevronLeft size={16} /> Powrót do listy
          </Button>
        </Link>
        <div className="text-muted small d-inline-flex align-items-center gap-1">
          <Clock size={14} /> {formatDate(item.created_at)}
        </div>
      </div>

      <div className="sj-card mb-3">
        <h5 className="mb-2">Sytuacja</h5>
        <div className="text-muted">{item.situation_description || "—"}</div>
        <hr />
        <div className="d-flex flex-wrap gap-3">
          <div><strong>Poziom stresu:</strong> {mapStressLevel(item.stress_level)}</div>
          <div><strong>Skuteczność reakcji:</strong> {item.strategy_effectiveness}/10</div>
        </div>
      </div>

      <div className="sj-card mb-3">
        <h5 className="mb-2">Reakcje i strategie</h5>
        <div className="mb-2"><strong>Reakcje fizyczne:</strong> <span className="text-muted">{item.physical_reactions || "—"}</span></div>
        <div className="mb-2"><strong>Reakcje emocjonalne:</strong> <span className="text-muted">{item.emotional_reactions || "—"}</span></div>
        <div className="mb-2"><strong>Wzorce myślowe:</strong> <span className="text-muted">{item.thought_patterns || "—"}</span></div>
        <div className="mb-2"><strong>Strategia radzenia sobie:</strong> <span className="text-muted">{item.coping_strategy || "—"}</span></div>
        <div className="mb-0"><strong>Wnioski/insighty:</strong> <span className="text-muted">{item.insights || "—"}</span></div>
      </div>

      <div className="sj-card">
        <h5 className="mb-2 d-inline-flex align-items-center gap-2">
          <Bot size={18} /> Perspektywa Asystenta AI
        </h5>
        {item.ai_enabled ? (
          item.ai_response ? (
            <div className="text-muted" style={{ whiteSpace: "pre-wrap" }}>
              {item.ai_response}
            </div>
          ) : (
            <div className="d-inline-flex align-items-center gap-2 text-muted">
              <Spinner animation="border" size="sm" /> Asystent AI analizuje Twój wpis...
            </div>
          )
        ) : (
          <div className="d-inline-flex align-items-center gap-2 text-muted">
            <CheckCircle2 size={16} /> AI było wyłączone dla tego wpisu.
          </div>
        )}
      </div>
    </div>
  );
};

export default StressJournalDetail;
