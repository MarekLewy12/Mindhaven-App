import React, { useState } from "react";
import { Col, Row } from "react-bootstrap";
import { useOutletContext } from "react-router-dom";
import { Sparkles } from "lucide-react";
import SectionHeader from "../components/dashboard/SectionHeader";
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

  const outlet = useOutletContext();
  const { dashboardData } = outlet || {};
  const pathCode = dashboardData?.user?.path_code_name || null;

  return (
    <div className="gratitude-app-page">
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <h1 className="hero-full-title">
            <span className="day-icon"><Sparkles size={18} /></span>
            Dziennik wdzięczności
          </h1>
          <p className="hero-full-tagline">
            Utrwalaj dobre chwile i wzmacniaj pozytywne emocje.
          </p>
        </div>
      </section>

      <section className="mb-4" style={{ padding: "0 16px", marginTop: "24px" }}>
        <div className="card shadow-sm card-variant-activity mb-4">
          <div className="card-body">
            <SectionHeader title="Dlaczego i jak prowadzić?" Icon={Sparkles} />
            <div className="mt-3">
              <InfoSection />
              <Stats posts={posts} />
            </div>
          </div>
        </div>

        <div className="card shadow-sm card-variant-activity">
          <div className="card-body">
            <SectionHeader title="Dodaj wspomnienie" Icon={Sparkles} />
            <div className="mt-3">
              <AddMemory onSubmit={handleSubmit} newPost={newPost} setNewPost={setNewPost} />
            </div>
            <div className="mt-4">
              <SectionHeader title="Twoje wspomnienia" />
              <Row xs={1} md={2} lg={3} className="g-4 mt-2">
                {posts.map((post) => (
                  <Col key={post.id}>
                    <MemoryCard post={post} onSelect={() => {}} animate={true} />
                  </Col>
                ))}
              </Row>
              {posts.length === 0 && (
                <div className="text-muted" style={{ padding: "8px 4px" }}>
                  Brak wpisów — zacznij od dodania pierwszego wspomnienia.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="text-secondary" style={{ padding: "8px 4px" }}>
          Motyw: {pathCode ? pathCode : "domyślny"}. Motyw strony dziedziczony z Twojej ścieżki.
        </div>
      </section>
    </div>
  );
};

export default GratitudeJournalPage;
