import React, { useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { createAiJournalEntry } from '../../api/aiJournalService';
import { Heart, CheckCircle2, HelpCircle } from 'lucide-react';
import './styles/WorryTransformer.css';

const WorryTransformer = ({ onSuccess }) => {
  const [userInput, setUserInput] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    setAiResponse(null);

    try {
      const data = await createAiJournalEntry('TRANSFORMATOR_ZMARTWIEN', userInput);
      setAiResponse(data?.ai_response ?? null);
      if (typeof onSuccess === 'function') {
        try { onSuccess(); } catch (_) {}
      }
    } catch (err) {
      console.error('WorryTransformer submit error:', err);
      setError('Nie udało się przetworzyć. Spróbuj ponownie.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="wt-wrap">
      <div className="wt-grid">
        {/* FORM SECTION */}
        <section className="wt-section">
          <form onSubmit={handleSubmit} className="wt-form" aria-label="Transformator Zmartwień – formularz">
            <label htmlFor="wt-input" className="wt-label">Opisz zmartwienie</label>
            <textarea
              id="wt-input"
              className="wt-textarea sj-form-control"
              rows={7}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Opisz swoje zmartwienie... (co się dzieje? co najbardziej martwi?)"
              disabled={isLoading}
            />
            <div className="wt-actions">
              <button
                type="submit"
                className="wt-submit-btn"
                disabled={isLoading || !userInput.trim()}
                aria-disabled={isLoading || !userInput.trim()}
              >
                {isLoading ? (
                  <>
                    <Spinner as="span" size="sm" animation="border" role="status" className="me-2" />
                    Analizuję…
                  </>
                ) : (
                  'Przetransformuj'
                )}
              </button>
              <p className="wt-helper">Wynik pojawi się po prawej stronie.</p>
            </div>
            {error && (
              <div className="wt-alert" role="alert">{error}</div>
            )}
          </form>
        </section>

        {/* RESPONSE SECTION */}
        <aside className="wt-section wt-response">
          {!aiResponse ? (
            <div className="wt-placeholder" aria-live="polite">
              <div className="wt-ph-title">Wynik AI pojawi się tutaj</div>
              <p className="wt-ph-sub">Po wysłaniu zmartwienia zobaczysz mantrę, krok i pytanie do refleksji.</p>
            </div>
          ) : (
            <div className="wt-response-content" aria-live="polite">
              <div className="wt-response-header">Wynik AI</div>
              <div className="wt-items">
                <div className="wt-item">
                  <div className="wt-item-icon mantra"><Heart size={18} /></div>
                  <div className="wt-item-content">
                    <div className="wt-item-title">Mantra</div>
                    <div className="wt-item-text">{aiResponse.mantra ?? '—'}</div>
                  </div>
                </div>
                <div className="wt-item">
                  <div className="wt-item-icon step"><CheckCircle2 size={18} /></div>
                  <div className="wt-item-content">
                    <div className="wt-item-title">Mały krok</div>
                    <div className="wt-item-text">{aiResponse.krok ?? '—'}</div>
                  </div>
                </div>
                <div className="wt-item">
                  <div className="wt-item-icon question"><HelpCircle size={18} /></div>
                  <div className="wt-item-content">
                    <div className="wt-item-title">Pytanie do refleksji</div>
                    <div className="wt-item-text">{aiResponse.pytanie ?? '—'}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default WorryTransformer;
