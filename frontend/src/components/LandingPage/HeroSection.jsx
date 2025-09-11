import React from "react";
import { Container, Row, Col, Button, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import UpdatesButton from "../UpdatesButton";

const HeroSection = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const featuresContainerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };

  const features = [
    {
      emoji: "💪",
      title: "Zdobywanie odznak",
      description: "Odbierz nagrody za ciężką pracę i osiągnięcia",
    },
    {
      emoji: "📈",
      title: "Śledzenie postępów",
      description: "Monitoruj swój rozwój dzień po dniu",
    },
    {
      emoji: "🎯",
      title: "Personalne cele",
      description: "Wyznaczaj i osiągaj swoje własne cele",
    },
    {
      emoji: "🌟",
      title: "Pozytywne nawyki",
      description: "Buduj rutyny, które poprawią Twoje życie",
    },
    {
      emoji: "🧠",
      title: "Wsparcie AI",
      description: "Inteligentne porady dostosowane do Twoich potrzeb",
    },
    {
      emoji: "📝",
      title: "Wdzięczny feed",
      description: "Zapisuj chwile, za które jesteś wdzięczny",
    },
  ];

  return (
    <section id="hero" className="hero-section">
      <Container>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Row className="align-items-center gx-5">
            <Col lg={7}>
              <motion.div variants={itemVariants}>
                <Badge
                  bg="light"
                  text="dark"
                  className="mb-3 px-3 py-2 rounded-pill animated-badge"
                >
                  <i className="bi bi-stars me-1"></i> Wzbogacone AI
                </Badge>
              </motion.div>

              <motion.h1 className="hero-heading" variants={itemVariants}>
                Buduj i dbaj o <br />
                odporność psychiczną z <br />
                <span className="brand">MindHaven</span>
              </motion.h1>

              <motion.p className="hero-subtext" variants={itemVariants}>
                Odkryj aplikację, która wykorzystuje grywalizację, aby motywować
                Cię do codziennych, małych kroków ku lepszemu samopoczuciu i
                budowaniu pozytywnych nawyków.
              </motion.p>

              <motion.div
                className="features-grid mt-4"
                variants={featuresContainerVariants}
              >
                <Row>
                  {features.map((feature, index) => (
                    <Col xs={6} md={6} lg={4} key={index} className="mb-3">
                      <motion.div
                        className="feature-card"
                        variants={itemVariants}
                        whileHover={{
                          y: -8,
                          scale: 1.02,
                          boxShadow: "0 15px 30px rgba(255,255,255,0.2)",
                        }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      >
                        <div className="feature-emoji">{feature.emoji}</div>
                        <h5 className="feature-title">{feature.title}</h5>
                        <p className="feature-description">
                          {feature.description}
                        </p>
                        <div className="feature-gradient-border"></div>
                      </motion.div>
                    </Col>
                  ))}
                </Row>
              </motion.div>

              <motion.div
                className="d-flex flex-wrap gap-3 mt-4 hero-cta-row"
                variants={itemVariants}
              >
                <Button
                  as={Link}
                  to="/register"
                  size="lg"
                  className="cta-gradient"
                >
                  <i className="bi bi-rocket"></i>
                  Utwórz darmowe konto
                </Button>
                <Button
                  as="a"
                  href="#intro"
                  size="lg"
                  variant="outline-light"
                  className="cta-outline"
                >
                  <i className="bi bi-info-circle me-2"></i>
                  Dowiedz się więcej
                </Button>
              </motion.div>
            </Col>

            <Col lg={5} className="text-center mt-5 mt-lg-0">
              <motion.div
                className="position-relative hero-logo-anim"
                variants={itemVariants}
              >
                <motion.img
                  src="/mindhaven_no_text.png"
                  alt="Logo MindHaven"
                  className="site_logo"
                  whileHover={{
                    rotate: [0, -2, 2, -2, 0],
                    transition: { duration: 0.5 },
                  }}
                />
              </motion.div>
            </Col>
          </Row>
        </motion.div>
      </Container>
      <UpdatesButton />
    </section>
  );
};

export default HeroSection;
