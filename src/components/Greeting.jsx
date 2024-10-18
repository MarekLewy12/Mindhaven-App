import React, { useState, useContext, useEffect } from "react";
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

const Greeting = () => {
  const { name, setName, mood, setMood } = useContext(UserContext);
  const [tempName, setTempName] = useState("");
  const [message, setMessage] = useState(""); // message for the user based on chosen mood
  const [visible, setVisible] = useState(false); // visibility of message after clicking button
  const [selectedMood, setSelectedMood] = useState(null); // state to track selected mood
  const [isSaving, setIsSaving] = useState(false); // state to track saving name to local storage
  const [saveMessage, setSaveMessage] = useState(""); // message for saving name to local storage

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
    }
  }, [setName, setMood]);

  const helpersSelf = [
    { icon: <Sun size={24} />, text: "Krótki spacer na świeżym powietrzu" },
    { icon: <Music size={24} />, text: "Posłuchaj swojej ulubionej muzyki" },
    { icon: <Book size={24} />, text: "Poczytaj dobrą książkę" },
    {
      icon: <Coffee size={24} />,
      text: "Napij się czegoś ciepłego i odpocznij",
    },
    { icon: <Heart size={24} />, text: "Zadbaj o swoje zdrowie i odpoczynek" },
  ];

  const helpersOthers = [
    { icon: <Heart size={24} />, text: "Porozmawiaj z kimś ważnym dla Ciebie" },
    { icon: <Coffee size={24} />, text: "Zaproś bliską osobę na kawę" },
    { icon: <Heart size={24} />, text: "Zaproponuj pomoc komuś w potrzebie" },
    {
      icon: <Sun size={24} />,
      text: "Spędź czas z bliskimi na świeżym powietrzu",
    },
  ];

  const helpersKnowledge = [
    { icon: <Headphones size={24} />, text: "Muzyka relaksacyjna" },
    { icon: <Wind size={24} />, text: "Ćwiczenia oddechowe" },
  ];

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
    }, 3000);
  }

  return (
    <div id="greeting-section" className={`mb-4 p-5 mt-5`}>
      <h1 id="message-section" className="display-4">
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
      <div className="d-flex align-items-baseline justify-content-center">
        <input
          type="text"
          className="form-control w-50 mb-4"
          id="nameInput"
          value={tempName}
          placeholder="Wpisz proszę swoje imię"
          onChange={handleTempNameChange}
          onKeyDown={handleKeyDown}
          style={{ fontSize: "1.2rem", padding: "10px" }}
        ></input>
        <button
          className="btn btn-primary ms-3"
          onClick={handleNameSubmit}
          style={{ fontSize: "1.5rem" }}
        >
          Zatwierdź
        </button>
      </div>
      <p className="lead" style={{ fontSize: "1.6rem" }}>
        Jak się dziś czujesz?
      </p>
      <div className="d-flex justify-content-center">
        <button
          className={`btn mx-2 d-flex align-items-center ${selectedMood === "good" ? "btn-success" : "btn-outline-success"}`}
          onClick={() => handleMessageChange("good")}
          disabled={!name}
          style={{ fontSize: "1.4rem", padding: "10px 20px" }}
        >
          Dobrze <Smile className="ms-2" size={30} />
        </button>
        <button
          className={`btn mx-2 d-flex align-items-center ${selectedMood === "bad" ? "btn-danger" : "btn-outline-danger"}`}
          onClick={() => handleMessageChange("bad")}
          disabled={!name}
          style={{ fontSize: "1.4rem", padding: "10px 20px" }}
        >
          Kiepsko <Frown className="ms-2" size={30} />
        </button>
      </div>
      <p className="mt-3" style={{ fontSize: "1.3rem" }}>
        {message}
      </p>

      {visible && (
        <div className="mt-4">
          <div className="row">
            <div className="col-md-4" style={{ color: "purple" }}>
              <h5>Co powinieneś zrobić dla siebie:</h5>
              <ul className="list-unstyled">
                {helpersSelf.map((help, index) => (
                  <motion.li
                    key={index}
                    className="mb-3 d-flex align-items-center"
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
            <div className="col-md-4" style={{ color: "darkgreen" }}>
              <h5>Co powinieneś zrobić dla innych:</h5>
              <ul className="list-unstyled">
                {helpersOthers.map((help, index) => (
                  <motion.li
                    key={index}
                    className="mb-3 d-flex align-items-center"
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
            <div className="col-md-4" style={{ color: "darkblue" }}>
              <h5>Co możesz zrobić teraz:</h5>
              <ul className="list-unstyled">
                <motion.li
                  className="mb-3 d-flex align-items-center"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <button
                    className="btn btn-outline-primary d-flex align-items-center"
                    style={{ fontSize: "1.2rem" }}
                  >
                    <Headphones className="me-2" /> Muzyka relaksacyjna
                  </button>
                </motion.li>
                <motion.li
                  className="mb-3 d-flex align-items-center"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <button
                    className="btn btn-outline-primary d-flex align-items-center"
                    style={{ fontSize: "1.2rem" }}
                  >
                    <Wind className="me-2" /> Ćwiczenia oddechowe
                  </button>
                </motion.li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {mood && (
        <React.Fragment>
          <div className="d-flex flex-column justify-content-center align-items-center mt-5">
            <p
              style={{
                fontSize: "1.6rem",
                marginBottom: "20px",
                textAlign: "center",
              }}
            >
              Narzędzia w tej aplikacji pozwolą Ci zadbać o swoje samopoczucie,
              poczujesz się bardziej wypoczęty, zrelaksowany i gotowy na
              wyzwania każdego dnia. Znajdziesz tu praktyczne porady, muzykę
              relaksacyjną, ćwiczenia oddechowe oraz inspirujące treści, które
              pomogą Ci osiągnąć wewnętrzny spokój.
            </p>
            <button
              className="btn btn-lg btn-warning"
              onClick={() => scrollToSection("tools-section")}
              style={{ fontSize: "1.6rem", padding: "15px 30px" }}
            >
              Przejdź do narzędzi
            </button>
          </div>
        </React.Fragment>
      )}

      <WellnessModal name={name} />

      {mood && (
        <div className="mt-4 text-center">
          <p style={{ fontSize: "1.4rem" }}>
            Jeśli chcesz, strona może zapamiętać Twoje imię, abyś nie musiał go
            wpisywać ponownie.
          </p>
          <button
            className="btn btn-secondary"
            onClick={handleSaveName}
            disabled={isSaving}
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
    </div>
  );
};

export default Greeting;
