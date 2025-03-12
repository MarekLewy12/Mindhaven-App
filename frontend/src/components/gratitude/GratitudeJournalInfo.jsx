import React from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

const GratitudeJournalInfo = () => {
  return (
    <section id="feature-info" className="py-5 gratitude-variant">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6 d-flex justify-content-center order-md-2">
            <img
              src="/notebook-icon.png"
              alt="Dziennik wdzięczności"
              width={400}
              height={400}
              className="img-fluid"
            />
          </div>
          <div className="col-md-6 order-md-1">
            <Heart size={64} color="#F87999" />
            <h2 className="mt-3">Dziennik wdzięczności</h2>
            <p className="lead">
              Odkryj moc codziennej wdzięczności i naucz się zauważać oraz
              doceniać małe radości, które napotykasz każdego dnia.
            </p>
            <p>
              Prowadzenie dziennika wdzięczności to jedno z najskuteczniejszych
              ćwiczeń poprawiających nasze samopoczucie. Regularne zapisywanie
              rzeczy, za które jesteś wdzięczny/a, pomaga trenować umysł w
              dostrzeganiu pozytywnych aspektów życia, redukuje stres i zwiększa
              ogólne poczucie szczęścia.
            </p>
            <Link
              to="/gratitude-journal"
              className="btn btn-primary btn-lg mt-3"
            >
              Rozpocznij swój dziennik
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GratitudeJournalInfo;
