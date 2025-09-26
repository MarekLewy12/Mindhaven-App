import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAiJournalEntry, saveWorryTransformerMemory } from '../../api/aiJournalService';
import { Heart, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import './styles/WorryTransformer.css';
import { useNotification } from '../../context/NotificationContext';

const EvidenceVault = ({ onSuccess }) => {
  const navigate = useNavigate();
  const [userInput, setUserInput] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const [stage, setStage] = useState('input'); // input | transforming | result
  const [error, setError] = useState('');
  const { addNotification } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    setError('');
    setAiResponse(null);
    setStage('transforming');

    try {
      const data = await createAiJournalEntry('SKARBIEC_DOWODOW', userInput.trim());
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
      await saveWorryTransformerMemory({
        userInput,
        mantra: aiResponse?.mantra,
        krok: aiResponse?.krok,
        pytanie: aiResponse?.pytanie,
        sourceTool: 'SKARBIEC_DOWODOW',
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
        <section className="wt-card" aria-label="Skarbiec Dowodów – wejście">
          <div className="wt-card-sub">Podaj jedną małą rzecz, która Ci się dziś udała lub komplement, który usłyszałeś(-aś).</div>
          <form onSubmit={handleSubmit} className="wt-form">
            <textarea
              className="wt-textarea sj-form-control"
              rows={7}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Co dziś poszło Ci dobrze? Jaką dostałeś(-aś) pozytywną informację zwrotną?"
              disabled={stage !== 'input'}
            />
            <div className="wt-actions">
              <button type="submit" className="wt-submit-btn" disabled={!userInput.trim()}>
                Krystalizuj dowód
              </button>
              <p className="wt-magic-hint">Kliknij i zamień to w afirmację, mikro‑wyzwanie i pytanie wzmacniające.</p>
            </div>
            {error && <div className="wt-alert" role="alert">{error}</div>}
          </form>
        </section>
      )}

      {stage === 'transforming' && (
        <section className="wt-card transforming" aria-label="Trwa krystalizacja">
          <div className="wt-transformer-spinner">
            <div className="orb" />
            <div className="label">Tworzę Twój skarbiec…</div>
          </div>
        </section>
      )}

      {stage === 'result' && (
        <section className="wt-result vertical" aria-label="Wynik krystalizacji">
          <div className="wt-origin-card">
            <div className="wt-origin-title">Punkt wyjścia: Twój dowód</div>
            <div className="wt-origin-text">{userInput}</div>
          </div>

          <div className="wt-transform-link" aria-hidden>
            <div className="wt-link-line" />
            <div className="wt-link-icon"><Sparkles size={16} /></div>
          </div>

          <div className="wt-plan">
            <div className="wt-plan-header">Krystalizacja: Twoje wzmocnienie</div>
            <div className="wt-items">
              <div className="wt-item mantra-card">
                <div className="wt-item-icon mantra"><Heart size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Afirmacja Wartości</div>
                  <div className="wt-item-text">
                    {aiResponse?.mantra?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
                  </div>
                </div>
              </div>
              <div className="wt-item">
                <div className="wt-item-icon step"><CheckCircle2 size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Mikro‑Wyzwanie</div>
                  <div className="wt-item-text">
                    {aiResponse?.krok?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
                  </div>
                </div>
              </div>
              <div className="wt-item">
                <div className="wt-item-icon question"><HelpCircle size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Pytanie Wzmacniające</div>
                  <div className="wt-item-text">
                    {aiResponse?.pytanie?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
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

export default EvidenceVault;
