import React from "react";
import { useNavigate } from "react-router-dom";
import { logActivity } from "../../api/analytics";

const tools = [
  { code: "quotes",    title: "Cytaty",                route: "/quotes",             emoji: "💬" },
  { code: "articles",  title: "Artykuły",              route: "/positive-articles",  emoji: "📚" },
  { code: "gallery",   title: "Galeria",               route: "/positive-gallery",   emoji: "🖼️" },
  { code: "ai_chat",   title: "AI czat",               route: "/ai-chat",            emoji: "🤖" },
  { code: "gratitude", title: "Dziennik wdzięczności", route: "/gratitude-journal",  emoji: "✨" },
];

export default function CommonToolsStrip() {
  const navigate = useNavigate();
  const go = async (t) => {
    try { await logActivity("WELCOME_TOOL_CLICK", { tool: t.code }); } catch {}
    navigate(t.route);
  };
  return (
    <section style={{marginTop:16}}>
      <h5>🧰 Dla każdego — szybkie narzędzia MindHaven</h5>
      <p>Te narzędzia powstały aby poprawić Ci humor i przekazać treści pozytywne, korzystaj z nich do woli!</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(180px,1fr))",gap:12}}>
        {tools.map(t => (
          <button key={t.code} onClick={() => go(t)}
            style={{textAlign:"left",padding:"12px 14px",border:"1px solid #eee",borderRadius:12,background:"#fff",boxShadow:"0 2px 6px rgba(0,0,0,.04)"}}>
            <div style={{fontSize:22}} aria-hidden>{t.emoji}</div>
            <div style={{fontWeight:700}}>{t.title}</div>
            <div style={{opacity:.75,fontSize:14}}>Wejdź i skorzystaj teraz</div>
          </button>
        ))}
      </div>
    </section>
  );
}
