import React from "react";
import { Wrench, FlaskConical, Compass, MessageSquare, ListChecks, Timer } from "lucide-react";

function getField(obj, keys) {
  if (!obj) return null;
  for (const k of keys) {
    if (obj[k]) return obj[k];
  }
  return null;
}

function toArrayMaybe(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') return [v];
  return [];
}

export default function Step4_ToolkitCard({ toolkit, mantraLabel, compassLabel }) {
  const technika = getField(toolkit, ["technika", "technique"]);
  const eksperyment = getField(toolkit, ["mikro_eksperyment", "experiment"]);
  const pytanie = getField(toolkit, ["pytanie_kompas", "compass"]);
  const mantra = getField(toolkit, ["mantra", "afirmacja", "affirmation"]);
  const steps = toArrayMaybe(getField(toolkit, ["kroki", "steps"]));
  const note = getField(toolkit, ["notatka", "wskazowka", "note", "tip"]);
  const duration = getField(toolkit, ["czas", "czas_trwania", "duration"]);
  const mLabel = mantraLabel || 'Twoja mantra wzmacniająca';
  const cLabel = compassLabel || 'Twoje pytanie‑kompas';

  return (
    <div className="nw-step nw-step4">
      <div className="nw-stage-meta">
        {duration && (
          <span className="nw-chip">
            <Timer size={14} /> {duration}
          </span>
        )}
      </div>
      <div className="nw-action-layout">
        {/* Główna karta akcji */}
        <div className="nw-hero-card">
          <div className="nw-hero-title">Twoje główne zadanie na dziś</div>
          {technika && (
            <div className="nw-hero-tech">
              <span className="label"><Wrench size={14} /> Technika</span>
              <span className="text">{technika}</span>
            </div>
          )}
          {eksperyment && (
            <div className="nw-hero-exp">
              <div className="label"><FlaskConical size={16} /> Mikro‑eksperyment</div>
              <div className="text">{eksperyment}</div>
            </div>
          )}
          {steps && steps.length > 0 && (
            <div className="nw-hero-steps">
              <div className="label"><ListChecks size={16} /> Jak to zrobić (kroki)</div>
              <ul className="nw-steps-list">
                {steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {note && (
            <div className="nw-hero-note">
              <MessageSquare size={14} /> {note}
            </div>
          )}
        </div>
        {/* Karty wsparcia */}
        <div className="nw-support-cards">
          {mantra && (
            <div className="nw-support-card">
              <div className="nw-support-label"><MessageSquare size={14} /> {mLabel}</div>
              <div className="nw-support-text">{mantra}</div>
            </div>
          )}
          {pytanie && (
            <div className="nw-support-card">
              <div className="nw-support-label"><Compass size={14} /> {cLabel}</div>
              <div className="nw-support-text">{pytanie}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
