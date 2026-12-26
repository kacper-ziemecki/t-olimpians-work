/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wielka prezentacja uczestników na starcie konkursu

   Wstęp → banery ligi po kolei, jeden na raz, od najwyższego ratingu (najwyżej MAX_PREZ) → odliczanie 5, 4, 3, 2, 1.
   Scena wynika tylko z czasu serwera, więc wszyscy widzą to samo w tej samej chwili, a kto się spóźni, dołącza w połowie.
   W tle leci filmik (tlo.js) i gra muzyka z YouTube (muzyka.js), też od miejsca, które wynika z czasu.
   Wygląd banerów: banerHTML w progress-app/baner.js, reszta w liga/strona.css.
   ══════════════════════════════════════════════════════════════════ */

import { esc, ligaOf, trojkaHTML } from "/progress-app/baner.js";
import { przygotujFilmy } from "/progress-app/film.js";
import { INTRO_MS, OSOBA_MS, MAX_PREZ, teraz as zegar, poczatek, ileOsob, ileZadan, ileTrwa } from "/liga/konkursy.js";
import { graj } from "/liga/muzyka.js";
import { tlo } from "/liga/tlo.js";
import { przygotujTla } from "/liga/tla.js";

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
  const scena = d.querySelector(".pr-scena"), licznik = d.querySelector("output");
  d.style.setProperty("--lk", l.kolor);
  let teraz = "", pobrane = null;

  function pokaz(nr, html, klasa){
    if(nr === teraz) return;
    teraz = nr;
    d.dataset.scena = klasa;
    scena.innerHTML = html;
  }
  function tik(t){
    const m = t - k.start, i = Math.floor((m - INTRO_MS) / OSOBA_MS);
    if(i < karty.length && i !== pobrane){                                // filmik albo animowane tło tej osoby i trzech następnych
      const zaraz = karty.slice(Math.max(0, i), Math.max(0, i) + 4);
      pobrane = i;
      przygotujFilmy(zaraz); przygotujTla(zaraz);
    }
    if(m < INTRO_MS) pokaz("wstep", `<div class="pr-wstep" style="--len:${k.nazwa.length}"><img src="/img/rangi/klawisz-${l.id}.svg" alt=""><h2>${esc(k.nazwa)}</h2>
      <p>${[ileOsob(wszyscy.length), k.ile ? ileZadan(k.ile) : "", ileTrwa(k.minuty)].filter(Boolean).join(" · ")}</p></div>`, "wstep");
    else if(i < karty.length) pokaz("o" + i, trojkaHTML([karty[i]], ja), "osoba");
    else{
      const s = Math.max(1, Math.ceil((poczatek(k) - t) / 1000));
      pokaz("f" + s, `<div class="pr-final"><p>Zaczynamy za</p><b>${s}</b></div>`, "final");
    }
    licznik.textContent = i >= 0 && i < karty.length ? (i + 1) + " / " + karty.length : "";
    if(paski.length && Math.abs(paski[0].currentTime - m) > 400) ustawPaski(m);
  }
  tlo(d, () => minelo() / 1000);
  document.body.appendChild(d);
  d.showModal();

  /* paski na dole to jedna ciągła animacja przeglądarki, a nie skoki co tik; tik tylko pilnuje, żeby zgadzała się z zegarem */
  const paski = [...d.querySelectorAll(".pr-dol s")].map((s, i) =>
    s.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: OSOBA_MS, delay: INTRO_MS + i * OSOBA_MS, fill: "both" }));
  const ustawPaski = m => paski.forEach(a => { a.currentTime = m; });
  ustawPaski(minelo());

  const guzik = d.querySelector("button"), muzyka = graj(() => minelo() / 1000, s => {
    guzik.hidden = s === "brak";
    guzik.textContent = s === "gra" ? "Wycisz" : "Włącz muzykę";
  });
  guzik.addEventListener("click", muzyka.przelacz);
  d.addEventListener("close", () => { muzyka.wycisz(); d.remove(); });
  return { tik, zamknij(){ if(d.open) d.close(); } };
}
