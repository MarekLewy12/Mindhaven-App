import React, { useState, useContext, useEffect } from "react";
import { motion } from "framer-motion";
import { Smile, Frown, Sun, Music, Book, Coffee, Heart } from "lucide-react";
import WellnessModal from "./WellnessModal";
import { UserContext } from "../context/UserContext";

const Greeting = () => {
  const { name, setName, mood, setMood } = useContext(UserContext);
  const [tempName, setTempName] = useState("");
  const [message, setMessage] = useState(""); // message for the user based on chosen mood
  const [visible, setVisible] = useState(false); // visibility of message after clicking button
  const [bgColor, setBgColor] = useState("none"); // bg color for greeting section
  const [shouldScroll, setShouldScroll] = useState(false); // scroll to message section
  const [selectedMood, setSelectedMood] = useState(null); // state to track selected mood
  const [rememberName, setRememberName] = useState(false); // state to remember name (if user wants to)
  const [isSaving, setIsSaving] = useState(false); // state to track saving name to local storage
  const [saveMessage, setSaveMessage] = useState(""); // message for saving name to local storage

  // getting name from local storage
  useEffect(() => {
    const storedName = localStorage.getItem("name");
    const storedMood = localStorage.getItem("mood");
    if (storedName) {
      setName(storedName);
    }
    if (storedMood) {
      setMood(storedMood);
      setSelectedMood(storedMood);
      setVisible(storedMood === "bad");
      setBgColor(storedMood === "good" ? "bg-good-mood" : "bg-bad-mood");
    }
  }, [setName, setMood]);

  useEffect(() => {
    if (shouldScroll) {
      scrollToSection("message-section");
      setShouldScroll(false);
    }
  }, [shouldScroll]);

  function handleMessageChange(feeling) {
    setMood(feeling);
    setSelectedMood(feeling);
    setVisible(false);
    if (feeling === "good") {
      setMessage(
        `Świetnie, ${name}! Cieszę się bardzo, że dobrze się czujesz. Oby tak pozostało! 🤞`,
      );
      setBgColor("bg-good-mood");
    } else {
      setMessage(
        `${name}, dziękuję za szczerość. To normalne, że czasami czujemy się gorzej. Oto kilka rzeczy, które mogą Ci pomóc:`,
      );
      setVisible(true);
      setBgColor("bg-bad-mood");
    }
    setShouldScroll(true);
  }

  function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleTempNameChange(e) {
    setTempName(e.target.value);
  }

  function handleNameSubmit() {
    setName(tempName);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      handleNameSubmit();
    }
  }

  // saving name to local storage
  function handleSaveName() {
    setIsSaving(true);
    setTimeout(() => {
      localStorage.setItem("name", name);
      localStorage.setItem("mood", mood);
      setSaveMessage("Imię zostało zapisane poprawnie!");
      setIsSaving(false);
    }, 3000);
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
    <div id="greeting-section" className={`mb-4 p-4 mt-4 rounded ${bgColor}`}>
      <h1 id="message-section" className="display-3">
        Cześć{" "}
        {name && (
          <motion.span
            className="highlighted-name"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {name}
          </motion.span>
        )}
        ! Miło Cię widzieć.🫶
      </h1>
      <p className="mt-4">Jak masz na imię?</p>
      <div className="d-flex align-items-baseline justify-content-center">
        <input
          type="text"
          className="w-25 form-control d-inline mb-4"
          id="nameInput"
          value={tempName}
          placeholder="Wpisz proszę swoje imię"
          onChange={handleTempNameChange}
          onKeyDown={handleKeyDown}
        ></input>
        <button className="btn btn-primary ms-2" onClick={handleNameSubmit}>
          Zatwierdź
        </button>
      </div>
      {/* Mood choice */}
      <p className="lead">Jak się dziś czujesz?</p>
      <div className="d-flex justify-content-center">
        <button
          className={`btn mx-2 d-flex align-items-center ${
            selectedMood === "good" ? "btn-success" : "btn-outline-success"
          }`}
          onClick={() => handleMessageChange("good")}
          disabled={!name}
        >
          Dobrze <Smile className="ms-1" />
        </button>
        <button
          className={`btn mx-2 d-flex align-items-center ${
            selectedMood === "bad" ? "btn-danger" : "btn-outline-danger"
          }`}
          onClick={() => handleMessageChange("bad")}
          disabled={!name}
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
        <React.Fragment>
          <p>Sprawdź co jeszcze może pomóc Twojemu samopoczuciu:</p>
          <button
            className="btn btn-primary"
            data-bs-toggle="modal"
            data-bs-target="#wellnessModal"
          >
            Uruchom modal pozytywnych treści
          </button>
          <p className="mt-4">
            Jeśli chcesz, strona może zapamiętać Twoje imię, w ten sposób nie
            musisz go uzupełniać ponownie jak wrócisz!
          </p>
          <button
            className="btn btn-secondary"
            onClick={handleSaveName}
            disabled={isSaving}
          >
            {isSaving ? (
              <span
                className="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              ></span>
            ) : (
              "Zapisz imię"
            )}
          </button>
          {saveMessage && <p className="mt-2 text-success">{saveMessage}</p>}
        </React.Fragment>
      )}
      {/* MODAL */}
      <WellnessModal name={name} />
    </div>
  );
};

export default Greeting;
