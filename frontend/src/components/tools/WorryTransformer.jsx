import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAiJournalEntry, saveWorryTransformerMemory } from '../../api/aiJournalService';
import { Heart, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import './styles/WorryTransformer.css';
import { useNotification } from '../../context/NotificationContext';

const WorryTransformer = ({ onSuccess }) => {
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
      const data = await createAiJournalEntry('TRANSFORMATOR_ZMARTWIEN', userInput.trim());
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
        sourceTool: 'TRANSFORMATOR_ZMARTWIEN',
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
        <section className="wt-card" aria-label="Transformator Zmartwień – wejście">
          <div className="wt-card-sub">Opisz swoje zmartwienie — zajmie to chwilę.</div>
          <form onSubmit={handleSubmit} className="wt-form">
            <textarea
              className="wt-textarea sj-form-control"
              rows={7}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Opisz swoje zmartwienie... (co się dzieje? co najbardziej martwi?)"
              disabled={stage !== 'input'}
            />
            <div className="wt-actions">
              <button type="submit" className="wt-submit-btn" disabled={!userInput.trim()}>
                Przetransformuj
              </button>
              <p className="wt-magic-hint">Kliknij i zobacz, jak Twoje zmartwienie zmienia perspektywę.</p>
            </div>
            {error && <div className="wt-alert" role="alert">{error}</div>}
          </form>
        </section>
      )}

      {stage === 'transforming' && (
        <section className="wt-card transforming" aria-label="Trwa transformacja">
          <div className="wt-transformer-spinner">
            <div className="orb" />
            <div className="label">Transformuję…</div>
          </div>
        </section>
      )}

      {stage === 'result' && (
        <section className="wt-result vertical" aria-label="Wynik transformacji">
          {/* 1) Punkt wyjścia */}
          <div className="wt-origin-card">
            <div className="wt-origin-title">Punkt wyjścia: Twoje zmartwienie</div>
            <div className="wt-origin-text">{userInput}</div>
          </div>

          {/* 2) Magiczny łącznik */}
          <div className="wt-transform-link" aria-hidden>
            <div className="wt-link-line" />
            <div className="wt-link-icon"><Sparkles size={16} /></div>
          </div>

          {/* 3) Plan działania */}
          <div className="wt-plan">
            <div className="wt-plan-header">Wynik transformacji: Twój plan działania</div>
            <div className="wt-items">
              <div className="wt-item mantra-card">
                <div className="wt-item-icon mantra"><Heart size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Twoja Mantra na Uspokojenie</div>
                  <div className="wt-item-text">
                    {aiResponse?.mantra?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
                  </div>
                </div>
              </div>
              <div className="wt-item">
                <div className="wt-item-icon step"><CheckCircle2 size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Twój Mały Krok do Działania</div>
                  <div className="wt-item-text">
                    {aiResponse?.krok?.trim?.() || 'AI nie wygenerowało treści. Spróbuj ponownie.'}
                  </div>
                </div>
              </div>
              <div className="wt-item">
                <div className="wt-item-icon question"><HelpCircle size={18} /></div>
                <div className="wt-item-content">
                  <div className="wt-item-title">Twoje Pytanie do Refleksji</div>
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

export default WorryTransformer;
