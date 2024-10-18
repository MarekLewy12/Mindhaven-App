import React, { useContext } from "react";
import { Link } from "react-router-dom";
import Greeting from "../components/Greeting";
import Hero from "../components/Hero";
import { UserContext } from "../context/UserContext";

const MainPage = () => {
  const { mood } = useContext(UserContext);

  return (
    <div
      className={`main-content ${mood === "good" ? "bg-good-mood" : mood === "bad" ? "bg-bad-mood" : ""}`}
    >
      <Hero />
      <div className="container-fluid text-center">
        <Greeting />
        {/*<Link to="/tools" className="btn btn-primary mt-4">*/}
        {/*  Przejdź do narzędzi*/}
        {/*</Link>*/}
      </div>
    </div>
  );
};

export default MainPage;
