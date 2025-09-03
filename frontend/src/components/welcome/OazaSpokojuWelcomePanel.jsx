import React from "react";
import {
  Wind,
  ShieldCheck,
  Feather,
  BarChart3,
  Sun,
  BrainCircuit,
  Lightbulb,
  Sparkles,
  MousePointerClick,
  BookOpenCheck,
  Flower,
} from "lucide-react";
import "./styles/WelcomePanel.css";

const OazaSpokojuWelcomePanel = ({ userName, onProceed }) => {
  return (
    <div className="oaza-page">
      {/* HERO */}
      <section className="oaza-hero">
        <div className="oaza-hero-background-deco" />
        <div className="welcome-wrap">
          <div className="oaza-hero-icon">
            <Wind size={64} strokeWidth={1.5} />
          </div>
          <h1>
            Witaj, <span className="username">{userName}</span> w Oazie Spokoju
          </h1>
          <p className="oaza-hero-sub">
            Twojej osobistej przystani, gdzie nauczysz się żeglować przez fale
            stresu i odnaleźć wewnętrzną równowagę.
          </p>
        </div>
      </section>

      {/* TREŚĆ */}
      <section className="oaza-content">
        <div className="welcome-wrap">
          {/* Empatyczne wprowadzenie */}
          <div className="card animated-card">
            <div className="card-header">
              <ShieldCheck className="card-icon-primary" />
              <h2>Zanim zaczniemy, pamiętaj...</h2>
            </div>
            <p className="card-intro">
              To zupełnie naturalne, że czujesz się przytłoczony/a. Życie bywa
              wymagające. Ta przestrzeń jest dla Ciebie — bezpieczna, wolna od
              oceny i gotowa, by wspierać Cię na każdym kroku.
            </p>
          </div>

          {/* Czego się nauczysz */}
          <div className="card animated-card">
            <div className="card-header">
              <Feather className="card-icon-primary" />
              <h2>Co czeka na Ciebie w tej podróży?</h2>
            </div>
            <ul className="benefits-list">
              <li>
                <Sparkles className="check-icon" size={20} />
                Zrozumiesz swoje unikalne wzorce reakcji na stres.
              </li>
              <li>
                <Sparkles className="check-icon" size={20} />
                Zbudujesz osobisty zestaw skutecznych technik relaksacyjnych.
              </li>
              <li>
                <Sparkles className="check-icon" size={20} />
                Nauczysz się, jak świadomie budować spokój w codziennym życiu.
              </li>
            </ul>
          </div>

          {/* Narzędzia spokoju */}
          <h2 className="section-title">Twoje Narzędzia Spokoju</h2>
          <div className="tools-grid">
            <div className="tool-card animated-card">
              <div className="tool-icon">
                <BarChart3 size={40} />
              </div>
              <h3>Dziennik Stresu i Strategii</h3>
              <p>
                Twoje prywatne laboratorium do obserwacji i analizy. Zapisuj, co
                się dzieje i odkrywaj, co Ci pomaga.
              </p>
            </div>
            <div className="tool-card animated-card">
              <div className="tool-icon">
                <Sun size={40} />
              </div>
              <h3>Kieszonkowy Trener Relaksu</h3>
              <p>
                Twoja apteczka pierwszej pomocy na trudne chwile. Krótkie
                ćwiczenia, które przynoszą ulgę tu i teraz.
              </p>
            </div>
          </div>

          {/* Filozofia */}
          <div className="card philosophy-card animated-card">
            <div className="card-header">
              <BrainCircuit className="card-icon-primary" />
              <h2>Nasza Filozofia: Małe Kroki, Wielka Zmiana</h2>
            </div>
            <p>
              Nie wierzymy w rewolucje z dnia na dzień. Nasze podejście opiera
              się na sprawdzonych metodach uważności (mindfulness) i budowania
              samowspółczucia. Pokażemy Ci, jak poprzez regularne, drobne
              praktyki, możesz trwale zmienić swoją relację ze stresem.
            </p>
          </div>

          {/* Kroki */}
          <h2 className="section-title">Jak budować swoją oazę?</h2>
          <div className="steps-grid">
            <div className="step-card animated-card">
              <div className="step-icon">
                <MousePointerClick />
              </div>
              <h3>1. Obserwuj</h3>
              <p>Zauważaj i notuj swoje doświadczenia bez oceniania.</p>
            </div>
            <div className="step-card animated-card">
              <div className="step-icon">
                <BookOpenCheck />
              </div>
              <h3>2. Odkrywaj</h3>
              <p>
                Eksperymentuj z narzędziami, by znaleźć to, co rezonuje z Tobą.
              </p>
            </div>
            <div className="step-card animated-card">
              <div className="step-icon">
                <Flower />
              </div>
              <h3>3. Rozwijaj się</h3>
              <p>Pielęgnuj swoje nawyki, tworząc trwałą wewnętrzną siłę.</p>
            </div>
          </div>

          {/* Pudełko „Pamiętaj!” */}
          <div className="reminder-box animated-card">
            <Lightbulb className="reminder-icon" />
            <div>
              <p>
                <strong>Pamiętaj!</strong> Ta podróż to maraton, nie sprint.
                Bądź dla siebie wyrozumiały/a. Każdy, nawet najmniejszy krok,
                jest ogromnym sukcesem.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="cta-box animated-card">
            <h2>Twoja oaza spokoju czeka</h2>
            <p>
              Zrób pierwszy, świadomy krok w kierunku spokojniejszego jutra.
            </p>
            <button className="cta-button" onClick={onProceed}>
              Rozpoczynam swoją podróż
              <Sparkles size={20} style={{ marginLeft: "10px" }} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OazaSpokojuWelcomePanel;
