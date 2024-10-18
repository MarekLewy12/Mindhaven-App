import React, { useContext, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Greeting from "../components/Greeting";
import Hero from "../components/Hero";
import { UserContext } from "../context/UserContext";

const MainPage = () => {
  const { mood } = useContext(UserContext);
  const greetingRef = useRef(null);
  const location = useLocation();
  const prevLocationRef = useRef(location);

  useEffect(() => {
    const handleScrollToGreeting = () => {
      if (greetingRef.current) {
        greetingRef.current.scrollIntoView({ behavior: "smooth" });
      }
    };

    window.addEventListener("scrollToGreeting", handleScrollToGreeting);

    return () => {
      window.removeEventListener("scrollToGreeting", handleScrollToGreeting);
    };
  }, []);

  return (
    <div
      className={`main-content ${
        mood === "good" ? "bg-good-mood" : mood === "bad" ? "bg-bad-mood" : ""
      }`}
    >
      <Hero />
      <div className="container-fluid text-center">
        <div ref={greetingRef}>
          <Greeting />
        </div>
      </div>
    </div>
  );
};

export default MainPage;
