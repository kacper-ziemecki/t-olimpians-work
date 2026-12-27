/* Zakończenie rundy łączonej: kawałki wspólne dla wersji. */
import { esc, banerHTML, trojkaHTML } from "/progress-app/baner.js";
import { ileZadan, ileOsob } from "/liga/konkursy.js";
import { odznaka, kolorLigi } from "/liga/laczona/okno.js";

export const punkty = (k, x) => k.punktacja === "icpc" ? ileZadan(x) : x + " pkt";
export const NAPIS_MS = 2600;
export const napisKonca = T => ({ id: "napis", klasa: "napis", od: 0, ms: NAPIS_MS, html: () => `<div class="fin-napis kn-napis"><div>${T.map(t => odznaka(t.liga)).join("")}</div><h2>Runda została zakończona</h2></div>` });
/** Czego brakuje na podium. */
export const bezPodium = t => `<div class="fin-napis"><h2>${t.liga.nazwa}: nikt nie zdobył punktów</h2></div>`;
/** Tabliczka ligi do końcowego obrazu: zwycięzca na banerze, a pod nim drugie i trzecie miejsce. */
export function mistrz(t, ja, i, ilu = 3){
  const [p, ...r] = t.P.podium;
  return `<section class="kn-mistrz${p ? "" : " pusty"}" style="${kolorLigi(t.liga)};--i:${i}">${odznaka(t.liga)}<h3>${t.liga.nazwa}</h3>${p ? `<div class="kn-baner${p.id === ja ? " ja" : ""}">${banerHTML(p)}</div>
    <p class="kn-1"><b>${esc(p.nick)}</b><span>${punkty(t.k, p.suma)}</span></p><ol>${r.slice(0, ilu - 1).map(x => `<li${x.id === ja ? ' class="ja"' : ""}><i>${x.miejsce}</i><b>${esc(x.nick)}</b><span>${punkty(t.k, x.suma)}</span></li>`).join("")}</ol>`
    : `<p class="kn-brak">${t.ludzie.length ? "Nikt nie zdobył punktów" : "Nikt nie wystartował"}</p>`}</section>`;
}
/** Pełna tablica ligi: miejsce, nick, wynik. ustawWiersz(wiersz) dopisuje styl. */
export const wiersze = (t, ja, klasa = "") => t.ludzie.map((x, i) => `<li class="${klasa}${x.id === ja ? " ja" : ""}" style="--i:${i};--w:${x.suma / Math.max(1, ...t.ludzie.map(y => y.suma))}"><i>${x.miejsce}</i><b>${esc(x.nick)}</b><span>${punkty(t.k, x.suma)}</span></li>`).join("");
/** Podium ze stopniami: 2. miejsce z lewej, 1. pośrodku, 3. z prawej. */
export function stopnie(t, ja){
  const x = document.createElement("template");
  x.innerHTML = trojkaHTML(t.P.podium, ja);
  [...x.content.querySelectorAll("li")].forEach((li, i) => {
    li.classList.add("m" + (i + 1));
    li.insertAdjacentHTML("beforeend", `<div class="kn-stopien"><b>${t.P.podium[i].miejsce}</b><span>${punkty(t.k, t.P.podium[i].suma)}</span></div>`);
  });
  return x.innerHTML;
}
export const opisLigi = t => [ileOsob(t.ludzie.length), ileZadan(t.zadania.length)].join(" · ");
