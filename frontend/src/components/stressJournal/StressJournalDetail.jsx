import React, { useEffect, useState, useMemo, useRef } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { Alert, Spinner } from "react-bootstrap";
import { ChevronLeft, Bot, CheckCircle2, Clock, Activity, Smile, Brain, Zap, Sparkles } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import "./StressJournal.css";
import RewardModal from "../gamification/RewardModal";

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
  const [showReward, setShowReward] = useState(false);
  const pollRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const rewardFromNav = location.state?.reward === true;

  useEffect(() => {
    let mounted = true;
    const fetchItem = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axiosInstance.get(`/tools/stressjournal/${id}/`);
        if (!mounted) return;
        setItem(data);
        // Pokazuj modal/polling tylko gdy przyszliśmy z kreatora (rewardFromNav)
        if (!rewardFromNav) return;

        if (data.ai_enabled && data.ai_response) {
          setShowReward(true);
        }
        if (data.ai_enabled && !data.ai_response) {
          if (pollRef.current) clearInterval(pollRef.current);
          const start = Date.now();
          pollRef.current = setInterval(async () => {
            try {
              const { data: fresh } = await axiosInstance.get(`/tools/stressjournal/${id}/`);
              if (!mounted) return;
              setItem(fresh);
              if (fresh.ai_response) {
                clearInterval(pollRef.current);
                pollRef.current = null;
                setShowReward(true);
              } else if (Date.now() - start > 60000) {
                clearInterval(pollRef.current);
                pollRef.current = null;
                setShowReward(true);
              }
            } catch (e) {
              // pojedynczy błąd pollingu pomijamy
            }
          }, 3000);
        }
        if (!data.ai_enabled) {
          setShowReward(true);
        }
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
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [id, rewardFromNav]);

  const xpBreakdown = useMemo(() => {
    if (!item) return { base: 10, bonus: 0 };
    const base = 10; // zgodnie z ACTION_REWARDS.ADD_STRESS_JOURNAL.base_xp
    const bonus = (item?.situation_description?.length || 0) >= 150 ? 5 : 0; // deep_reflection_bonus_xp
    return { base, bonus };
  }, [item]);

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
        <Link to="/tools/stress-journal" className="sj-back-btn">
          <ChevronLeft size={16} /> Powrót do listy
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
        <div className="mb-2 d-flex align-items-start gap-2">
          <div style={{ color: "#0077b6" }}><Activity size={18} /></div>
          <div><strong>Reakcje fizyczne:</strong> <span className="text-muted">{item.physical_reactions || "—"}</span></div>
        </div>
        <div className="mb-2 d-flex align-items-start gap-2">
          <div style={{ color: "#0077b6" }}><Smile size={18} /></div>
          <div><strong>Reakcje emocjonalne:</strong> <span className="text-muted">{item.emotional_reactions || "—"}</span></div>
        </div>
        <div className="mb-2 d-flex align-items-start gap-2">
          <div style={{ color: "#0077b6" }}><Brain size={18} /></div>
          <div><strong>Wzorce myślowe:</strong> <span className="text-muted">{item.thought_patterns || "—"}</span></div>
        </div>
        <div className="mb-2 d-flex align-items-start gap-2">
          <div style={{ color: "#0077b6" }}><Zap size={18} /></div>
          <div><strong>Strategia radzenia sobie:</strong> <span className="text-muted">{item.coping_strategy || "—"}</span></div>
        </div>
        <div className="mb-0 d-flex align-items-start gap-2">
          <div style={{ color: "#0077b6" }}><Sparkles size={18} /></div>
          <div><strong>Wnioski/insighty:</strong> <span className="text-muted">{item.insights || "—"}</span></div>
        </div>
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

      <RewardModal
        show={showReward}
        onClose={() => {
          setShowReward(false);
          navigate(location.pathname, { replace: true, state: {} });
        }}
        xpBreakdown={xpBreakdown}
      />
    </div>
  );
};

export default StressJournalDetail;
