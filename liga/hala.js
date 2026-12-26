/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — styl „Hala” (hala.css): glitch, który go włącza

   Pierwsza strona ligi wczytuje się w stylu klawiatury. Pół sekundy po narysowaniu treści, gdy obrazy i kroje nowego stylu są już pobrane
   (zaczynają się pobierać razem ze stroną, w hala-od-razu.js), glitch włącza klasę „hala” na <html>. Kto przychodzi ze strony, która już ją miała, dostaje ją od razu (hala-od-razu.js).

   Glitch: najpierw przez WSTEP kroków psuje się stara strona (filtr SVG na .wrap: przesunięte pasy
   i rozjechane kolory). Potem View Transition: przeglądarka robi zdjęcie starej strony, a nową odsłaniają moduły, jak na ścianie LED.
   Filtr musi być na elemencie, bo na zdjęciach (::view-transition-old/new) Chrome filtrów SVG nie rysuje.
   Gdy na wierzchu jest okno (np. prezentacja rundy), psuje się ono, a nie strona pod nim. Bez View Transitions styl zmienia się bez migania.
   ══════════════════════════════════════════════════════════════════ */

import { spokoj } from "/liga/kulisy.js";

const html = document.documentElement, KLASA = "hala";
const CZEKA_MS = 500, POBIERA_MAX_MS = 4000, KROK_MS = 45, WSTEP = 6, KROKI = 13, ILE_F = 6;
const KROJE = ['900 60px "Big Shoulders Display"', '800 30px "Big Shoulders Display"', '500 16px "Saira Semi Condensed"', '700 16px "Saira Semi Condensed"'];
/** Telefon i tablet w pionie: górna sekcja ma wtedy osobny kadr hali (te same warunki co w hala.css). */
export const pionowo = matchMedia("(max-width:760px),(max-width:1000px) and (max-aspect-ratio:1/1)");
const spokojnie = matchMedia("(prefers-reduced-motion: reduce)");
const spij = ms => new Promise(r => setTimeout(r, ms));
const los = (a, b) => a + Math.random() * (b - a), calk = (a, b) => Math.floor(los(a, b + 1)), z = t => t[calk(0, t.length - 1)];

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

