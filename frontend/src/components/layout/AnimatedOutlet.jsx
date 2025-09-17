import { AnimatePresence, motion } from "framer-motion";
import React from "react";
import { useLocation, useOutlet, useOutletContext } from "react-router-dom";

const AnimatedOutlet = () => {
  const location = useLocation();
  const context = useOutletContext();
  const element = useOutlet(context);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {element && (
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {element}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AnimatedOutlet;
