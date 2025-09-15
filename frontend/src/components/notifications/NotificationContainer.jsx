import React from "react";
import { AnimatePresence } from "framer-motion";
import Notification from "./Notification.jsx";
import { useNotification } from "../../context/NotificationContext.jsx";
import "./Notification.css";

const NotificationContainer = () => {
  const { notifications } = useNotification();

  return (
    <div className="notification-container">
      <AnimatePresence>
        {notifications.map((notification) => (
          <Notification key={notification.id} notification={notification} />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationContainer;
