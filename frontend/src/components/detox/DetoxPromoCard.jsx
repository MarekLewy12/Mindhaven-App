import React from "react";
import { Card, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import { CloudRain, Trees, Eye, Heart, Volume2, Maximize2 } from "lucide-react";
import { logActivity } from "../../api/analytics";
import { useNavigate } from "react-router-dom";

const affirmations = [
  "Jesteś wystarczający/a",
  "Weź oddech. Masz czas",
  "Stworzone dla Ciebie i Twojego spokoju 🌿",
];

export default function DetoxPromoCard() {
  const navigate = useNavigate();
  const [affIdx] = React.useState(() =>
    Math.floor(Math.random() * affirmations.length),
  );

  const goToDetox = () => {
    logActivity("RELAXATION_PROMO_OPEN").catch(() => {});
    navigate("/detox");
  };

  // W kolejnych krokach podłączymy logikę presetów na stronie /detox
  const presetClick = (preset) => {
    logActivity("RELAXATION_PRESET_PREVIEW", { preset }).catch(() => {});
    navigate("/detox");
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <Card className="detox-promo-card shadow-sm card-variant-activity">
          <Card.Body className="position-relative">
            <div className="detox-badge" aria-label="Nowe narzędzie">
              Nowe
            </div>

            <div className="detox-layout">
              {/* Lewa kolumna */}
              <div className="detox-left">
                <div
                  className="d-flex align-items-center gap-2 mb-2"
                  aria-hidden
                >
                  <span className="detox-icon">
                    <CloudRain size={22} />
                  </span>
                  <h3 className="detox-title mb-0">Strefa Detoksu</h3>
                </div>
                <p className="detox-sub mb-2">
                  Ulga w 2 kliknięciach: uspokojenie, oddech lub pauza dla oczu.
                </p>
                <div className="detox-tags mb-3" aria-hidden>
                  <span className="tag">
                    <Volume2 size={14} /> ambient
                  </span>
                  <span className="tag">
                    <Heart size={14} /> afirmacje
                  </span>
                  <span className="tag">
                    <Maximize2 size={14} /> pełny ekran
                  </span>
                </div>
                <div className="d-flex gap-2 flex-wrap align-items-center">
                  <Button
                    variant="light"
                    className="detox-enter-btn"
                    onClick={goToDetox}
                    aria-label="Wejdź do strefy detoksu"
                  >
                    Wejdź do strefy
                  </Button>
                  <span className="detox-affirmation" role="status">
                    {affirmations[affIdx]}
                  </span>
                </div>
              </div>

              {/* Prawa kolumna – mozaika presetów */}
              <div className="detox-right">
                <div className="detox-presets-label">Presety do wyboru</div>
                <div className="detox-visual" aria-label="Podgląd presetów">
                  <button
                    className="detox-preview preview-rain"
                    onClick={() => presetClick("uspokojenie")}
                    aria-label="Uspokojenie – deszcz"
                  >
                    <span className="pi icon">
                      <CloudRain size={16} />
                    </span>
                    <span className="pi title">Uspokojenie</span>
                    <span className="pi sub">5 min • deszcz</span>
                    <span className="pi hint">
                      Gdy czujesz napięcie i chcesz wyciszenia.
                    </span>
                  </button>
                  <button
                    className="detox-preview preview-forest"
                    onClick={() => presetClick("oddech")}
                    aria-label="Oddech – las"
                  >
                    <span className="pi icon">
                      <Trees size={16} />
                    </span>
                    <span className="pi title">Oddech</span>
                    <span className="pi sub">4 min • las</span>
                    <span className="pi hint">
                      Gdy potrzebujesz rytmu i koncentracji.
                    </span>
                  </button>
                  <button
                    className="detox-preview preview-eye"
                    onClick={() => presetClick("pauza")}
                    aria-label="Pauza dla oczu"
                  >
                    <span className="pi icon">
                      <Eye size={16} />
                    </span>
                    <span className="pi title">Pauza dla oczu</span>
                    <span className="pi sub">60 s • punkt</span>
                    <span className="pi hint">Krótki odpoczynek dla oczu.</span>
                  </button>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </motion.div>

      {null}
    </>
  );
}
