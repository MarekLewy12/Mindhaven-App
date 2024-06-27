import React, { useState } from 'react';
import anime from 'animejs';

const InspirationalQuotes = () => {
    const [quote, setQuote] = useState('Hej! Kliknij! Niech stanie się magia.');
    const [visible, setVisible] = useState(false);

    const quotes = [
        "Największe odkrycie wszech czasów to to, że człowiek może zmienić swoją przyszłość, zmieniając tylko swoje nastawienie.",
        "Szczęście nie jest czymś gotowym. Ono pochodzi z twoich własnych działań.",
        "Każdego dnia rób coś, co zbliża cię do twojego celu.",
        "Nie czekaj. Czas nigdy nie będzie idealny.",
        "Człowiek jest tyle wart, ile jest w stanie dać drugiemu człowiekowi.",
        "Nie ma drogi do szczęścia. To szczęście jest drogą.",
        "Prawdziwym sukcesem jest bycie zadowolonym z tego, kim się jest i co się ma."
    ];

    const showQuote = () => {
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        setQuote(randomQuote);
        setVisible(true);

        // Button animation
        anime({
            targets: '.emoji',
            opacity: [
                { value: 1, duration: 200 },
                { value: 0, duration: 1000 }
            ],
            duration: 3000,
            easing: 'easeOutQuad',
            delay: anime.stagger(100)
        });
    };

    return (
        <div className="container text-center">
            <div className="section-row">
                <div className="col-md-6 text-left">
                    <h3 className="mb-4">Zacznijmy od przycisku pozytywności!</h3>
                    <p>Celem przycisku pozytywności jest przyniesienie ulgi. Jest to pierwsza próba wywołania
                        uśmiechu!</p>
                </div>
                <div className="col-md-6 text-right">
                    <div className="card text-center shadow-lg">
                        <div className="card-body">
                            <h5 className="card-title">{quote}</h5>
                            <button className="btn btn-primary mt-3 quote-button" onClick={showQuote}>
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
