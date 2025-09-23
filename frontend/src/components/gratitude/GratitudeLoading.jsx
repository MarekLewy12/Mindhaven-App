import React from "react";
import { Heart, Loader2 } from "lucide-react";

const GratitudeLoading = () => {
  return (
    <div className="gratitude-loading-container">
      <div className="gratitude-loading-content">
        <div className="loading-icon-wrapper">
          <Heart size={40} className="loading-heart" />
          <Loader2 size={24} className="loading-spinner" />
        </div>
        <h3 className="loading-title">Ładowanie dziennika wdzięczności...</h3>
        <p className="loading-subtitle">
          Przygotowujemy Twoje wpisy i pytania AI
        </p>
      </div>
    </div>
  );
};

export default GratitudeLoading;
