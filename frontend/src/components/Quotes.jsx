import React, { useState } from "react";
import anime from "animejs";

const InspirationalQuotes = () => {
  const [quote, setQuote] = useState("Hej! Kliknij! Niech stanie się magia.");
  const [visible, setVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const quotes = [
    "Jesteś niesamowitą osobą!",
    "Dzisiaj jest Twój dzień!",
    "Uśmiechnij się, świat jest piękny!",
    "Każdy dzień to nowa szansa.",
    "Wierz w siebie i swoje możliwości.",
    "Twoje możliwości są nieograniczone.",
    "Każdy krok do przodu to krok w stronę sukcesu.",
    "Jesteś silniejszy niż myślisz.",
    "Nigdy nie przestawaj marzyć.",
    "Twoje marzenia są w zasięgu ręki.",
    "Każdy dzień to nowa przygoda.",
    "Jesteś wyjątkową i niepowtarzalną osobą.",
    "Twoje działania mają znaczenie.",
    "Każdy mały sukces to krok do wielkiego osiągnięcia.",
    "Jesteś w stanie osiągnąć wszystko, co sobie zaplanujesz.",
    "Twoja determinacja jest kluczem do sukcesu.",
    "Każdy dzień to nowa szansa na lepsze jutro.",
    "Twoje pozytywne nastawienie przyciąga dobre rzeczy.",
    "Jesteś inspiracją dla innych.",
    "Twoje życie jest pełne możliwości.",
    "Jesteś wspaniałą osobą, która zasługuje na wszystko, co najlepsze.",
    "Twoje serce jest pełne dobroci.",
    "Jesteś źródłem radości dla wielu ludzi.",
    "Twoja obecność sprawia, że świat jest lepszy.",
    "Jesteś wyjątkową osobą, która ma wiele do zaoferowania.",
    "Twoje uśmiechy rozjaśniają każdy dzień.",
    "Jesteś pełen/pełna energii i entuzjazmu.",
    "Twoje pozytywne nastawienie jest zaraźliwe.",
    "Jesteś osobą, na którą zawsze można liczyć.",
    "Twoje wsparcie jest nieocenione.",
  ];

  const showQuote = () => {
    setQuote(quotes[currentIndex]);
    setVisible(true);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % quotes.length);

    // Button animation
    anime({
      targets: ".emoji",
      opacity: [
        { value: 1, duration: 200 },
        { value: 0, duration: 1000 },
      ],
      duration: 3000,
      easing: "easeOutQuad",
      delay: anime.stagger(100),
    });
  };

  return (
    <div id="goodbutton" className="container text-center">
      <div className="row g-5">
        <div className="col-md-6">
          <h3 className="mb-4 display-6">
            Zacznijmy od przycisku pozytywności!
          </h3>
          <p className="lead">
            Kliknij na ten magiczny przycisk żeby przeczytać coś miłego. 😊
          </p>
        </div>
        <div className="col-md-6">
          <div className="card text-center shadow-lg">
            <div className="card-body">
              <h5 className="card-title">{quote}</h5>
              <button
                className="btn btn-primary mt-3 quote-button"
                onClick={showQuote}
              >
                Kliknij mnie!
              </button>
              <div className="emoji-container">
                <span className="emoji">😊</span>
                <span className="emoji">🌟</span>
                <span className="emoji">💖</span>
                <span className="emoji">👍</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InspirationalQuotes;
