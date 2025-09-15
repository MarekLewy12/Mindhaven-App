import React, { createContext, useCallback, useState, useContext } from "react";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback(
    (message, type = "success", duration = 4000) => {
      const id = Date.now();
      setNotifications((prev) => [...prev, { id, message, type, duration }]);

      setTimeout(() => {
        setNotifications((prev) =>
          prev.filter((notification) => notification.id !== id),
        );
      }, duration);
    },
    [],
  );

  return (
    <NotificationContext.Provider value={{ notifications, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotification musi być używany wewnątrz NotificationProvider",
    );
  }
  return context;
};
