/* ══════════════════════════════════════════════════════════════════
   T-Olimpians League — styl „Hala” (hala.css): glitch, który go włącza, i światło z ekranu w górnej sekcji

   Pierwsza strona ligi wczytuje się w stylu klawiatury. Sekundę po narysowaniu treści, gdy obrazy i kroje nowego stylu są już pobrane,
   glitch włącza klasę „hala” na <html>. Kto przychodzi ze strony, która już ją miała, dostaje ją od razu (hala-od-razu.js).

   Glitch: najpierw przez WSTEP kroków psuje się stara strona (filtr SVG na .wrap: przesunięte pasy
   i rozjechane kolory). Potem View Transition: przeglądarka robi zdjęcie starej strony, a nową odsłaniają moduły, jak na ścianie LED.
   Filtr musi być na elemencie, bo na zdjęciach (::view-transition-old/new) Chrome filtrów SVG nie rysuje.
   Gdy na wierzchu jest okno (np. prezentacja rundy), psuje się ono, a nie strona pod nim. Bez View Transitions styl zmienia się bez migania.
   ══════════════════════════════════════════════════════════════════ */

const html = document.documentElement, KLASA = "hala";
const CZEKA_MS = 1000, POBIERA_MAX_MS = 4000, KROK_MS = 60, WSTEP = 6, KROKI = 15, ILE_F = 6;
const KROJE = ['900 60px "Big Shoulders Display"', '800 30px "Big Shoulders Display"', '500 16px "Saira Semi Condensed"', '700 16px "Saira Semi Condensed"'];
const pionowo = matchMedia("(max-width:760px),(max-width:1000px) and (max-aspect-ratio:1/1)"), spokojnie = matchMedia("(prefers-reduced-motion: reduce)");
const spij = ms => new Promise(r => setTimeout(r, ms));
const los = (a, b) => a + Math.random() * (b - a), calk = (a, b) => Math.floor(los(a, b + 1)), z = t => t[calk(0, t.length - 1)];

/** Warstwy górnej sekcji, nad filmem (hero.js): siatka ekranu LED, hala z wyciętym ekranem i jego światło na ścianach. W starym stylu ukryte. */
export const halaHTML = `<div class="hl-led" aria-hidden="true"></div><div class="hl-sala" aria-hidden="true"></div><div class="hl-odbicie" aria-hidden="true"><canvas></canvas></div>`;

/* ═══ ŚWIATŁO Z EKRANU ═══
   hala-ekran.webp to hala oświetlona samym białym ekranem. Mnożymy ją przez kolory filmu: ściany dostają średni kolor klatki,
   a mokra podłoga jej lustrzane odbicie. Płótno ma 96 px szerokości, więc nic nie kosztuje i samo się rozmywa.
   KADR = gdzie na obrazie hali jest ekran (te same liczby co --ex, --ey… w hala.css); y i wys dotyczą odbicia. */
const KADR = { szeroki: { w: 96, h: 54, x: .3104, sz: .5195, y: .868, wys: .496 }, pion: { w: 54, h: 96, x: .0299, sz: .9402, y: .546, wys: .284 } };
let odswiezSwiatlo = () => {}, zgas = null;
/** Podłącza światło do górnej sekcji; null = już jej nie ma. Woła to league.js po każdym narysowaniu strony. */
export function swiatlo(sekcja){
  if(zgas) zgas();
  zgas = null; odswiezSwiatlo = () => {};
  if(!sekcja) return;
  const film = sekcja.querySelector(".pr-tlo"), plotno = sekcja.querySelector(".hl-odbicie canvas"), okladka = new Image(), maly = document.createElement("canvas"), koniec = new AbortController();
  let widac = false, zegar = 0;
  maly.width = 6; maly.height = 4;
  okladka.src = film.poster;
  function klatka(){
    const k = pionowo.matches ? KADR.pion : KADR.szeroki, g = plotno.getContext("2d"), zr = film.readyState >= 2 ? film : okladka;
    if(zr === okladka && !okladka.naturalWidth) return;
    if(plotno.width !== k.w){ plotno.width = k.w; plotno.height = k.h; }
    maly.getContext("2d").drawImage(zr, 0, 0, 6, 4);
    g.imageSmoothingQuality = "high";
    g.drawImage(maly, -k.w * .1, -k.h * .1, k.w * 1.2, k.h * 1.2);
    g.save(); g.translate(0, (k.y * 2 + k.wys) * k.h); g.scale(1, -1); g.drawImage(zr, k.x * k.w, k.y * k.h, k.sz * k.w, k.wys * k.h); g.restore();
  }
  odswiezSwiatlo = () => {
    clearInterval(zegar);
    if(!html.classList.contains(KLASA)) return;
    klatka();
    if(widac && !document.hidden && !spokojnie.matches) zegar = setInterval(klatka, 90);
  };
  const oko = new IntersectionObserver(([x]) => { widac = x.isIntersecting; odswiezSwiatlo(); });
  oko.observe(sekcja);
  for(const [co, n] of [[document, "visibilitychange"], [pionowo, "change"], [film, "loadeddata"], [okladka, "load"]]) co.addEventListener(n, () => odswiezSwiatlo(), { signal: koniec.signal });
  zgas = () => { clearInterval(zegar); oko.disconnect(); koniec.abort(); };
}

