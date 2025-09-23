import React, { useState } from "react";
import {
  MessageCircle,
  Send,
  Calendar,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const GratitudeEntry = ({
  entry,
  onAnswerQuestion,
  onDelete,
  loading = false,
  variantType = "POINTS_AND_LEVELS",
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [isAnswering, setIsAnswering] = useState(false);

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    if (aiResponse.trim()) {
      setIsAnswering(true);
      try {
        await onAnswerQuestion(entry.id, aiResponse.trim());
        setAiResponse("");
        setIsExpanded(false);
      } catch (error) {
        console.error("Error answering question:", error);
      } finally {
        setIsAnswering(false);
      }
    }
  };

  const getAnswerButtonText = () => {
    switch (variantType) {
      case "POINTS_AND_LEVELS":
        return "Odpowiedz (+5 XP)";
      case "BADGES_AND_ACHIEVEMENTS":
        return "Odpowiedz (zbliża do odznaki)";
      case "NARRATIVE_JOURNEY":
        return "Odpowiedz (rozwija historię)";
      default:
        return "Odpowiedz";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pl-PL", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="gratitude-entry-card card shadow-sm"
    >
      <div className="card-body">
        {/* Header z datą i akcjami */}
        <div className="entry-header">
          <div className="entry-date">
            <Calendar size={14} className="me-1" />
            {formatDate(entry.created_at)}
          </div>
          <button
            className="btn-delete"
            onClick={() => onDelete(entry.id)}
            disabled={loading}
            aria-label="Usuń wpis"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {/* Treść wpisu */}
        <div className="entry-content">
          <p className="entry-text">{entry.content}</p>
        </div>

        {/* Pytanie AI i odpowiedź */}
        {entry.ai_question && (
          <div className="ai-section">
            <div className="ai-question">
              <div className="ai-question-header">
                <MessageCircle size={16} className="me-2" />
                <span className="ai-label">AI pyta:</span>
              </div>
              <p className="ai-question-text">{entry.ai_question}</p>
            </div>

            {/* Istniejąca odpowiedź użytkownika */}
            {entry.user_response_to_ai ? (
              <div className="user-response">
                <div className="user-response-label">Twoja odpowiedź:</div>
                <p className="user-response-text">
                  {entry.user_response_to_ai}
                </p>
              </div>
            ) : (
              /* Formularz odpowiedzi */
              <div className="answer-section">
                <button
                  className="expand-answer-btn"
                  onClick={() => setIsExpanded(!isExpanded)}
                  type="button"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp size={16} className="me-1" />
                      Zwiń
                    </>
                  ) : (
                    <>
                      <ChevronDown size={16} className="me-1" />
                      Odpowiedz na pytanie
                    </>
                  )}
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="answer-form-container"
                    >
                      <form
                        onSubmit={handleAnswerSubmit}
                        className="answer-form"
                      >
                        <textarea
                          className="answer-textarea"
                          value={aiResponse}
                          onChange={(e) => setAiResponse(e.target.value)}
                          placeholder="Podziel się swoimi przemyśleniami..."
                          rows={3}
                          disabled={isAnswering}
                          maxLength={500}
                        />
                        <div className="answer-form-footer">
                          <div className="char-counter-small">
                            {aiResponse.length}/500
                          </div>
                          <button
                            type="submit"
                            className="answer-submit-btn"
                            disabled={!aiResponse.trim() || isAnswering}
                          >
                            {isAnswering ? (
                              <>
                                <div className="spinner-border spinner-border-sm me-2" />
                                Wysyłanie...
                              </>
                            ) : (
                              <>
                                <Send size={14} className="me-1" />
                                {getAnswerButtonText()}
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default GratitudeEntry;
