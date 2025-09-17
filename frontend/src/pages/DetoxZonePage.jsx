import React from "react";
import { createPortal } from "react-dom";
import { useOutletContext } from "react-router-dom";
import {
  CloudRain,
  Trees,
  Eye,
  Heart,
  Volume2,
  Maximize2,
  Minimize2,
  Sparkles,
  Clock,
  Wind,
  Keyboard,
  Pause,
  Play,
  VolumeX,
} from "lucide-react";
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
  const refetchDashboardDataSilent = outletContext?.refetchDashboardDataSilent;

  const [session, setSession] = React.useState(null); // { code, title, plannedSec, startedAt }
  const [remaining, setRemaining] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const [justFinished, setJustFinished] = React.useState(null); // { xpEarned }
  const [muted, setMuted] = React.useState(true);
  const videoRef = React.useRef(null);
  const overlayRef = React.useRef(null);
  const [isFs, setIsFs] = React.useState(false);
  const [affIdx, setAffIdx] = React.useState(0); // indeks afirmacji do wyświetlenia

  const PRESET_CONFIG = React.useMemo(
    () => ({
      calm: { seconds: 300 },
      breath: { seconds: 240 },
      eyes: { seconds: 60 },
    }),
    [],
  );
  const VIDEO_SRC = React.useMemo(
    () => ({
      calm: "/videos/rain.mp4",
      breath: "/videos/forest.mp4",
      eyes: "/videos/eye-focus.mp4",
    }),
    [],
  );

  // Afirmacje
  const AFFIRMATIONS = React.useMemo(
    () => ({
      calm: [
        "Oddycham spokojnie. Jestem bezpieczny.",
        "Zasługuję na odpoczynek.",
        "Kocham siebie i to kim jestem.",
        "Jestem tu i teraz.",
        "Każda chwila przynosi ukojenie.",
        "Moje myśli płyną jak chmury.",
      ],
      breath: [
        "Wdech – przestrzeń. Wydech – ulga.",
        "Daję sobie zgodę, by zwolnić.",
        "Mój oddech mnie prowadzi.",
        "Każdy oddech wspiera moje ciało.",
        "Spokój rośnie we mnie.",
        "Oddycham łagodnie i świadomie.",
      ],
      eyes: [
        "Moje oczy odpoczywają.",
        "Migam miękko i czule.",
        "Patrzę łagodnie – bez napięcia.",
        "Obraz może być miękki. To w porządku.",
        "Dbam o swój wzrok z troską.",
        "Chwila wytchnienia dobrze mi robi.",
      ],
    }),
    [],
  );

  // Można dodać telemetry w przyszłości; na razie bez wywołań API przy otwarciu strefy

  React.useEffect(() => {
    if (!running || !session) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, session?.code]);

  React.useEffect(() => {
    const onFs = () =>
      setIsFs(
        !!(
          document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement
        ),
      );
    document.addEventListener("fullscreenchange", onFs);
    document.addEventListener("webkitfullscreenchange", onFs);
    document.addEventListener("mozfullscreenchange", onFs);
    document.addEventListener("MSFullscreenChange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      document.removeEventListener("webkitfullscreenchange", onFs);
      document.removeEventListener("mozfullscreenchange", onFs);
      document.removeEventListener("MSFullscreenChange", onFs);
    };
  }, []);

  React.useEffect(() => {
    if (!running || !session) return;
    setAffIdx(0); // start od początku przy nowej sesji
    const len = (AFFIRMATIONS[session.code] || []).length || 1;
    const id = setInterval(() => setAffIdx((i) => (i + 1) % len), 6000);
    return () => clearInterval(id);
  }, [running, session?.code]);

  const affText = session ? (AFFIRMATIONS[session.code]?.[affIdx] ?? "") : "";

  function enterFullscreen() {
    const v = videoRef.current;
    // iOS Safari: wejdź w fullscreen bezpośrednio na video
    if (v && v.webkitEnterFullscreen) {
      try {
        v.webkitEnterFullscreen();
        setIsFs(true);
        return;
      } catch (_) {}
    }
    const el = overlayRef.current;
    if (!el) return;
    if (el.requestFullscreen) return el.requestFullscreen();
    if (el.webkitRequestFullscreen) return el.webkitRequestFullscreen();
    if (el.mozRequestFullScreen) return el.mozRequestFullScreen();
    if (el.msRequestFullscreen) return el.msRequestFullscreen();
  }

  function exitFullscreen() {
    if (document.exitFullscreen) return document.exitFullscreen();
    if (document.webkitExitFullscreen) return document.webkitExitFullscreen();
    if (document.mozCancelFullScreen) return document.mozCancelFullScreen();
    if (document.msExitFullscreen) return document.msExitFullscreen();
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = Math.floor(sec % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  }

  function startPreset(code) {
    const cfg = PRESET_CONFIG[code] || { seconds: 300 };
    const plannedSec = cfg.seconds;
    setSession({
      code,
      title: presets.find((p) => p.code === code)?.title || code,
      plannedSec,
      startedAt: Date.now(),
    });
    setRemaining(plannedSec);
    setRunning(true);
    setJustFinished(null);
    setMuted(true); // autoplay zgodny z przeglądarką
    // wideo z osadzonym audio
    const v = videoRef.current;
    if (v) {
      try {
        v.pause();
      } catch (_) {}
      v.currentTime = 0;
      v.play?.().catch(() => {});
    }
  }

  function togglePause() {
    if (!session) return;
    setRunning((r) => {
      const next = !r;
      const v = videoRef.current;
      try {
        if (next) {
          v?.play?.();
        } else {
          v?.pause?.();
        }
      } catch (_) {}
      return next;
    });
  }

  async function handleFinish() {
    if (!session) return;
    setRunning(false);
    const v = videoRef.current;
    if (v) {
      try {
        v.pause();
        v.src = "";
      } catch (_) {}
    }
    const actualSec = Math.max(
      0,
      Math.round(
        session.startedAt
          ? (Date.now() - session.startedAt) / 1000
          : session.plannedSec - remaining,
      ),
    );
    try {
      const resp = await logActivity("AI_TOOL_SESSION_COMPLETED", {
        source: "detox_zone",
        preset: session.code,
        planned_seconds: session.plannedSec,
        actual_seconds: actualSec,
      });
      const xpEarned = resp?.data?.xp_earned || 0;
      setJustFinished({ xpEarned });
      if (typeof refetchDashboardDataSilent === "function") {
        try {
          await refetchDashboardDataSilent();
        } catch (_) {}
      }
    } catch (_) {
      // ignore
    } finally {
      setSession(null);
      setRemaining(0);
    }
  }

  function handleCancel() {
    // Wyjście bez zapisu
    setRunning(false);
    const v = videoRef.current;
    if (v) {
      try {
        v.pause();
        v.src = "";
      } catch (_) {}
    }
    setSession(null);
    setRemaining(0);
  }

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
        <div className="text-center detox-hero-center">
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
        </div>

        <div className="detox-section">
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
                  {!session && (
                    <button
                      className="btn btn-light rounded-pill px-4 fw-bold"
                      type="button"
                      onClick={() => startPreset("calm")}
                    >
                      Start
                    </button>
                  )}
                  {session && (
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="badge rounded-pill text-bg-light border">
                        Pozostało: {formatTime(remaining)}
                      </span>
                      <button
                        className="btn btn-outline-secondary rounded-pill px-3"
                        onClick={togglePause}
                        type="button"
                      >
                        {running ? "Pauza" : "Wznów"}
                      </button>
                      <button
                        className="btn btn-primary rounded-pill px-3"
                        onClick={handleFinish}
                        type="button"
                      >
                        Zakończ i zapisz
                      </button>
                    </div>
                  )}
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
                onClick={() => startPreset(code)}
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
          {justFinished && (
            <div className="card shadow-sm card-variant-activity mt-3">
              <div
                className="card-body d-flex align-items-center justify-content-between flex-wrap"
                role="status"
                aria-live="polite"
              >
                <div className="text-secondary">
                  Sesja detoksu zapisana. Dziękuję za zadbanie o siebie.
                </div>
                <div className="fw-bold">+{justFinished.xpEarned || 0} XP</div>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Fullscreen overlay session */}
      {session &&
        createPortal(
          <div
            ref={overlayRef}
            className={`detox-overlay preset-${session.code}`}
            role="dialog"
            aria-label={`Sesja: ${session.title}`}
          >
            <div className="detox-overlay-controls">
              <button
                className="ovl-btn"
                onClick={() => (isFs ? exitFullscreen() : enterFullscreen())}
                aria-label={isFs ? "Zamknij fullscreen" : "Pełny ekran"}
              >
                {isFs ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
              <button
                className="ovl-btn"
                onClick={() =>
                  setMuted((m) => {
                    const v = videoRef.current;
                    const next = !m;
                    if (v) v.muted = next;
                    return next;
                  })
                }
                aria-label={muted ? "Włącz dźwięk" : "Wycisz"}
              >
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button
                className="ovl-btn"
                onClick={togglePause}
                aria-label={running ? "Pauza" : "Wznów"}
              >
                {running ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button
                className="ovl-btn primary"
                onClick={handleFinish}
                aria-label="Zakończ i zapisz"
              >
                Zakończ
              </button>
            </div>
            <video
              ref={videoRef}
              className="detox-overlay-video"
              src={session ? VIDEO_SRC[session.code] : undefined}
              playsInline
              loop
              muted={muted}
              autoPlay
            />
            <div className="detox-overlay-timer" aria-live="polite">
              {formatTime(remaining)}
            </div>
            {affText && (
              <div key={affIdx} className="detox-overlay-affirmation">
                {affText}
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
