import React from "react";
import { motion } from "framer-motion";

const HelperColumn = ({ title, helpers, columnName }) => {
  return (
    <div className={`helper-column ${columnName}`}>
      <h5>{title}</h5>
      <ul className="list-unstyled">
        {helpers.map((help, index) => (
          <motion.li
            key={index}
            className="mb-3 d-flex align-items-center helper-item"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.2 }}
          >
            {help.icon}
            <span className="ms-3">{help.text}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
};

export default HelperColumn;
