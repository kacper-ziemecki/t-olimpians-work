/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — pokazy rundy łączonej: okno na cały ekran i odtwarzacz scen (wspólne dla prezentacji na starcie i zakończenia)

   Pokaz to plan: { sceny, odcinki }. Obraz wynika tylko z tego, ile ms minęło od początku (minelo()), więc wszyscy widzą to samo,
   a kto się spóźni, dołącza w środku.
     scena   { id, klasa, od, ms, html(), wejdz(scena, ms), klatka(scena, ms) }   klasa trafia do data-scena okna;
             wejdz woła się raz, gdy scena wchodzi na ekran, klatka przy każdym rysowaniu; ms = ile minęło od początku sceny.
             wejdz może zwrócić animacje z przezCaly(), a klatkowa: true każe rysować co klatkę zamiast co 50 ms.
             Animacje CSS w scenie zaczynają się od var(--t0) (ujemne, gdy ktoś dołącza w środku), a var(--ms) to długość sceny.
     odcinek { liga, od, ms }   kawałek paska na dole, w kolorze ligi
   Następna scena szykuje się za kulisami (kulisy.js), żeby wjazd się nie zacinał.
   ══════════════════════════════════════════════════════════════════ */

import { esc, LIGI } from "/progress-app/baner.js";
import { napis } from "/liga/konkursy.js";
import { zaKulisami, naScene } from "/liga/kulisy.js";
import { graj } from "/liga/muzyka.js";
import { tlo, bezRuchu } from "/liga/tlo.js";

export const odznaka = l => `<img src="/img/rangi/klawisz-${l.id}.svg" alt="">`;
export const kolorLigi = l => `--lk:${l.kolor}`;
/** „5 uczestników · start 17:00 · 1 h 30 min”: łamie się tylko między kawałkami. */
export const kropkami = l => l.filter(Boolean).map(x => x.replace(/ /g, "\u00a0")).join(" · ");
export const ogranicz = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** Otwiera okno. guziki = dodatkowe przyciski w nagłówku, odMuzyki() = ms od początku muzyki (w zakończeniu inne niż minelo, bo podgląd podium przeskakuje). */
export function otworzOkno({ klasa, nazwa, opis, guziki = "", minelo, odMuzyki = minelo, zamkniete = () => {} }){
  const d = document.createElement("dialog");
  d.className = "pb pr lz " + klasa;
  d.tabIndex = -1;
  d.setAttribute("aria-label", opis + ": " + nazwa);
  d.innerHTML = `
    <header class="pr-gora"><img src="/img/rangi/klawisz-braz.svg" alt=""><div><b>${esc(nazwa)}</b><span></span></div><output></output>${guziki}<button type="button" class="btn-ghost" data-lz="dzwiek" hidden></button></header>
    <div class="pr-scena" aria-live="polite"></div>
    <footer class="pr-dol lz-dol" aria-hidden="true"></footer>`;
  tlo(d, () => Math.max(0, minelo()) / 1000);
  document.body.appendChild(d);
  d.showModal();
  d.focus();
  const dzwiek = d.querySelector('[data-lz="dzwiek"]');
  let gralo = false, zablokowana = false;                               // zablokowana = przeglądarka czeka z dźwiękiem na pierwsze kliknięcie
  const muzyka = graj(() => Math.max(0, odMuzyki()) / 1000, s => {
    gralo ||= s === "gra";
    zablokowana = s === "cisza" && !gralo;
    dzwiek.hidden = s === "brak";
    napis(dzwiek, s === "gra" ? "Wycisz" : "Włącz muzykę");
  });
  d.addEventListener("click", e => {
    const b = e.target.closest("button");
    if(b === dzwiek || zablokowana && !b){ zablokowana = false; muzyka.przelacz(); }
  });
  d.addEventListener("close", () => { muzyka.wycisz(); d.remove(); zamkniete(); }, { once: true });
  const [obraz, liga, licznik] = [".pr-gora img", ".pr-gora span", ".pr-gora output"].map(s => d.querySelector(s));
  /** Która liga jest teraz na ekranie (null = żadna) i co napisać obok. */
  d.ustawLige = (l, ile = "") => {
    if(l && d.dataset.liga !== l.id){ d.dataset.liga = l.id; d.style.setProperty("--lk", l.kolor); obraz.src = `/img/rangi/klawisz-${l.id}.svg`; napis(liga, "Liga " + l.nazwa); }
    napis(licznik, ile);
  };
  return d;
}

