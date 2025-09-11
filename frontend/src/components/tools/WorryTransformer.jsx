import React, { useState } from 'react';
import { Card, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { createAiJournalEntry } from '../../api/aiJournalService';

const WorryTransformer = () => {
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
    } catch (err) {
      console.error('WorryTransformer submit error:', err);
      setError('Nie udało się przetworzyć. Spróbuj ponownie.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <Card.Body>
        <Card.Title>Transformator Zmartwień</Card.Title>
        <Form onSubmit={handleSubmit}>
          <Form.Group controlId="worryTransformerInput">
            <Form.Label>Opisz zmartwienie</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Opisz swoje zmartwienie..."
              disabled={isLoading}
            />
          </Form.Group>
          <div className="mt-3">
            <Button type="submit" disabled={isLoading || !userInput.trim()}>
              {isLoading ? (
                <>
                  <Spinner as="span" size="sm" animation="border" role="status" className="me-2" />
                  Analizuję...
                </>
              ) : (
                'Przetransformuj'
              )}
            </Button>
          </div>
        </Form>

        {error && (
          <Alert variant="danger" className="mt-3">
            {error}
          </Alert>
        )}

        {aiResponse && (
          <Card className="mt-3">
            <Card.Body>
              <Card.Subtitle className="mb-2 text-muted">Wynik AI</Card.Subtitle>
              <div>
                <strong>Mantra:</strong>
                <div>{aiResponse.mantra ?? '—'}</div>
              </div>
              <div className="mt-2">
                <strong>Krok:</strong>
                <div>{aiResponse.krok ?? '—'}</div>
              </div>
              <div className="mt-2">
                <strong>Pytanie:</strong>
                <div>{aiResponse.pytanie ?? '—'}</div>
              </div>
            </Card.Body>
          </Card>
        )}
      </Card.Body>
    </Card>
  );
};

export default WorryTransformer;

