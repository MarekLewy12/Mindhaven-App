import React from "react";
import { Container, Row, Col, Card, Button, Form, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Wind,
  ShieldCheck,
  Feather,
  BarChart3,
  Heart,
  ArrowDown,
  CheckCircle2,
  BookOpen,
  Eye,
  Sparkles,
  Award,
  Rocket,
} from "lucide-react";
import "./styles/WelcomePanel.css";
import { useAuth } from "../../context/AuthContext";
import GamificationIntro from "./GamificationIntro";

// --- Framer Motion Variants for Animations ---
const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const OazaSpokojuWelcomePanel = ({ userName, onProceed }) => {
  const { variantType, aiSupportEnabled, updateAiSupportEnabled } = useAuth();
  const [aiSaving, setAiSaving] = React.useState(false);
  const scrollToContent = () => {
    document
      .getElementById("learn-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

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
      {/* Floating Action Button – Szybki Start do dashboardu */}
      <div className="fab-quick-start-wrap">
        <Link
          to="/dashboard"
          className="fab-quick-start"
          aria-label="Przejdź do dashboardu"
          title="Przejdź do dashboardu"
        >
          <Rocket size={22} />
        </Link>
        <span className="fab-quick-start-label">Szybki start</span>
      </div>
      {/* --- HERO SECTION --- */}
      <section className="oaza-hero">
        <div className="hero-background">
          {/* Animated bubbles */}
          <ul className="background-bubbles">
            {[...Array(10)].map((_, i) => (
              <li key={i}></li>
            ))}
          </ul>
        </div>
        <Container className="text-center">
          <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="hero-content"
          >
            <motion.div variants={fadeInUp} className="hero-avatar">
              <div className="avatar-icon">
                <Wind size={64} strokeWidth={1.5} />
              </div>
            </motion.div>
            <motion.h1 variants={fadeInUp} className="hero-title">
              Witaj, <span className="username">{userName}</span>!
              <br />w Twojej{" "}
              <span className="gradient-text">Oazie Spokoju</span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="hero-subtitle">
              Oto Twoja osobista przestrzeń, gdzie każdy oddech prowadzi do
              równowagi, a każde ćwiczenie buduje Twoją wewnętrzną siłę.
            </motion.p>

            <motion.div variants={fadeInUp} className="hero-features-list">
              <div className="hero-feature-item">
                <ShieldCheck size={20} />
                <span>Zarządzanie stresem</span>
              </div>
              <div className="hero-feature-item">
                <Feather size={20} />
                <span>Techniki relaksacyjne</span>
              </div>
              <div className="hero-feature-item">
                <Award size={20} />
                <span>Budowanie równowagi</span>
              </div>
            </motion.div>

            {/* Scroll Down Arrow (centered under hero content) */}
            <motion.div
              className="scroll-down-arrow"
              onClick={scrollToContent}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0, duration: 0.6 }}
              whileHover={{ scale: 1.08 }}
            >
              <ArrowDown size={48} />
            </motion.div>
          </motion.div>
        </Container>
      </section>

      {/* --- MAIN CONTENT SECTION --- */}
      <main className="oaza-content">
        <Container>
          {/* "What you will learn" Section */}
          <AnimatedSection className="py-5" id="learn-section">
            <motion.div variants={fadeInUp} className="text-center">
              <h2 className="section-title">
                <BookOpen className="title-icon" />
                Czego się nauczysz?
              </h2>
              <p className="section-subtitle">
                Na tej ścieżce skupimy się na praktycznych umiejętnościach,
                które pomogą Ci odnaleźć spokój.
              </p>
            </motion.div>
            <Row className="g-4 mt-4">
              {[
                "Rozpoznawać swoje unikalne reakcje na stres i napięcie",
                "Odkrywać i testować skuteczne strategie radzenia sobie",
                "Świadomie budować swoją osobistą oazę wewnętrznego spokoju",
              ].map((item, index) => (
                <Col xs={12} md={4} key={index}>
                  <motion.div variants={fadeInUp}>
                    <Card className="feature-card">
                      <Card.Body className="d-flex align-items-center">
                        <CheckCircle2
                          size={24}
                          className="text-success flex-shrink-0 me-3"
                        />
                        <span>{item}</span>
                      </Card.Body>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </AnimatedSection>

          {/* Tools Section */}
          <AnimatedSection className="py-5">
            <motion.div variants={fadeInUp} className="text-center">
              <h2 className="section-title">
                <Sparkles className="title-icon" />
                Twoje narzędzia spokoju
              </h2>
              <p className="section-subtitle">
                Oto dwa główne narzędzia, które będą Ci towarzyszyć w tej
                podróży.
              </p>
            </motion.div>
            <Row className="g-4 mt-4 justify-content-center">
              {[
                {
                  icon: <BarChart3 size={40} />,
                  title: "Dziennik Stresu i Strategii",
                  text: "Twoje prywatne laboratorium do obserwacji. Zapisuj sytuacje, odkrywaj wzorce myślowe i sprawdzaj, jakie strategie radzenia sobie działają dla Ciebie najlepiej.",
                },
                {
                  icon: <Heart size={40} />,
                  title: "Kieszonkowy Trener Relaksu",
                  text: "Twoja apteczka pierwszej pomocy na trudne chwile. Znajdziesz tu krótkie, prowadzone ćwiczenia oddechowe i relaksacyjne, które przynoszą ulgę tu i teraz.",
                },
              ].map((tool, index) => (
                <Col lg={5} md={6} key={index}>
                  <motion.div variants={fadeInUp}>
                    <Card className="tool-card h-100">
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

          {/* How to build Section */}
          <AnimatedSection className="py-5">
            <motion.div variants={fadeInUp} className="text-center">
              <h2 className="section-title">
                <Eye className="title-icon" />
                Jak budować swoją oazę spokoju?
              </h2>
              <p className="section-subtitle">
                Proces opiera się na trzech prostych, powtarzalnych krokach.
              </p>
            </motion.div>
            <Row className="g-4 mt-4 align-items-stretch">
              {[
                {
                  step: "1",
                  title: "Obserwuj",
                  text: "Codziennie notuj swoje doświadczenia ze stresem w Dzienniku. Zauważaj, co czujesz i myślisz.",
                },
                {
                  step: "2",
                  title: "Odkrywaj",
                  text: "Testuj różne techniki z Trenera Relaksu. Sprawdzaj, które z nich przynoszą Ci największą ulgę.",
                },
                {
                  step: "3",
                  title: "Rozwijaj się",
                  text: "Buduj swoją osobistą bibliotekę skutecznych technik, by z czasem reagować na stres ze spokojem i pewnością.",
                },
              ].map((item, index) => (
                <Col md={4} key={index}>
                  <motion.div variants={fadeInUp} className="h-100">
                    <Card className="step-card h-100">
                      <Card.Body className="text-center">
                        <div className="step-number">{item.step}</div>
                        <h5 className="mt-3 mb-2">{item.title}</h5>
                        <p className="mb-0 text-secondary">{item.text}</p>
                      </Card.Body>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </AnimatedSection>

          {/* Gamifikacja – subtelne wprowadzenie postępu pod krokami */}
          <AnimatedSection className="pt-2 pb-4">
            <motion.div variants={fadeInUp} className="d-flex justify-content-center">
              <div style={{ width: "100%", maxWidth: 980 }}>
                <GamificationIntro variantType={variantType} />
              </div>
            </motion.div>
          </AnimatedSection>

          {/* Preferencje AI – przełącznik */}
          <AnimatedSection className="py-3">
            <motion.div variants={fadeInUp}>
              <Card className="tool-card ai-support-card">
                <Card.Body>
                  <div className="d-flex flex-column align-items-center text-center">
                    <div className="d-flex align-items-center mb-2">
                      <Sparkles className="title-icon me-2" />
                      <h5 className="mb-0">Wsparcie AI</h5>
                    </div>
                    <p className="text-secondary mb-3" style={{ maxWidth: 760 }}>
                      Możesz włączyć wsparcie AI, aby otrzymywać podpowiedzi, inspiracje i delikatne wskazówki podczas pracy. Jeśli wolisz pracować samodzielnie — po prostu wyłącz.
                    </p>
                    <Form.Check
                      className="ai-toggle"
                      type="switch"
                      id="ai-support-switch"
                      label={aiSupportEnabled ? "Włączone" : "Wyłączone"}
                      checked={!!aiSupportEnabled}
                      disabled={aiSaving}
                      onChange={async (e) => {
                        const next = e.target.checked;
                        setAiSaving(true);
                        try {
                          await updateAiSupportEnabled(next);
                        } finally {
                          setAiSaving(false);
                        }
                      }}
                    />
                    {aiSaving && (
                      <div className="mt-2 small text-secondary d-flex align-items-center">
                        <Spinner animation="border" size="sm" className="me-2" /> Zapisywanie…
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </motion.div>
          </AnimatedSection>


        </Container>
        {/* Task preview – pełna szerokość, nad CTA */}
        <section className="task-preview-section">
          <Container>
            <motion.div
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, amount: 0.2 }}
              variants={staggerContainer}
            >
              <motion.div variants={fadeInUp}>
                <Card className="task-preview-card border-0 bg-transparent">
                  <Card.Body className="text-center">
                    <div className="d-flex align-items-center justify-content-center mb-2">
                      <BookOpen size={22} className="me-2 task-icon" />
                      <h5 className="mb-0">Twoje pierwsze zadanie w Oazie Spokoju</h5>
                    </div>
                    <p className="mb-0 text-secondary">
                      Zacznij od małego kroku. Otwórz swój Dziennik Stresu i zapisz jedną, nawet drobną sytuację z dzisiaj,
                      która wywołała w Tobie napięcie. Nie musi być idealnie — liczy się sam gest.
                    </p>
                  </Card.Body>
                </Card>
              </motion.div>
            </motion.div>
          </Container>
        </section>

        {/* Final CTA – pełna szerokość jak na MainPage */}
        <section className="section-final-cta py-5 position-relative overflow-hidden">
          <Container>
            <motion.div
              initial="initial"
              whileInView="animate"
              viewport={{ once: true, amount: 0.2 }}
              variants={staggerContainer}
            >
              <motion.div
                variants={fadeInUp}
                className="text-center text-white"
              >
                <h2 className="display-5 fw-bold mb-3">
                  Gotowy na swoją podróż ku spokojowi?
                </h2>
                <p className="lead text-white-50 mb-4">
                  Zrób pierwszy, świadomy krok. Rozpocznij budowanie swojej
                  osobistej oazy już teraz.
                </p>
                <Button
                  size="lg"
                  variant="light"
                  className="rounded-pill px-5 fw-bold"
                  onClick={onProceed}
                >
                  Rozpocznij budowanie swojej oazy
                </Button>
              </motion.div>
            </motion.div>
          </Container>
        </section>
      </main>
    </div>
  );
};

export default OazaSpokojuWelcomePanel;
