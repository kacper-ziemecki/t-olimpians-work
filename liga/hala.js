/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — styl „Hala” (hala.css): glitch, który go włącza

   Pierwsza strona ligi wczytuje się w stylu klawiatury. Pół sekundy po narysowaniu treści, gdy obrazy i kroje nowego stylu są już pobrane
   (zaczynają się pobierać razem ze stroną, w hala-od-razu.js), glitch włącza klasę „hala” na <html>. Kto przychodzi ze strony, która już ją miała, dostaje ją od razu (hala-od-razu.js).

   Sam glitch jest w motyw/glitch.js, wspólny z powrotem na zielone strony: wyjdz() na końcu tego pliku i motyw/glitch-z-ligi.js.
   Gdy na wierzchu jest okno (np. prezentacja rundy), psuje się ono, a nie strona pod nim. Bez View Transitions styl zmienia się bez migania.
   ══════════════════════════════════════════════════════════════════ */

import { spokoj } from "/liga/kulisy.js";
import { filtry, nowyGlitch } from "/motyw/glitch.js";

const html = document.documentElement, KLASA = "hala";
const CZEKA_MS = 500, POBIERA_MAX_MS = 4000;
const KROJE = ['900 60px "Big Shoulders Display"', '800 30px "Big Shoulders Display"', '500 16px "Saira Semi Condensed"', '700 16px "Saira Semi Condensed"'];
/** Telefon i tablet w pionie: górna sekcja ma wtedy osobny kadr hali (te same warunki co w hala.css). */
export const pionowo = matchMedia("(max-width:760px),(max-width:1000px) and (max-aspect-ratio:1/1)");
const spokojnie = matchMedia("(prefers-reduced-motion: reduce)");
const spij = ms => new Promise(r => setTimeout(r, ms));

/** Woła f, gdy styl jest już włączony: od razu albo po glitchu. */
export const poWlaczeniu = f => html.classList.contains(KLASA) ? f() : html.addEventListener("hala", f, { once: true });

/* ═══ ZAMIANA STYLU ═══ */

let obrazy = [];                                                          // odwołania, żeby przeglądarka nie wyrzuciła rozkodowanych obrazów przed zamianą
const ROZGRZEWKA = ["hala-blacha.webp", "hala-rama.webp", "hala-blacha-czerwona.webp", "hala-rysy.webp", "hala-gabloty-swieca.webp"];       // tych używają próbki w hala.css
const pobierz = l => Promise.allSettled(l.map(n => { const i = new Image(); i.src = "/img/liga/" + n; obrazy.push(i); return i.decode(); }));
const PLIKI = () => {
  const tel = pionowo.matches ? "-tel" : "", gdy = (s, ...l) => document.querySelector(s) ? l : [];
  const ligi = new Set([...document.querySelectorAll('img[src*="/klawisz-"]')].map(i => /klawisz-(\w+)/.exec(i.src)[1]));
  return ["hala-tlo", "hala-blacha", "hala-blacha-ciemna", "hala-blacha-czerwona", "hala-rama", ...gdy(".lw-hero", "hala-film" + tel, "hala-przod" + tel), ...gdy(".lw-ligi", "hala-gabloty", "hala-gabloty-swieca"),
    ...gdy(innerWidth > 1000 ? ".hl-okno, #lwRanking, .bn-brak" : ".bn-brak", "hala-bok"), ...[...ligi].map(x => "odznaka-" + x), "hala-rysy"].map(n => n + ".webp");
};
const laduje = document.querySelector("#tresc > .pusto");                 // „Ładowanie…” z pliku html; znika, gdy strona narysuje treść
const narysowana = () => new Promise(ok => {
  if(!laduje || !laduje.isConnected) return ok();
  const o = new MutationObserver(() => { if(!laduje.isConnected){ o.disconnect(); ok(); } });
  o.observe(document.querySelector("#tresc"), { childList: true });
});
async function start(){
  let ostudz = () => {};
  const kroje = Promise.allSettled(KROJE.map(k => document.fonts.load(k, "T-Olimpians Łączę Ąśćż")));
  const rozgrzane = Promise.all([pobierz(ROZGRZEWKA), kroje]).then(() => { ostudz = rozgrzej(); return spokoj(180, 1200); }).then(() => ostudz());
  await narysowana();
  const minelo = spij(CZEKA_MS);
  await Promise.race([Promise.all([pobierz(PLIKI()), rozgrzane]), spij(POBIERA_MAX_MS)]);
  await minelo;
  while(document.hidden) await new Promise(r => document.addEventListener("visibilitychange", r, { once: true }));
  ostudz();
  await glitch();
  setTimeout(() => { obrazy = window.halaObrazy = []; }, 5000);
}
/* Przy pierwszej wizycie Chrome kompiluje program karty graficznej dla każdego rodzaju efektu dopiero wtedy, gdy ma go narysować: po 60–250 ms,
   więc glitch i pierwsze przewinięcie strony się zacinały. Dlatego jeszcze przed glitchem, zwykle gdy strona dopiero czeka na dane, rysujemy po jednym
   małym, niewidocznym przykładzie każdego efektu z nowego stylu (.hl-rozgrzewka w hala.css). Przy następnych wizytach programy są już w pamięci przeglądarki. */
