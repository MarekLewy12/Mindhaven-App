import React from "react";
import { Outlet } from "react-router-dom";

const Layout = ({ children }) => {
  // Odstęp od navbaru dla stron wewnętrznych
  return (
    <div style={{ paddingTop: "var(--header-offset)", minHeight: "100vh" }}>
      {children || <Outlet />}
    </div>
  );
};

export default Layout;
