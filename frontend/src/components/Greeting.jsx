import React, { useState, useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Smile,
  Frown,
  Sun,
  Music,
  Book,
  Coffee,
  Heart,
  Headphones,
  Wind,
} from "lucide-react";
import WellnessModal from "./WellnessModal";
import { UserContext } from "../context/UserContext";
import { helpersSelf, helpersOthers, helpersKnowledge } from "./Helpers";
import HelperColumn from "./HelperColumn";

const Greeting = () => {
  const { name, setName, mood, setMood } = useContext(UserContext);
  const [tempName, setTempName] = useState("");
  const [message, setMessage] = useState(""); // message for the user based on chosen mood
  const [visible, setVisible] = useState(false); // visibility of message after clicking button
  const [selectedMood, setSelectedMood] = useState(null); // state to track selected mood
  const [isSaving, setIsSaving] = useState(false); // state to track saving name to local storage
  const [saveMessage, setSaveMessage] = useState(""); // message for saving name to local storage
  const [isNameSaved, setIsNameSaved] = useState(false); // state to track if name is saved

  useEffect(() => {
    const storedName = localStorage.getItem("name");
    const storedMood = localStorage.getItem("mood");
    if (storedName) {
      setName(storedName);
      setIsNameSaved(true);
    }
    if (storedMood) {
      setMood(storedMood);
      setSelectedMood(storedMood);
      setVisible(storedMood === "bad");
    }
  }, [setName, setMood]);

  function handleMessageChange(feeling) {
    setMood(feeling);
    setSelectedMood(feeling);
    setVisible(false);
    if (feeling === "good") {
      setMessage(
        `Świetnie, ${name}! Cieszę się bardzo, że dobrze się czujesz. Oby tak pozostało! 🤞`,
      );
    } else {
      setMessage(
        `${name}, dziękuję za szczerość. To normalne, że czasami czujemy się gorzej. Oto kilka rzeczy, które mogą Ci pomóc:`,
      );
      setVisible(true);
    }
    setTimeout(() => {
      scrollToSection("message-section");
    }, 100);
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

  function handleSaveName() {
    setIsSaving(true);
    setTimeout(() => {
      localStorage.setItem("name", name);
      localStorage.setItem("mood", mood);
      setSaveMessage("Imię zostało zapisane poprawnie!");
      setIsSaving(false);
      setIsNameSaved(true);
    }, 2000);
  }

  function resetData() {
    setName("");
    setMood(null);
    setSelectedMood(null);
    setTempName("");
    setMessage("");
    setVisible(false);
    setSaveMessage("");
    setIsNameSaved(false);
  }

  return (
    <div id="greeting-section" className={`mb-4 p-5 mt-5`}>
      <h1 className="display-5">
        Cześć{" "}
        {name && (
          <motion.span
            className="highlighted-name"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={{ fontSize: "3rem" }}
          >
            {name}
          </motion.span>
        )}
        ! Miło Cię widzieć.🫶
      </h1>
      <p className="mt-3" style={{ fontSize: "1.5rem" }}>
        Jak masz na imię?
      </p>
      <div className="d-flex flex-column flex-md-row align-items-baseline justify-content-center">
        <input
          type="text"
          className="form-control w-60 mb-4"
          id="nameInput"
          value={tempName}
          placeholder="Wpisz proszę swoje imię"
          onChange={handleTempNameChange}
          onKeyDown={handleKeyDown}
          style={{ fontSize: "1.2rem", padding: "10px" }}
          disabled={!!name}
        ></input>
        <button
          className="btn btn-primary ms-3 mb-3 mb-md-0"
          onClick={handleNameSubmit}
          style={{ fontSize: "1.5rem" }}
          disabled={!!name}
        >
          Zatwierdź
        </button>
        {name && mood && (
          <button
            onClick={resetData}
            className="btn btn-warning ms-3 mb-3 mb-md-0"
          >
            Reset danych
          </button>
        )}
      </div>
      <p id="message-section" className="lead" style={{ fontSize: "1.6rem" }}>
        Jak się dziś czujesz?
      </p>
      <div className="d-flex justify-content-center">
        <button
          className={`btn mx-2 d-flex align-items-center ${selectedMood === "good" ? "btn-success" : "btn-outline-success"}`}
          onClick={() => handleMessageChange("good")}
          disabled={!name || mood !== null}
          style={{ fontSize: "1.4rem", padding: "10px 20px" }}
        >
          Dobrze <Smile className="ms-2" size={30} />
        </button>
        <button
          className={`btn mx-2 d-flex align-items-center ${selectedMood === "bad" ? "btn-danger" : "btn-outline-danger"}`}
          onClick={() => handleMessageChange("bad")}
          disabled={!name || mood !== null}
          style={{ fontSize: "1.4rem", padding: "10px 20px" }}
        >
          Kiepsko <Frown className="ms-2" size={30} />
        </button>
      </div>
      <p className="mb-4" style={{ color: "darkmagenta" }}>
        W <Link to="/ai-chat">czacie AI</Link> możesz dokładniej oznajmić jak
        się czujesz i otrzymać stosowną pomoc.
      </p>
      <p className="mt-3" style={{ fontSize: "1.3rem" }}>
        {message}
      </p>
      {visible && (
        <div className="mt-4 helper-grid">
          <HelperColumn
            title="Co możesz zrobić dla siebie:"
            helpers={helpersSelf}
          />
          <HelperColumn
            title="Jak możesz pomóc innym:"
            helpers={helpersOthers}
            columnName="others"
          />
          <HelperColumn title="Przydatne opcje:" helpers={helpersKnowledge} />
        </div>
      )}
      {mood && (
        <div className="mt-4 text-center save-name">
          <p style={{ fontSize: "1.4rem" }}>
            Jeśli chcesz, strona może zapamiętać Twoje imię, abyś nie musiał(-a)
            go wpisywać ponownie kiedy opuścisz stronę i wrócisz.
          </p>
          <button
            className="btn btn-secondary mb-4"
            onClick={handleSaveName}
            disabled={isSaving || isNameSaved}
            style={{ fontSize: "1.5rem", padding: "10px 20px" }}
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
          {saveMessage && (
            <p className="mt-2 text-success" style={{ fontSize: "1.4rem" }}>
              {saveMessage}
            </p>
          )}
        </div>
      )}
      {mood && (
        <React.Fragment>
          <div className="d-flex flex-column justify-content-center align-items-center mt-5">
            <p className="tool-intro">
              Narzędzia w mojej aplikacji pozwolą Ci zadbać o swoje
              samopoczucie. Poczujesz się bardziej:
            </p>
            <ul className="tool-list">
              <li>wypoczęty(-a),</li>
              <li>zrelaksowany(-a),</li>
              <li>gotowy(-a) na wyzwania każdego dnia.</li>
            </ul>
            <p className="tool-intro">
              Znajdziesz tu praktyczne porady, muzykę relaksacyjną, ćwiczenia
              oddechowe oraz inspirujące treści, które pomogą Ci osiągnąć
              wewnętrzny spokój.
            </p>
            <>
              <Link
                to="/tools"
                className="btn btn-lg btn-warning"
                style={{ fontSize: "1.6rem", padding: "15px 30px" }}
              >
                Przejdź do narzędzi
              </Link>
            </>
          </div>
        </React.Fragment>
      )}
      <WellnessModal name={name} />
    </div>
  );
};

export default Greeting;
