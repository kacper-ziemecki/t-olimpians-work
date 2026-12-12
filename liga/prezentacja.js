/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — wielka prezentacja uczestników na starcie konkursu

   Wstęp → banery całej ligi po trzy, od najwyższego ratingu → odliczanie 5, 4, 3, 2, 1.
   Scena wynika tylko z czasu serwera, więc wszyscy widzą to samo w tej samej chwili, a kto się spóźni, dołącza w połowie.
   Wygląd trójek: .pb-trojka w progress-app/baner.css, reszta w liga/strona.css.
   ══════════════════════════════════════════════════════════════════ */

import { esc, ligaOf, trojkaHTML } from "/progress-app/baner.js";
import { przygotujFilmy } from "/progress-app/film.js";
import { INTRO_MS, GRUPA_MS, poczatek, ileOsob, ileZadan, ileTrwa } from "/liga/konkursy.js";

/** karty: skład z miejscami (ranking() w baner.js); ja = id karty ucznia. Zwraca { tik(t), zamknij() }. */
export function prezentacja(k, karty, ja){
  const grupy = [], l = ligaOf(k.liga);
  for(let i = 0; i < karty.length; i += 3) grupy.push(karty.slice(i, i + 3));
  const d = document.createElement("dialog");
  d.className = "pb pr";
  d.setAttribute("aria-label", "Prezentacja uczestników: " + k.nazwa);
  d.innerHTML = `
    <header class="pr-gora"><img src="/img/rangi/klawisz-${l.id}.svg" alt=""><div><b>${esc(k.nazwa)}</b><span>Liga ${l.nazwa}</span></div><output></output></header>
    <div class="pr-scena" aria-live="polite"></div>
    <footer class="pr-dol" aria-hidden="true">${grupy.map(() => "<i><s></s></i>").join("")}</footer>`;
  const scena = d.querySelector(".pr-scena"), licznik = d.querySelector("output"), paski = [...d.querySelectorAll(".pr-dol i")];
  d.style.setProperty("--lk", l.kolor);
  let teraz = "", pobrane = null;

  function pokaz(nr, html, klasa){
    if(nr === teraz) return;
    teraz = nr;
    d.dataset.scena = klasa;
    scena.innerHTML = html;
  }
  /* filmiki z tej trójki i dwóch następnych */
  const zawczasu = g => przygotujFilmy(grupy.slice(g, g + 3).flat());
  function tik(t){
    const m = t - k.start, g = Math.floor((m - INTRO_MS) / GRUPA_MS);
    if(g < grupy.length && g !== pobrane) zawczasu(Math.max(0, pobrane = g));
    if(m < INTRO_MS) pokaz("wstep", `<div class="pr-wstep"><img src="/img/rangi/klawisz-${l.id}.svg" alt=""><h2>${esc(k.nazwa)}</h2>
      <p>${[ileOsob(karty.length), k.ile ? ileZadan(k.ile) : "", ileTrwa(k.minuty)].filter(Boolean).join(" · ")}</p></div>`, "wstep");
    else if(g < grupy.length) pokaz("g" + g, trojkaHTML(grupy[g], ja), "grupa");
    else{
      const s = Math.max(1, Math.ceil((poczatek(k) - t) / 1000));
      pokaz("f" + s, `<div class="pr-final"><p>Zaczynamy za</p><b>${s}</b></div>`, "final");
    }
    licznik.textContent = g >= 0 && g < grupy.length ? (g + 1) + " / " + grupy.length : "";
    paski.forEach((x, i) => {
      const cz = Math.max(0, Math.min(1, (m - INTRO_MS - i * GRUPA_MS) / GRUPA_MS));
      x.firstChild.style.transform = `scaleX(${cz})`;
    });
  }
  d.addEventListener("close", () => d.remove());
  document.body.appendChild(d);
  d.showModal();
  return { tik, zamknij(){ if(d.open) d.close(); } };
}