/* ─ filtry: pasy przesunięte w bok i rozjechany czerwony z niebieskim ─ */
function filtry(){
  const rgb = (we, d) => `<feColorMatrix in="${we}" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/><feOffset in="r" dx="${-d}" result="r2"/>
    <feColorMatrix in="${we}" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/><feColorMatrix in="${we}" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b"/><feOffset in="b" dx="${d}" result="b2"/>
    <feBlend in="r2" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b2" mode="screen"/>`;
  const pasy = i => `<filter id="hlg${i}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.0004 ${[.012, .03, .02, .05, .016, .04][i]}" numOctaves="1" seed="${193 + i * 13}"/>
    <feComponentTransfer result="mapa"><feFuncR type="discrete" tableValues="0.1 0.5 0.25 0.5 0.5 0.8 0.5 1"/><feFuncG type="linear" slope="0" intercept="0.5"/><feFuncB type="linear" slope="0" intercept="0.5"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
    <feDisplacementMap in="SourceGraphic" in2="mapa" scale="${[90, 220, 140, 300, 180, 110][i]}" xChannelSelector="R" yChannelSelector="G" result="d"/>${rgb("d", [6, 14, 9, 18, 12, 7][i])}</filter>`;
  const s = document.createElement("div");
  s.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Array.from({ length: ILE_F }, (_, i) => pasy(i)).join("")}${[10, 5].map((d, i) => `<filter id="hlk${i}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${rgb("SourceGraphic", d)}</filter>`).join("")}</svg>`;
  return s.firstChild;
}

/* ─ moduły ściany LED: gasną i wracają już z nowym obrazem, zaczynając od miejsca ekranu; t = chwila włączenia, 0…1 ─ */
function moduly(){
  const waski = innerWidth < 700, nx = waski ? 5 : 12, ny = waski ? 9 : 7, sx = waski ? .5 : .57, l = [];
  for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++) l.push({ t: Math.hypot((i + .5) / nx - sx, ((j + .5) / ny - .4) * .8) * 1.05 + los(-.14, .14), x: i * 100 / nx, y: j * 100 / ny, w: 100 / nx + .08, h: 100 / ny + .08 });
  const naj = Math.max(...l.map(m => m.t)), min = Math.min(...l.map(m => m.t));
  for(const m of l) m.t = .04 + .9 * (m.t - min) / (naj - min);
  return l;
}
/* prostokąty w jednym wielokącie: z rogu ekranu do każdego i z powrotem tą samą drogą, więc łączniki nic nie zajmują */
const p = (x, y) => `${x.toFixed(2)}% ${y.toFixed(2)}%`;
const pudla = l => `polygon(${(l.length ? l.flatMap(([x, y, w, h]) => [p(0, 0), p(x, y), p(x + w, y), p(x + w, y + h), p(x, y + h), p(x, y), p(0, 0)]) : ["0% 0%", "0% 0%", "0% 0%"]).join(",")})`;
const odsloniete = (siatka, t) => t >= 1 ? "polygon(0% 0%,100% 0%,100% 100%,0% 100%)" : pudla([
  ...siatka.filter(m => m.t < t && !(t < .86 && Math.random() < .10)).map(m => [m.x, m.y, m.w, m.h]),
  ...(t < .9 ? Array.from({ length: 3 }, () => [0, los(0, 98), 100, los(.5, 2.4)]) : [])]);          // pojedyncze linie nowego obrazu przebijają wcześniej

/* ─ śmieci na wierzchu: czarne moduły, szum telewizyjny, jasne linie ─ */
function zrobSzum(){
  const c = document.createElement("canvas"); c.width = 320; c.height = 180;
  const g = c.getContext("2d"), d = g.createImageData(320, 180); let smuga = 0;
  for(let y = 0; y < 180; y++){
    if(Math.random() < .3) smuga = Math.random() ** 2 * 120;
    let v = 0;
    for(let x = 0; x < 320; x++){ if(Math.random() < .55) v = Math.random() ** 2.2 * 190; const i = (y * 320 + x) * 4, j = v * .8 + smuga * .5; d.data[i] = j * 1.03; d.data[i + 1] = j; d.data[i + 2] = j * 1.02; d.data[i + 3] = 255; }
  }
  g.putImageData(d, 0, 0);
  return c;
}
function smieci(c, siatka, szum, t){
  const g = c.getContext("2d"), { width: w, height: h } = c, sila = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false;
  if(t >= 1) return;
  const ziarno = (x, y, sz, wy, a) => { g.globalAlpha = a; g.drawImage(szum, calk(0, 320 - Math.min(319, sz / 3)), calk(0, 180 - Math.min(179, wy / 3)), Math.min(319, sz / 3), Math.min(179, wy / 3), x, y, sz, wy); g.globalAlpha = 1; };
  for(const m of siatka){                                                 // moduły tuż przed włączeniem
    const d = m.t - t;
    if(d < -.03 || d > .20 || Math.random() < .25) continue;
    const x = m.x * w / 100, y = m.y * h / 100, sz = m.w * w / 100, wy = m.h * h / 100;
    if(Math.random() < .5){ g.fillStyle = "#060708"; g.fillRect(x, y, sz, wy); if(Math.random() < .4) ziarno(x, y + wy * los(0, .7), sz, wy * .3, .5); }
    else{ ziarno(x, y, sz, wy, los(.55, .95)); if(Math.random() < .22){ g.globalCompositeOperation = "multiply"; g.fillStyle = "#b3170f"; g.fillRect(x, y, sz, wy); g.globalCompositeOperation = "source-over"; } }
  }
  for(let i = 0; i < 2 + 5 * sila; i++) ziarno(0, los(0, h), w, z([2, 3, 6, 14, 30]), los(.25, .75));                                   // pasy szumu przez cały ekran
  for(let i = 0; i < 1 + 3 * sila; i++){ g.fillStyle = `rgba(236,240,244,${los(.25, .8).toFixed(2)})`; g.fillRect(los(-.2, .5) * w, los(0, h), los(.3, 1.1) * w, z([1, 1, 2, 3])); }
  if(t > .44 && t < .51){ g.fillStyle = "rgba(226,232,238,.34)"; g.fillRect(0, 0, w, h); }                                              // jeden krótki błysk
}

async function glitch(){
  if(!document.startViewTransition || spokojnie.matches) return wlacz();
  const pokaz = document.querySelector("dialog[open]"), strona = pokaz || document.querySelector(".wrap"), f = filtry(), c = document.createElement("canvas"), siatka = moduly(), szum = zrobSzum(), CZAS = KROKI * KROK_MS;
  let nr = calk(0, ILE_F - 1), trwa = true;
  const zepsuj = () => { nr = (nr + calk(1, ILE_F - 1)) % ILE_F; strona.style.filter = `url(#hlg${nr})`; };
  /* filtr liczy tylko to, co widać w oknie; współrzędne są względem .wrap */
  const okno = () => { const r = strona.getBoundingClientRect(); for(const x of f.children) for(const [k, v] of [["x", -r.left], ["y", -r.top], ["width", innerWidth], ["height", innerHeight]]) x.setAttribute(k, Math.round(v)); };
  c.className = "hl-plotno"; c.width = innerWidth; c.height = innerHeight;
  c.setAttribute("aria-hidden", "true");
  try{
    html.classList.add("glitch");
    document.body.append(f);
    (pokaz || document.body).append(c);
    okno();
    for(let i = 0; i < WSTEP; i++){                                       // szarpnięcie, chwila spokoju, dłuższe szarpnięcie
      if(i === 2) strona.style.filter = ""; else zepsuj();
      smieci(c, siatka, szum, i === 2 ? 1 : .03 + i * .01);
      await spij(i === 2 ? KROK_MS * 2 : KROK_MS);
    }
    const vt = document.startViewTransition(() => { wlacz(); okno(); });
    vt.finished.catch(() => {});
    await vt.ready;
    const T = i => Math.min(1, (i + 1) / (KROKI * .74)), stare = [], nowe = [];      // reszta czasu: nowa strona się uspokaja
    for(let i = 0; i <= KROKI; i++){
      const wspolne = { offset: i / KROKI, easing: "steps(1,end)" };
      stare.push({ ...wspolne, transform: `translateX(${Math.random() < .6 ? calk(-26, 26) : 0}px)` });
      nowe.push({ ...wspolne, clipPath: odsloniete(siatka, T(i)) });
    }
    /* animacje stoją i skaczą tylko przy zmianie kroku: biegnąc, przeliczałyby całą stronę w każdej klatce ekranu. Dopóki są, trwa też przejście */
    const ruch = [["old", stare], ["new", nowe]].map(([w, k]) => { const a = html.animate(k, { duration: CZAS, fill: "both", pseudoElement: `::view-transition-${w}(root)` }); a.pause(); return a; });
    const od = performance.now(); let byl = -1;
    (function maluj(){
      const i = Math.floor((performance.now() - od) / KROK_MS), q = i / KROKI;
      if(i >= KROKI || !trwa){ strona.style.filter = ""; ruch.forEach(a => a.cancel()); return; }
      if(i !== byl){
        byl = i;
        for(const a of ruch) a.currentTime = i * KROK_MS + 1;
        smieci(c, siatka, szum, T(i));
        if(q < .74) Math.random() < .8 ? zepsuj() : (strona.style.filter = "url(#hlk0)");
        else strona.style.filter = q < .82 ? "url(#hlk0)" : q < .87 ? "" : q < .94 ? "url(#hlk1)" : "";
      }
      requestAnimationFrame(maluj);
    })();
    await vt.finished;
  }finally{
    trwa = false;
    wlacz();
    html.classList.remove("glitch");
    strona.style.filter = "";
    f.remove(); c.remove();
  }
}

if(!html.classList.contains(KLASA)) start().catch(e => { console.warn("Glitch:", e); wlacz(); });
