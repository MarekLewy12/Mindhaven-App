import React from "react";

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
              {features.map((feature, idx) => (
                <div key={idx} className="d-flex align-items-start mb-2">
                  <i className={`bi bi-check-circle-fill text-${color} me-2 mt-1`}></i>
                  <small className="text-muted">{feature}</small>
                </div>
              ))}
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
            className={`btn btn-${color} w-100 rounded-pill fw-bold`}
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

