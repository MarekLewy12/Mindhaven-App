export function pathCodeToPageClass(code?: string) {
  switch (code) {
    case "OAZA_SPOKOJU":
      return "oaza-page";
    case "PEWNY_KROK":
      return "pewny-krok-page";
    case "SZTUKA_OPTYMIZMU":
      return "sztuka-optymizmu-page";
    default:
      return "oaza-page";
  }
}
