/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wielka prezentacja uczestników na starcie konkursu

   Wstęp → banery ligi po kolei, jeden na raz, od najwyższego ratingu (najwyżej MAX_PREZ) → odliczanie 5, 4, 3, 2, 1.
   Scena wynika tylko z czasu serwera, więc wszyscy widzą to samo w tej samej chwili, a kto się spóźni, dołącza w połowie.
   W tle leci filmik (tlo.js) i gra muzyka z YouTube (muzyka.js), też od miejsca, które wynika z czasu.
   Następna scena powstaje za kulisami (kulisy.js), w spokojnej części poprzedniej, więc wchodzi już gotowa i się nie zacina.
   Wygląd banerów: banerHTML w progress-app/baner.js, reszta w liga/strona.css.
   ══════════════════════════════════════════════════════════════════ */

import { esc, ligaOf, trojkaHTML } from "/progress-app/baner.js";
import { przygotujFilmy } from "/progress-app/film.js";
import { INTRO_MS, OSOBA_MS, MAX_PREZ, teraz as zegar, poczatek, ileOsob, ileZadan, ileTrwa, napis } from "/liga/konkursy.js";
import { zaKulisami, naScene, kartyProby } from "/liga/kulisy.js";
import { graj } from "/liga/muzyka.js";
import { tlo } from "/liga/tlo.js";
import { przygotujTla } from "/liga/tla.js";

const wstepHTML = (k, ile) => `<div class="pr-wstep" style="--len:${k.nazwa.length}"><img src="/img/rangi/klawisz-${ligaOf(k.liga).id}.svg" alt=""><h2>${esc(k.nazwa)}</h2>
      <p>${[ileOsob(ile), k.ile ? ileZadan(k.ile) : "", ileTrwa(k.minuty)].filter(Boolean).join(" · ")}</p></div>`;
const finalHTML = s => `<div class="pr-final"><p>Zaczynamy za</p><b>${s}</b></div>`;
/** Sceny do próby w poczekalni (kulisy.js). Obrazek pod wstępem to pierwsza klatka filmiku w tle. */
export const probneSceny = (k, karty, ja) => [["pb pr", "wstep", `<img class="pr-tlo" src="/img/liga/tlo.jpg" alt="">${wstepHTML(k, karty.length)}`],
  ...kartyProby(karty).slice(0, 2).map(x => ["pb pr", "osoba", trojkaHTML([x], ja)]), ["pb pr", "final", finalHTML(5)]];

const ZA_KULISY_MS = 3000;      // tyle po wejściu sceny zaczyna się szykować następna: wjazd już się skończył, a do zmiany zostaje jeszcze parę sekund

/** karty: skład z miejscami (ranking() w baner.js); ja = id karty ucznia. Zwraca { tik(t), zamknij() }. */
export function prezentacja(k, wszyscy, ja){
  const karty = wszyscy.slice(0, MAX_PREZ), l = ligaOf(k.liga), minelo = () => zegar() - k.start;
  const d = document.createElement("dialog");
  d.className = "pb pr";
  d.setAttribute("aria-label", "Prezentacja uczestników: " + k.nazwa);
  d.innerHTML = `
    <header class="pr-gora"><img src="/img/rangi/klawisz-${l.id}.svg" alt=""><div><b>${esc(k.nazwa)}</b><span>Liga ${l.nazwa}</span></div><output></output><button type="button" class="btn-ghost" hidden></button></header>
    <div class="pr-scena" aria-live="polite"></div>
    <footer class="pr-dol" aria-hidden="true">${karty.map(() => "<i><s></s></i>").join("")}</footer>`;
  const scena = d.querySelector(".pr-scena"), licznik = d.querySelector("output"), paski = [...d.querySelectorAll(".pr-dol s")];
  d.style.setProperty("--lk", l.kolor);
  let teraz = "", pobrane = null, gotowa = null;                          // gotowa = { nr, el }: następna scena za kulisami

  /* scena numer n: -1 = wstęp, dalej osoby, a po nich odliczanie; s = ile sekund zostało do startu */
  const opis = (n, s) => n < 0 ? ["wstep", "wstep", () => wstepHTML(k, wszyscy.length)] : n < karty.length ? ["o" + n, "osoba", () => trojkaHTML([karty[n]], ja)] : ["f" + s, "final", () => finalHTML(s)];
  function pokaz([nr, klasa, html]){
    if(nr === teraz) return;
    teraz = nr;
    d.dataset.scena = klasa;
    if(gotowa && gotowa.nr === nr) naScene(scena, gotowa.el); else scena.innerHTML = html();
    if(gotowa) gotowa.el.remove();
    gotowa = null;
  }
  function szykuj([nr, klasa, html]){
    if(nr !== teraz && !(gotowa && gotowa.nr === nr)) gotowa = { nr, el: zaKulisami(d, "pb pr", klasa, html()) };
  }
  function tik(t){
    const m = t - k.start, i = Math.floor((m - INTRO_MS) / OSOBA_MS);
    if(i < karty.length && i !== pobrane){                                // filmik albo animowane tło tej osoby i trzech następnych
      const zaraz = karty.slice(Math.max(0, i), Math.max(0, i) + 4);
      pobrane = i;
      przygotujFilmy(zaraz); przygotujTla(zaraz);
    }
    const n = Math.max(-1, Math.min(i, karty.length)), odWejscia = n < 0 ? m : m - INTRO_MS - n * OSOBA_MS;
    pokaz(opis(n, Math.max(1, Math.ceil((poczatek(k) - t) / 1000))));
    if(n < karty.length && odWejscia > ZA_KULISY_MS) szykuj(opis(n + 1, Math.ceil((poczatek(k) - INTRO_MS - karty.length * OSOBA_MS - k.start) / 1000)));
    napis(licznik, n >= 0 && n < karty.length ? (n + 1) + " / " + karty.length : "");
    pasek(n, odWejscia);
  }
  /* pasek na dole to jedna ciągła animacja przeglądarki, a nie skoki co tik; tik tylko pilnuje, żeby zgadzała się z zegarem.
     Rusza się tylko pasek tej osoby, która jest na ekranie; wcześniejsze są pełne, następne puste. */
  let ktory = -1, ruch = null;
  function pasek(n, ms){
    if(n !== ktory){
      ktory = n;
      if(ruch) ruch.cancel();
      paski.forEach((s, j) => { s.style.transform = j < n ? "none" : ""; });
      ruch = n >= 0 && paski[n] ? paski[n].animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: OSOBA_MS, fill: "both" }) : null;
      if(ruch) ruch.currentTime = ms;
    }else if(ruch && Math.abs(ruch.currentTime - Math.min(ms, OSOBA_MS)) > 400) ruch.currentTime = ms;
  }
  tlo(d, () => minelo() / 1000);
  document.body.appendChild(d);
  d.showModal();

  const guzik = d.querySelector("button"), muzyka = graj(() => minelo() / 1000, s => {
    guzik.hidden = s === "brak";
    napis(guzik, s === "gra" ? "Wycisz" : "Włącz muzykę");
  });
  guzik.addEventListener("click", muzyka.przelacz);
  d.addEventListener("close", () => { muzyka.wycisz(); d.remove(); });
  return { tik, zamknij(){ if(d.open) d.close(); } };
}
