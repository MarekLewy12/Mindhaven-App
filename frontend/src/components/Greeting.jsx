import React, { useContext } from "react";
import { UserContext } from "../context/UserContext";

const Greeting = () => {
  const { name } = useContext(UserContext);

  return (
    <div className="greeting-section">
      <h1>Witaj w MindHaven! Miło mi Ciebie widzieć! </h1>
      <div className="features">
        <div className="feature">
          <div className="feature-description">
            <h3>Funkcja 1</h3>
            <p>Opis funkcji 1</p>
          </div>
          <div className="feature-video">
            <img src="path/to/your/gif1.gif" alt="Funkcja 1" />
          </div>
        </div>
        <div className="feature">
          <div className="feature-description">
            <h3>Funkcja 2</h3>
            <p>Opis funkcji 2</p>
          </div>
          <div className="feature-video">
            <img src="path/to/your/gif2.gif" alt="Funkcja 2" />
          </div>
        </div>
        <div className="feature">
          <div className="feature-description">
            <h3>Funkcja 3</h3>
            <p>Opis funkcji 3</p>
          </div>
          <div className="feature-video">
            <img src="path/to/your/gif3.gif" alt="Funkcja 3" />
          </div>
        </div>
        <div className="feature">
          <div className="feature-description">
            <h3>Funkcja 4</h3>
            <p>Opis funkcji 4</p>
          </div>
          <div className="feature-video">
            <img src="path/to/your/gif4.gif" alt="Funkcja 4" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Greeting;
