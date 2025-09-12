import React from "react";

function withinLastDays(dateString, days = 7) {
  if (!dateString) return false;
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
}

const KpiStrip = ({ gamification, activities }) => {
  const level = gamification?.current_level ?? null;
  const xpCurrent = gamification?.xp_current ?? 0;
  const xpNext = gamification?.xp_for_next_level ?? xpCurrent;
  const xpToNext = Math.max(0, xpNext - xpCurrent);

  const recent7 = Array.isArray(activities)
    ? activities.filter((a) => withinLastDays(a?.created_at, 7)).length
    : 0;

  const kpis = [
    {
      label: "Poziom",
      value: level !== null ? `${level}` : "—",
    },
    {
      label: "XP do następnego",
      value: xpToNext > 0 ? xpToNext.toLocaleString("pl-PL") : "0",
    },
    {
      label: "Aktywność 7 dni",
      value: recent7.toLocaleString("pl-PL"),
    },
  ];

  return (
    <section className="kpi-strip">
      <div className="kpi-grid">
        {kpis.map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value">{k.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default KpiStrip;

