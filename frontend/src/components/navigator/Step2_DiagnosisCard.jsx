import React from "react";
import { Brain, Activity } from "lucide-react";

function getSummary(ds) {
  if (!ds) return null;
  return ds.podsumowanie || ds.summary || null;
}

function getSignals(ds) {
  if (!ds) return [];
  const arr = ds.sygnaly_reakcji || ds.signals || [];
  return Array.isArray(arr) ? arr : [];
}

export default function Step2_DiagnosisCard({ diagnosticSummary, distortionCode, title }) {
  const summary = getSummary(diagnosticSummary);
  const signals = getSignals(diagnosticSummary);
  const heading = title || 'Zidentyfikowany wzorzec myślowy';

  return (
    <div className="nw-step nw-step2">
      <div className="nw-section">
        <div className="nw-section-header">
          <Brain size={18} />
          <span>{heading}</span>
        </div>
        <div className="nw-diagnosis-code">
          {distortionCode ? distortionCode : "(w trakcie identyfikacji)"}
        </div>
      </div>

      <div className="nw-section">
        <div className="nw-section-header">
          <span>Podsumowanie sytuacji</span>
        </div>
        <div className="nw-paragraph">{summary || "Brak podsumowania."}</div>
      </div>

      {signals && signals.length > 0 && (
        <div className="nw-section">
          <div className="nw-section-header">
            <Activity size={16} />
            <span>Kluczowe sygnały</span>
          </div>
          <ul className="nw-list">
            {signals.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
