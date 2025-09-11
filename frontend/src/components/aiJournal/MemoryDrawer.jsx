import React from "react";
import { X, Brain, Clock, FolderOpen } from "lucide-react";

export default function MemoryDrawer({ open, onClose, data, onSelectSession, onClearAll }) {
  return (
    <div className={`aj-drawer ${open ? 'open' : ''}`} role="dialog" aria-label="Pamięć">
      <div className="aj-drawer-header">
        <div className="aj-drawer-title"><Brain size={18} /> Pamięć</div>
        <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <button className="aj-drawer-action" onClick={() => onClearAll?.()}>Usuń całą pamięć</button>
          <button className="aj-drawer-close" onClick={onClose} aria-label="Zamknij"><X size={18} /></button>
        </div>
      </div>

      <div className="aj-drawer-content">
        {data?.current_session && (
          <section className="aj-mem-section">
            <div className="aj-mem-subtitle"><FolderOpen size={14} /> Ta sesja</div>
            <div className="aj-mem-current">
              {(Array.isArray(data.current_session.conversation_history) ? data.current_session.conversation_history : []).slice(-6).map((m, idx) => (
                <div key={idx} className={`aj-mem-msg ${m.role}`}>
                  <div className="label">{m.role === 'ai' ? 'AI' : 'Ty'}</div>
                  <div className="text">{typeof m.payload === 'string' ? m.payload : JSON.stringify(m.payload)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="aj-mem-section">
          <div className="aj-mem-subtitle"><Clock size={14} /> Ostatnie sesje</div>
          <div className="aj-mem-list">
            {(data?.recent_sessions || []).map((s) => (
              <button key={s.id} className="aj-mem-item" onClick={() => onSelectSession?.(s)}>
                <div className="title">{s.summary || 'Bez tytułu'}</div>
                {s.cognitive_distortion_identified && (
                  <div className="meta">Zniekształcenie: {s.cognitive_distortion_identified}</div>
                )}
                {s.toolkit && (s.toolkit.technika || s.toolkit.mikro_eksperyment) && (
                  <div className="meta">Toolkit: {s.toolkit.technika || s.toolkit.mikro_eksperyment}</div>
                )}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
