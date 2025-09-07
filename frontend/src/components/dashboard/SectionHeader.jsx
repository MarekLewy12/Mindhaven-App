import React from "react";

const SectionHeader = ({ title, Icon, className = "" }) => {
  return (
    <div className={`dh-section-header text-center ${className}`}>
      {Icon ? (
        <span className="dh-section-icon" aria-hidden>
          <Icon size={20} />
        </span>
      ) : null}
      <h3 className="dh-section-title mb-0">{title}</h3>
    </div>
  );
};

export default SectionHeader;

