import React from "react";
import { Form, Button, Alert, Row, Col } from "react-bootstrap";
import FileUploader from "../FileUploader";

const AddMemory = ({ onSubmit, newPost, setNewPost }) => {
  return (
    <>
      <Form onSubmit={onSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Tytuł wspomnienia</Form.Label>
          <Form.Control
            type="text"
            placeholder="Nadaj tytuł swojemu wspomnieniu"
            value={newPost.title}
            onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
            className="mb-3"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Opis wspomnienia</Form.Label>
          <Form.Control
            as="textarea"
            placeholder="Krótko opisz za co jesteś wdzięczny/a"
            value={newPost.text}
            onChange={(e) => setNewPost({ ...newPost, text: e.target.value })}
            className="mb-3"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Szczegóły</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            placeholder="Opisz szczegółowo dlaczego czujesz wdzięczność"
            value={newPost.details}
            onChange={(e) =>
              setNewPost({ ...newPost, details: e.target.value })
            }
            className="mb-3"
          />
        </Form.Group>
        <Row>
          <Col md={10}>
            <FileUploader
              onFileSelect={(dataUrl) =>
                setNewPost({ ...newPost, image: dataUrl, imagePreview: true })
              }
            />
          </Col>
          <Col md={2}>
            <div
              className="d-flex justify-content-center align-items-center"
              style={{
                minHeight: "150px",
                border: newPost.image ? "none" : "2px dashed #dca4ed",
                borderRadius: "8px",
                backgroundColor: "#f8f9fa",
                marginTop: "20px",
              }}
            >
              {newPost.image ? (
                <img
                  src={newPost.image}
                  alt="memory"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "8px",
                  }}
                />
              ) : (
                <p className="text-muted m-0">Podgląd</p>
              )}
            </div>
          </Col>
        </Row>
        <Button type="submit" className="mt-3">
          Dodaj wspomnienie
        </Button>
      </Form>
    </>
  );
};

export default AddMemory;
