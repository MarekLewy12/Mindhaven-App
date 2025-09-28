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

// Konfiguracja presetów - zsynchronizowana z DetoxZonePage
const presets = [
  {
    code: "calm",
    title: "Uspokojenie",
    sub: "5 min • deszcz",
    hint: "Gdy czujesz napięcie i chcesz wyciszenia.",
    Icon: CloudRain,
    className: "preview-rain",
    disabled: false,
  },
  {
    code: "breath",
    title: "Oddech",
    sub: "4 min • las",
    hint: "Gdy potrzebujesz rytmu i koncentracji.",
    Icon: Trees,
    className: "preview-forest",
    disabled: true, // Wyłączone w MVP
  },
  {
    code: "eyes",
    title: "Pauza dla oczu",
    sub: "60 s • punkt",
    hint: "Krótki odpoczynek dla oczu.",
    Icon: Eye,
    className: "preview-eye",
    disabled: true, // Wyłączone w MVP
  },
];

export default function DetoxPromoCard() {
  const navigate = useNavigate();
  const [affIdx] = React.useState(() =>
    Math.floor(Math.random() * affirmations.length)
  );

  const goToDetox = () => {
    logActivity("RELAXATION_PROMO_OPEN").catch(() => {});
    navigate("/detox");
  };

  const presetClick = (preset) => {
    logActivity("RELAXATION_PRESET_PREVIEW", { preset }).catch(() => {});
    navigate("/detox");
  };

  return (
    <>
      <Card className="detox-promo-card shadow-sm card-variant-activity">
        <Card.Body className="position-relative">
          <div className="detox-badge" aria-label="Nowe narzędzie">
            Nowe
          </div>

          <div className="detox-layout">
            {/* Główna sekcja na pełną szerokość - nagłówek, opis, tagi, przycisk */}
            <div className="detox-main-content">
              <div className="d-flex align-items-center gap-2 mb-2" aria-hidden>
                <span className="detox-icon">
                  <CloudRain size={22} />
                </span>
                <h3 className="detox-title mb-0">Strefa Detoksu</h3>
              </div>
              <p className="detox-sub mb-2">
                Ulga w 2 kliknięciach: uspokojenie przez deszcz i afirmacje.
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
              <div className="detox-actions d-flex gap-2 flex-wrap align-items-center mb-3">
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

            {/* Sekcja presetów poniżej głównej zawartości */}
            <div className="detox-presets-section">
              <div className="detox-presets-label">
                {presets.filter((p) => !p.disabled).length === 1
                  ? "Dostępny preset"
                  : "Presety do wyboru"}
              </div>
              <div className="detox-visual" aria-label="Podgląd presetów">
                {presets
                  .filter((preset) => !preset.disabled) // Pokazuj tylko aktywne presety
                  .map(({ code, title, sub, hint, Icon, className }) => (
                    <button
                      key={code}
                      className={`detox-preview ${className}`}
                      onClick={() => presetClick(code)}
                      aria-label={`${title} – ${sub}`}
                    >
                      <span className="pi icon">
                        <Icon size={16} />
                      </span>
                      <span className="pi title">{title}</span>
                      <span className="pi sub">{sub}</span>
                      <span className="pi hint">{hint}</span>
                    </button>
                  ))}

                {/* Pokaż informację o presetach które będą dostępne */}
                {presets.filter((p) => p.disabled).length > 0 && (
                  <div className="detox-coming-soon">
                    <div className="pi-coming-title">Wkrótce dostępne:</div>
                    <div className="pi-coming-list">
                      {presets
                        .filter((preset) => preset.disabled)
                        .map(({ title, sub }) => (
                          <span key={title} className="pi-coming-item">
                            {title} ({sub})
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>
    </>
  );
}