/* ═══ ZAMIANA STYLU ═══ */

let obrazy = [];                                                          // odwołania, żeby przeglądarka nie wyrzuciła rozkodowanych obrazów przed zamianą
const PLIKI = () => {
  const tel = pionowo.matches ? "-tel" : "", gdy = (s, ...l) => document.querySelector(s) ? l : [];
  const ligi = new Set([...document.querySelectorAll('img[src*="/klawisz-"]')].map(i => /klawisz-(\w+)/.exec(i.src)[1]));
  return ["hala-tlo", "hala-blacha", "hala-blacha-ciemna", "hala-blacha-czerwona", "hala-rama", ...gdy(".lw-hero", "hala" + tel, `hala${tel}-ekran`), ...gdy(".lw-ligi", "hala-gabloty", "hala-gabloty-swieca"),
    ...gdy(innerWidth > 1000 ? ".hl-okno, #lwRanking, .bn-brak" : ".bn-brak", "hala-bok"), ...[...ligi].map(x => "odznaka-" + x)].map(n => n + ".webp").concat("hala-rysy.svg");
};
const laduje = document.querySelector("#tresc > .pusto");                 // „Ładowanie…” z pliku html; znika, gdy strona narysuje treść
const narysowana = () => new Promise(ok => {
  if(!laduje || !laduje.isConnected) return ok();
  const o = new MutationObserver(() => { if(!laduje.isConnected){ o.disconnect(); ok(); } });
  o.observe(document.querySelector("#tresc"), { childList: true });
});
async function start(){
  await narysowana();
  const minelo = spij(CZEKA_MS);
  obrazy = PLIKI().map(n => { const i = new Image(); i.src = "/img/liga/" + n; return i; });
  await Promise.race([Promise.allSettled([...obrazy.map(i => i.decode()), ...KROJE.map(k => document.fonts.load(k, "T-Olimpians Łączę Ąśćż"))]), spij(POBIERA_MAX_MS)]);
  while(document.hidden) await new Promise(r => document.addEventListener("visibilitychange", r, { once: true }));
  await minelo;
  await glitch();
  setTimeout(() => { obrazy = []; }, 5000);
}
/* Nowy styl ma inne wysokości. Kto zdążył zjechać niżej (np. z adresu #konto), dalej widzi to samo miejsce. */
function wlacz(){
  if(html.classList.contains(KLASA)) return;
  const el = scrollY > 4 && [...document.querySelectorAll("#tresc > *, .lw-wejscie > *")].findLast(x => { const r = x.getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > 90; });
  const bylo = el && el.getBoundingClientRect().top;
  html.classList.add(KLASA);
  if(el) scrollBy({ top: el.getBoundingClientRect().top - bylo, behavior: "instant" });
  odswiezSwiatlo();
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
    const opcje = w => ({ duration: CZAS, fill: "both", pseudoElement: `::view-transition-${w}(root)` });
    html.animate(stare, opcje("old")); html.animate(nowe, opcje("new"));
    const od = performance.now(); let byl = -1;
    (function maluj(){
      const i = Math.floor((performance.now() - od) / KROK_MS), q = i / KROKI;
      if(i >= KROKI || !trwa){ strona.style.filter = ""; return; }
      if(i !== byl){
        byl = i;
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
