import React, { useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { InfoCircle, Star } from "react-bootstrap-icons";
import FileUploader from "../components/FileUploader";
import Header from "../components/gratitude/Header";
import InfoSection from "../components/gratitude/InfoSection";
import Stats from "../components/gratitude/Stats";
import MemoryCard from "../components/gratitude/MemoryCard";
import AddMemory from "../components/gratitude/AddMemory";

const GratitudeJournalPage = () => {
  const [posts, setPosts] = useState([]); // Array of posts
  const [newPost, setNewPost] = useState({
    // New post object
    title: "",
    text: "",
    details: "",
    image: null,
    imagePreview: null,
  });
  const [searchTerm, setSearchTerm] = useState(""); // Search term for filtering posts
  const [filter, setFilter] = useState("all"); // Filter for filtering posts

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newPost.text.trim()) {
      setPosts([
        {
          ...newPost,
          id: Date.now(),
          date: new Date().toLocaleDateString(),
        },
        ...posts,
      ]);
      setNewPost({
        title: "",
        text: "",
        details: "",
        image: null,
        imagePreview: false,
      });
    }
  };

  return (
    <div className="page-layout">
      <Container>
        <Header />
        <InfoSection />
        <Stats />
        <div className="animated-border mx-auto mb-4 mt-4">
          <div>
            <h2>Twoje wspomnienia</h2>
          </div>
        </div>
        <div className="mb-4">
          <AddMemory
            onSubmit={handleSubmit}
            newPost={newPost}
            setNewPost={setNewPost}
          />

          <Row xs={1} md={2} lg={3} className="g-4 mt-4">
            {posts.map((post) => (
              <Col key={post.id}>
                <MemoryCard post={post} onSelect={() => {}} animate={true} />
              </Col>
            ))}
          </Row>
        </div>
      </Container>
    </div>
  );
};

export default GratitudeJournalPage;
