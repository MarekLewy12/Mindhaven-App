import React from "react";
import { Row, Col, Card } from "react-bootstrap";

const Stats = ({ posts = [] }) => {
  const totalPosts = Array.isArray(posts) ? posts.length : 0;
  const totalImages = Array.isArray(posts)
    ? posts.filter((p) => Boolean(p?.image)).length
    : 0;

  return (
    <>
      <div className="mx-auto mb-3">
        <h3 className="text-center" style={{ color: "black" }}>
          Statystyki
        </h3>
      </div>
      <Row className="mb-4 g-3">
        <Col md={6}>
          <Card className="text-center shadow-sm hover-card">
            <Card.Body style={{ padding: "20px 16px" }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{totalPosts}</div>
              <div className="text-muted">Liczba wpisów</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="text-center shadow-sm hover-card">
            <Card.Body style={{ padding: "20px 16px" }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{totalImages}</div>
              <div className="text-muted">Wpisy ze zdjęciem</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Stats;
