import React, { useEffect, useState } from "react";
import {
  Wind,
  ShieldCheck,
  Feather,
  BarChart3,
  Sun,
  Heart,
  Lightbulb,
  Sparkles,
  MousePointerClick,
  BookOpenCheck,
  Flower,
  TreePalm,
  Waves,
  Leaf,
  Star,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import "./styles/WelcomePanel.css";

const OazaSpokojuWelcomePanel = ({ userName, onProceed }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="oaza-page">
      {/* FLOATING PARTICLES */}
      <div className="floating-particles">
        <div className="particle particle-1">
          <Leaf size={20} />
        </div>
        <div className="particle particle-2">
          <Star size={16} />
        </div>
        <div className="particle particle-3">
          <Flower size={18} />
        </div>
        <div className="particle particle-4">
          <Waves size={22} />
        </div>
        <div className="particle particle-5">
          <Sparkles size={14} />
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="oaza-hero">
        <div className="hero-background">
          <div className="gradient-orb orb-1"></div>
          <div className="gradient-orb orb-2"></div>
          <div className="gradient-orb orb-3"></div>
        </div>

        <div className="welcome-wrap">
          <div className={`hero-content ${isVisible ? "animate-in" : ""}`}>
            {/* AVATAR I IKONA */}
            <div className="hero-avatar">
              <div className="avatar-background">
                <div className="avatar-icon">
                  <TreePalm size={64} strokeWidth={1.5} />
                </div>
              </div>
              <div className="welcome-badge">
                <Heart size={16} />
                <span>Witaj w Oazie</span>
              </div>
            </div>

            {/* TYTUŁ */}
            <h1 className="hero-title">
              Cześć <span className="username">{userName}</span>!
              <br />
              <span className="gradient-text">Twoja Oaza Spokoju</span>
            </h1>

            <p className="hero-subtitle">
              Odkryj przestrzeń wewnętrznego spokoju, gdzie każdy oddech
              prowadzi Cię do równowagi, a każde ćwiczenie buduje Twoją
              odporność na stres.
            </p>

            {/* HERO STATS */}
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-icon">
                  <Wind size={24} />
                </div>
                <div className="stat-content">
                  <span className="stat-number">2</span>
                  <span className="stat-label">Narzędzia spokoju</span>
                </div>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-icon">
                  <Sparkles size={24} />
                </div>
                <div className="stat-content">
                  <span className="stat-number">∞</span>
                  <span className="stat-label">Możliwości rozwoju</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* WAVY DIVIDER */}
        <div className="wave-divider">
          <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,64C960,75,1056,85,1152,80C1248,75,1344,53,1392,42.7L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
              fill="var(--oaza-bg-light)"
            />
          </svg>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="oaza-content">
        <div className="welcome-wrap">
          {/* INTRODUCTION CARD */}
          <div className="intro-card glass-card animate-on-scroll">
            <div className="card-icon">
              <ShieldCheck size={32} />
            </div>
            <h2>Miejsce tylko dla Ciebie</h2>
            <p>
              Ta przestrzeń została stworzona z myślą o Twoim spokoju i
              prywatności. Tutaj możesz bezpiecznie eksplorować swoje emocje,
              budować odporność na stres i odkrywać techniki, które przynoszą Ci
              prawdziwą ulgę.
            </p>
            <div className="card-accent"></div>
          </div>

          {/* BENEFITS SECTION */}
          <div className="benefits-section animate-on-scroll">
            <h2 className="section-title">
              <Feather className="title-icon" />
              Co zyskasz na tej podróży?
            </h2>

            <div className="benefits-grid">
              <div className="benefit-item">
                <div className="benefit-icon">
                  <CheckCircle2 size={24} />
                </div>
                <h3>Samoświadomość</h3>
                <p>Zrozumiesz swoje unikalne wzorce reakcji na stres</p>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <CheckCircle2 size={24} />
                </div>
                <h3>Skuteczne techniki</h3>
                <p>Zbudujesz osobisty zestaw sprawdzonych metod relaksacji</p>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <CheckCircle2 size={24} />
                </div>
                <h3>Trwały spokój</h3>
                <p>
                  Nauczysz się świadomie budować równowagę w codziennym życiu
                </p>
              </div>
            </div>
          </div>

          {/* TOOLS SECTION */}
          <div className="tools-section animate-on-scroll">
            <h2 className="section-title">
              <Sun className="title-icon" />
              Twoje narzędzia spokoju
            </h2>

            <div className="tools-grid">
              <div className="tool-card glass-card">
                <div className="tool-header">
                  <div className="tool-icon">
                    <BarChart3 size={48} />
                  </div>
                  <div className="tool-badge">Narzędzie #1</div>
                </div>
                <h3>Dziennik Stresu i Strategii</h3>
                <p>
                  Twoje osobiste laboratorium do obserwacji i analizy. Zapisuj
                  doświadczenia, odkrywaj wzorce i znajdź to, co naprawdę Ci
                  pomaga.
                </p>
                <div className="tool-features">
                  <span>• Analiza wzorców stresu</span>
                  <span>• Strategie radzenia sobie</span>
                  <span>• Wsparcie AI (opcjonalne)</span>
                </div>
              </div>

              <div className="tool-card glass-card">
                <div className="tool-header">
                  <div className="tool-icon">
                    <Heart size={48} />
                  </div>
                  <div className="tool-badge">Narzędzie #2</div>
                </div>
                <h3>Kieszonkowy Trener Relaksu</h3>
                <p>
                  Twoja apteczka pierwszej pomocy na trudne chwile. Krótkie,
                  skuteczne ćwiczenia, które przynoszą ulgę tu i teraz.
                </p>
                <div className="tool-features">
                  <span>• Ćwiczenia oddechowe</span>
                  <span>• Techniki uważności</span>
                  <span>• Personalizowane wsparcie</span>
                </div>
              </div>
            </div>
          </div>

          {/* JOURNEY STEPS */}
          <div className="journey-section animate-on-scroll">
            <h2 className="section-title">
              <Lightbulb className="title-icon" />
              Jak zbudować swoją oazę?
            </h2>

            <div className="steps-timeline">
              <div className="step-item">
                <div className="step-number">1</div>
                <div className="step-content">
                  <div className="step-icon">
                    <MousePointerClick size={24} />
                  </div>
                  <h3>Obserwuj świadomie</h3>
                  <p>
                    Zauważaj i zapisuj swoje doświadczenia bez osądzania. Każda
                    obserwacja to cenny wgląd w siebie.
                  </p>
                </div>
              </div>

              <div className="step-connector"></div>

              <div className="step-item">
                <div className="step-number">2</div>
                <div className="step-content">
                  <div className="step-icon">
                    <BookOpenCheck size={24} />
                  </div>
                  <h3>Eksperymentuj z radością</h3>
                  <p>
                    Testuj różne narzędzia i techniki. Odkryj to, co rezonuje z
                    Tobą i przynosi prawdziwą ulgę.
                  </p>
                </div>
              </div>

              <div className="step-connector"></div>

              <div className="step-item">
                <div className="step-number">3</div>
                <div className="step-content">
                  <div className="step-icon">
                    <Flower size={24} />
                  </div>
                  <h3>Pielęgnuj swój rozwój</h3>
                  <p>
                    Buduj trwałe nawyki spokoju, tworząc własną, unikalną
                    bibliotekę technik relaksacyjnych.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* MOTIVATIONAL QUOTE */}
          <div className="quote-section animate-on-scroll">
            <div className="quote-card glass-card">
              <div className="quote-icon">
                <Star size={32} />
              </div>
              <blockquote>
                "Spokój nie oznacza być w miejscu, gdzie nie ma hałasu, kłopotów
                czy ciężkiej pracy. Spokój oznacza być pośród tego wszystkiego i
                zachować w sercu ciszę."
              </blockquote>
              <div className="quote-decoration"></div>
            </div>
          </div>

          {/* REMINDER BOX */}
          <div className="reminder-section animate-on-scroll">
            <div className="reminder-card glass-card">
              <div className="reminder-icon">
                <Heart size={24} />
              </div>
              <div className="reminder-content">
                <h3>Pamiętaj o sobie</h3>
                <p>
                  Ta podróż to maraton, nie sprint. Bądź dla siebie wyrozumiały
                  i cierpliwy. Każdy, nawet najmniejszy krok w kierunku spokoju,
                  jest ogromnym sukcesem.
                </p>
              </div>
            </div>
          </div>

          {/* CTA SECTION */}
          <div className="cta-section animate-on-scroll">
            <div className="cta-card glass-card">
              <div className="cta-icon">
                <TreePalm size={48} />
              </div>
              <h2>Twoja oaza spokoju czeka</h2>
              <p>
                Zrób pierwszy, świadomy krok w kierunku spokojniejszego jutra.
                Rozpocznij podróż do wewnętrznej harmonii już dziś.
              </p>

              <button className="cta-button" onClick={onProceed}>
                <span>Rozpoczynam swoją podróż</span>
                <ArrowRight size={20} />
                <div className="button-glow"></div>
              </button>

              <div className="cta-note">
                <Sparkles size={16} />
                <span>Twoja prywatność jest w pełni chroniona</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OazaSpokojuWelcomePanel;
