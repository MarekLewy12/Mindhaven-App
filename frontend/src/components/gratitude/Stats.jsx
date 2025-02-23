import React from "react";
import { Row, Col, Card } from "react-bootstrap";

const Stats = ({ posts }) => {
  // const stats = {
  //   totalPosts: posts.length,
  //   totalImages: posts.filter((post) => post.image).length,
  // };

  return (
    <>
      <div className="mx-auto mb-4">
        <div>
          <h3 className="text-center " style={{ color: "black" }}>
            Statystyki
          </h3>
        </div>
      </div>
      <Row className="mb-5">
        <Col md={6}>
          <Card className="text-center shadow-sm hover-card">
            <Card.Body>
              <h3>3</h3>
              <p className="text-muted">Total Posts</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="text-center shadow-sm hover-card">
            <Card.Body>
              <h3>3</h3>
              <p className="text-muted">Total Images</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Stats;
