import React from "react";
import "./BadgeCard.css";
import { BADGE_PLACEHOLDER_SRC } from "../../utils/badgeAssets";

const TOOL_NAME_MAP = {
  NAVIGATOR_SPOKOJU: "Nawigator Spokoju",
  STRESS_JOURNAL: "Dziennik Stresu",
  CONFIDENCE_BUILDER: "Budowanie Pewności",
  INNER_CRITIC_REFRAMER: "Oswajanie Wewnętrznego Krytyka",
  POSITIVE_PERSPECTIVE: "Pozytywna Perspektywa",
  GOOD_MOMENTS_JOURNAL: "Dziennik Dobrych Chwil",
  RELAXATION_COACH: "Trener Relaksacji",
  AI_JOURNAL: "AI Journal",
};

function humanize(value) {
  if (typeof value !== "string") return String(value);
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w|\s\w/g, (c) => c.toUpperCase());
}

function parseCriteria(criteria) {
  if (!criteria || typeof criteria !== "object") {
    return "Brak danych o kryteriach.";
  }

  const {
    ai_tool_type,
    count,
    sessions,
    xp,
    level,
    streak_days,
    chapters_completed,
    action,
    events,
    description,
  } = criteria;

  // 1) Dedykowane przypadki narzędzi AI
  if ((ai_tool_type && count) || (ai_tool_type && sessions)) {
    const tool = TOOL_NAME_MAP[ai_tool_type] || humanize(ai_tool_type);
    const qty = count || sessions;
    return `Ukończ ${qty} sesji z ${tool}.`;
  }

  // 2) XP
  if (typeof xp === "number" && xp > 0) {
    if (action) {
      return `Zdobądź ${xp} XP poprzez: ${humanize(action)}.`;
    }
    return `Zdobądź ${xp} XP.`;
  }

  // 3) Poziom doświadczenia
  if (typeof level === "number" && level > 0) {
    return `Osiągnij poziom ${level}.`;
  }

  // 4) Seria dni
  if (typeof streak_days === "number" && streak_days > 0) {
    return `Utrzymaj serię ${streak_days} dni aktywności.`;
  }

  // 5) Postęp fabularny
  if (typeof chapters_completed === "number" && chapters_completed > 0) {
    return `Ukończ ${chapters_completed} rozdziałów fabuły.`;
  }

  // 6) Lista zdarzeń/akcji
  if (Array.isArray(events) && events.length > 0) {
    const list = events.map((e) => humanize(e)).join(", ");
    return `Wykonaj: ${list}.`;
  }

  // 7) Opis bezpośrednio w kryteriach
  if (typeof description === "string" && description.trim().length > 0) {
    return description.trim();
  }

  // 8) Fallback – generuj czytelny opis z par klucz-wartość
  const pairs = Object.entries(criteria)
    .map(([k, v]) => `${humanize(k)}: ${Array.isArray(v) ? v.join(", ") : humanize(String(v))}`)
    .join(", ");
  return pairs ? `Spełnij kryteria: ${pairs}.` : "Spełnij wymagane kryteria.";
}

const BadgeCard = ({ badge }) => {
  const isEarned = Boolean(badge?.isEarned);
  const rarity = badge?.rarity || "COMMON";
  const rarityDisplay = badge?.rarity_display || "Pospolita";
  const iconSrc = badge?.icon_url || BADGE_PLACEHOLDER_SRC;

  const criteriaText = parseCriteria(badge?.criteria);
  const shouldShowCriteria = !badge?.description && criteriaText;

  return (
    <article className={`badge-card ${isEarned ? "earned" : ""}`}>
      <div className="badge-card__icon" aria-hidden="true">
        <img src={iconSrc} alt="" />
      </div>

      <div className="badge-card__content">
        <div className="badge-card__header">
          <h3 className="badge-card__title">{badge?.display_name || "Odznaka"}</h3>
          <span className={`rarity-pill ${rarity}`}>{rarityDisplay}</span>
        </div>

        {badge?.description && (
          <p className="badge-card__desc">{badge.description}</p>
        )}

        {shouldShowCriteria && (
          <p className="badge-card__hint">{criteriaText}</p>
        )}
      </div>
    </article>
  );
};

export default BadgeCard;
