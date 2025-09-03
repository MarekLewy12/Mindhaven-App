import React from "react";
import { CheckCircle, BarChart, Sun } from "lucide-react";
import "./styles/WelcomePanel.css";

const OazaSpokojuWelcomePanel = ({ userName, onProceed }) => {
  return (
    <div className="welcome-panel-container oaza-spokoju">
      <header className="welcome-header">
        <div className="icon">🌊</div>
        <h1>
          Witaj, <span className="username">{userName}</span> w Oazie Spokoju
        </h1>
        <p>
          Twoja przestrzeń do budowania wewnętrznego spokoju i radzenia sobie ze
          stresem
        </p>
      </header>

      <section className="welcome-section">
        <h2>Czego się nauczysz</h2>
        <ul className="benefits-list">
          <li>
            <CheckCircle className="check-icon" /> Rozpoznawać swoje reakcje na
            stres i napięcie
          </li>
          <li>
            <CheckCircle className="check-icon" /> Odkrywać skuteczne strategie
            radzenia sobie
          </li>
          <li>
            <CheckCircle className="check-icon" /> Budować swoją osobistą oazę
            wewnętrznego spokoju
          </li>
        </ul>
      </section>

      <section className="welcome-section">
        <h2>Twoje narzędzia spokoju</h2>
        <div className="tools-grid">
          <div className="tool-card">
            <div className="tool-icon">
              <BarChart size={40} />
            </div>
            <h3>Dziennik Stresu i Strategii</h3>
            <p>
              Śledź sytuacje stresowe, swoje reakcje i odkrywaj, co działa
              najlepiej właśnie dla Ciebie.
            </p>
          </div>
          <div className="tool-card">
            <div className="tool-icon">
              <Sun size={40} />
            </div>
            <h3>Kieszonkowy Trener Relaksu</h3>
            <p>
              Korzystaj z bazy ćwiczeń relaksacyjnych na każdą stresującą
              chwilę.
            </p>
          </div>
        </div>
      </section>

      <div className="reminder-box">
        <p>
          <strong>💡 Pamiętaj!</strong> Spokój buduje się małymi krokami. Nie
          oceniaj siebie surowo – nawet drobna zmiana to sukces na Twojej
          drodze.
        </p>
      </div>

      <div className="cta-box">
        <h2>Gotowy na swoją podróż ku spokojowi?</h2>
        <p>
          Pamiętaj – każdy krok, nawet najmniejszy, przybliża Cię do
          wewnętrznego spokoju.
        </p>
        <button className="cta-button" onClick={onProceed}>
          Rozpocznij budowanie swojej oazy 🕊️
        </button>
      </div>
    </div>
  );
};

export default OazaSpokojuWelcomePanel;
