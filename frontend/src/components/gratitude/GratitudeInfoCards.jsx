import React from "react";
import {
  Heart,
  Brain,
  Sparkles,
  BookOpen,
  Target,
  Trophy,
  MessageCircle,
  Lightbulb,
  CheckCircle2,
  Clock,
} from "lucide-react";
import SectionHeader from "../dashboard/SectionHeader";

const GratitudeInfoCards = ({ variantType, compact = false }) => {
  const getGamificationText = () => {
    switch (variantType) {
      case "POINTS_AND_LEVELS":
        return {
          actionText: "Za każdy wpis otrzymujesz punkty doświadczenia (XP)",
          aiResponseText: "Odpowiedź na pytanie AI daje dodatkowe XP",
          motivationText: "Zbieraj XP i awansuj na wyższe poziomy!",
        };
      case "BADGES_AND_ACHIEVEMENTS":
        return {
          actionText: "Regularne wpisy odblokowują nowe odznaki",
          aiResponseText: "Głębokie refleksje to droga do unikalnych osiągnięć",
          motivationText:
            "Każda seria wpisów przybliża Cię do kolejnej odznaki!",
        };
      case "NARRATIVE_JOURNEY":
        return {
          actionText: "Każdy wpis rozwija Twoją osobistą historię",
          aiResponseText: "Odpowiedzi na pytania AI pogłębiają Twoją narrację",
          motivationText:
            "Twoja podróż wdzięczności odkrywa kolejne rozdziały!",
        };
      default:
        return {
          actionText: "Za każdy wpis otrzymujesz punkty doświadczenia",
          aiResponseText: "Odpowiedź na pytanie AI daje dodatkowe nagrody",
          motivationText: "Regularna praktyka przynosi widoczne efekty!",
        };
    }
  };

  const gamificationText = getGamificationText();

  if (compact) {
    return (
      <div className="gratitude-info-cards compact">
        <div className="compact-info-row">
          <div className="compact-card">
            <Brain size={20} />
            <div>
              <h6>AI asystent</h6>
              <small>Pogłębiająca rozmowa</small>
            </div>
          </div>
          <div className="compact-card">
            <Heart size={20} />
            <div>
              <h6>Pozytywne myślenie</h6>
              <small>Rozwijaj wdzięczność</small>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gratitude-info-section">
      {/* Dlaczego warto prowadzić dziennik wdzięczności */}
      <div className="gratitude-info-card card shadow-sm card-variant-activity mb-4">
        <div className="card-body">
          <SectionHeader
            title="Dlaczego dziennik wdzięczności zmienia życie?"
            Icon={Heart}
          />
          <div className="gratitude-benefits-grid">
            <div className="benefit-card">
              <div className="b-icon" aria-hidden>
                <Heart size={18} />
              </div>
              <div className="b-title">Lepsze samopoczucie</div>
              <div className="b-text">
                Regularna praktyka wdzięczności zwiększa poziom szczęścia i
                zmniejsza stres.
              </div>
            </div>
            <div className="benefit-card">
              <div className="b-icon" aria-hidden>
                <Target size={18} />
              </div>
              <div className="b-title">Pozytywne myślenie</div>
              <div className="b-text">
                Trenuje umysł do dostrzegania dobrych aspektów codzienności.
              </div>
            </div>
            <div className="benefit-card">
              <div className="b-icon" aria-hidden>
                <Clock size={18} />
              </div>
              <div className="b-title">Tylko 2-3 minuty</div>
              <div className="b-text">
                Krótka praktyka, która może znacząco wpłynąć na Twój dzień.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Jak pracować z AI */}
      <div className="gratitude-info-card card shadow-sm card-variant-activity mb-4">
        <div className="card-body">
          <SectionHeader title="Jak pracować z AI?" Icon={MessageCircle} />
          <div className="gratitude-steps">
            <div className="step">
              <div className="s-num">1</div>
              <div>
                <div className="s-title">Napisz wpis wdzięczności</div>
                <div className="s-text">
                  Opisz rzeczy, sytuacje lub osoby, za które jesteś wdzięczny/a.
                  Może to być coś małego lub dużego.
                </div>
              </div>
            </div>
            <div className="step">
              <div className="s-num">2</div>
              <div>
                <div className="s-title">AI zadaje pytanie</div>
                <div className="s-text">
                  System automatycznie wygeneruje pytanie, które pomoże Ci
                  pogłębić refleksję nad Twoim wpisem.
                </div>
              </div>
            </div>
            <div className="step">
              <div className="s-num">3</div>
              <div>
                <div className="s-title">Odpowiedz (opcjonalnie)</div>
                <div className="s-text">
                  {gamificationText.aiResponseText}. Możesz także pominąć
                  pytanie, jeśli nie masz czasu.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wskazówki */}
      <div className="gratitude-info-card card shadow-sm card-variant-activity">
        <div className="card-body">
          <SectionHeader
            title="Wskazówki dla efektywnej praktyki"
            Icon={Lightbulb}
          />
          <div className="gratitude-tips-grid">
            <div className="tips">
              <ul>
                <li>
                  <CheckCircle2 size={16} className="me-2" />
                  Zapisuj zarówno małe (dobra kawa), jak i duże wydarzenia
                  (sukces w pracy).
                </li>
                <li>
                  <CheckCircle2 size={16} className="me-2" />
                  Staraj się być konkretny - zamiast "dobry dzień" napisz
                  "rozmowa z przyjacielem mnie rozweseliła".
                </li>
                <li>
                  <CheckCircle2 size={16} className="me-2" />
                  {gamificationText.actionText}.
                </li>
                <li>
                  <CheckCircle2 size={16} className="me-2" />
                  Najlepiej prowadzić dziennik codziennie, najlepiej wieczorem
                  przed snem.
                </li>
              </ul>
            </div>
            <div className="gamification-motivation">
              <div className="motivation-card">
                <div className="motivation-icon" aria-hidden>
                  <Target size={24} />
                </div>
                <div className="motivation-text">
                  {gamificationText.motivationText}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GratitudeInfoCards;
