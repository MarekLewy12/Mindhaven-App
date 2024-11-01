import React, { useState } from "react";
import axios from "axios";

const SingleResponseChat = () => {
  return (
    <div className="single-response-chat">
      <h1 className="my-4 text-primary">Jednorazowe wygadanie się</h1>
      <p className="lead">
        Witaj w trybie jednorazowego wygadania się. Dobry wybór! <br />
        <br />
        Tutaj możesz swobodnie rozpisać się na temat tego co jest obecnie dla
        Ciebie ważne i otrzymasz długą i wyczerpującą odpowiedź oraz
        wypunktowane sugestie, których celem jest przyniesienie Tobie pomocy.
      </p>
      <textarea
        placeholder="Wpisz swoją wiadomość..."
        rows={5}
        className="form-control"
      >
        test
      </textarea>
    </div>
  );
};

export default SingleResponseChat;
