import React from "react";
import { Card, Placeholder, Stack } from "react-bootstrap";
import RecentActivityWidget from "./RecentActivityWidget";

const DashboardSkeleton = () => {
  const renderCardSkeleton = (lines = 3) => (
    <Placeholder as="div" animation="glow" className="w-100">
      {Array.from({ length: lines }).map((_, index) => (
        <Placeholder key={index} xs={index === 0 ? 8 : 6} className="mb-2" />
      ))}
    </Placeholder>
  );

  return (
    <div className="dashboard-skeleton">
      <Card className="mb-3 shadow-sm border-0">
        <Card.Body className="p-4">
          <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div className="flex-grow-1">
              <Placeholder as="div" animation="glow" className="mb-2">
                <Placeholder xs={4} className="mb-2" />
                <Placeholder xs={6} />
              </Placeholder>
            </div>
            <Stack direction="horizontal" gap={3} className="text-end">
              <Placeholder as="div" animation="glow">
                <Placeholder xs={2} className="me-2" style={{ height: 38 }} />
              </Placeholder>
              <Placeholder as="div" animation="glow">
                <Placeholder xs={2} style={{ height: 38 }} />
              </Placeholder>
            </Stack>
          </div>
        </Card.Body>
      </Card>

      <Card className="mb-4 shadow-sm border-0 chat-hero-skeleton">
        <Card.Body className="p-4">
          {renderCardSkeleton(4)}
        </Card.Body>
      </Card>

      <div className="dashboard-grid-2 mb-4">
        <div className="h-100">
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="p-4">{renderCardSkeleton(5)}</Card.Body>
          </Card>
        </div>
        <div className="h-100">
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="p-4">{renderCardSkeleton(4)}</Card.Body>
          </Card>
        </div>
      </div>

      <div className="mb-4">
        <Card className="shadow-sm border-0 mb-3">
          <Card.Body className="p-4">{renderCardSkeleton(3)}</Card.Body>
        </Card>
        <Card className="shadow-sm border-0">
          <Card.Body className="p-4">{renderCardSkeleton(3)}</Card.Body>
        </Card>
      </div>

      <RecentActivityWidget loading />
    </div>
  );
};

export default DashboardSkeleton;
