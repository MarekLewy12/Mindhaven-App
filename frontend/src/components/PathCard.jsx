import React from "react";
import {
  Waves,
  HeartPulse,
  ListChecks,
  Compass,
  Sparkles,
  BrainCircuit,
  Shield,
  Wind,
  Award,
  Gem,
  Sun,
  GitBranchPlus,
  Anchor,
} from "lucide-react";

const tonePalette = {
  primary: "#5ea8ff",
  success: "#4dd4a9",
  warning: "#ffb44d",
  danger: "#ff7e8a",
  info: "#63d0ff",
  dark: "#4b5dff",
  default: "#7b8bff",
};

const pickFeatureIcon = (text = "") => {
  const value = text.toLowerCase();

  if (value.match(/świadomość|reakcj/)) {
    return BrainCircuit;
  }

  if (value.match(/strateg/)) {
    return Shield;
  }

  if (value.match(/uważn|oddech|relaks|wyciszen/)) {
    return Wind;
  }

  if (value.match(/emocj|uczuc|serce|wdzięcz|rado/)) {
    return HeartPulse;
  }

  if (value.match(/nawyk|codzien|prakty|ćwicze|plan/)) {
    return ListChecks;
  }

  if (value.match(/cel|kierunek|prowad|wska|przewod/)) {
    return Compass;
  }

  if (value.match(/docenian|osiąg/)) {
    return Award;
  }

  if (value.match(/talent/)) {
    return Gem;
  }

  if (value.match(/pozytyw/)) {
    return Sun;
  }

  if (value.match(/perspektyw|reinterpret/)) {
    return GitBranchPlus;
  }

  if (value.match(/negatyw|odporno/)) {
    return Anchor;
  }

  if (value.match(/spokój|relaks|uspokoj/)) {
    return Waves;
  }

  return Sparkles;
};

const PathCard = ({
  icon = "🎯",
  title,
  subtitle,
  description,
  features = [],
  featuresHeader = "Co będziesz robić:",
  idealFor,
  color = "primary",
  bgGradient = "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  buttonText,
  onButtonClick,
  buttonDisabled = false,
}) => {
  return (
    <div className="card path-card h-100 border-0 position-relative overflow-hidden">
      {/* Header */}
      <div
        className="card-header text-white text-center py-4 position-relative"
        style={{ background: bgGradient }}
      >
        <div className="path-icon display-3 mb-2">{icon}</div>
        {title && (
          <h4 className="fw-bold mb-1">
            {title}
          </h4>
        )}
        {subtitle && <p className="mb-0 opacity-90">{subtitle}</p>}
      </div>

      {/* Body */}
      <div className="card-body p-4 d-flex flex-column">
        <div className="flex-grow-1">
          {description && <p className="text-muted mb-4">{description}</p>}

          {features.length > 0 && (
            <div className="features-list mb-4">
              <h6 className="fw-bold mb-3 text-dark">{featuresHeader}</h6>
              {features.map((feature, idx) => {
                const Icon = pickFeatureIcon(feature);
                const tone = tonePalette[color] || tonePalette.default;

                return (
                  <div key={idx} className="d-flex align-items-start mb-2">
                    <span className="path-feature-icon me-2 mt-1" aria-hidden="true">
                      <Icon size={24} style={{ color: tone }} />
                    </span>
                    <small className="text-muted">{feature}</small>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {idealFor && (
          <div className="ideal-for text-center mt-2">
            <strong className="d-block mb-1">Idealna dla Ciebie, jeśli:</strong>
            <span
              className="d-inline-block text-decoration-underline"
              style={{ color: "#2563eb", fontWeight: 600 }}
            >
              {idealFor}
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      {(buttonText || typeof onButtonClick === "function") && (
        <div className="card-footer bg-transparent border-0 p-4 pt-0">
          <button
            className="btn btn-secondary w-100 fw-semibold path-card-btn"
            onClick={onButtonClick}
            disabled={buttonDisabled}
          >
            {buttonDisabled && <i className="bi bi-lock me-2" />}
            {buttonText || "Dowiedz się więcej"}
          </button>
        </div>
      )}
    </div>
  );
};

export default PathCard;
