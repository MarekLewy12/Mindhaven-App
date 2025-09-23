import React, { useState } from "react";
import { Sparkles, Send, MessageCircle, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SectionHeader from "../dashboard/SectionHeader";

const GratitudeForm = ({
  onSubmit,
  loading = false,
  variantType = "POINTS_AND_LEVELS",
}) => {
  const [content, setContent] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (content.trim()) {
      onSubmit(content.trim());
      setContent("");
    }
  };

  const getSubmitButtonText = () => {
    switch (variantType) {
      case "POINTS_AND_LEVELS":
        return "Dodaj wpis (+10 XP)";
      case "BADGES_AND_ACHIEVEMENTS":
        return "Dodaj wpis (przybliża do odznaki)";
      case "NARRATIVE_JOURNEY":
        return "Dodaj wpis (rozwija historię)";
      default:
        return "Dodaj wpis";
    }
  };

  const getPlaceholderText = () => {
    return "Za co jesteś dziś wdzięczny/a? Może to być coś małego jak ciepła herbata, czy większego jak wsparcie rodziny...";
  };

  const getHelpText = () => {
    switch (variantType) {
      case "POINTS_AND_LEVELS":
        return "Po dodaniu wpisu AI może zadać pytanie pogłębiające - odpowiedź da Ci dodatkowe XP!";
      case "BADGES_AND_ACHIEVEMENTS":
        return "Regularne wpisy oraz odpowiedzi na pytania AI odblokowują unikalne odznaki!";
      case "NARRATIVE_JOURNEY":
        return "Każdy wpis i odpowiedź na pytanie AI rozwija Twoją osobistą historię wdzięczności.";
      default:
        return "AI może zadać pytanie, które pomoże Ci pogłębić refleksję nad wpisem.";
    }
  };

  return (
    <div className="gratitude-form-card card shadow-sm card-variant-activity">
      <div className="card-body">
        <SectionHeader title="Dodaj nowy wpis wdzięczności" Icon={Sparkles} />

        <form onSubmit={handleSubmit} className="gratitude-form">
          <div className="form-group">
            <div className="gratitude-textarea-wrapper">
              <textarea
                className="gratitude-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={getPlaceholderText()}
                rows={4}
                disabled={loading}
                maxLength={1000}
              />
              <div className="textarea-icon" aria-hidden>
                <Heart size={20} />
              </div>
            </div>
            <div className="form-help-text">
              <MessageCircle size={14} className="me-1" />
              {getHelpText()}
            </div>
            <div className="char-counter">{content.length}/1000 znaków</div>
          </div>

          <div className="form-actions">
            <motion.button
              type="submit"
              className="gratitude-submit-btn"
              disabled={!content.trim() || loading}
              whileHover={{ scale: content.trim() ? 1.02 : 1 }}
              whileTap={{ scale: content.trim() ? 0.98 : 1 }}
            >
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="d-flex align-items-center"
                  >
                    <div
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                    />
                    Dodawanie wpisu...
                  </motion.div>
                ) : (
                  <motion.div
                    key="submit"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="d-flex align-items-center"
                  >
                    <Send size={16} className="me-2" />
                    {getSubmitButtonText()}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GratitudeForm;
