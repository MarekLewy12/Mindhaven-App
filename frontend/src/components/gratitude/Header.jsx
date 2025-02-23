import React from "react";

const Header = () => {
  return (
    <div className="text-center mb-4">
      <img
        src="logo_bg_no_margins.png"
        alt="Logo aplikacji"
        width="300"
        height="auto"
        className="mt-4"
      />
      <h1 className="display-4 mb-3">Dziennik wdzięczności</h1>
      <p className="lead mb-4">
        Zapisuj codziennie rzeczy, za które jesteś wdzięczny/a, aby docenić małe
        chwile i cieszyć się życiem.
      </p>
      <div className="animated-border mx-auto" style={{ maxWidth: "600px" }}>
        <div>
          <h5 className="mb-3">To Twój prywatny dziennik, w którym możesz:</h5>
          <ul className="list-unstyled mt-2">
            <li className="mb-2 d-flex align-items-center">
              <span className="me-2">✨</span>
              <span>Zapisywać codzienne wspomnienia,</span>
            </li>
            <li className="mb-2 d-flex align-items-center">
              <span className="me-2">📸</span>
              <span>Dodawać zdjęcia ważnych momentów,</span>
            </li>
            <li className="mb-2 d-flex align-items-center">
              <span className="me-2">🙏</span>
              <span>Notować rzeczy, za które jesteś wdzięczny/a,</span>
            </li>
            <li className="mb-2 d-flex align-items-center">
              <span className="me-2">💭</span>
              <span>
                Tworzyć osobisty feed pełen pozytywnych myśli - tylko dla
                Ciebie.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Header;
