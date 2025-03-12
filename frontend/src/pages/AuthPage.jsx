import React, { useState } from "react";
import {
  Card,
  Form,
  Button,
  Container,
  Row,
  Col,
  Tab,
  Nav,
} from "react-bootstrap";
import { motion } from "framer-motion";

const AuthPage = () => {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <div className="page-layout">
      <Container>
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <div className="text-center mb-4">
              <img
                src="/logo_bg_no_margins.png"
                alt="Positive Logo"
                className="auth-logo"
              />
              <h2 className="mt-3 mb-2">Witaj w Positive!</h2>
              <p className="lead text-center mb-4">
                Zaloguj się lub utwórz konto, aby w pełni korzystać z
                pozytywnych treści i zapisywać swoje ulubione elementy.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="auth-card shadow-lg no-hover-effect">
                <Card.Body>
                  <Tab.Container
                    activeKey={activeTab}
                    onSelect={(k) => setActiveTab(k)}
                  >
                    <Nav variant="pills" className="auth-nav mb-4">
                      <Nav.Item className="w-50">
                        <Nav.Link eventKey="login" className="text-center">
                          Logowanie
                        </Nav.Link>
                      </Nav.Item>
                      <Nav.Item className="w-50">
                        <Nav.Link eventKey="register" className="text-center">
                          Rejestracja
                        </Nav.Link>
                      </Nav.Item>
                    </Nav>

                    <Tab.Content>
                      <Tab.Pane eventKey="login">
                        <Form>
                          <Form.Group className="mb-3">
                            <Form.Label>Nazwa użytkownika</Form.Label>
                            <Form.Control
                              type="text"
                              name="username"
                              placeholder="Wprowadź nazwę użytkownika"
                              required
                            />
                          </Form.Group>

                          <Form.Group className="mb-4">
                            <Form.Label>Hasło</Form.Label>
                            <Form.Control
                              type="password"
                              name="password"
                              placeholder="Wprowadź hasło"
                              required
                            />
                          </Form.Group>

                          <Button
                            variant="primary"
                            type="submit"
                            className="w-100 auth-button"
                          >
                            Zaloguj się
                          </Button>
                        </Form>
                      </Tab.Pane>

                      <Tab.Pane eventKey="register">
                        <Form>
                          <Form.Group className="mb-3">
                            <Form.Label>Nazwa użytkownika</Form.Label>
                            <Form.Control
                              type="text"
                              name="username"
                              placeholder="Wybierz nazwę użytkownika"
                              required
                            />
                          </Form.Group>

                          <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                              type="email"
                              name="email"
                              placeholder="Wprowadź adres email"
                              required
                            />
                          </Form.Group>

                          <Form.Group className="mb-3">
                            <Form.Label>Hasło</Form.Label>
                            <Form.Control
                              type="password"
                              name="password"
                              placeholder="Minimum 6 znaków"
                              required
                            />
                          </Form.Group>

                          <Form.Group className="mb-4">
                            <Form.Label>Potwierdź hasło</Form.Label>
                            <Form.Control
                              type="password"
                              name="confirmPassword"
                              placeholder="Wprowadź ponownie hasło"
                              required
                            />
                          </Form.Group>

                          <Button
                            variant="primary"
                            type="submit"
                            className="w-100 auth-button"
                          >
                            Zarejestruj się
                          </Button>
                        </Form>
                      </Tab.Pane>
                    </Tab.Content>
                  </Tab.Container>
                </Card.Body>
              </Card>
            </motion.div>

            <div className="text-center mt-4">
              <p className="text-muted">
                Positive! - Twoja aplikacja do pozytywnych treści
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AuthPage;
