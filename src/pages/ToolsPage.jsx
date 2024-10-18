import React, { useContext } from "react";
import ToolsSection from "../components/ToolsSection";
import { UserContext } from "../context/UserContext";

const ToolsPage = () => {
  const { name, mood } = useContext(UserContext);

  return (
    <div className="tools-content">
      <div className="container-fluid text-center">
        {name && mood && <ToolsSection />}
      </div>
    </div>
  );
};

export default ToolsPage;
