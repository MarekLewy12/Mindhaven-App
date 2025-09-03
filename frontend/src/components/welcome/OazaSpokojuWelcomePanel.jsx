import React from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import {
  Wind,
  ShieldCheck,
  Feather,
  BarChart3,
  Sun,
  Heart,
  Lightbulb,
  Sparkles,
  MousePointerClick,
  BookOpenCheck,
  Flower,
  TreePalm,
  Waves,
  Leaf,
  Star,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import "./styles/WelcomePanel.css";

// --- Framer Motion Variants for Animations ---
const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 40 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const OazaSpokojuWelcomePanel = ({ userName, onProceed }) => {
  // Helper component for animated sections
  const AnimatedSection = ({ children, ...props }) => (
    <motion.div
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.2 }}
      variants={staggerContainer}
      {...props}
    >
      {children}
    </motion.div>
  );

  return (
    <div className="oaza-page">
      {/* --- BACKGROUND ELEMENTS --- */}
      <div className="hero-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
      </div>

      {/* --- HERO SECTION --- */}
      <section className="oaza-hero">
        <Container className="text-center">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="hero-content"
          >
            <motion.div variants={fadeInUp} className="hero-avatar">
              <div className="avatar-icon">
                <TreePalm size={64} strokeWidth={1.5} />
              </div>
            </motion.div>
            <motion.h1 variants={fadeInUp} className="hero-title">
              Cześć, <span className="username">{userName}</span>!
              <br />
              Witaj w <span className="gradient-text">Oazie Spokoju</span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="hero-subtitle">
              Odkryj przestrzeń, gdzie każdy oddech prowadzi Cię do równowagi, a
              każde ćwiczenie buduje Twoją odporność na stres.
            </motion.p>
          </motion.div>
        </Container>
        <div className="wave-divider">
          <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,64C960,75,1056,85,1152,80C1248,75,1344,53,1392,42.7L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
              fill="var(--oaza-bg-light)"
            />
          </svg>
        </div>
      </section>

      {/* --- MAIN CONTENT SECTION --- */}
      <main className="oaza-content">
        <Container>
          {/* Introduction Card */}
          <AnimatedSection className="mb-5">
            <motion.div variants={fadeInUp}>
              <Card className="glass-card text-center p-4 p-md-5">
                <Card.Body>
                  <div className="card-icon-wrapper">
                    <ShieldCheck size={32} />
                  </div>
                  <h2 className="mb-3">Miejsce tylko dla Ciebie</h2>
                  <p className="lead text-secondary">
                    Ta przestrzeń została stworzona z myślą o Twoim spokoju i
                    prywatności. Tutaj możesz bezpiecznie eksplorować swoje
                    emocje i budować odporność na stres.
                  </p>
                </Card.Body>
              </Card>
            </motion.div>
          </AnimatedSection>

          {/* Benefits Section */}
          <AnimatedSection className="my-5 py-5">
            <motion.h2 variants={fadeInUp} className="section-title">
              <Feather className="title-icon" />
              Co zyskasz na tej podróży?
            </motion.h2>
            <Row className="g-4 mt-4">
              {[
                {
                  icon: <CheckCircle2 size={24} />,
                  title: "Samoświadomość",
                  text: "Zrozumiesz swoje unikalne wzorce reakcji na stres.",
                },
                {
                  icon: <CheckCircle2 size={24} />,
                  title: "Skuteczne techniki",
                  text: "Zbudujesz osobisty zestaw sprawdzonych metod relaksacji.",
                },
                {
                  icon: <CheckCircle2 size={24} />,
                  title: "Trwały spokój",
                  text: "Nauczysz się świadomie budować równowagę w codziennym życiu.",
                },
              ].map((item, index) => (
                <Col md={4} key={index}>
                  <motion.div variants={fadeInUp}>
                    <Card className="h-100 benefit-card">
                      <Card.Body className="d-flex align-items-start">
                        <div className="benefit-icon">{item.icon}</div>
                        <div>
                          <h5 className="mb-2">{item.title}</h5>
                          <p className="mb-0 text-secondary">{item.text}</p>
                        </div>
                      </Card.Body>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </AnimatedSection>

          {/* Tools Section */}
          <AnimatedSection className="my-5 py-5">
            <motion.h2 variants={fadeInUp} className="section-title">
              <Sun className="title-icon" />
              Twoje narzędzia spokoju
            </motion.h2>
            <Row className="g-4 mt-4 justify-content-center">
              {[
                {
                  icon: <BarChart3 size={40} />,
                  title: "Dziennik Stresu i Strategii",
                  text: "Twoje osobiste laboratorium do obserwacji i analizy. Zapisuj doświadczenia, odkrywaj wzorce i znajdź to, co naprawdę Ci pomaga.",
                },
                {
                  icon: <Heart size={40} />,
                  title: "Kieszonkowy Trener Relaksu",
                  text: "Twoja apteczka pierwszej pomocy na trudne chwile. Krótkie, skuteczne ćwiczenia, które przynoszą ulgę tu i teraz.",
                },
              ].map((tool, index) => (
                <Col lg={5} key={index}>
                  <motion.div variants={fadeInUp}>
                    <Card className="glass-card h-100 p-4">
                      <Card.Body>
                        <div className="tool-icon">{tool.icon}</div>
                        <h4 className="my-3">{tool.title}</h4>
                        <p className="text-secondary">{tool.text}</p>
                      </Card.Body>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </AnimatedSection>

          {/* Final CTA */}
          <AnimatedSection className="my-5 py-5">
            <motion.div variants={fadeInUp}>
              <Card className="glass-card text-center p-4 p-md-5 cta-card">
                <Card.Body>
                  <div className="cta-icon">
                    <TreePalm size={48} />
                  </div>
                  <h2 className="mb-3">Twoja oaza spokoju czeka</h2>
                  <p className="lead text-secondary mb-4">
                    Zrób pierwszy, świadomy krok w kierunku spokojniejszego
                    jutra. Rozpocznij podróż do wewnętrznej harmonii już dziś.
                  </p>
                  <Button size="lg" className="cta-button" onClick={onProceed}>
                    <span>Rozpoczynam swoją podróż</span>
                    <ArrowRight size={20} className="ms-2" />
                  </Button>
                </Card.Body>
              </Card>
            </motion.div>
          </AnimatedSection>
        </Container>
      </main>
    </div>
  );
};

export default OazaSpokojuWelcomePanel;
