/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — glitch między stylem klawiatury a stylem „Hala” (liga)

   Używają go: liga/hala.js (zielona strona → liga) i motyw/glitch-z-ligi.js (liga → zielona strona).
   Najpierw przez WSTEP kroków psuje się stara strona (filtr SVG: przesunięte pasy i rozjechane kolory). Potem View Transition:
   przeglądarka trzyma zdjęcie starej strony, a nową odsłaniają moduły, jak na ścianie LED.
   Filtr musi być na elemencie, bo na zdjęciach (::view-transition-old/new) Chrome filtrów SVG nie rysuje.
   ══════════════════════════════════════════════════════════════════ */

const html = document.documentElement;
const KROK_MS = 45, WSTEP = 6, KROKI = 13, ILE_F = 6;
const spij = ms => new Promise(r => setTimeout(r, ms));
const los = (a, b) => a + Math.random() * (b - a), calk = (a, b) => Math.floor(los(a, b + 1)), z = t => t[calk(0, t.length - 1)];

/* ─ filtry: pasy przesunięte w bok i rozjechany czerwony z niebieskim ─ */
export function filtry(){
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

/** Płótno na śmieci. Musi być na stronie, zanim zacznie się View Transition, wtedy dostaje własną warstwę nad obiema stronami. */
export function nowePlotno(){
  const c = document.createElement("canvas");
  c.className = "hl-plotno"; c.width = innerWidth; c.height = innerHeight;
  c.setAttribute("aria-hidden", "true");
  return c;
}

/** Jeden glitch. strona = element, który się psuje; gdzie = dokąd wstawić płótno. */
export function nowyGlitch(strona, gdzie, c = nowePlotno()){
  const f = filtry(), siatka = moduly(), szum = zrobSzum();
  let nr = calk(0, ILE_F - 1), trwa = true;
  const zepsuj = () => { nr = (nr + calk(1, ILE_F - 1)) % ILE_F; strona.style.filter = `url(#hlg${nr})`; };
  /* filtr liczy tylko to, co widać w oknie; współrzędne są względem strony */
  const okno = () => { const r = strona.getBoundingClientRect(); for(const x of f.children) for(const [k, v] of [["x", -r.left], ["y", -r.top], ["width", innerWidth], ["height", innerHeight]]) x.setAttribute(k, Math.round(v)); };
  (gdzie === html ? html : document.body).append(f);
  gdzie.append(c);
  okno();
  return {
    plotno: c, okno, zepsuj,
    /** Psuje się stara strona: szarpnięcie, chwila spokoju, dłuższe szarpnięcie. */
    async wstep(){
      for(let i = 0; i < WSTEP && trwa; i++){
        if(i === 2) strona.style.filter = ""; else zepsuj();
        smieci(c, siatka, szum, i === 2 ? 1 : .03 + i * .01);
        await spij(i === 2 ? KROK_MS * 2 : KROK_MS);
      }
    },
    /** To samo dalej, rzadziej, przez ile kroków: czekanie na następną stronę. */
    async trzeszcz(ile){
      for(let i = 0; i < ile && trwa; i++){
        const cicho = Math.random() < .35;
        if(cicho) strona.style.filter = ""; else zepsuj();
        smieci(c, siatka, szum, cicho ? 1 : .05);
        await spij(KROK_MS * calk(1, 2));
      }
    },
    /** Moduły odsłaniają nową stronę, a ona się uspokaja. zdjecia = trwa View Transition; bez niego psuje się tylko sama strona. */
    odslon(zdjecia = true){
      const T = i => Math.min(1, (i + 1) / (KROKI * .74)), stare = [], nowe = [];      // reszta czasu: nowa strona się uspokaja
      for(let i = 0; i <= KROKI; i++){
        const wspolne = { offset: i / KROKI, easing: "steps(1,end)" };
        stare.push({ ...wspolne, transform: `translateX(${Math.random() < .6 ? calk(-26, 26) : 0}px)` });
        nowe.push({ ...wspolne, clipPath: odsloniete(siatka, T(i)) });
      }
      /* animacje stoją i skaczą tylko przy zmianie kroku: biegnąc, przeliczałyby całą stronę w każdej klatce ekranu. Dopóki są, trwa też przejście */
      const ruch = !zdjecia ? [] : [["old", stare], ["new", nowe]].map(([w, k]) => { const a = html.animate(k, { duration: KROKI * KROK_MS, fill: "both", pseudoElement: `::view-transition-${w}(root)` }); a.pause(); return a; });
      let od = performance.now(), byl = -1, zapas = 600;
      return new Promise(gotowe => (function maluj(){
        let i = Math.floor((performance.now() - od) / KROK_MS);
        if(i > byl + 1 && zapas > 0){ const o = (i - byl - 1) * KROK_MS; od += o; zapas -= o; i = byl + 1; }      // strona, która się jeszcze ładuje, gubi klatki; wtedy glitch czeka, zamiast przeskoczyć kroki
        const q = i / KROKI;
        if(i >= KROKI || !trwa){ strona.style.filter = ""; ruch.forEach(a => a.cancel()); return gotowe(); }
        if(i !== byl){
          byl = i;
          for(const a of ruch) a.currentTime = i * KROK_MS + 1;
          smieci(c, siatka, szum, T(i));
          if(q < .74) Math.random() < .8 ? zepsuj() : (strona.style.filter = "url(#hlk0)");
          else strona.style.filter = q < .82 ? "url(#hlk0)" : q < .87 ? "" : q < .94 ? "url(#hlk1)" : "";
        }
        requestAnimationFrame(maluj);
      })());
    },
    koniec(){ trwa = false; strona.style.filter = ""; f.remove(); c.remove(); }
  };
}
