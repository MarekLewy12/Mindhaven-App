import React from "react";
import { Flame, HelpCircle, Lightbulb } from "lucide-react";

const ChallengeMessage = ({ data }) => {
  const wyzwanie = data?.wyzwanie || data?.challenge || null;
  const pytania = data?.pytania_pomocnicze || data?.questions || [];
  const wskazowka = data?.wskazowka || data?.tip || null;

  return (
    <div className="aj-challenge">
      {wyzwanie && (
        <div className="aj-ch-item">
          <div className="aj-ch-label">
            <Flame size={14} /> Wyzwanie
          </div>
          <div className="aj-ch-text">{wyzwanie}</div>
        </div>
      )}

      {Array.isArray(pytania) && pytania.length > 0 && (
        <div className="aj-ch-item">
          <div className="aj-ch-label">
            <HelpCircle size={14} /> Pytania pomocnicze
          </div>
          <ul className="aj-ch-list">
            {pytania.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {wskazowka && (
        <div className="aj-ch-item">
          <div className="aj-ch-label">
            <Lightbulb size={14} /> Wskazówka
          </div>
          <div className="aj-ch-text">{wskazowka}</div>
        </div>
      )}
    </div>
  );
};

export default ChallengeMessage;

