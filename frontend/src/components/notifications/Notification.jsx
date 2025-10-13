import React from "react";
import { motion } from "framer-motion";
import { Alert } from "react-bootstrap";
import { CheckCircle, AlertTriangle, Info, XCircle } from "lucide-react";

const Notification = ({ notification }) => {
  const icons = {
    success: <CheckCircle size={20} />,
    info: <Info size={20} />,
    warning: <AlertTriangle size={20} />,
    error: <XCircle size={20} />,
  };

  const variants = {
    success: "success",
    info: "info",
    warning: "warning",
    error: "danger",
  };

  return (
    <motion.div
      className="notification-item"
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.25, ease: "easeOut" } }}
      exit={{ opacity: 0, x: 60, transition: { duration: 0.2, ease: "easeIn" } }}
      layout
    >
      <Alert
        variant={variants[notification.type]}
        className="notification-alert d-flex align-items-center shadow-lg border-0 w-100"
      >
        <div className="notification-icon me-3">{icons[notification.type]}</div>
        <div className="notification-message">{notification.message}</div>
      </Alert>
    </motion.div>
  );
};

export default Notification;
