import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import {
  Hammer,
  ShieldCheck,
  BrainCircuit,
  Anchor,
  Trophy,
  Map,
  Sparkles,
  Heart,
  Sun,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Container, Row, Col, Button, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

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
        "Zestaw połączonych narzędzi prowadzi Cię krok po kroku i przekłada wglądy na działanie.",
    },
    {
      icon: ShieldCheck,
      title: "Prywatność, na której możesz polegać",
      description:
        "Wrażliwe zapiski i rozmowy są szyfrowane. Dostęp do nich masz wyłącznie Ty.",
    },
    {
      icon: BrainCircuit,
      title: "AI, które naprawdę Cię rozumie",
      description:
        "Asystent uczy się Twoich potrzeb i podsuwa trafne kroki — z osobistą Pamięcią.",
    },
    {
      icon: Anchor,
      title: "Przystań bez ocen i presji",
      description:
        "Bezpieczne miejsce dla umysłu. Wsparcie i zrozumienie we własnym tempie.",
    },
    {
      icon: Trophy,
      title: "Grywalizacja, która nagradza postępy",
      description:
        "Punkty, odznaki i rozdziały historii — postęp widać i czuć, a motywacja rośnie.",
    },
    {
      icon: Map,
      title: "Ścieżki dopasowane do Ciebie",
      description:
        "Oaza Spokoju, Pewny Krok lub Sztuka Optymizmu. Wybierz drogę i idź swoim rytmem.",
    },
  ];

  const carouselImages = ["/dashboard.png", "/dashboard.png", "/dashboard.png"];

  const PrevArrow = ({ onClick }) => (
    <button
      type="button"
      aria-label="Poprzedni slajd"
      className="carousel-arrow left"
      onClick={onClick}
    >
      <ChevronLeft aria-hidden="true" />
    </button>
  );

  const NextArrow = ({ onClick }) => (
    <button
      type="button"
      aria-label="Następny slajd"
      className="carousel-arrow right"
      onClick={onClick}
    >
      <ChevronRight aria-hidden="true" />
    </button>
  );

  const sliderSettings = {
    dots: true,
    dotsClass: "slick-dots carousel-dots",
    arrows: true,
    infinite: true,
    speed: 600,
    slidesToShow: 1,
    slidesToScroll: 1,
    centerMode: true,
    centerPadding: "8%",
    autoplay: true,
    autoplaySpeed: 4000,
    waitForAnimate: false,
    pauseOnHover: true,
    pauseOnFocus: true,
    lazyLoad: "ondemand",
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    customPaging: (index) => (
      <button
        type="button"
        className="carousel-dot"
        aria-label={`Przejdź do slajdu ${index + 1}`}
      />
    ),
    responsive: [
      {
        breakpoint: 1400,
        settings: {
          centerPadding: "6%",
        },
      },
      {
        breakpoint: 1200,
        settings: {
          centerPadding: "4%",
        },
      },
      {
        breakpoint: 992,
        settings: {
          centerPadding: "2%",
        },
      },
      {
        breakpoint: 768,
        settings: {
          centerMode: false,
          centerPadding: "0",
        },
      },
    ],
  };

  return (
    <>
      <section id="hero" className="hero-section">
        <Container>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <Row className="justify-content-center">
              <Col lg={11} xl={10} xxl={9}>
                <div className="text-center">
                  <motion.div variants={itemVariants} className="mb-4">
                    <img
                      src="/mindhaven_no_text.png"
                      alt="MindHaven logo"
                      className="hero-main-logo"
                    />
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Badge
                      bg="light"
                      text="dark"
                      className="mb-4 px-3 py-2 rounded-pill animated-badge"
                    >
                      100% Prywatne • Bez reklam • AI z Pamięcią
                    </Badge>
                  </motion.div>

                  <motion.h1 className="hero-heading" variants={itemVariants}>
                    <span className="brand-name-gradient">Miejsce, w którym</span>
                    <br />
                    możesz być sobą
                  </motion.h1>

                  <motion.p
                    className="hero-subtext mx-auto"
                    variants={itemVariants}
                  >
                    Odzyskaj spokój i wzmacniaj się każdego dnia z prywatnym Asystentem AI,
                    który uczy się Twojego stylu i działa po Twojej stronie. Bez reklam. Z troską o Twoje dane.
                  </motion.p>

                  <motion.div
                    className="d-flex flex-wrap justify-content-center gap-3 hero-cta-row"
                    variants={itemVariants}
                  >
                    <Button
                      as={Link}
                      to="/register"
                      size="lg"
                      className="btn btn-primary hero-cta"
                    >
                      Załóż konto i zacznij podróż
                    </Button>
                    <Button
                      as="a"
                      href="#intro"
                      size="lg"
                      className="btn btn-secondary hero-cta"
                    >
                      Dowiedz się więcej
                    </Button>
                  </motion.div>
                </div>
              </Col>
            </Row>

            <Row className="justify-content-center mt-4">
              <Col lg={12}>
                <motion.div
                  className="hero-carousel-wrapper"
                  variants={itemVariants}
                  role="region"
                  aria-roledescription="karuzela"
                  aria-label="Podgląd aplikacji MindHaven"
                >
                  <Slider {...sliderSettings}>
                    {carouselImages.map((src, index) => (
                      <div key={index} className="carousel-slide">
                        <div className="carousel-frame">
                          <img
                            src={src}
                            alt={`Podgląd aplikacji MindHaven - slajd ${index + 1}`}
                            className="hero-visual-image"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    ))}
                  </Slider>
                </motion.div>
              </Col>
            </Row>

          </motion.div>
        </Container>
        {/* Dekoracyjne, „latające” ikony – bez interakcji */}
        <div className="hero-floating-icons" aria-hidden="true">
          <span className="float-icon fi-1"><BrainCircuit size={22} /></span>
          <span className="float-icon fi-2"><ShieldCheck size={22} /></span>
          <span className="float-icon fi-3"><Sparkles size={20} /></span>
          <span className="float-icon fi-4"><Heart size={20} /></span>
          <span className="float-icon fi-5"><Sun size={20} /></span>
        </div>
      </section>

      <section id="intro" className="hero-features-section">
        <Container>
          <motion.div
            className="hero-features-block"
            variants={featuresContainerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h2 className="hero-features-heading" variants={itemVariants}>
              Twoja prywatna przestrzeń do wzrostu
            </motion.h2>
            <Row className="g-4 g-xl-5 justify-content-center hero-features-grid">
              {features.map((feature, index) => (
                <Col
                  xs={12}
                  md={6}
                  lg={4}
                  key={index}
                  className="feature-card-column"
                >
                  <motion.div
                    className="feature-card h-100"
                    variants={itemVariants}
                    whileHover={{
                      y: -8,
                      scale: 1.02,
                    }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <div className="hero-feature-icon" aria-hidden="true">
                      <feature.icon size={28} />
                    </div>
                    <h5 className="feature-title">{feature.title}</h5>
                    <p className="feature-description">{feature.description}</p>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </motion.div>
        </Container>
      </section>
    </>
  );
};

export default HeroSection;
