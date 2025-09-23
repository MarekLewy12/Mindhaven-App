import React, { useState } from "react";
import { Card } from "react-bootstrap";
import { Compass } from "lucide-react";
import SectionHeader from "./SectionHeader";

const SimpleMoodCompass = ({ userName = "użytkowniku" }) => {
  const [selectedMood, setSelectedMood] = useState(null);

  const moods = [
    { emoji: "😊", label: "Świetnie", value: "great" },
    { emoji: "🙂", label: "Dobrze", value: "good" },
    { emoji: "😐", label: "Średnio", value: "neutral" },
    { emoji: "😟", label: "Kiepsko", value: "difficult" },
    { emoji: "😥", label: "Źle", value: "hard" },
  ];

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
  };

  return (
    <Card
      className="simple-mood-compass shadow-sm"
      style={{
        border: `4px solid var(--path-primary-color)`,
        boxShadow: `0 0 0 1px var(--path-primary-color, rgba(0,0,0,0.1))`,
        borderRadius: "12px",
      }}
    >
      <Card.Body className="p-3">
        <SectionHeader title="🧭 Jak się czujesz?" Icon={Compass} />

        <div className="text-center mb-3">
          <p className="mb-3 text-muted" style={{ fontSize: "0.9rem" }}>
            Kliknij w swój nastrój:
          </p>

          <div className="d-flex justify-content-center gap-2 flex-wrap">
            {moods.map((mood) => (
              <div
                key={mood.value}
                onClick={() => handleMoodSelect(mood)}
                className={`mood-emoji-container ${selectedMood?.value === mood.value ? "selected" : ""}`}
              >
                <span className="mood-emoji">{mood.emoji}</span>
                <span className="mood-label">{mood.label}</span>
              </div>
            ))}
          </div>

          {selectedMood && (
            <div className="mt-3 p-3 bg-light rounded-3">
              <div className="d-flex align-items-center justify-content-center mb-2">
                <span style={{ fontSize: "1.5rem", marginRight: "8px" }}>
                  {selectedMood.emoji}
                </span>
                <span className="fw-semibold">{selectedMood.label}</span>
              </div>
              <button className="btn btn-sm btn-outline-primary">
                Przejdź do pełnej sesji
              </button>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default SimpleMoodCompass;
