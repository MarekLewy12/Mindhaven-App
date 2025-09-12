import React from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Spinner,
} from "react-bootstrap";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Link } from "react-router-dom";
import GamificationIntro from "./GamificationIntro";
import GratitudePromo from "../gratitude/GratitudePromo";
import { useAuth } from "../../context/AuthContext";
import "./styles/WelcomePanel.css";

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

const WelcomePanelLayout = ({
  pageClass = "",
  hero,
  learnItems = [],
  tools = [],
  commonTools = true,
  steps = [],
  variantIntro = true,
  aiSection = true,
  taskPreview,
  finalCta,
  onProceed,
  showFab = true,
  fabLabel = "Szybki start",
  fabHref = "/dashboard",
}) => {
  const { profile, variantType, aiSupportEnabled, updateAiSupportEnabled } =
    useAuth();
  const [aiSaving, setAiSaving] = React.useState(false);

  const userName = profile?.display_name || profile?.username || "Użytkowniku";

  const scrollToLearn = () => {
    document
      .getElementById("learn-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className={pageClass}>
      {showFab && (
        <div className="fab-quick-start-wrap">
          {typeof onProceed === "function" ? (
            <button
              type="button"
              onClick={onProceed}
              className="fab-quick-start"
              aria-label="Przejdź do dashboardu"
              title="Przejdź do dashboardu"
            >
              {hero?.fabIcon}
            </button>
          ) : (
            <Link
              to={fabHref}
              className="fab-quick-start"
              aria-label="Przejdź do dashboardu"
              title="Przejdź do dashboardu"
            >
              {hero?.fabIcon}
            </Link>
          )}
          <span className="fab-quick-start-label">{fabLabel}</span>
        </div>
      )}

      {/* --- HERO --- */}
      <section className="oaza-hero">
        <div className="hero-background">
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
              <div className="avatar-icon">{hero?.icon}</div>
            </motion.div>
            <motion.h1 variants={fadeInUp} className="hero-title">
              {hero?.greetingPrefix || "Witaj,"}{" "}
              <span className="username">{userName}</span>!
              <br />
              {hero?.greetingSuffix || "w Twojej"}{" "}
              <span className="gradient-text">{hero?.highlight}</span>
            </motion.h1>
            {hero?.subtitle && (
              <motion.p variants={fadeInUp} className="hero-subtitle">
                {hero.subtitle}
              </motion.p>
            )}
            {hero?.features?.length > 0 && (
              <motion.div variants={fadeInUp} className="hero-features-list">
                {hero.features.map((f, idx) => (
                  <div key={idx} className="hero-feature-item">
                    {f.icon}
                    <span>{f.label}</span>
                  </div>
                ))}
              </motion.div>
            )}
            <motion.div
              className="scroll-down-arrow"
              onClick={scrollToLearn}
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

      {/* --- CONTENT --- */}
      <main className="oaza-content">
        <Container>
          {/* Learn */}
          <AnimatedSection className="py-5" id="learn-section">
            {hero?.learnTitle && (
              <motion.div variants={fadeInUp} className="text-center">
                <h2 className="section-title">
                  {hero.learnTitleIcon}
                  {hero.learnTitle}
                </h2>
                {hero?.learnSubtitle && (
                  <p className="section-subtitle">{hero.learnSubtitle}</p>
                )}
              </motion.div>
            )}
            <Row className="g-4 mt-4 align-items-stretch">
              {learnItems.map((item, index) => (
                <Col xs={12} md={4} key={index} className="d-flex">
                  <motion.div variants={fadeInUp} className="flex-fill d-flex">
                    <Card className="feature-card w-100 h-100">
                      <Card.Body className="d-flex align-items-center">
                        {hero?.learnBulletIcon}
                        <span>{item}</span>
                      </Card.Body>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </AnimatedSection>

          {/* Tools */}
          {tools?.length > 0 && (
            <AnimatedSection className="py-5">
              <motion.div variants={fadeInUp} className="text-center">
                <h2 className="section-title">
                  {hero?.toolsTitleIcon}
                  {hero?.toolsTitle}
                </h2>
                {hero?.toolsSubtitle && (
                  <p className="section-subtitle">{hero.toolsSubtitle}</p>
                )}
              </motion.div>
              <Row className="g-4 mt-4 align-items-stretch justify-content-center">
                {tools.map((tool, index) => (
                  <Col lg={5} md={6} key={index} className="d-flex">
                    <motion.div
                      variants={fadeInUp}
                      className="flex-fill d-flex"
                    >
                      <Card className="tool-card w-100 h-100">
                        <Card.Body className="d-flex flex-column">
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
          )}
          {commonTools && <GratitudePromo />}
          {/* Steps */}
          {steps?.length > 0 && (
            <AnimatedSection className="py-5">
              <motion.div variants={fadeInUp} className="text-center">
                <h2 className="section-title">
                  {hero?.stepsTitleIcon}
                  {hero?.stepsTitle}
                </h2>
                {hero?.stepsSubtitle && (
                  <p className="section-subtitle">{hero.stepsSubtitle}</p>
                )}
              </motion.div>
              <Row className="g-4 mt-4 align-items-stretch">
                {steps.map((item, index) => (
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
          )}

          {/* AI section */}
          {aiSection && (
            <AnimatedSection className="mb-4">
              <motion.div variants={fadeInUp}>
                <Card className="tool-card ai-support-card">
                  <Card.Body>
                    <div className="d-flex flex-column align-items-center text-center">
                      <div className="d-flex align-items-center mb-2">
                        {hero?.aiTitleIcon}
                        <h5 className="mb-0">
                          {hero?.aiTitle || "Wsparcie AI"}
                        </h5>
                      </div>
                      <p
                        className="text-secondary mb-3"
                        style={{ maxWidth: 760 }}
                      >
                        {hero?.aiDescription ||
                          "Możesz włączyć wsparcie AI, aby otrzymywać podpowiedzi, inspiracje i delikatne wskazówki podczas pracy. Jeśli wolisz pracować samodzielnie — po prostu wyłącz."}
                      </p>
                      <Form.Check
                        className="ai-toggle form-switch"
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
                          <Spinner
                            animation="border"
                            size="sm"
                            className="me-2"
                          />{" "}
                          Zapisywanie…
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </motion.div>
            </AnimatedSection>
          )}
        </Container>

        {/* Gamification intro */}
        {variantIntro && (
          <AnimatedSection className="pt-2 pb-4">
            <motion.div
              variants={fadeInUp}
              className="d-flex justify-content-center"
            >
              <div style={{ width: "100%", maxWidth: 980 }}>
                <GamificationIntro variantType={variantType} />
              </div>
            </motion.div>
          </AnimatedSection>
        )}
        {/* Task preview section (full-bleed) */}
        {taskPreview && (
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
                        {taskPreview.icon}
                        <h5 className="mb-0">{taskPreview.title}</h5>
                      </div>
                      <p className="mb-0 text-secondary">{taskPreview.text}</p>
                    </Card.Body>
                  </Card>
                </motion.div>
              </motion.div>
            </Container>
          </section>
        )}

        {/* Final CTA */}
        {finalCta && (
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
                  <h2 className="display-5 fw-bold mb-3">{finalCta.title}</h2>
                  <p className="lead text-white-50 mb-4">
                    {finalCta.description}
                  </p>
                  <Button
                    size="lg"
                    variant="light"
                    className="rounded-pill px-5 fw-bold"
                    onClick={onProceed}
                  >
                    {finalCta.button}
                  </Button>
                </motion.div>
              </motion.div>
            </Container>
          </section>
        )}
      </main>
    </div>
  );
};

export default WelcomePanelLayout;
