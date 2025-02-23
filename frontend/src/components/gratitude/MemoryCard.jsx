import React from "react";
import { Card, Button } from "react-bootstrap";
import { Heart } from "react-bootstrap-icons";

const MemoryCard = ({ post, onSelect, animate }) => {
  return (
    <Card
      className={`shadow-sm memory-card ${animate ? "fade-in" : ""}`}
      onClick={() => onSelect(post)}
    >
      {post.image && (
        <Card.Img
          variant="top"
          src={post.image}
          alt="Zdjęcie wspomnienia"
          className="memory-image"
        />
      )}
      <Card.Body>
        <Card.Title>{post.title}</Card.Title>
        <Card.Text>{post.text}</Card.Text>
        <Card.Text className="text-muted">{post.details}</Card.Text>
        <div className="d-flex justify-content-between align-items-center">
          <small className="text-muted">{post.date}</small>
        </div>
      </Card.Body>
    </Card>
  );
};

export default MemoryCard;
