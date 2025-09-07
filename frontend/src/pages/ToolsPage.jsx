import React from "react";
import { motion } from "framer-motion";
import { Wrench } from "lucide-react";
import ToolsSection from "../components/ToolsSection";

const ToolsPage = () => {
  return (
    <motion.div
      className="tools-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4">
        <h2 className="d-flex align-items-center gap-3 mb-3">
          <Wrench size={32} className="text-primary" />
          Twoje narzędzia
        </h2>
        <p className="text-muted">
          Odkryj narzędzia, które pomogą Ci w codziennej pracy nad sobą
        </p>
      </div>

      <ToolsSection />
    </motion.div>
  );
};

export default ToolsPage;
