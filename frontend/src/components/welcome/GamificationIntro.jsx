import React from "react";
import { Card, ProgressBar } from "react-bootstrap";
import { Award, BookOpen, Star, Target } from "lucide-react";

const contentMap = {
  POINTS_AND_LEVELS: {
    title: "Punkty i Poziomy",
    icon: <Target size={22} />,
    description:
      "Każda Twoja aktywność, jak wpis w dzienniku czy ćwiczenie relaksacyjne, to punkty doświadczenia (XP), które budują Twoją siłę spokoju. Obserwuj, jak rośniesz w siłę i zdobywasz kolejne poziomy!",
    extra: (
      <div className="mt-2">
        <div className="d-flex justify-content-between small text-muted">
          <span>Poziom 1</span>
          <span>Poziom 2</span>
        </div>
        <ProgressBar now={15} variant="info" className="mt-1" />
      </div>
    ),
  },
  BADGES_AND_ACHIEVEMENTS: {
    title: "Odznaki i Osiągnięcia",
    icon: <Award size={22} />,
    description:
      "Za regularność i małe zwycięstwa będziesz odkrywać unikalne odznaki. Każda z nich to symbol Twojego postępu i zaangażowania. Twoja pierwsza odznaka, 'Pierwszy Krok', jest już prawie Twoja!",
    extra: (
      <div className="mt-2 d-flex align-items-center justify-content-center text-muted">
        <Star size={28} className="me-2" />
        <span>Pierwszy Krok (wkrótce)</span>
      </div>
    ),
  },
  NARRATIVE_JOURNEY: {
    title: "Narracyjna Podróż",
    icon: <BookOpen size={22} />,
    description:
      "Twoja podróż do Oazy Spokoju właśnie się rozpoczyna. Każde wykonane ćwiczenie będzie odkrywać kolejny fragment opowieści, która pomoże Ci zrozumieć i rozwijać Twoją wewnętrzną siłę. Czas napisać pierwszy rozdział.",
    extra: null,
  },
};

const GamificationIntro = ({ variantType }) => {
  const key = variantType || "POINTS_AND_LEVELS";
  const data = contentMap[key] || contentMap.POINTS_AND_LEVELS;

  return (
    <Card className="gamification-intro-card">
      <Card.Body>
        <div className="d-flex align-items-center justify-content-center mb-2">
          <span className="card-icon">{data.icon}</span>
          <h5 className="card-title mb-0">Jak mierzony jest Twój postęp?</h5>
        </div>
        <p className="card-description mb-2">
          {data.description}
        </p>
        {data.extra}
      </Card.Body>
    </Card>
  );
};

export default GamificationIntro;
