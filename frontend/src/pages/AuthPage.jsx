import React, { useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";
import Login from "../components/auth/Login";
import Register from "../components/auth/Register";
import AuthBenefits from "../components/auth/AuthBenefits";

const AuthPage = () => {
  const [isRegistering, setIsRegistering] = useState(false);

  const formVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, ease: "easeInOut" },
    },
    exit: {
      opacity: 0,
      x: 50,
      transition: { duration: 0.3, ease: "easeInOut" },
    },
  };

  return (
    <div className="page-layout auth-page">
      <Container fluid>
        <Row className="align-items-center justify-content-center min-vh-100">
          <Col lg={10} xl={9}>
            <motion.div
              className="auth-container-shell"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Row>
                <Col lg={6} className="auth-form-column">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isRegistering ? "register" : "login"}
                      variants={formVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      {isRegistering ? (
                        <Register onToggle={() => setIsRegistering(false)} />
                      ) : (
                        <Login onToggle={() => setIsRegistering(true)} />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </Col>
                <AuthBenefits />
              </Row>
            </motion.div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AuthPage;