function rozgrzej(){
  if(!document.startViewTransition || spokojnie.matches) return () => {};
  const f = filtry(), r = document.createElement("div");
  r.className = "hl-rozgrzewki";
  r.setAttribute("aria-hidden", "true");
  r.innerHTML = `<div class="hl-rozgrzewka">${"<i>Ł</i>".repeat(9)}<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/></svg></div><div class="hl-rozgrzewka proste">${"<i>Ł</i>".repeat(5)}</div>`;      // osobno proste, bo obok wycinanych kształtów te same efekty mają inny program
  for(const x of f.children) for(const [k, v] of [["x", 0], ["y", 0], ["width", 400], ["height", 100]]) x.setAttribute(k, v);
  document.body.append(f, r);
  return () => { f.remove(); r.remove(); };
}
/* Nowy styl ma inne wysokości. Kto zdążył zjechać niżej (np. z adresu #konto), dalej widzi to samo miejsce. */
function wlacz(){
  if(html.classList.contains(KLASA)) return;
  const el = scrollY > 4 && [...document.querySelectorAll("#tresc > *, .lw-wejscie > *")].findLast(x => { const r = x.getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > 90; });
  const bylo = el && el.getBoundingClientRect().top;
  html.classList.add(KLASA);
  if(el) scrollBy({ top: el.getBoundingClientRect().top - bylo, behavior: "instant" });
  html.dispatchEvent(new Event("hala"));
}

async function glitch(){
  if(!document.startViewTransition || spokojnie.matches) return wlacz();
  const pokaz = document.querySelector("dialog[open]"), g = nowyGlitch(pokaz || document.querySelector(".wrap"), pokaz || document.body);
  try{
    html.classList.add("glitch");
    await g.wstep();
    const vt = document.startViewTransition(() => { wlacz(); g.okno(); });
    vt.finished.catch(() => {});
    await vt.ready;
    g.odslon();
    await vt.finished;
  }finally{
    wlacz();
    html.classList.remove("glitch");
    g.koniec();
  }
}

/* ═══ WYJŚCIE NA ZIELONĄ STRONĘ ═══
   Ten sam glitch w drugą stronę. Tutaj psuje się strona ligi, a nową odsłaniają moduły już po drugiej stronie linku (motyw/glitch-z-ligi.js).
   Adres pobiera się w trakcie, więc glitch prawie nie opóźnia przejścia. */
let wychodzi = null;
async function wyjdz(e){
  if(e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || spokojnie.matches || !html.classList.contains(KLASA) || html.classList.contains("glitch")) return;
  const a = e.composedPath().find(x => x.localName === "a" && x.href);      // composedPath, bo menu „Algorytmy” jest w shadow DOM
  if(!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
  const cel = new URL(a.href);
  if(cel.origin !== location.origin || /^\/(liga|league)(\/|$)/.test(cel.pathname) || /\.(?!html$)\w+$/.test(cel.pathname)) return;
  e.preventDefault();
  if(wychodzi) return;
  const r = document.createElement("script");
  r.type = "speculationrules";
  r.textContent = JSON.stringify({ prefetch: [{ urls: [cel.href], eagerness: "immediate" }] });
  document.head.append(r);
  const pokaz = document.querySelector("dialog[open]"), g = wychodzi = nowyGlitch(pokaz || document.querySelector(".wrap"), pokaz || document.body);
  g.plotno.style.viewTransitionName = "none";                             // śmieci zostają na zdjęciu tej strony
  try{
    await g.wstep();
    location.href = cel.href;
    await g.trzeszcz(14);                                                 // dopóki nowa strona nie przyjdzie, najwyżej ok. 1 s
  }finally{ g.koniec(); r.remove(); wychodzi = null; }
}
addEventListener("click", e => { wyjdz(e).catch(x => console.warn("Glitch:", x)); });
addEventListener("pageswap", () => { if(wychodzi) wychodzi.zepsuj(); });          // zdjęcie tej strony ma być zepsute, a nie z chwili spokoju
addEventListener("pagehide", () => { if(wychodzi) wychodzi.koniec(); });      // po „wstecz” strona ma wrócić cała

if(!html.classList.contains(KLASA)) start().catch(e => { console.warn("Glitch:", e); wlacz(); });
