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
      emoji: "🧠",
      title: "AI, które Cię rozumie i jest po Twojej stronie",
      description:
        "Inteligentny asystent uczy się Ciebie, by oferować trafniejsze wsparcie.",
    },
    {
      emoji: "💾",
      title: "Prywatna Pamięć odkryć",
      description:
        "Twoje najważniejsze refleksje są zapisywane, by AI mogło Ci o nich przypominać.",
    },
    {
      emoji: "🎮",
      title: "Grywalizacja, która motywuje",
      description:
        "Zdobywaj nagrody i śledź postępy na swojej unikalnej ścieżce rozwoju.",
    },
    {
      emoji: "🎯",
      title: "Spersonalizowane ścieżki",
      description:
        "Wybierz cel: spokój, pewność siebie lub optymizm i podążaj wybraną drogą.",
    },
    {
      emoji: "📝",
      title: "Interaktywne narzędzia",
      description:
        "Korzystaj z dzienników i kreatorów AI, które pomagają w codziennej refleksji.",
    },
    {
      emoji: "🛡️",
      title: "Budowanie odporności",
      description:
        "Ucz się praktycznych metod radzenia sobie ze stresem i trudnymi emocjami.",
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
                  <i className="bi bi-stars me-1"></i> Inteligentne AI z funkcją
                  Pamięci
                </Badge>
              </motion.div>

              <motion.h1 className="hero-heading" variants={itemVariants}>
                Twoja osobista przestrzeń do <br />
                budowania odporności psychicznej z <br />
                <span className="brand">MindHaven</span>
              </motion.h1>

              <motion.p className="hero-subtext" variants={itemVariants}>
                Odkryj aplikację, która łączy grywalizację, spersonalizowane
                ścieżki i inteligentne AI z Pamięcią, by wspierać Cię w
                codziennych krokach ku lepszemu samopoczuciu.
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
