import React from "react";
import { motion } from "framer-motion";
import { Wrench } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import ToolsSection from "../components/ToolsSection";

const ToolsPage = () => {
  const outlet = useOutletContext();
  const { dashboardData } = outlet || {};

  const pathCodeName = dashboardData?.user?.path_code_name;

  return (
    <div className="tools-page">
      <section className="dashboard-hero-full">
        <div className="hero-full-inner">
          <h1 className="hero-full-title">
            <span className="day-icon">
              <Wrench size={18} />
            </span>
            Twoje narzędzia
          </h1>
          <p className="hero-full-tagline">
            Wybierz narzędzie dostosowane do Twojej ścieżki rozwoju
          </p>
        </div>
      </section>

      <section style={{ padding: "0 16px", marginTop: "24px" }}>
        <ToolsSection pathCodeName={pathCodeName} />
      </section>
    </div>
  );
};

export default ToolsPage;
