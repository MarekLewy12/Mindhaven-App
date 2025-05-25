import React, { useState } from "react";
import { Button } from "react-bootstrap";
import AppUpdatesModal from "./AppUpdatesModal";

const UpdatesButton = () => {
  const [showUpdatesModal, setShowUpdatesModal] = useState(false);

  const handleShowUpdatesModal = () => setShowUpdatesModal(true);
  const handleHideUpdatesModal = () => setShowUpdatesModal(false);

  return (
    <>
      <Button
        variant="primary"
        onClick={handleShowUpdatesModal}
        className="updates-button"
      >
        <span role="img" aria-label="updates">
          🆕
        </span>{" "}
        Aktualizacje aplikacji
      </Button>
      <AppUpdatesModal
        show={showUpdatesModal}
        onHide={handleHideUpdatesModal}
      />
    </>
  );
};

export default UpdatesButton;
