import React from "react";
import { Link, useNavigate } from "react-router-dom";
import TypedText from "./TypedText";
import { ChevronDown } from "lucide-react";

const Hero = () => {
  const scrollToIntro = () => {
    const element = document.getElementById("intro");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="hero" className="d-flex align-items-center">
      <div className="container position-relative">
        <div className="text-centered">
          <img
            className="animate__animated animate__rotateIn site_logo"
            src={`/logo_bg.png`}
            alt="logo"
          />
          <h1>
            Poczuj się lepiej, ponieważ <TypedText />
          </h1>
          <h4>Zrelaksuj się, tutaj poczujesz spokój ducha.</h4>
          <div className="scroll-arrow" onClick={scrollToIntro}>
            <ChevronDown size={48} color="#2487ce" />
          </div>
        </div>
        <div className="row icon-boxes">
          <div className="col-md-6 col-lg-3 d-flex align-items-stretch mb-5 mb-lg-0">
            <div className="icon-box animate__animated animate__fadeInDown">
              <div
                className="icon animate__animated animate__fadeIn"
                style={{ animationDelay: "1.2s" }}
              >
                🫶
              </div>
              <h4 className="title">100% pozytywnych treści</h4>
              <p className="description">
                Wszystkie treści zamieszczone na tej stronie mają w 100%
                charakter pozytywny. Gdzie się nie spojrzysz, znajdziesz powód
                do uśmiechu!
              </p>
            </div>
          </div>
          <div className="col-md-6 col-lg-3 d-flex align-items-stretch mb-5 mb-lg-0">
            <div
              className="icon-box animate__animated animate__fadeInDown"
              style={{ animationDelay: "0.2s" }}
            >
              <div
                className="icon animate__animated animate__fadeIn"
                style={{ animationDelay: "1.4s" }}
              >
                😊
              </div>
              <h4 className="title">Uśmiech gwarantowany!</h4>
              <p className="description">
                Będąc w temacie uśmiechu - tutaj jest on gwarantowany, jeśli
                pojawi się choć na moment, moje zadanie zostało wykonane.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-3 d-flex align-items-stretch mb-5 mb-lg-0">
            <div
              className="icon-box animate__animated animate__fadeInDown"
              style={{ animationDelay: "0.4s" }}
            >
              <div
                className="icon animate__animated animate__fadeIn"
                style={{ animationDelay: "1.6s" }}
              >
                🤗
              </div>
              <h4 className="title">Mój cel to sprawić Ci radość</h4>
              <p className="description">
                Odpocznij, weź głęboki oddech, jesteś w miejscu w którym jesteś
                rozumiany/rozumiana, możesz zostać tak długo jak tylko chcesz.
              </p>
            </div>
          </div>

          <div className="col-md-6 col-lg-3 d-flex align-items-stretch mb-5 mb-lg-0">
            <div
              className="icon-box animate__animated animate__fadeInDown"
              style={{ animationDelay: "0.6s" }}
            >
              <div
                className="icon animate__animated animate__fadeIn"
                style={{ animationDelay: "1.8s" }}
              >
                🤩
              </div>
              <h4 className="title">
                Przeróżne narzędzia do polepszenia humoru
              </h4>
              <p className="description">
                Od generatora pozytywnych artykułów aż po magiczny przycisk
                pozytywności, jestem pewien, że któreś z narzędzi przeze mnie
                przygotowanych skutecznie przeobrazi Twój dzień z pochmurnego i
                szarego na słoneczny i przepełniony radością i nadzieją.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
