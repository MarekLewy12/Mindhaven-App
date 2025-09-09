import React from "react";
import { useNavigate } from "react-router-dom";
import { logActivity } from "../../api/analytics";
import {
  MessageCircle,
  BookMarked,
  Image as ImageIcon,
  Bot,
  Sparkles,
} from "lucide-react";
import SectionHeader from "../dashboard/SectionHeader";

const tools = [
  { code: "quotes", title: "Cytaty", route: "/quotes", Icon: MessageCircle },
  {
    code: "articles",
    title: "Artykuły",
    route: "/positive-articles",
    Icon: BookMarked,
  },
  {
    code: "gallery",
    title: "Galeria",
    route: "/positive-gallery",
    Icon: ImageIcon,
  },
  { code: "ai_chat", title: "AI czat", route: "/ai-chat", Icon: Bot },
  {
    code: "gratitude",
    title: "Dziennik wdzięczności",
    route: "/gratitude-journal",
    Icon: Sparkles,
  },
];

export default function CommonToolsStrip({ variant = "default" }) {
  const navigate = useNavigate();

  const go = (t) => {
    logActivity("WELCOME_TOOL_CLICK", { tool: t.code }).catch(() => {});
    navigate(t.route);
  };

  return (
    <section
      className={`mh-common-tools ${variant === "dashboard" ? "card-variant-common" : ""}`}
    >
      {variant === "dashboard" ? (
        <SectionHeader
          title="Dla każdego — szybkie narzędzia MindHaven"
          Icon={Sparkles}
        />
      ) : (
        <div className="mh-common-tools__header text-center">
          <h2 className="section-title">
            <Sparkles className="title-icon" /> Dla każdego — szybkie narzędzia
            MindHaven
          </h2>
          <p className="section-subtitle">
            Te narzędzia poprawią nastrój i przekażą pozytywną energię —
            korzystaj do woli.
          </p>
        </div>
      )}

      <div className="mh-tools-grid">
        {tools.map(({ code, title, route, Icon }) => (
          <button
            key={code}
            className="mh-tool-card"
            onClick={() => go({ code, route })}
            aria-label={title}
          >
            <span className="mh-tool-icon" aria-hidden>
              <Icon size={20} />
            </span>
            <span className="mh-tool-title">{title}</span>
            <span className="mh-tool-sub">Wejdź i skorzystaj teraz</span>
          </button>
        ))}
      </div>
    </section>
  );
}
