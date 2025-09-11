import React from "react";
import { Modal, Button } from "react-bootstrap";

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

export default function SessionSummaryModal({ show, onHide, session }) {
  if (!session) return null;
  const { summary, cognitive_distortion_identified, toolkit, created_at, tool_type } = session;
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Streszczenie sesji</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="mb-2"><strong>Data:</strong> {formatDate(created_at)}</div>
        <div className="mb-2"><strong>Narzędzie:</strong> {tool_type}</div>
        {summary && (
          <div className="mb-2"><strong>Podsumowanie:</strong><br />{summary}</div>
        )}
        {cognitive_distortion_identified && (
          <div className="mb-2"><strong>Zniekształcenie:</strong> {cognitive_distortion_identified}</div>
        )}
        {toolkit && (
          <div className="mb-0">
            <strong>Toolkit:</strong>
            <ul className="mb-0">
              {toolkit.technika && <li>Technika: {toolkit.technika}</li>}
              {toolkit.mikro_eksperyment && <li>Mikro‑eksperyment: {toolkit.mikro_eksperyment}</li>}
              {toolkit.pytanie_kompas && <li>Pytanie‑kompas: {toolkit.pytanie_kompas}</li>}
            </ul>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Zamknij</Button>
      </Modal.Footer>
    </Modal>
  );
}

