/* Klucz osoby w bazie wyników: ten sam rachunek robi generator (zbuduj.js) i strona (olimp.js).
   klucz = pierwsze imię + ostatni człon nazwiska, bez wielkich liter i polskich znaków; drugie imię się nie liczy, bo listy raz je podają, a raz nie. */

/* Na listach ta sama osoba bywa raz Kubą, raz Jakubem. Tylko zdrobnienia jednego imienia: „Bartek” to i Bartosz, i Bartłomiej. */
const ZDROBNIENIA = { ala: "alicja", ania: "anna", antek: "antoni", asia: "joanna", basia: "barbara", franek: "franciszek", gosia: "malgorzata", hania: "hanna", janek: "jan", jasiek: "jan",
  kajtek: "kajetan", kasia: "katarzyna", krzysiek: "krzysztof", kuba: "jakub", maciek: "maciej", marysia: "maria", misza: "mikhail", stas: "stanislaw", stasiek: "stanislaw", tadek: "tadeusz", tomek: "tomasz", witek: "witold", wojtek: "wojciech", zosia: "zofia", zuzia: "zuzanna" };

export function klucz(imie){
  const s = String(imie || "").toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[-–—]/g, " ").replace(/[^\p{L} ]/gu, "").trim().split(/\s+/).filter(Boolean);
  if(s.length < 2) return "";
  return (ZDROBNIENIA[s[0]] || s[0]) + " " + s.at(-1);
}
const SOL = "t-olimpians/olimp/";
/** Pod tym skrótem osoba jest w baza.json; nazwisk w pliku na stronie nie ma (README.md). */
export async function kluczHasz(k){
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SOL + k));
  return Array.from(new Uint8Array(d).slice(0, 8), b => b.toString(16).padStart(2, "0")).join("");
}
