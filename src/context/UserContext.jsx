import React, { createContext, useState } from "react";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [name, setName] = useState("");
  const [mood, setMood] = useState(null);

  return (
    <UserContext.Provider value={{ name, setName, mood, setMood }}>
      {children}
    </UserContext.Provider>
  );
};
