import React from "react";
import { Card, Col, Row } from "react-bootstrap";
import { Flame, CheckCircle, Award } from "lucide-react";

const StatCard = ({ icon, value, label, color }) => (
  <Card className="shadow-sm text-center h-100">
    <Card.Body className="p-2">
      <div className={`text-${color} mb-1`} aria-hidden="true">
        {icon}
      </div>
      <h5 className="mb-0 fw-bold">
        {Number(value || 0).toLocaleString("pl-PL")}
      </h5>
      <p className="mb-0 text-muted" style={{ fontSize: "0.75rem" }}>
        {label}
      </p>
    </Card.Body>
  </Card>
);

const StatsCardsWidget = ({ stats }) => {
  const statsList = [
    {
      icon: <Flame size={20} />,
      value: stats?.daily_streak || 0,
      label: "Seria dni",
      color: "danger",
    },
    {
      icon: <CheckCircle size={20} />,
      value: stats?.completed_exercises || 0,
      label: "Ukończone",
      color: "success",
    },
    {
      icon: <Award size={20} />,
      value: stats?.badges_earned || 0,
      label: "Odznaki",
      color: "warning",
    },
  ];

  return (
    <Row className="g-2">
      {statsList.map((stat, index) => (
        <Col key={index} xs={4}>
          <StatCard {...stat} />
        </Col>
      ))}
    </Row>
  );
};

export default StatsCardsWidget;
