import React from "react";
import { Compass, Activity } from "lucide-react";

const DiagnosticMessage = ({ data }) => {
  const summary = data?.podsumowanie || data?.summary || null;
  const signals = data?.sygnaly_reakcji || data?.signals || [];

  return (
    <div className="aj-diagnostic">
      <div className="aj-diag-header">
        <Compass size={16} /> Podsumowanie diagnostyczne
      </div>
      {summary && <div className="aj-diag-summary">{summary}</div>}
      {Array.isArray(signals) && signals.length > 0 && (
        <div className="aj-diag-signals">
          <div className="aj-diag-signals-title"><Activity size={14} /> Sygnały/obserwacje</div>
          <ul>
            {signals.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DiagnosticMessage;

