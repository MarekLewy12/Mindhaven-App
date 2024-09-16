import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Smile, Frown, Sun, Music, Book, Coffee, Heart } from "lucide-react";
import WellnessModal from "./WellnessModal";

const Greeting = () => {
  const [name, setName] = useState(""); // Name of the user
  const [message, setMessage] = useState(""); // message for the user based on chosen mood
  const [visible, setVisible] = useState(false); // visibility of message after clicking button
  const [mood, setMood] = useState(null); // mood of the user (set by clicking the button)
  const [bgColor, setBgColor] = useState("bg-light"); // bg color for greeting section

  function handleNameChange(event) {
    setName(event.target.value);
    {
      /* ADD LOCALSTORAGE */
    }
  }

  function handleMessageChange(feeling) {
    setMood(feeling);
    setVisible(false);
    if (feeling === "good") {
      setMessage(
        `Świetnie, ${name}! Cieszę się bardzo, że dobrze się czujesz. Oby tak pozostało! 🤞`
      );
      setBgColor("bg-success bg-opacity-10");
    } else {
      setMessage(
        `${name}, dziękuję za szczerość. To normalne, że czasami czujemy się gorzej. Oto kilka rzeczy, które mogą Ci pomóc:`
      );
      setVisible(true);
      setBgColor("bg-info bg-opacity-10");
    }
  }

  const helpers = [
    { icon: <Sun size={24} />, text: "Krótki spacer na świeżym powietrzu" },
    { icon: <Music size={24} />, text: "Posłuchaj swojej ulubionej muzyki" },
    { icon: <Book size={24} />, text: "Poczytaj dobrą i wciągającą książkę" },
    {
      icon: <Coffee size={24} />,
      text: "Zrób sobie przerwę na relaksującą herbatę",
    },
    { icon: <Heart size={24} />, text: "Porozmawiaj z kimś ważnym dla Ciebie" },
  ];

  return (
    <div className={`mb-4 p-4 rounded ${bgColor}`}>
      <h1 className="display-3">Cześć {name}! Miło Cię widzieć.🫶</h1>
      <p>Jak masz na imię?</p>
      <input
        type="text"
        className="w-25 form-control d-inline mb-4"
        id="nameInput"
        value={name}
        placeholder="Wpisz proszę swoje imię"
        onChange={handleNameChange}
      ></input>
      {/* Mood choice */}
      <p className="lead">Jak się dziś czujesz?</p>
      <div className="d-flex justify-content-center">
        <button
          className="btn btn-outline-success mx-2 d-flex align-items-center"
          onClick={() => handleMessageChange("good")}
        >
          Dobrze <Smile className="ms-1" />
        </button>
        <button
          className="btn btn-outline-danger mx-2 d-flex align-items-center"
          onClick={() => handleMessageChange("bad")}
        >
          Kiepsko <Frown className="ms-1" />
        </button>
      </div>
      <p className="mt-3">{message}</p>
      {visible && (
        <ul className="list-unstyled mt-3 d-flex flex-column align-items-center">
          {helpers.map((help, index) => (
            <motion.li
              key={index}
              className="mb-2 d-flex align-items-center"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.2 }}
            >
              {help.icon}
              <span className="ms-2 help-text">{help.text}</span>
            </motion.li>
          ))}
        </ul>
      )}
      {mood && (
        <button
          className="btn btn-primary"
          data-bs-toggle="modal"
          data-bs-target="#wellnessModal"
        >
          Odkryj więcej treści o dobrym samopoczuciu
        </button>
      )}
      {/* MODAL */}
      <WellnessModal name={name} />
    </div>
  );
};

export default Greeting;
