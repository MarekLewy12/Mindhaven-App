import React from "react";
import { HelpingHand, Lightbulb } from "lucide-react";

const AssistanceMessage = ({ data }) => {
  const options = data?.opcje_pomocy || data?.sugestie || data?.pomoc || data?.pytania_pomocnicze || [];
  const hint = data?.wskazowka || data?.tip || null;

  return (
    <div className="aj-assist">
      {Array.isArray(options) && options.length > 0 && (
        <div className="aj-ch-item">
          <div className="aj-ch-label">
            <HelpingHand size={14} /> Pomoc
          </div>
          <ul className="aj-ch-list">
            {options.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      )}
      {hint && (
        <div className="aj-ch-item">
          <div className="aj-ch-label">
            <Lightbulb size={14} /> Wskazówka
          </div>
          <div className="aj-ch-text">{hint}</div>
        </div>
      )}
    </div>
  );
};

export default AssistanceMessage;