/** Animacja przez cały pokaz, ustawiana według zegara. punkty = [[ms, style, przejście do następnego punktu]]. Przy ograniczonych animacjach przeskakuje. */
export function przezCaly(el, punkty, dlugosc){
  const skoki = bezRuchu(), a = el.animate(punkty.map(([t, s, easing = "linear"]) => ({ offset: ogranicz(t / dlugosc), ...s, easing: skoki ? "steps(1,end)" : easing })), { duration: dlugosc, fill: "both" });
  a.pause();
  return a;
}

/** Odtwarza plan w oknie d. Zwraca { tik(), plan(nowy) }; nowy plan (spóźnione wyniki) wchodzi w tej samej chwili pokazu.
    naZmiane(scena) woła się, gdy wchodzi następna. */
export function odtwarzaj(d, plan, minelo, naZmiane = () => {}){
  const scena = d.querySelector(".pr-scena"), dol = d.querySelector(".lz-dol");
  let teraz = null, gotowa = null, ruchy = [], sceniczne = [], petla = 0, klatkowa = false;
  function przygotuj(){
    for(const a of ruchy) a.cancel();
    const o = plan.odcinki || [];
    dol.innerHTML = o.map(x => `<i style="${kolorLigi(x.liga)};flex-grow:${Math.max(1, Math.round(x.ms / 1000))}">${odznaka(x.liga)}<s></s></i>`).join("");
    ruchy = [...dol.querySelectorAll("s")].map((s, i) => { const a = s.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: o[i].ms, delay: o[i].od, fill: "both" }); a.pause(); return a; });
    ruchy.push(...(plan.ruchy ? plan.ruchy() : []));
  }
  /* animacje na cały pokaz idą same; zegar tylko pilnuje, żeby się nie rozjechały */
  function wyrownaj(m){
    for(const a of [...ruchy, ...sceniczne]){
      if(a.playState === "paused" || Math.abs((a.currentTime || 0) - m) > 120){ a.currentTime = m; if(a.playState !== "finished") a.play(); a.currentTime = m; }
    }
  }
  function tik(){
    if(!d.open) return;
    const m = Math.max(0, minelo()), l = plan.sceny;
    let i = l.length - 1;
    while(i > 0 && m < l[i].od) i--;
    const s = l[i], odWejscia = m - s.od;
    if(!teraz || teraz.id !== s.id){
      const el = gotowa && gotowa.id === s.id ? gotowa.el : null;
      d.dataset.scena = s.klasa;
      scena.style.setProperty("--t0", -Math.round(odWejscia) + "ms");
      scena.style.setProperty("--ms", s.ms + "ms");
      if(el) naScene(scena, el); else scena.innerHTML = s.html();
      if(gotowa) gotowa.el.remove();
      gotowa = null;
      for(const a of sceniczne) a.cancel();
      sceniczne = s.wejdz && s.wejdz(scena, odWejscia) || [];
      naZmiane(s);
    }
    teraz = s;
    klatkowa = !!s.klatkowa;
    if(s.klatka) s.klatka(scena, odWejscia);
    if(plan.tik) plan.tik(m);
    wyrownaj(m);
    const n = l[i + 1];
    if(n && !gotowa && odWejscia > Math.min(3000, s.ms * .5)) gotowa = { id: n.id, el: zaKulisami(d, d.className, n.klasa, n.html()) };
  }
  const krec = () => { tik(); if(d.open) petla = klatkowa ? requestAnimationFrame(krec) : setTimeout(krec, 50); };
  d.addEventListener("close", () => { cancelAnimationFrame(petla); clearTimeout(petla); }, { once: true });
  przygotuj();
  krec();
  return {
    tik,
    plan(nowy){ plan = nowy; teraz = null; if(gotowa) gotowa.el.remove(); gotowa = null; przygotuj(); tik(); },
    /** Szykuje scenę za kulisami, zanim zegar do niej przeskoczy. */
    szykuj(id){
      const s = plan.sceny.find(x => x.id === id);
      if(!s || teraz && teraz.id === id || gotowa && gotowa.id === id) return;
      if(gotowa) gotowa.el.remove();
      gotowa = { id, el: zaKulisami(d, d.className, s.klasa, s.html()) };
    }
  };
}

/** Do próby w poczekalni (kulisy.js): po jednej scenie każdego rodzaju. */
export const sceny1 = (klasa, plan) => [...new Map(plan.sceny.map(s => [s.klasa, s])).values()].map(s => ["pb pr lz " + klasa, s.klasa, s.html()]);
export { LIGI };
