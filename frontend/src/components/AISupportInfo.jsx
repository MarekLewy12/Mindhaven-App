import React from "react";
import { MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";

const AISupportInfo = () => {
  return (
    <section id="ai-support-info" className="py-5 bg-white">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6">
            <MessageSquare size={64} color="#7F00FF" />
            <h2 className="mt-3">Wsparcie AI</h2>
            <p className="lead">
              W trudnych chwilach każdy z nas potrzebuje wsparcia. Moje
              narzędzie AI zostało zaprojektowane, aby zaoferować Ci nie tylko
              profesjonalną pomoc, ale także empatię i zrozumienie.
            </p>
            <p>
              Rozmowa z inteligentnym asystentem może pomóc Ci spojrzeć na swoje
              problemy z innej perspektywy, znaleźć nowe rozwiązania oraz
              odzyskać wewnętrzną równowagę. Dzięki zaawansowanym algorytmom
              wsparcie AI jest dostępne 24/7, by wesprzeć Cię wtedy, gdy
              najbardziej tego potrzebujesz.
            </p>
            <Link to="/ai-chat" className="btn btn-primary btn-lg mt-3">
              Rozpocznij rozmowę z AI
            </Link>
          </div>
          <div className="col-md-6 d-flex justify-content-center">
            <img
              src="happy-icon.png"
              alt="Wsparcie AI"
              width={400}
              height={400}
              className="img-fluid"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AISupportInfo;
