import React from "react";
import { Container, Row, Col, Button, Badge } from "react-bootstrap";
import { motion } from "framer-motion";

const HeroSection = () => {
  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.8 } },
  };

  return (
    <section id="hero" className="hero-section">
      <Container>
        <Row className="align-items-center gx-5">
          <Col lg={7}>
            <Badge
              bg="light"
              text="dark"
              className="mb-3 px-3 py-2 rounded-pill"
            >
              <i className="bi bi-stars me-1"></i> Nowa wersja dostępna
            </Badge>

            <motion.h1 className="hero-heading" variants={itemVariants}>
              Buduj i dbaj o <br />
              odporność psychiczną z <br />
              <span className="brand">Positive!</span>
            </motion.h1>

            <motion.p className="hero-subtext" variants={itemVariants}>
              Odkryj aplikację, która wykorzystuje grywalizację, aby motywować
              Cię do codziennych, małych kroków ku lepszemu samopoczuciu i
              budowaniu pozytywnych nawyków.
            </motion.p>

            <motion.div
              className="d-flex flex-wrap gap-3 mt-4"
              variants={itemVariants}
            >
              <Button size="lg" className="cta-gradient">
                <i className="bi bi-rocket-takeoff me-2"></i>
                Zacznij teraz
              </Button>
              <Button size="lg" variant="outline-light" className="cta-outline">
                <i className="bi bi-info-circle me-2"></i>
                Dowiedz się więcej
              </Button>
            </motion.div>
          </Col>

          <Col lg={5} className="text-center mt-5 mt-lg-0">
            <motion.div className="position-relative" variants={itemVariants}>
              <motion.img
                src="/logo_bg_no_margins.png"
                alt="Logo Positive"
                className="animate__animated animate__rotateIn site_logo"
                whileHover={{
                  rotate: [0, -2, 2, -2, 0],
                  transition: { duration: 0.5 },
                }}
              />
            </motion.div>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default HeroSection;
