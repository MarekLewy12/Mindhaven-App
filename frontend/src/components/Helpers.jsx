import React from "react";
import {
  Sun,
  Music,
  Book,
  Coffee,
  Heart,
  Headphones,
  Wind,
} from "lucide-react";
import WellnessModal from "./WellnessModal";

export const helpersSelf = [
  { icon: <Sun size={24} />, text: "Krótki spacer na świeżym powietrzu" },
  { icon: <Music size={24} />, text: "Posłuchaj swojej ulubionej muzyki" },
  { icon: <Book size={24} />, text: "Poczytaj dobrą książkę" },
  { icon: <Coffee size={24} />, text: "Napij się czegoś ciepłego i odpocznij" },
  { icon: <Heart size={24} />, text: "Zadbaj o swoje zdrowie i odpoczynek" },
];

export const helpersOthers = [
  { icon: <Heart size={24} />, text: "Porozmawiaj z kimś ważnym dla Ciebie" },
  { icon: <Coffee size={24} />, text: "Zaproś bliską osobę na kawę" },
  { icon: <Heart size={24} />, text: "Zaproponuj pomoc komuś w potrzebie" },
  {
    icon: <Sun size={24} />,
    text: "Spędź czas z bliskimi na świeżym powietrzu",
  },
  { icon: <Book size={24} />, text: "Podziel się swoją ulubioną książką" }, // Nowy element
];
export const helpersKnowledge = [
  {
    icon: (
      <button
        className="btn btn-outline-primary d-flex align-items-center"
        style={{ fontSize: "1.2rem" }}
      >
        <Headphones className="me-2" /> Muzyka relaksacyjna
      </button>
    ),
    text: "",
  },
  {
    icon: (
      <button
        className="btn btn-outline-primary d-flex align-items-center"
        style={{ fontSize: "1.2rem" }}
      >
        <Wind className="me-2" /> Ćwiczenia oddechowe
      </button>
    ),
    text: "",
  },
  {
    icon: (
      <button
        className="btn btn-outline-primary d-flex align-items-center"
        style={{ fontSize: "1.2rem" }}
        data-bs-toggle="modal"
        data-bs-target="#wellnessModal"
      >
        <Heart className="me-2" /> Uruchom modal pozytywnych treści
      </button>
    ),
    text: "",
  },
];
