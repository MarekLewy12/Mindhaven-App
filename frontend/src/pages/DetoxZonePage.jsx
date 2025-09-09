import React from "react";
import { useOutletContext } from "react-router-dom";
import {
  CloudRain,
  Trees,
  Eye,
  Heart,
  Volume2,
  Maximize2,
  Sparkles,
  Clock,
  Wind,
  Keyboard,
} from "lucide-react";
import { motion } from "framer-motion";
import { logActivity } from "../api/analytics";
import "../components/dashboard/styles/Dashboard.css";
import SectionHeader from "../components/dashboard/SectionHeader";

const presets = [
  {
    code: "calm",
    title: "Uspokojenie",
    sub: "5 min • deszcz • afirmacje ON",
    hint: "Gdy czujesz napięcie i chcesz wyciszenia.",
    Icon: CloudRain,
    className: "preset-calm",
  },
  {
    code: "breath",
    title: "Oddech",
    sub: "4 min • las • pacer 4–6",
    hint: "Gdy potrzebujesz rytmu i koncentracji.",
    Icon: Trees,
    className: "preset-breath",
  },
  {
    code: "eyes",
    title: "Pauza dla oczu",
    sub: "60 s • punkt",
    hint: "Krótki odpoczynek dla oczu.",
    Icon: Eye,
    className: "preset-eyes",
  },
];

