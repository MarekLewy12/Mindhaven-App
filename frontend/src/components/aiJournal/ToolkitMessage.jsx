import React from "react";
import { Wrench, FlaskConical, Compass } from "lucide-react";

const ToolkitMessage = ({ data }) => {
  const technika = data?.technika || data?.technique || null;
  const eksperyment = data?.mikro_eksperyment || data?.experiment || null;
  const pytanie = data?.pytanie_kompas || data?.compass || null;

  return (
    <div className="aj-toolkit">
      {technika && (
        <div className="aj-tk-item">
          <div className="aj-tk-label"><Wrench size={14} /> Technika</div>
          <div className="aj-tk-text">{technika}</div>
        </div>
      )}
      {eksperyment && (
        <div className="aj-tk-item">
          <div className="aj-tk-label"><FlaskConical size={14} /> Mikro‑eksperyment</div>
          <div className="aj-tk-text">{eksperyment}</div>
        </div>
      )}
      {pytanie && (
        <div className="aj-tk-item">
          <div className="aj-tk-label"><Compass size={14} /> Pytanie‑kompas</div>
          <div className="aj-tk-text">{pytanie}</div>
        </div>
      )}
    </div>
  );
};

export default ToolkitMessage;

