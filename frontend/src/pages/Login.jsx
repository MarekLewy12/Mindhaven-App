import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { motion } from "framer-motion";
import Login from "../components/auth/Login";
import AuthBenefits from "../components/auth/AuthBenefits";

const LoginPage = () => {
  return (
    <div className="page-layout auth-page">
      <Container fluid className="px-0">
        {" "}
        <motion.div
          className="auth-container-shell"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <Row className="g-0">
            <Col lg={6} className="auth-form-column">
              <Login />
            </Col>
            <AuthBenefits variant="login" />
          </Row>
        </motion.div>
      </Container>
    </div>
  );
};

export default LoginPage;