export default function DetoxZonePage() {
  const outletContext = useOutletContext();
  const name = outletContext?.dashboardData?.user?.display_name || "";

  React.useEffect(() => {
    logActivity("RELAXATION_ZONE_OPEN").catch(() => {});
  }, []);

  return (
    <div className="detox-zone-page">
      <div className="detox-waves" aria-hidden>
        <div className="wave wave-1" />
        <div className="wave wave-2" />
      </div>
      <div className="detox-waves-bottom" aria-hidden>
        <div className="wave wave-1" />
        <div className="wave wave-2" />
      </div>
      <div className="detox-content">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="text-center detox-hero-center"
        >
          <h1 className="detox-hero-title">
            Witaj{" "}
            {name ? <span className="user-name-highlight">{name}</span> : ""} w
            Twojej strefie detoksu
          </h1>
          <p className="detox-hero-sub">
            Miejsce na wyciszenie i regenerację. Wybierz krótką praktykę
            dopasowaną do chwili – bez planowania, bez napięcia.
          </p>

          <div
            className="detox-info-chips"
            role="list"
            aria-label="Informacje o sesji"
          >
            <span className="chip" role="listitem">
              <Maximize2 size={16} /> pełny ekran
            </span>
            <span className="chip" role="listitem">
              <Volume2 size={16} /> ambient
            </span>
            <span className="chip" role="listitem">
              <Heart size={16} /> dobrostan
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="detox-section"
        >
          {/* Szybki start */}
          <div className="detox-quickstart-card card shadow-sm card-variant-activity mb-4">
            <div className="card-body">
              <div className="detox-quickstart">
                <div className="qs-left">
                  <SectionHeader
                    title="Szybki start — 2 kliknięcia do ulgi"
                    Icon={Sparkles}
                  />
                  <div className="qs-meta">
                    <span className="chip">
                      <Clock size={14} /> 5 min
                    </span>
                    <span className="chip">
                      <CloudRain size={14} /> deszcz
                    </span>
                    <span className="chip">
                      <Heart size={14} /> afirmacje ON
                    </span>
                  </div>
                  <p className="qs-sub">
                    Domyślne uspokojenie. Idealne, gdy chcesz na chwilę odciąć
                    hałas dnia.
                  </p>
                  <button
                    className="btn btn-light rounded-pill px-4 fw-bold"
                    type="button"
                    disabled
                  >
                    Start (wkrótce)
                  </button>
                </div>
                <div className="qs-right" aria-hidden>
                  <div className="qs-visual-breath">
                    <div className="qb-orb" />
                    <div className="qb-ring qb-ring-1" />
                    <div className="qb-ring qb-ring-2" />
                    <div className="qb-ring qb-ring-3" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <SectionHeader title="Wybierz preset" Icon={Wind} />
          <div className="detox-zone-grid">
            {presets.map(({ code, title, sub, hint, Icon, className }) => (
              <button
                key={code}
                className={`detox-zone-card ${className}`}
                aria-label={`${title} – ${sub}`}
                onClick={() => {
                  /* w kolejnej iteracji uruchomimy preset */
                }}
              >
                <span className="dzc-icon" aria-hidden>
                  <Icon size={20} />
                </span>
                <span className="dzc-title">{title}</span>
                <span className="dzc-sub">{sub}</span>
                <span className="dzc-hint">{hint}</span>
              </button>
            ))}
          </div>

          <div className="detox-info-grid">
            <div className="detox-info-col">
              <SectionHeader title="Dlaczego to działa" Icon={Heart} />
              <div className="detox-benefits-grid">
                <div className="benefit-card">
                  <div className="b-icon" aria-hidden>
                    <Wind size={18} />
                  </div>
                  <div className="b-title">Uspokojenie oddechu</div>
                  <div className="b-text">
                    Powolny rytm oddechu wspiera układ nerwowy i obniża
                    napięcie.
                  </div>
                </div>
                <div className="benefit-card">
                  <div className="b-icon" aria-hidden>
                    <CloudRain size={18} />
                  </div>
                  <div className="b-title">Przyjazne tło</div>
                  <div className="b-text">
                    Delikatny ambient deszczu maskuje bodźce i ułatwia
                    skupienie.
                  </div>
                </div>
                <div className="benefit-card">
                  <div className="b-icon" aria-hidden>
                    <Eye size={18} />
                  </div>
                  <div className="b-title">Ulga dla oczu</div>
                  <div className="b-text">
                    Krótka przerwa zmniejsza zmęczenie wzroku i poprawia
                    komfort.
                  </div>
                </div>
              </div>
            </div>
            <div className="detox-info-col">
              <SectionHeader title="Jak to działa" Icon={Sparkles} />
              <div className="detox-steps">
                <div className="step">
                  <div className="s-num">1</div>
                  <div>
                    <div className="s-title">Wybierz preset</div>
                    <div className="s-text">
                      Uspokojenie, oddech lub pauza dla oczu — dopasuj do
                      chwili.
                    </div>
                  </div>
                </div>
                <div className="step">
                  <div className="s-num">2</div>
                  <div>
                    <div className="s-title">Wejdź w pełny ekran</div>
                    <div className="s-text">
                      Kliknij start i pozwól, by scena delikatnie Cię wyciszyła.
                    </div>
                  </div>
                </div>
                <div className="step">
                  <div className="s-num">3</div>
                  <div>
                    <div className="s-title">Oddychaj i odpoczywaj</div>
                    <div className="s-text">
                      Przenieś się na chwilę w miejsce spokoju i ukojenia.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Wskazówki i skróty */}
          <SectionHeader title="Wskazówki i skróty" Icon={Keyboard} />
          <div className="detox-tips-grid">
            <div className="tips">
              <ul>
                <li>
                  Najłatwiej zacząć od „Uspokojenie” — jest łagodne i
                  uniwersalne.
                </li>
                <li>
                  Jeśli masz mało czasu, wybierz „Pauza dla oczu” — 60 sekund
                  ulgi.
                </li>
                <li>
                  Możesz wyłączyć afirmacje, jeśli wolisz ciszę z samym
                  ambientem.
                </li>
              </ul>
            </div>
            <div className="shortcuts">
              <div
                className="shortcuts-chips"
                role="list"
                aria-label="Skróty klawiaturowe"
              >
                <span className="chip" role="listitem">
                  Spacja — pauza/wznów
                </span>
                <span className="chip" role="listitem">
                  M — wycisz
                </span>
                <span className="chip" role="listitem">
                  Esc — wyjście
                </span>
              </div>
              <p className="small text-muted mt-2">
                W trybie „Reduce motion” animacje będą ograniczone.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
