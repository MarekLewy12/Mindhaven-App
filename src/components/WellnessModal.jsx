import React from "react";
import { Heart } from "lucide-react";

const wellnessAdvice = [
  "Pamiętaj, że Twoje uczucia są ważne i istotne.",
  "Każdy dzień to nowa szansa na pozytywne zmiany.",
  "Dbanie o siebie to nie luksus, to konieczność - przerwa tak samo.",
  "Małe kroki też są postępem. Bądź z siebie dumny/a!",
  "Nie porównuj się do innych, każdy ma swoją unikalną drogę.",
  "Jeśli nikt Tobie tego dzisiaj nie powiedział, kocham Cię! 💛",
];

const WellnessModal = ({ name }) => {
  return (
    <div
      className="modal fade"
      id="wellnessModal"
      tabIndex="-1"
      aria-labelledby="wellnessModalLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-xl">
        <div className="modal-content">
          <div className="modal-header border-secondary">
            <h5 className="modal-title" id="wellnessModalLabel">
              Wsparcie dla Twojego samopoczucia,{" "}
              {`${name || "drogi użytkowniku"}`}
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div className="modal-body">
            <h6>Oto kilka myśli, które mogą Ci pomóc:</h6>
            <ul className="list-unstyled">
              {wellnessAdvice.map((advice, index) => (
                <li className="mb-2 d-flex align-items-center">
                  <Heart size={18} className="text-danger me-2" />
                  {advice}
                </li>
              ))}
            </ul>

            <div className="mb-4">
              <h6>Praktyka wdzięczności:</h6>
              <p>
                Pomyśl o 3 rzeczach, za które jesteś dzisiaj wdzięczny/a. Może
                to być coś małego, jak kubek ciepłej herbaty, czy coś większego,
                jak wsparcie bliskiej osoby.
                <br />
                <span style={{ color: "blue" }}>
                  Ja jestem Tobie bardzo wdzięczny, że tutaj jesteś! 🙌💎
                </span>
              </p>
            </div>
            <div className="mb-4">
              <h6>Wartościowe zasoby:</h6>
              <ul className="list-unstyled">
                <li>
                  <a
                    href="https://www.headspace.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Headspace - Medytacje dla początkujących
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.calm.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Calm - Aplikacja do relaksu
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.betterhelp.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    BetterHelp - Terapia online
                  </a>
                </li>
              </ul>
            </div>
            <div className="mb-4">
              <h6>Ćwiczenie oddechowe:</h6>
              <p>
                Spróbuj tego ćwiczenia oddechowego: Wdech przez 4 sekundy,
                wstrzymaj oddech na 4 sekundy, a następnie wydech przez 4
                sekundy. Powtórz 5 razy.
              </p>
              <div className="orb orb_1"></div>
            </div>

            <div className="mb-4">
              <h6>Potrzebujesz profesjonalnej pomocy?</h6>
              <p>
                Pamiętaj, że jesteś ważny/a. Zasługujesz na pomoc. Skontaktuj
                się z psychologiem lub zadzwoń na darmową infolinię wsparcia
                emocjonalnego: 116 123.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WellnessModal;
