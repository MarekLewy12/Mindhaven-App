import React from "react";
import { X, Brain, Pin, PinOff, Trash2, Clock } from "lucide-react";

export default function FragmentsDrawer({ open, onClose, fragments, onPin, onUnpin, onDelete, onClearAll, loading }) {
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
            {fragments.map((f) => (
              <div key={f.id} className="aj-mem-item-row">
                <div className={`aj-mem-item ${f.is_pinned ? 'pinned' : ''}`}>
                  <div className="title">
                    [{String(f.memory_type || '').toLowerCase()}] {f.summary}
                    {f.is_pinned && <span className="aj-badge">Przypięte</span>}
                  </div>
                  <div className="meta"><Clock size={12}/> {new Date(f.created_at).toLocaleString()}</div>
                </div>
                <div style={{ display: 'inline-flex', gap: 6 }}>
                  {f.is_pinned ? (
                    <button className="aj-inline-action" onClick={() => onUnpin?.(f.id)} title="Odepnij"><PinOff size={14}/></button>
                  ) : (
                    <button className="aj-inline-action" onClick={() => onPin?.(f.id)} title="Przypnij"><Pin size={14}/></button>
                  )}
                  <button className="aj-inline-action" onClick={() => onDelete?.(f.id)} title="Usuń"><Trash2 size={14}/></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
