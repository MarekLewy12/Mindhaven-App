import React from "react";
import { Card } from "react-bootstrap";
import { Heart } from "lucide-react";
import SectionHeader from "./SectionHeader";
import DetoxPromoCard from "../detox/DetoxPromoCard";
import GratitudePromo from "../gratitude/GratitudePromo";

const DailyRitualsSection = () => {
  return (
    <Card className="daily-rituals-section border-0 shadow-sm">
      <Card.Body className="p-4">
        {/* Główna sekcja z nagłówkiem i opisem */}
        <div className="rituals-header-section">
          <SectionHeader title="Rytuały Codzienne" Icon={Heart} />
          <p className="text-muted mb-3" style={{ fontSize: "0.95rem" }}>
            Narzędzia na relaks, refleksję i detoks cyfrowy
          </p>
        </div>

        {/* Sekcja z narzędziami */}
        <div className="daily-rituals-grid">
          <div className="ritual-item">
            <DetoxPromoCard />
          </div>
          <div className="ritual-item">
            <GratitudePromo variant="dashboard" />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default DailyRitualsSection;
