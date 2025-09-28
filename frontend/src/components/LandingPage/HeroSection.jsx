import React from "react";
import { Hammer, ShieldCheck, BrainCircuit, Anchor } from "lucide-react";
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
      icon: Hammer,
      title: "Praktyczne narzędzia, realne efekty",
      description:
        "Stworzyłem dla Ciebie zestaw połączonych narzędzi, które pomagają odzyskać spokój i budować wewnętrzną siłę krok po kroku.",
    },
    {
      icon: ShieldCheck,
      title: "Prywatność przede wszystkim",
      description:
        "Twoje dane należą do Ciebie i służą tylko Twojemu wsparciu. Wszelkie dane wrażliwe, Twoje pamięci, Twoje rozmowy, Twoje otwieranie serca - wszystko jest szyfrowane i tylko Ty masz do tego dostęp.",
    },
    {
      icon: BrainCircuit,
      title: "AI, które pamięta i wspiera",
      description:
        "Asystent uczy się Twoich potrzeb i podsuwa trafne, mądre kroki. Twoja osobista Pamięć sprawia, że każda interakcja ma głębszy sens.",
    },
    {
      icon: Anchor,
      title: "Przystań dla wszystkich",
      description:
        "Bez ocen i presji. To bezpieczne miejsce dla Twojego umysłu, które stworzyłem, by każdy mógł znaleźć wsparcie.",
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
                  100% Prywatne • Bez reklam • AI z Pamięcią
                </Badge>
              </motion.div>

              <motion.h1 className="hero-heading" variants={itemVariants}>
                <span className="brand-name-gradient">MindHaven</span> -
                prywatna przystań z AI, która pamięta o Tobie
              </motion.h1>

              <motion.p className="hero-subtext" variants={itemVariants}>
                Jedyna w swoim rodzaju aplikacja łącząca trening odporności
                psychicznej, prywatne AI i system pamięci. Stworzyłem ją, aby
                dać Ci w pełni prywatne miejsce do wygadania się i zrozumienia
                jak wiele znaczysz - a to wszystko bez reklam i lęku o Twoje
                dane.
              </motion.p>

              <motion.div
                className="features-grid mt-4"
                variants={featuresContainerVariants}
              >
                <Row>
                  {features.map((feature, index) => (
                    <Col xs={6} md={6} lg={6} key={index} className="mb-3">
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
                        <div className="hero-feature-icon" aria-hidden="true">
                          <feature.icon size={26} />
                        </div>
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
                  className="btn btn-primary hero-cta"
                >
                  <i className="bi bi-rocket"></i>
                  Załóż konto i zacznij podróż
                </Button>
                <Button
                  as="a"
                  href="#intro"
                  size="lg"
                  className="btn btn-secondary hero-cta"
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
