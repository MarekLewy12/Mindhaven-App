import React from "react";
import { X, Brain, Trash2, Clock, Lightbulb, Cloud, Heart } from "lucide-react";

function typeMeta(memoryType) {
  const t = String(memoryType || '').toLowerCase();
  if (t === 'insight') return { key: 'insight', Icon: Lightbulb };
  if (t === 'worry') return { key: 'worry', Icon: Cloud };
  if (t === 'mantra') return { key: 'mantra', Icon: Heart };
  return { key: 'generic', Icon: Lightbulb };
}

export default function FragmentsDrawer({ open, onClose, fragments, onDelete, onClearAll, loading }) {
  return (
    <div className={`aj-drawer ${open ? 'open' : ''}`} role="dialog" aria-label="Pamięć (fragmenty)">
      <div className="aj-drawer-header">
        <div className="aj-drawer-title"><Brain size={18} /> Pamięć ścieżki</div>
        <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <button className="aj-drawer-action" onClick={onClearAll}>Usuń całą pamięć</button>
          <button className="aj-drawer-close" onClick={onClose} aria-label="Zamknij"><X size={18} /></button>
        </div>
      </div>

      <div className="aj-drawer-content">
        {loading && <div>Wczytywanie…</div>}
        {!loading && (!fragments || fragments.length === 0) && (
          <div className="text-muted">Brak fragmentów pamięci dla tej ścieżki.</div>
        )}
        {!loading && fragments && fragments.length > 0 && (
          <div className="aj-mem-list">
            {fragments.map((f) => {
              const meta = typeMeta(f.memory_type);
              const TypeIcon = meta.Icon;
              return (
                <div key={f.id} className="aj-mem-item-row">
                  <div className={`aj-mem-type-dot type-${meta.key}`} aria-hidden>
                    <TypeIcon size={14} />
                  </div>
                  <div className={`aj-mem-item type-${meta.key}`}>
                    <div className="title">
                      {f.summary}
                    </div>
                    <div className="meta"><Clock size={12}/> {new Date(f.created_at).toLocaleString()}</div>
                  </div>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    <button className="aj-inline-action" onClick={() => onDelete?.(f.id)} title="Usuń"><Trash2 size={14}/></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
