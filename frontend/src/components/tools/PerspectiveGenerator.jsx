import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAiJournalEntry, saveWorryTransformerMemory } from '../../api/aiJournalService';
import { Compass, Sun, Landmark, CheckCircle2, Sparkles } from 'lucide-react';
import './styles/WorryTransformer.css';
import { useNotification } from '../../context/NotificationContext';

const PerspectiveGenerator = ({ onSuccess }) => {
  const navigate = useNavigate();
  const [userInput, setUserInput] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const [stage, setStage] = useState('input');
  const [error, setError] = useState('');
  const { addNotification } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    setError('');
    setAiResponse(null);
    setStage('transforming');

    try {
      const data = await createAiJournalEntry('GENERATOR_PERSPEKTYW', userInput.trim());
      const result = data?.intervention_toolkit ?? null;
      if (!result || typeof result !== 'object') {
        throw new Error('Brak danych z AI');
      }
      setAiResponse(result);
      if (typeof onSuccess === 'function') {
        try { onSuccess(); } catch (_) {}
      }
      setStage('result');
    } catch (err) {
      const message = 'Nie udało się przetworzyć. Spróbuj ponownie.';
      setError(message);
      addNotification(message, 'error');
      setStage('input');
    }
  };

  const handleSaveAndFinish = async () => {
    if (!aiResponse) return;
    try {
      // Zapisz jako jeden INSIGHT zbiorczy (pytanie), źródło: GENERATOR_PERSPEKTYW
      const combined = `Realista: ${aiResponse?.realista || ''} | Optymista: ${aiResponse?.optymista || ''} | Stoik: ${aiResponse?.stoik || ''}`;
      await saveWorryTransformerMemory({
        userInput,
        mantra: null,
        pytanie: combined,
        sourceTool: 'GENERATOR_PERSPEKTYW',
      });
      addNotification('Pomyślnie zapisano do pamięci!', 'success');
      navigate('/tools');
    } catch (e) {
      const message = 'Nie udało się zapisać do Pamięci. Spróbuj ponownie.';
      setError(message);
      addNotification(message, 'error');
    }
  };

  return (
    <div className="wt-machine">
      {stage === 'input' && (
        <section className="wt-card" aria-label="Generator Perspektyw – wejście">
          <div className="wt-card-sub">Wpisz jedną, konkretną negatywną myśl. Wygeneruję trzy alternatywne perspektywy.</div>
          <form onSubmit={handleSubmit} className="wt-form">
            <textarea
              className="wt-textarea sj-form-control"
              rows={7}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Np. 'Nigdy mi się to nie uda'."
              disabled={stage !== 'input'}
            />
            <div className="wt-actions">
              <button type="submit" className="wt-submit-btn" disabled={!userInput.trim()}>
                Generuj perspektywy
              </button>
              <p className="wt-magic-hint">Zobacz trzy spojrzenia: realisty, optymisty i stoika.</p>
            </div>
            {error && <div className="wt-alert" role="alert">{error}</div>}
          </form>
        </section>
      )}

      {stage === 'transforming' && (
        <section className="wt-card transforming" aria-label="Trwa generowanie">
          <div className="wt-transformer-spinner">
            <div className="orb" />
            <div className="label">Zmiana perspektywy…</div>
          </div>
        </section>
      )}

      {stage === 'result' && (
        <section className="wt-result vertical" aria-label="Wynik perspektyw">
          <div className="wt-origin-card">
            <div className="wt-origin-title">Punkt wyjścia: Twoja myśl</div>
            <div className="wt-origin-text">{userInput}</div>
          </div>

          <div className="wt-transform-link" aria-hidden>
            <div className="wt-link-line" />
            <div className="wt-link-icon"><Sparkles size={16} /></div>
          </div>

          <div className="wt-plan">
            <div className="wt-plan-header">Trzy alternatywne perspektywy</div>
            <div className="wt-items">
              <div className="wt-item">
                <div className="wt-item-icon step"><Compass size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Perspektywa Realisty</div>
                  <div className="wt-item-text">
                    {aiResponse?.realista?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
                  </div>
                </div>
              </div>
              <div className="wt-item">
                <div className="wt-item-icon question"><Sun size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Perspektywa Optymisty</div>
                  <div className="wt-item-text">
                    {aiResponse?.optymista?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
                  </div>
                </div>
              </div>
              <div className="wt-item">
                <div className="wt-item-icon mantra"><Landmark size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Perspektywa Stoika</div>
                  <div className="wt-item-text">
                    {aiResponse?.stoik?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
                  </div>
                </div>
              </div>
            </div>
            <div className="wt-result-actions">
              <button className="wt-submit-btn" onClick={handleSaveAndFinish}>
                <CheckCircle2 size={16} className="me-1" /> Zapisz w Pamięci i Zakończ
              </button>
              <button type="button" className="wt-reset-btn" onClick={() => { setStage('input'); setAiResponse(null); setError(''); }}>
                Zacznij od nowa
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default PerspectiveGenerator;
