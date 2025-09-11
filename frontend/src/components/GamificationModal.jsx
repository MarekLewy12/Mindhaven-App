import React from "react";
import {
  Star,
  Award,
  BookOpen,
  Target,
  Wind,
  PenLine,
  Smile,
  TrendingUp,
  Shield,
  Sparkles,
} from "lucide-react";

const GamificationModal = () => {
  return (
    <div
      className="modal fade"
      id="gamificationModal"
      tabIndex="-1"
      aria-labelledby="gamificationModalLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-xl">
        <div className="modal-content">
          <div className="modal-header border-secondary">
            <h5 className="modal-title" id="gamificationModalLabel">
              Czym jest grywalizacja?
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Zamknij"
            ></button>
          </div>
          <div className="modal-body">
            <p className="lead mb-4">
              Grywalizacja pomaga Ci utrzymać rytm krótkich ćwiczeń.
              Za regularną aktywność zdobywasz nagrody i widzisz realny postęp.
            </p>

            <div className="mb-4">
              <h6 className="mb-2">Co to w ogóle jest?</h6>
              <p className="mb-0">
                Grywalizacja wykorzystuje mechaniki znane z gier (punkty, poziomy, odznaki,
                wyzwania), aby uprzyjemnić codzienne, małe kroki. W MindHaven nie chodzi o
                rywalizację z innymi, tylko o życzliwe wsparcie Twojej regularności i
                budowanie dobrych nawyków w tempie, które Ci pasuje.
              </p>
            </div>

            <div className="mb-4">
              <h6 className="mb-3">Jakie mamy formy nagród</h6>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="card h-100 border border-2 border-primary rounded-3 shadow">
                    <div className="card-body d-flex align-items-start gap-2">
                      <Star size={22} className="text-primary mt-1" />
                      <div>
                        <strong>Punkty i poziomy</strong>
                        <div className="text-muted small">
                          Zbieraj XP i awansuj na kolejne poziomy.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card h-100 border border-2 border-warning rounded-3 shadow">
                    <div className="card-body d-flex align-items-start gap-2">
                      <Award size={22} className="text-warning mt-1" />
                      <div>
                        <strong>Odznaki i osiągnięcia</strong>
                        <div className="text-muted small">
                          Odkrywaj badge’e za konkretne działania.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card h-100 border border-2 border-success rounded-3 shadow">
                    <div className="card-body d-flex align-items-start gap-2">
                      <BookOpen size={22} className="text-success mt-1" />
                      <div>
                        <strong>Podróż narracyjna</strong>
                        <div className="text-muted small">
                          Odblokowuj kolejne rozdziały historii.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h6 className="mb-3">Jak zdobywać nagrody?</h6>
              <ul className="list-unstyled mb-0">
                <li className="mb-2 d-flex align-items-center">
                  <Wind size={18} className="text-info me-2" /> Krótkie ćwiczenia oddechowe i
                  relaksacyjne
                </li>
                <li className="mb-2 d-flex align-items-center">
                  <PenLine size={18} className="text-secondary me-2" /> Refleksyjne notatki i
                  dziennik uczuć
                </li>
                <li className="mb-2 d-flex align-items-center">
                  <Smile size={18} className="text-warning me-2" /> Rozwijanie pozytywnej
                  perspektywy
                </li>
                <li className="mb-2 d-flex align-items-center">
                  <TrendingUp size={18} className="text-success me-2" /> Budowanie pewności
                  siebie małymi krokami
                </li>
                <li className="mb-2 d-flex align-items-center">
                  <Shield size={18} className="text-danger me-2" /> Praca z wewnętrznym
                  krytykiem
                </li>
                <li className="mb-0 d-flex align-items-center">
                  <Sparkles size={18} className="text-primary me-2" /> Docenianie dobrych
                  chwil i głębsza refleksja (bonus XP)
                </li>
              </ul>
            </div>

            <div className="mb-4">
              <h6 className="mb-2">Jak to pomaga w MindHaven</h6>
              <ul className="mb-0">
                <li>Motywacja do małych, regularnych kroków zamiast presji na wynik.</li>
                <li>Jasna struktura i widoczny postęp, który wzmacnia nawyki.</li>
                <li>Życzliwy feedback i odznaki, które celebrują wysiłek, nie perfekcję.</li>
              </ul>
            </div>

            <div className="mb-4">
              <h6 className="mb-2">Zasady fair‑play i motywacja</h6>
              <ul className="mb-0">
                <li>Liczy się regularność, nie perfekcja.</li>
                <li>Małe kroki codziennie &gt; długi maraton raz na jakiś czas.</li>
              </ul>
            </div>

            <div>
              <h6 className="mb-2">Twoje dane i zgody</h6>
              <p className="mb-0">
                Zapisujemy tylko niezbędne aktywności, by działały nagrody i statystyki.
                Dane do analiz pokazujemy w formie zagregowanej.
                <br />
                <a href="/consents" className="small text-decoration-underline">
                  Dowiedz się więcej / zarządzaj zgodą
                </a>
              </p>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-primary" data-bs-dismiss="modal">
              Zaczynamy!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GamificationModal;
