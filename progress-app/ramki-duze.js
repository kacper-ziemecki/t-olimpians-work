/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — duże animowane ramki banera (pomysł z ramek w Apex Legends, rysunki własne)

   Ozdoby wychodzą poza baner, dlatego .bn.duza w baner.css jest trochę mniejszy i zostawia na nie miejsce.
   ramki.js dogrywa ten plik dopiero wtedy, gdy któraś z tych ramek jest na stronie.

   Nowa ramka = wpis w RAMKI (ramki.js, z duza: true) + funkcja w DUZE o tym samym id bez „-ruch”.
   Funkcja dostaje g (geometria i pędzle niżej) i t (sekundy). Wszystkie wymiary liczymy w T (grubość ramki).
   To, co się nie rusza, rysuje g.warstwa(): raz, a potem jest tylko kopiowane.
   ══════════════════════════════════════════════════════════════════ */

/** Ile grubości ramki wolno wystawać poza baner (zapas płótna z każdej strony). */
export const ZAPAS = 3.4;

const TAU = Math.PI * 2;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); k = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const jasny = (c, k) => mix(c, "#ffffff", k), ciemny = (c, k) => mix(c, "#0c0d0e", k);
const los = n => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const gladko = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const mod = (a, b) => ((a % b) + b) % b;
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
/* gładki szum 0–1 w czasie */
const szum = (x, z = 0) => { const i = Math.floor(x), f = gladko(x - i); return los(i * 31 + z * 977) * (1 - f) + los((i + 1) * 31 + z * 977) * f; };
const MONO = '"JetBrains Mono",ui-monospace,Consolas,monospace';
const KONTUR = "#0b0c0e";

/** Geometria i pędzle: c przesunięte tak, że (0, 0) = lewy górny róg banera; pamiec = Map na warstwy tej ramki. */
export function geometria(c, W, H, T, d, pamiec){
  const R = Math.min(W, H) * .06, Ri = W < H ? (W - 2 * T) * .044 : 10, h = T / 2, r = T * .95;
  const A = W - T - 2 * r, B = H - T - 2 * r, Q = PI / 2 * r, LT = 2 * (A + B) + 4 * Q;
  const czesci = [
    { l: A, x: h + r, y: h, dx: 1, dy: 0 }, { l: Q, cx: W - h - r, cy: h + r, t0: -PI / 2 },
    { l: B, x: W - h, y: h + r, dx: 0, dy: 1 }, { l: Q, cx: W - h - r, cy: H - h - r, t0: 0 },
    { l: A, x: W - h - r, y: H - h, dx: -1, dy: 0 }, { l: Q, cx: h + r, cy: H - h - r, t0: PI / 2 },
    { l: B, x: h, y: H - h - r, dx: 0, dy: -1 }, { l: Q, cx: h + r, cy: h + r, t0: PI }
  ];
  const g = {
    c, W, H, T, d, LT,
    /* punkt na torze o zaokrąglonych rogach: s = droga zgodnie z zegarem od lewej góry, w = odsunięcie do środka → [x, y, kąt] */
    tor(s, w = 0){
      s = mod(s, LT);
      for(const k of czesci){
        if(s <= k.l){
          if(k.dx !== undefined) return [k.x + k.dx * s - k.dy * w, k.y + k.dy * s + k.dx * w, Math.atan2(k.dy, k.dx)];
          const f = k.t0 + s / r; return [k.cx + (r - w) * cos(f), k.cy + (r - w) * sin(f), f + PI / 2];
        }
        s -= k.l;
      }
      return [h + r, h, 0];
    },
    /* początki boków na torze: góra, prawa, dół, lewa */
    s: [0, A + Q, A + B + 2 * Q, 2 * A + B + 3 * Q],
    pas(){ const p = new Path2D(); p.roundRect(0, 0, W, H, R); p.roundRect(T, T, W - 2 * T, H - 2 * T, Ri); return p; },
    tlo(kolor, wzor, polysk = .2){
      const p = g.pas();
      c.save(); c.clip(p, "evenodd");
      c.fillStyle = kolor; c.fillRect(0, 0, W, H);
      if(wzor) wzor();
      c.lineWidth = Math.max(1.5, T * .1);
      c.strokeStyle = `rgba(255,255,255,${polysk})`; c.beginPath(); c.roundRect(0, c.lineWidth * .5, W, H * 2, R); c.stroke();
      c.strokeStyle = "rgba(0,0,0,.34)"; c.lineWidth *= 2.4; c.beginPath(); c.roundRect(-2 * T, -H, W + 4 * T, 2 * H, R); c.stroke();
      c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = Math.max(2, T * .16); c.beginPath(); c.roundRect(T, T, W - 2 * T, H - 2 * T, Ri); c.stroke();
      c.restore();
    },
    /* listwa wzdłuż całej ramki */
    listwa(w, szer, f){ const k = h + w, rr = Math.max(1, r - w); c.strokeStyle = f; c.lineWidth = szer; c.beginPath(); c.roundRect(k, k, W - 2 * k, H - 2 * k, rr); c.stroke(); },
    /* rysowanie tylko poza wnętrzem banera / tylko na zewnątrz ramki */
    pozaSrodkiem(fn, zapas = 0){ const m = T * (ZAPAS + 1); c.save(); c.beginPath(); c.rect(-m, -m, W + 2 * m, H + 2 * m); c.roundRect(T + zapas, T + zapas, W - 2 * T - 2 * zapas, H - 2 * T - 2 * zapas, Ri); c.clip("evenodd"); fn(); c.restore(); },
    naZewnatrz(fn){ const m = T * (ZAPAS + 1); c.save(); c.beginPath(); c.rect(-m, -m, W + 2 * m, H + 2 * m); c.roundRect(0, 0, W, H, R); c.clip("evenodd"); fn(); c.restore(); },
    /* układ własny rysunku: środek (x, y), jednostka = s pikseli */
    w(x, y, s, kat, fn, lustro = 1){ c.save(); c.translate(x, y); c.rotate(kat); c.scale(s * lustro, s); fn(); c.restore(); },
    alfa(k, fn){ const p = c.globalAlpha; c.globalAlpha = p * clamp(k); fn(); c.globalAlpha = p; },
    kolo(x, y, r, f){ c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); },
    okrag(x, y, r, szer, f, od = 0, do_ = TAU){ c.strokeStyle = f; c.lineWidth = szer; c.beginPath(); c.arc(x, y, Math.max(0, r), od, do_); c.stroke(); },
    elipsa(x, y, rx, ry, k, f){ c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), k, 0, 7); c.fill(); },
    prost(x, y, w, h, r, f){ c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); },
    sciezka(p, f, ob = 0, kol = KONTUR){ const q = typeof p === "string" ? new Path2D(p) : p; if(ob){ c.strokeStyle = kol; c.lineWidth = ob; c.lineJoin = "round"; c.stroke(q); } if(f){ c.fillStyle = f; c.fill(q); } },
    lamana(pts, szer, f, zamk){ c.strokeStyle = f; c.lineWidth = szer; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if(zamk) c.closePath(); c.stroke(); },
    wielokat(pts, f, ob = 0, kol = KONTUR){ const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); g.sciezka(p, f, ob, kol); },
    /* wstęga o zmiennej grubości wzdłuż punktów [x, y]; szer(k) dla k 0–1 */
    wstega(pts, szer, strona = 0){
      const L = [], P = [], n = pts.length;
      pts.forEach((p, i) => {
        const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, s = szer(i / (n - 1)) / 2, nx = -(q[1] - o[1]) / d, ny = (q[0] - o[0]) / d;
        L.push([p[0] + nx * s * (strona > 0 ? 0 : 1), p[1] + ny * s * (strona > 0 ? 0 : 1)]); P.push([p[0] - nx * s * (strona < 0 ? 0 : 1), p[1] - ny * s * (strona < 0 ? 0 : 1)]);
      });
      const p = new Path2D(); [...L, ...P.reverse()].forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); return p;
    },
    napis(s, x, y, px, f, gr = 700, wyr = "center"){ c.font = `${gr} ${px}px ${MONO}`; c.textAlign = wyr; c.textBaseline = "middle"; c.fillStyle = f; c.fillText(s, x, y + px * .04); },
    /* warstwa, która się nie rusza: rysowana raz i potem tylko kopiowana */
    warstwa(nazwa, fn){
      const k = `${nazwa}|${W}|${H}|${T}|${d}`, m = Math.ceil(T * ZAPAS);
      let o = pamiec.get(k);
      if(!o){
        o = document.createElement("canvas"); o.width = Math.ceil((W + 2 * m) * d); o.height = Math.ceil((H + 2 * m) * d);
        const x = o.getContext("2d"); x.setTransform(d, 0, 0, d, m * d, m * d);
        fn(geometria(x, W, H, T, d, pamiec)); pamiec.set(k, o);
      }
      c.drawImage(o, -m, -m, o.width / d, o.height / d);
    }
  };
  return g;
}

/* ─ wspólne rysunki ─ */

/* piorun między punktami: łamiemy odcinek w połowie, seed = kształt */
function piorun(A, B, rozrzut, seed, poziom = 5){
  let p = [A, B];
  for(let k = 0, r = rozrzut; k < poziom; k++, r *= .52){
    const q = [p[0]];
    for(let i = 1; i < p.length; i++){
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, o = (los(seed * 131 + k * 37 + i * 7) - .5) * 2 * r;
      q.push([(a[0] + b[0]) / 2 - dy / d * o, (a[1] + b[1]) / 2 + dx / d * o], b);
    }
    p = q;
  }
  return p;
}
const kwiat = (g, x, y, r, kat, f = "#f6a9c4", sr = "#c8446f") => g.w(x, y, r, kat, () => {
  for(const [m, b] of [[1.12, "#5a1f35"], [1, f]]) for(let i = 0; i < 5; i++){
    g.c.save(); g.c.rotate(i * TAU / 5);
    g.sciezka(new Path2D(`M0 0C${-.62 * m} ${-.2 * m} ${-.55 * m} ${-.95 * m} ${-.12 * m} ${-1 * m}L0 ${-.84 * m}L${.12 * m} ${-1 * m}C${.55 * m} ${-.95 * m} ${.62 * m} ${-.2 * m} 0 0Z`), b);
    if(b === f) g.sciezka(new Path2D("M0 -.1C-.12 -.3 -.1 -.5 0 -.62C.1 -.5 .12 -.3 0 -.1Z"), jasny(f, .45));
    g.c.restore();
  }
  g.kolo(0, 0, .2, sr);
  for(let i = 0; i < 5; i++){ const q = i * TAU / 5 + .6; g.kolo(cos(q) * .34, sin(q) * .34, .055, "#ffe08a"); }
});
const dzis = new Date(), finalOI = dzis.getFullYear() + (dzis.getMonth() > 5 ? 1 : 0);      // rok finału trwającej olimpiady

/* ─ ramki ─ */

export const DUZE = {
  smok(g, t){
    const { c, T, LT } = g, zloto = "#e2b04a", luska = "#c8372f", brzuch = "#f0c877", ciemna = "#7d1c20";
    g.warstwa("smok", g => {
      g.tlo("#1a1416", () => {
        for(let s = 0; s < g.LT; s += T * .62){ const [x, y] = g.tor(s); for(const k of [.5, .3]) g.okrag(x, y, T * k, T * .05, "#3a2224"); }
      });
      g.listwa(-T * .36, T * .09, zloto); g.listwa(T * .36, T * .06, ciemny(zloto, .35));
    });
    const s0 = t * LT / 15 + LT * .44, dl = LT * .52, n = 110, P = [];
    for(let i = 0; i <= n; i++){
      const k = i / n, s = s0 - dl * (1 - k), fala = sin(s / T * .95 - t * 1.5) * T * .52 * (1 - gladko((k - .82) / .18) * .75);
      P.push(g.tor(s, fala - T * .12));
    }
    const szer = k => T * (k < .55 ? .1 + .9 * Math.sin(k / .55 * PI / 2) : 1 - .16 * gladko((k - .55) / .45));
    g.alfa(.35, () => { c.save(); c.translate(0, T * .22); g.sciezka(g.wstega(P, k => szer(k) * 1.02), "#000"); c.restore(); });
    // kolce po zewnętrznej
    for(let i = 4; i < n - 5; i += 3){
      const [x, y, f] = P[i], q = P[i + 2], k = i / n, kat = Math.atan2(q[1] - y, q[0] - x), s = szer(k);
      g.w(x, y, s, kat, () => g.wielokat([[-.25, -.36], [.22, -.36], [-.26, -.92]], zloto, .1));
    }
    g.sciezka(g.wstega(P, k => szer(k) + T * .12), "#12090a");
    g.sciezka(g.wstega(P, szer), luska);
    g.sciezka(g.wstega(P, k => szer(k) * .96, 1), ciemna);
    for(let i = 3; i < n - 3; i += 2){
      const [x, y] = P[i], q = P[i + 1], kat = Math.atan2(q[1] - y, q[0] - x), s = szer(i / n);
      g.w(x, y, s, kat, () => {
        c.strokeStyle = "#8f2322"; c.lineWidth = .06;
        for(const [o, r] of [[-.24, .17], [.02, .17]]){ c.beginPath(); c.arc(0, o, r, -PI / 2, PI / 2); c.stroke(); }
        c.fillStyle = brzuch; c.fillRect(-.08, .2, .13, .25);
      });
    }
    // ogon: pędzel
    const og = P[0], o2 = P[3]; g.w(og[0], og[1], T * .9, Math.atan2(o2[1] - og[1], o2[0] - og[0]), () => { for(const k of [-.5, 0, .5]) g.sciezka(new Path2D(`M.1 0C-.3 ${-.1 + k * .5} -.6 ${k * .9} -1 ${k * 1.1 + sin(t * 4 + k) * .12}C-.6 ${k * .4} -.2 ${k * .1 + .1} .1 .06Z`), zloto, .06); });
    // głowa
    const gl = P[n], g2 = P[n - 4], kat = Math.atan2(gl[1] - g2[1], gl[0] - g2[0]), ryk = gladko(sin(t * .9) * 2 - .7);
    // perła przed pyskiem
    const pe = g.tor(s0 + T * (3.3 + .3 * sin(t * 2.1)), -T * .3 + sin(t * 1.7) * T * .35);
    g.alfa(.25 + .12 * sin(t * 5), () => g.kolo(pe[0], pe[1], T * 1.02, "#8fe6d2")); g.kolo(pe[0], pe[1], T * .52, "#0d2b29"); g.kolo(pe[0], pe[1], T * .45, "#5fd0bb"); g.kolo(pe[0] - T * .13, pe[1] - T * .14, T * .17, "#e8fff8");
    for(let i = 0; i < 3; i++){ const f = t * 3 + i * TAU / 3; g.sciezka(new Path2D(`M${pe[0] + cos(f) * T * .55} ${pe[1] + sin(f) * T * .55}Q${pe[0] + cos(f + .5) * T * .95} ${pe[1] + sin(f + .5) * T * .95} ${pe[0] + cos(f + 1.1) * T * .9} ${pe[1] + sin(f + 1.1) * T * .9}Q${pe[0] + cos(f + .6) * T * .7} ${pe[1] + sin(f + .6) * T * .7} ${pe[0] + cos(f) * T * .55} ${pe[1] + sin(f) * T * .55}Z`), "#bff4e6"); }
    g.w(gl[0], gl[1], T * 1.5, kat, () => {
      if(ryk > .05) for(const [m, f] of [[1, "#d8452c"], [.72, "#f39a35"], [.42, "#ffe39a"]]) g.sciezka(new Path2D(`M.7 .02C1 ${-.3 * m} ${1.2 + .5 * m * ryk} ${-.26 * m + sin(t * 23) * .06} ${1 + 1.05 * m * ryk} ${.05 + sin(t * 17) * .08}C${1.2 + .5 * m * ryk} ${.34 * m} 1 ${.36 * m} .7 .16Z`), f);
      for(let i = 0; i < 6; i++) g.sciezka(new Path2D(`M-.2 ${-.42 + i * .14}Q-.7 ${-.6 + i * .2 + sin(t * 5 + i) * .06} -1.1 ${-.62 + i * .26 + sin(t * 4 + i) * .1}Q-.8 ${-.3 + i * .16} -.25 ${-.25 + i * .14}Z`), i % 2 ? zloto : "#f2d07e", .05);
      for(const [m, f] of [[.8, "#b9852c"], [1, "#f2dfb0"]]) g.sciezka(new Path2D(`M${-.1 * m} -.34C${-.35 * m} ${-.75 * m} ${-.8 * m} ${-.86 * m} ${-1.15 * m} ${-.72 * m}C${-.8 * m} ${-.68 * m} ${-.5 * m} ${-.5 * m} ${-.4 * m} -.2Z`), f, .05);
      c.save(); c.translate(-.1, .12); c.rotate(ryk * .5); g.sciezka(new Path2D("M-.2 -.05L.92 .0C.95 .14 .55 .26 .1 .26L-.3 .16Z"), ciemna, .06); g.sciezka(new Path2D("M.1 .02L.8 .03L.4 .1Z"), "#f08a7a"); for(const x of [.45, .62, .78]) g.wielokat([[x, .02], [x + .09, .02], [x + .05, -.1]], "#fff4dc"); c.restore();
      g.sciezka(new Path2D("M-.48 .2C-.6 -.1 -.45 -.42 -.1 -.46C.1 -.5 .25 -.44 .4 -.3C.62 -.34 .95 -.28 .98 -.08C.98 .04 .8 .08 .6 .08C.3 .1 0 .14 -.2 .28Z"), luska, .07);
      g.sciezka(new Path2D("M-.1 -.46C.1 -.5 .25 -.44 .4 -.3C.62 -.34 .9 -.3 .96 -.14C.7 -.22 .4 -.2 .2 -.28C.05 -.36 -.1 -.36 -.3 -.3Z"), "#e8604f");
      for(const x of [.5, .68, .84]) g.wielokat([[x, .05], [x + .09, .05], [x + .04, .18]], "#fff4dc");
      g.elipsa(.13, -.2, .13, .085, .25, "#12090a"); g.elipsa(.14, -.2, .1, .065, .25, "#ffe27a"); g.elipsa(.15, -.2, .022, .06, 0, "#12090a");
      g.elipsa(.86, -.16, .045, .03, 0, "#12090a");
      for(const m of [-1, 1]){ c.strokeStyle = zloto; c.lineWidth = .05; c.lineCap = "round"; c.beginPath(); c.moveTo(.85, -.1); c.bezierCurveTo(1.1, -.4 * m, .6, -.75 * m + sin(t * 3 + m) * .12, .1 + sin(t * 2) * .1, -.85 * m + cos(t * 2.4 + m) * .14); c.stroke(); }
    });
  },

  burza(g, t){
    const { c, T, W, H, LT } = g, jas = "#e9fffb", cy = "#4fe0d2", gl = "#12323a";
    g.warstwa("burza", g => {
      // szarpane pociągnięcia pędzla za krawędzią
      g.naZewnatrz(() => { for(let i = 0; i < 46; i++){
        const pr = i % 2, y = H * (.03 + .95 * los(i + 3)), x = pr ? W - T * .5 : T * .5, dl = T * (1.6 + 2.6 * los(i + 90)), gr = T * (.1 + .34 * los(i + 40));
        g.w(x, y, 1, -.62, () => g.sciezka(new Path2D(`M${-dl * .55} 0Q0 ${-gr} ${dl * .55} ${-gr * .15}Q0 ${gr * .9} ${-dl * .55} 0Z`), ["#0e2a33", "#17505a", "#1f7f84", "#0b1d26"][i % 4]));
      } });
      g.tlo("#101b22", () => { for(let s = 0; s < g.LT; s += T * 1.4){ const [x, y, f] = g.tor(s); g.w(x, y, T, f, () => { g.prost(-.55, -.3, 1.1, .6, .12, "#1b2d36"); g.kolo(-.42, 0, .06, "#3c5a63"); g.kolo(.42, 0, .06, "#3c5a63"); }); } });
      g.listwa(-T * .42, T * .06, "#2f8f90");
    });
    const faza = Math.floor(t * 15), blysk = (A, B, r, nr, sz, proc = .4) => {
      const okres = 1.1 + los(nr) * 1.3, q = mod(t + los(nr + 9) * 5, okres) / okres;
      if(q > proc) return;
      const p = piorun(A, B, r, faza * 17 + nr * 101), s = 1 - q / proc * .6;
      g.alfa(.28 * s, () => g.lamana(p, sz * 4.2, cy)); g.alfa(s, () => { g.lamana(p, sz * 1.7, cy); g.lamana(p, sz * .75, jas); });
      const m = Math.floor(p.length * (.3 + .4 * los(faza + nr))), o = p[m], f = los(faza * 3 + nr) * TAU;
      g.alfa(s, () => g.lamana(piorun(o, [o[0] + cos(f) * T * 1.5, o[1] + sin(f) * T * 1.5], T * .4, faza + nr, 3), sz * .8, jas));
    };
    const cewka = (x, y, s, nr) => g.w(x, y, s, 0, () => {
      const ladunek = .5 + .5 * sin(t * 7 + nr);
      g.prost(-.95, .72, 1.9, .34, .1, "#0b0c0e"); g.prost(-.88, .76, 1.76, .24, .08, "#34454d"); g.prost(-.88, .76, 1.76, .08, .05, "#5d747d");
      for(let i = 0; i < 6; i++){ const r = .62 - i * .055, yy = .62 - i * .21; g.elipsa(0, yy + .05, r + .05, .17, 0, "#0b0c0e"); g.elipsa(0, yy + .02, r, .14, 0, "#8a4f2a"); g.elipsa(0, yy - .02, r, .12, 0, "#d98a45"); g.elipsa(-r * .3, yy - .05, r * .45, .04, 0, "#ffce92"); }
      g.alfa(.25 + .3 * ladunek, () => g.kolo(0, -.82, .78, cy)); g.elipsa(0, -.82, .56, .42, 0, "#0b0c0e"); g.elipsa(0, -.82, .5, .36, 0, "#9fb6bd"); g.elipsa(0, -.78, .5, .27, 0, "#637a83"); g.elipsa(-.14, -.95, .2, .09, -.2, "#f2fffd");
    });
    const K1 = [W - T * .35, H - T * .2], K2 = [T * .1, H + T * .5], G1 = [K1[0], K1[1] - T * 1.3], G2 = [K2[0], K2[1] - T * 1.02];
    g.pozaSrodkiem(() => { for(let i = 0; i < 4; i++){ const s = los(i + Math.floor(t * 1.4 + i * .3) * 13) * LT; blysk(g.tor(s).slice(0, 2), g.tor(s + T * (4 + 4 * los(i))).slice(0, 2), T * .9, 20 + i, T * .075, .6); } }, T * .5);
    blysk(G1, [W + T * .4, T * .6], T * 1.5, 1, T * .12); blysk(G2, [-T * .3, H * .3], T * 1.3, 2, T * .1);
    blysk([G2[0] + T * .5, G2[1] + T * .6], [G1[0] - T * .5, H + T * .3], T * 1.2, 3, T * .12, .5); blysk([T * .4, T * .3], [W - T * .4, -T * .2], T * 1.1, 4, T * .1, .35);
    cewka(...K2, T * .95, 0); cewka(...K1, T * 1.35, 2);
  },

  sztorm(g, t){
    const { c, T, W, H, LT } = g;
    g.warstwa("sztorm", g => {
      g.tlo("#14293a");
      // lina
      for(let s = 0; s < g.LT; s += T * .34){ const [x, y, f] = g.tor(s); g.w(x, y, T, f + .75, () => { g.elipsa(0, 0, .42, .2, 0, "#0d1b27"); g.elipsa(0, 0, .37, .15, 0, "#c9a56a"); g.elipsa(-.08, -.05, .22, .045, 0, "#efd6a3"); }); }
      for(const [x, y] of [[T / 2, T / 2]]) g.w(x, y, T * 1.25, 0, () => {                    // koło sterowe
        for(let i = 0; i < 8; i++){ const f = i * PI / 4 + .2; g.lamana([[0, 0], [cos(f) * 1.25, sin(f) * 1.25]], .24, "#0d1b27"); g.lamana([[0, 0], [cos(f) * 1.22, sin(f) * 1.22]], .14, "#8a5a33"); g.kolo(cos(f) * 1.2, sin(f) * 1.2, .13, "#b57a45"); }
        g.okrag(0, 0, .78, .34, "#0d1b27"); g.okrag(0, 0, .78, .23, "#a56c3c"); g.okrag(0, 0, .83, .05, "#d79a5f"); g.kolo(0, 0, .3, "#0d1b27"); g.kolo(0, 0, .22, "#e0b45a");
      });
    });
    // latarnia w prawym dolnym rogu
    const lx = W - T * .25, ly = H - T * .1, kat = t * 1.15, swiatlo = cos(kat), st = swiatlo > 0 ? 1 : -1, dl = T * (st > 0 ? 3.3 : 13) * Math.abs(swiatlo), gy = ly - T * 3.35;
    const sn = c.createLinearGradient(lx, 0, lx + st * Math.max(1, dl), 0); sn.addColorStop(0, "rgba(255,233,168,.62)"); sn.addColorStop(1, "rgba(255,233,168,0)");
    g.alfa(.4 + .6 * Math.abs(swiatlo), () => g.wielokat([[lx, gy - T * .12], [lx + st * dl, gy - T * (1.6 + .5 * sin(kat))], [lx + st * dl, gy + T * (1.3 + .5 * sin(kat))], [lx, gy + T * .12]], sn));
    g.w(lx, ly, T, 0, () => {
      g.sciezka(new Path2D("M-.62 1L-.4 -2.8H.4L.62 1Z"), "#e9e2d3", .16);
      for(const [y, h] of [[.2, .75], [-1.15, .75], [-2.45, .5]]){ const k = v => .62 - (1 - v) / 3.8 * .22; g.sciezka(new Path2D(`M${-k(y + h)} ${y + h}L${-k(y)} ${y}H${k(y)}L${k(y + h)} ${y + h}Z`), "#cf4436"); }
      g.sciezka(new Path2D("M.1 1L.06 -2.8H.4L.62 1Z"), "rgba(0,0,0,.22)");
      g.prost(-.62, -2.98, 1.24, .22, .06, "#20242a"); g.prost(-.34, -3.68, .68, .72, .05, "#0d1b27"); g.prost(-.27, -3.62, .54, .62, .04, mix("#b58a3a", "#fff3c0", .35 + .65 * Math.pow(Math.abs(sin(kat)), 6) + .2));
      g.sciezka(new Path2D("M-.5 -3.66L0 -4.2L.5 -3.66Z"), "#cf4436", .1); g.kolo(0, -4.25, .08, "#e0b45a");
    });
    // fale: od tylnej do przedniej
    const fala = (x, k) => sin(x / T * .55 + t * 1.5 * (k % 2 ? -1 : 1) + k * 2) * T * .34 + sin(x / T * 1.3 - t * 2.1 + k) * T * .12;
    const pas = (y, k, f, grz) => {
      const p = new Path2D(), x0 = -T * 1.9, x1 = W + T * 1.9, n = 60 ; p.moveTo(x0, H + T * 1.25);
      const G = []; for(let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, e = Math.min(1, Math.min(i, n - i) / 7); const gg = e * e * (3 - 2 * e); G.push([x, (y + fala(x, k)) * gg + (H + T * 1.25) * (1 - gg)]); }
      G.forEach(q => p.lineTo(...q));
      p.quadraticCurveTo(W + T * 1.2, H + T * 2.1, W * .72, H + T * 1.7); p.quadraticCurveTo(W * .4, H + T * 2.5, T, H + T * 1.8); p.quadraticCurveTo(-T, H + T * 1.9, x0, H + T * 1.25); p.closePath();
      g.sciezka(p, f); g.lamana(G.slice(4, -4), T * .13, grz);
    };
    pas(H - T * .35, 0, "#1c5f86", "#4aa3c9");
    // łódka z papieru
    const bx = W * .4 + sin(t * .42) * W * .3, by = H + T * .12 + fala(bx, 1), na = Math.atan((fala(bx + T * .5, 1) - fala(bx - T * .5, 1)) / T) + sin(t * 2) * .06;
    g.w(bx, by, T * 1.12, na, () => {
      g.sciezka(new Path2D("M0 -1.5L-.75 -.35H.75Z"), "#f4efe2", .1); g.sciezka(new Path2D("M0 -1.5L.05 -.35H.75Z"), "#cfc7b4");
      g.sciezka(new Path2D("M-1.35 -.62L-.72 .42H.72L1.35 -.62L0 -.2Z"), "#fffaf0", .1); g.sciezka(new Path2D("M0 -.2L1.35 -.62L.72 .42H.15Z"), "#d9d1be");
      for(let i = 0; i < 3; i++) g.lamana([[-.72, -.18 + i * .16], [-.18, -.02 + i * .14]], .05, "#8fb0c4");
    }, cos(t * .42) > 0 ? 1 : -1);
    pas(H + T * .3, 1, "#247fa8", "#8fd3e8"); pas(H + T * .95, 2, "#154a6b", "#3f93b8");
    for(let i = 0; i < 12; i++){ const q = mod(t * .7 + los(i), 1), nr = Math.floor(t * .7 + los(i)), x = los(i + nr * 13) * W; g.alfa(1 - q, () => g.kolo(x + q * T * (los(i) - .5) * 2, H + T * .2 + fala(x, 1) - sin(q * PI) * T * .8, T * .09, "#dff5fb")); }
    // mewy
    for(let i = 0; i < 3; i++){ const q = mod(t * .055 + i * .33, 1), x = -T * 2 + q * (W + T * 4), y = -T * (.9 + .5 * i % 2) + sin(t * 1.1 + i * 2) * T * .35, m = sin(t * 6 + i) * .45; g.w(x, y, T * (.75 - i * .1), 0, () => { g.sciezka(new Path2D(`M0 0Q-.5 ${-.5 - m} -1.15 ${-.1 - m * .6}Q-.5 ${-.2 - m * .6} 0 .22Q.5 ${-.2 - m * .6} 1.15 ${-.1 - m * .6}Q.5 ${-.5 - m} 0 0Z`), "#f3f1ea", .08); }); }
  },

  orbita(g, t){
    const { c, T, W, H } = g, ziel = "#4fc787";
    g.warstwa("orbita", g => {
      g.tlo("#12142b", () => { for(let i = 0; i < 160; i++){ const [x, y] = g.tor(los(i) * g.LT, (los(i + 200) - .5) * T * .9); g.kolo(x, y, T * (.02 + .045 * los(i + 400)), ["#8f9be0", "#e9ecff", "#5a64a8"][i % 3]); } });
      g.listwa(-T * .42, T * .05, "#4d56a0"); g.listwa(T * .38, T * .05, "#2b3166");
    });
    for(let i = 0; i < 14; i++){ const [x, y] = g.tor(los(i + 60) * g.LT, (los(i + 70) - .5) * T * .6), k = Math.max(0, sin(t * (1.2 + los(i)) + i * 2)) ** 5 * T * .3; g.sciezka(new Path2D(`M${x} ${y - k}L${x + k * .2} ${y - k * .2}L${x + k} ${y}L${x + k * .2} ${y + k * .2}L${x} ${y + k}L${x - k * .2} ${y + k * .2}L${x - k} ${y}L${x - k * .2} ${y - k * .2}Z`), "#fff"); }
    const el = (f, o) => { const x = cos(f) * o.rx, y = sin(f) * o.ry; return [o.x + x * cos(o.k) - y * sin(o.k), o.y + x * sin(o.k) + y * cos(o.k)]; };
    const O1 = { x: W / 2, y: H * .56, rx: W / 2 + T * 2.1, ry: H * .2, k: -.42 };
    // smuga i rakieta: z przodu na dole elipsy, za banerem na górze
    const f = t * .8, przod = k => sin(k) > 0, czesc = (fn, pr) => pr ? fn() : g.naZewnatrz(fn);
    for(let i = 0; i < 64; i++){ const k = i / 64 * TAU; czesc(() => g.alfa(przod(k) ? .5 : .28, () => g.lamana([el(k, O1), el(k + TAU / 64 * .45, O1)], T * .045, "#a9b4ff")), przod(k)); }
    for(let i = 26; i > 0; i--){ const k = f - i * .035 - .1, [x, y] = el(k, O1); czesc(() => g.alfa(1 - i / 27, () => g.kolo(x, y, T * (.34 - i * .011), i < 7 ? "#ffd98a" : i < 14 ? "#f08a4a" : "#7c4bd0")), przod(k)); }
    const p = el(f, O1), q = el(f + .02, O1), kat = Math.atan2(q[1] - p[1], q[0] - p[0]), sk = T * (.95 + .22 * sin(f));
    czesc(() => g.w(p[0], p[1], sk, kat, () => {
      const pl = 1 + .3 * sin(t * 30); g.sciezka(new Path2D(`M-.8 -.22L${-1.5 * pl} 0L-.8 .22Z`), "#ffb14a"); g.sciezka(new Path2D(`M-.8 -.12L${-1.15 * pl} 0L-.8 .12Z`), "#fff2c4");
      for(const m of [1, -1]) g.sciezka(new Path2D(`M-.3 ${.3 * m}L-.95 ${.8 * m}L-.85 ${.2 * m}Z`), ziel, .1);
      g.sciezka(new Path2D("M-.85 -.3C-.3 -.5 .5 -.48 1.2 0C.5 .48 -.3 .5 -.85 .3Z"), "#f1ede2", .12); g.sciezka(new Path2D("M-.85 .05C-.3 .12 .5 .12 1.2 0C.5 .48 -.3 .5 -.85 .3Z"), "#c3bdb0");
      g.sciezka(new Path2D("M.62 -.3C.85 -.2 1.05 -.1 1.2 0C1.05 .1 .85 .2 .62 .3Z"), ziel); g.kolo(.2, -.02, .21, "#12142b"); g.kolo(.2, -.02, .15, "#6cc8ee"); g.kolo(.15, -.07, .05, "#fff");
    }), przod(f));
    // planeta z pierścieniem w rogu + księżyc
    const px = W - T * .55, py = H - T * .35, R = T * 1.55, ob = { x: px, y: py, rx: R * 1.75, ry: R * .46, k: -.38 }, pier = (od, do_) => { for(const [m, s, b] of [[1, .34, "#0b0d1e"], [1, .24, "#e8c27a"], [.82, .12, "#b98a4a"]]){ const P = []; for(let i = 0; i <= 30; i++){ const k = od + (do_ - od) * i / 30; P.push(el(k, { ...ob, rx: ob.rx * m, ry: ob.ry * m })); } g.lamana(P, T * s, b); } };
    const mk = t * 1.25, ks = () => { const [x, y] = el(mk, { ...ob, rx: R * 1.5, ry: R * 1.15, k: .5 }); g.kolo(x, y, T * .36, "#0b0d1e"); g.kolo(x, y, T * .29, "#cfd4e6"); g.kolo(x - T * .07, y - T * .05, T * .08, "#9aa2bf"); g.kolo(x + T * .1, y + T * .08, T * .06, "#9aa2bf"); };
    if(sin(mk) < 0) ks();
    pier(PI, TAU);
    g.kolo(px, py, R * 1.06, "#0b0d1e"); c.save(); c.beginPath(); c.arc(px, py, R, 0, 7); c.clip(); g.kolo(px, py, R, "#8a5ad6");
    for(let i = 0; i < 5; i++){ const yy = py + R * (-.75 + i * .38); c.fillStyle = ["#a77df0", "#7646c2", "#b893f7", "#6a3cb3", "#9a6ce6"][i]; c.beginPath(); c.moveTo(px - R, yy); for(let x = -1; x <= 1.01; x += .1) c.lineTo(px + R * x, yy + sin(x * 5 + i + t * .9 * (i % 2 ? 1 : -1)) * R * .06); c.lineTo(px + R, yy + R * .22); c.lineTo(px - R, yy + R * .22); c.fill(); }
    c.fillStyle = "rgba(11,13,30,.38)"; c.beginPath(); c.arc(px, py, R * 1.02, 0, 7); c.arc(px - R * .34, py - R * .3, R * 1.02, 0, 7, true); c.fill("evenodd"); c.restore();
    pier(0, PI);
    if(sin(mk) >= 0) ks();
    // mały gazowy olbrzym po przekątnej
    g.kolo(-T * .1, T * .2, T * .78, "#0b0d1e"); g.kolo(-T * .1, T * .2, T * .68, ziel); g.kolo(-T * .25, T * .02, T * .3, "#8be0ae"); g.okrag(-T * .1, T * .2, T * 1.15, T * .05, "#a9b4ff"); const mm = t * 2; g.kolo(-T * .1 + cos(mm) * T * 1.15, T * .2 + sin(mm) * T * 1.15, T * .16, "#f1ede2");
  },

  oczy(g, t){
    const { c, T, W, H, LT } = g, IR = ["#f2b632", "#8fd14f", "#e5533d", "#57c7d4"];
    g.warstwa("oczy", g => {
      for(let i = 0; i < 30; i++){ const s = i / 30 * g.LT, [x, y, f] = g.tor(s, -T * .35), d = T * (.7 + 1.1 * los(i)); g.w(x, y, 1, f + (los(i + 3) - .5) * .8, () => g.sciezka(new Path2D(`M${-T * .4} 0Q${-T * .12} ${-d * .4} 0 ${-d}Q${T * .14} ${-d * .4} ${T * .4} 0Z`), i % 2 ? "#2a1a33" : "#3a2346", T * .12)); }
      g.tlo("#2c1b36", () => { for(let i = 0; i < 70; i++){ const s = i / 70 * g.LT, P = []; for(let k = 0; k < 5; k++) P.push(g.tor(s + k * T * .35, sin(k + i) * T * .4).slice(0, 2)); g.lamana(P, T * (.06 + .06 * los(i)), i % 2 ? "#4a2d59" : "#1d1124"); } });
    });
    // świetlik, którego śledzą wszystkie oczy
    const f = t * .62, M = [W / 2 + cos(f) * (W / 2 + T * 1.25), H / 2 + sin(f) * (H / 2 + T * 1.15) + sin(t * 3) * T * .3];
    const oko = (x, y, r, i, kat = 0) => {
      const ok = 2.6 + 3 * los(i), q = mod(t + los(i + 70) * 9, ok), o = .12 + .88 * gladko(Math.abs(q - .12) / .12), d = Math.atan2(M[1] - y, M[0] - x), od = Math.min(1, Math.hypot(M[0] - x, M[1] - y) / (T * 5));
      g.w(x, y, r, kat, () => {
        g.elipsa(0, 0, 1.22, 1.12, 0, "#12091a"); g.elipsa(0, 0, 1.1, 1, 0, "#57366a"); g.elipsa(0, .1, 1.02, .9, 0, "#3a2346");
        const p = new Path2D(`M-.95 0Q0 ${-1.15 * o} .95 0Q0 ${1.1 * o} -.95 0Z`); g.sciezka(p, "#f3ead8", .12, "#12091a");
        c.save(); c.clip(p); c.rotate(-kat);
        const x2 = cos(d) * .36 * od, y2 = sin(d) * .3 * od, b = IR[i % 4];
        g.kolo(x2, y2, .5, "#12091a"); g.kolo(x2, y2, .43, b); g.kolo(x2, y2 + .06, .34, ciemny(b, .3)); g.elipsa(x2, y2, i % 3 ? .1 : .2, .3, 0, "#0b0610"); g.kolo(x2 - .14, y2 - .18, .09, "#fff"); c.restore();
      });
    };
    for(let i = 0; i < 18; i++){ const s = (i + .35 * los(i)) / 18 * LT, [x, y, k] = g.tor(s, (los(i + 12) - .5) * T * .25); oko(x, y, T * (.34 + .22 * los(i + 5)), i, sin(k) * .4); }
    oko(W - T * .5, H - T * .5, T * 1.55, 0, -.5); oko(T * .45, T * .4, T * 1.05, 2, -.5); oko(T * .3, H - T * .2, T * .85, 1, .4); oko(W - T * .2, T * 1.3, T * .7, 7, .9);
    const b = .7 + .3 * sin(t * 9); g.alfa(.18 * b, () => g.kolo(M[0], M[1], T * 1.1, "#ffe98a")); g.alfa(.35 * b, () => g.kolo(M[0], M[1], T * .6, "#ffe98a"));
    for(const l of [-1, 1]) g.alfa(.8, () => g.elipsa(M[0] + l * T * .2, M[1] - T * .2, T * .26, T * .1 * (1 + .6 * sin(t * 40)), l * -.6, "#dff5fb"));
    g.kolo(M[0], M[1], T * .2, "#2a1a10"); g.kolo(M[0], M[1] + T * .08, T * .17, "#ffe27a");
  },

  wisnia(g, t){
    const { c, T, W, H } = g, wiatr = sin(t * .9) * .06 + sin(t * 2.3) * .02;
    g.warstwa("wisnia", g => {
      const { c } = g;
      g.tlo("#5f1722", () => { for(let y = 0, r = 0; y < H + T; y += T * .34, r++) for(let x = (r % 2) * T * .45; x < W + T; x += T * .9) for(const k of [.44, .3, .16]) g.okrag(x, y, T * k, T * .04, "#8c2b35", PI, TAU); });
      g.listwa(-T * .4, T * .1, "#d9a441"); g.listwa(T * .4, T * .07, "#a87a2c");
      for(const [x, y, l, m] of [[0, 0, 1, 1], [W, H, -1, -1], [0, H, 1, -1], [W, 0, -1, 1]]){ c.save(); c.translate(x, y); c.scale(l * T, m * T); g.sciezka(new Path2D("M0 .1V1.7H.34V.9C.34 .5 .5 .34 .9 .34H1.7V0H.1Z"), "#d9a441", .1); g.kolo(.36, .36, .13, "#7a1d28"); c.restore(); }
      const gal = (P, s) => { g.sciezka(g.wstega(P, k => s * (1 - .8 * k) + T * .14), "#1e110f"); g.sciezka(g.wstega(P, k => s * (1 - .8 * k)), "#5b3a30"); g.sciezka(g.wstega(P, k => s * .45 * (1 - .8 * k), -1), "#7d5444"); };
      const G = (a, b, d, e, s) => { const P = []; for(let i = 0; i <= 24; i++){ const k = i / 24, q = 1 - k; P.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * k * b[j] + 3 * q * k * k * d[j] + k * k * k * e[j])); } gal(P, s); };
      G([-T * .1, H * .64], [-T * 2.3, H * .42], [-T * 1.2, T], [W * .28, -T * .5], T * .95);
      g.w(-T * .05, H * .64, T, .75, () => { g.elipsa(0, 0, .62, .44, 0, "#1e110f"); g.elipsa(0, 0, .5, .33, 0, "#c99a6b"); g.elipsa(0, 0, .32, .2, 0, "#a87648"); g.elipsa(0, 0, .14, .08, 0, "#c99a6b"); });
      G([-T * .65, H * .2], [T * .2, -T * .3], [W * .3, -T * 1.4], [W * .86, -T * .75], T * .5);
      G([-T * .6, H * .28], [T * .5, H * .22], [T * .6, H * .3], [T * .4, H * .42], T * .34);
      G([W * .4, -T * .9], [W * .5, -T * 1.6], [W * .55, -T * 1.7], [W * .6, -T * 1.9], T * .26);
      G([W - T * .2, H + T * 1.3], [W + T * 1.2, H + T * .9], [W + T * .3, H - T * 2], [W + T * .9, H * .7], T * .6);
      G([W + T * .6, H + T * .3], [W - T, H + T * .4], [W - T * 2, H + T * .9], [W - T * 3.6, H + T * .5], T * .36);
    });
    const K = [[-T * .9, H * .22, .95], [-T * .1, H * .12, .75], [T * .3, -T * .35, 1], [W * .2, -T * .95, .8], [W * .3, -T * .2, .62], [W * .42, -T * 1.1, .95], [W * .56, -T * 1.75, .7], [W * .64, -T * .9, .72], [W * .78, -T * 1, .85], [W * .88, -T * .6, .6], [T * .4, H * .41, .62], [-T * 1.3, H * .42, .7], [-T * .5, H * .31, .55],
      [W + T * .7, H * .72, .85], [W + T * .35, H * .82, .7], [W + T * .4, H - T * .6, 1.05], [W - T * .7, H + T * .35, .85], [W - T * 2, H + T * .75, .7], [W - T * 3.5, H + T * .5, .6], [W + T * 1.2, H + T * .9, .75]];
    // lampion na gałęzi
    const b = sin(t * 1.4) * .11;
    g.w(W + T * .55, -T * .6, T, b, () => {
      g.lamana([[0, -.2], [0, .9]], .06, "#1e110f"); g.prost(-.4, .82, .8, .2, .05, "#1e110f");
      g.alfa(.16 + .05 * sin(t * 6), () => g.kolo(0, 1.95, 1.75, "#ffb45a"));
      g.sciezka(new Path2D("M-.42 .98C-1.12 1.35 -1.12 2.55 -.42 2.92H.42C1.12 2.55 1.12 1.35 .42 .98Z"), "#e0503a", .13, "#1e110f");
      g.sciezka(new Path2D("M-.2 .98C-.5 1.35 -.5 2.55 -.2 2.92H.2C.5 2.55 .5 1.35 .2 .98Z"), mix("#f58a4a", "#ffd07a", .5 + .5 * sin(t * 6)));
      for(const y of [1.3, 1.62, 1.95, 2.28, 2.6]) g.lamana([[-.86 + Math.abs(y - 1.95) * .42, y], [.86 - Math.abs(y - 1.95) * .42, y]], .045, "#9c2c22");
      g.prost(-.4, 2.88, .8, .2, .05, "#1e110f"); for(const x of [-.15, 0, .15]) g.lamana([[x, 3.05], [x + b * 1.5, 3.75]], .06, "#d9a441");
    });
    K.forEach(([x, y, r], i) => kwiat(g, x + sin(t * 1.3 + i) * T * .05, y + cos(t * 1.1 + i) * T * .04, T * r * .82, i * 1.3 + wiatr * 3 + sin(t * 1.6 + i) * .08, ["#f6a9c4", "#f9c3d5", "#ee8db0"][i % 3]));
    for(let i = 0; i < 26; i++){
      const o = 5 + 4 * los(i), q = mod(t / o + los(i + 6), 1), nr = Math.floor(t / o + los(i + 6));
      const x = (los(i + nr * 5) < .78 ? (i % 2 ? -T * (.2 + 1.7 * los(i + nr)) : W + T * (.2 + 1.7 * los(i + nr))) : W * los(i + nr * 3)) + sin(t * 1.5 + i) * T * .7, y = -T * 1.5 + q * (H + T * 3.4);
      g.alfa(gladko((1 - q) * 6) * .95, () => g.w(x, y, T * (.2 + .1 * los(i + 2)), t * (1 + los(i)) + i, () => { c.scale(1, .35 + .65 * Math.abs(sin(t * 2.2 + i))); g.sciezka(new Path2D("M0 1C-.9 .5 -.8 -.7 -.15 -1L0 -.75L.15 -1C.8 -.7 .9 .5 0 1Z"), i % 2 ? "#f9c3d5" : "#f28fb3"); }));
    }
  },

  miasto(g, t){
    const { c, T, W, H, LT } = g, ro = "#ff4f9a", cy = "#3fd8e8", zo = "#ffd25e";
    const dom = (g, x, y, w, h, f, n, dach) => {
      g.prost(x - T * .06, y - h - T * .06, w + T * .12, h + T * .12, 2, "#080812"); g.prost(x, y - h, w, h, 1, f); g.prost(x, y - h, w * .16, h, 1, jasny(f, .12));
      if(dach === 1){ g.lamana([[x + w * .5, y - h], [x + w * .5, y - h - T * .7]], T * .08, "#080812"); g.lamana([[x + w * .5, y - h], [x + w * .5, y - h - T * .7]], T * .04, "#5a5c86"); }
      if(dach === 2) g.wielokat([[x, y - h], [x + w * .5, y - h - T * .55], [x + w, y - h]], jasny(f, .06), T * .08, "#080812");
      if(dach === 3) g.prost(x + w * .2, y - h - T * .28, w * .4, T * .28, 1, jasny(f, .08));
    };
    const D = [], y0 = H + T * 1.1;
    for(const l of [0, 1]) for(let i = 0; i < 5; i++){ const w = T * (.75 + .4 * los(i + l * 9)); D.push([l ? W + T * 2.15 - i * T * .72 - w : -T * 2.15 + i * T * .72, y0, w, T * ([2.6, 4.6, 3.4, 6.4, 5][i] + los(i + l * 5) * 1.4), ["#1f2148", "#2a2358", "#191b3c"][(i + l) % 3], i + l * 20, (i + l) % 4]); }
    for(let i = 0; i < 9; i++) D.push([T * .8 + i * (W - T * 1.6) / 9, y0, (W - T * 1.6) / 9 * .92, T * (.95 + .7 * los(i + 50)), ["#241f4e", "#1c1e43"][i % 2], 40 + i, 0]);
    g.warstwa("miasto", g => {
      g.tlo("#171732", () => { for(let s = 0; s < g.LT; s += T * .5){ const [x, y, f] = g.tor(s); g.w(x, y, T, f, () => g.prost(-.22, -.44, .4, .88, .04, "#1f2045")); } });
      g.naZewnatrz(() => D.slice(0, 10).forEach(d => dom(g, ...d))); D.slice(10).forEach(d => dom(g, ...d));
    });
    const okna = ([x, y, w, h, , nr]) => {
      const kol = Math.max(2, Math.floor(w / (T * .27))), wi = Math.floor(h / (T * .4));
      for(let k = 0; k < kol; k++) for(let r = 1; r < wi; r++){ const z = nr * 997 + k * 31 + r * 7, o = los(z + Math.floor(t * .35 + los(z) * 9) * 13); if(o > .45) g.prost(x + w * .2 + k * (w * .76) / kol, y - h + r * T * .4 - T * .14, T * .13, T * .2, 0, o > .93 ? cy : o > .88 ? ro : o > .6 ? zo : "#9a7a4a"); }
    };
    g.naZewnatrz(() => D.slice(0, 10).forEach(okna)); D.slice(10).forEach(okna);
    // neonowa rurka dookoła, kolory płyną
    const N = 72;
    for(let i = 0; i < N; i++){
      const s = i / N * LT, b = mix(ro, cy, .5 + .5 * sin(i / N * TAU * 2 - t * 2.2)), A = g.tor(s, -T * .2), B2 = g.tor(s + LT / N + 1, -T * .2);
      if(s > g.s[2] - T && s < g.s[3] + T) continue;
      g.alfa(.24, () => g.lamana([A, B2], T * .48, b)); g.lamana([A, B2], T * .17, b); g.lamana([A, B2], T * .06, "#fff");
    }
    // droga i auto
    g.prost(-T * 2.2, H + T * .72, W + T * 4.4, T * .86, T * .2, "#080812"); g.prost(-T * 2.1, H + T * .8, W + T * 4.2, T * .7, T * .16, "#23243f");
    for(let i = 0; i < 14; i++){ const x = -T * 2 + mod(i * T * 1.4 - t * T * 2.2, W + T * 4); g.prost(x, H + T * 1.13, Math.max(0, Math.min(T * .6, W + T * 2 - x)), T * .07, 1, "#c9b25a"); }
    const ax = W * .5 + sin(t * .5) * W * .28, ay = H + T * .95 + Math.abs(sin(t * 14)) * T * .025;
    g.alfa(.4, () => g.wielokat([[ax + T * 1.45, ay - T * .12], [ax + T * 4.4, ay - T * .55], [ax + T * 4.4, ay + T * .5]], "#ffe9a0"));
    g.w(ax, ay, T, 0, () => {
      g.sciezka(new Path2D("M-1.55 .12L-1.5 -.28L-.95 -.4L-.45 -.85H.35L.95 -.36L1.5 -.2L1.58 .12L1.5 .3H-1.5Z"), ro, .16, "#080812");
      g.sciezka(new Path2D("M-.8 -.4L-.4 -.75H-.05V-.4ZM.08 -.4V-.75H.3L.75 -.4Z"), "#8ff0f7"); g.sciezka(new Path2D("M-1.53 .05H1.57L1.5 .3H-1.5Z"), "#a8245f"); g.prost(1.34, -.14, .22, .14, .04, "#fff6cf"); g.prost(-1.56, -.18, .14, .17, .03, "#ff3a3a");
      for(const x of [-.9, .92]){ g.kolo(x, .3, .33, "#080812"); g.kolo(x, .3, .18, "#b9bde0"); for(let i = 0; i < 4; i++) g.lamana([[x, .3], [x + cos(t * 12 + i * PI / 2) * .15, .3 + sin(t * 12 + i * PI / 2) * .15]], .04, "#4a4c74"); }
    });
    // szyldy
    const on = szum(t * 7, 3) > .12 && mod(t, 4) > .1;
    g.w(W + T * .9, T * 1.2, T, 0, () => {
      g.prost(-.95, .5, .5, .16, 0, "#080812"); g.prost(-.95, 2.5, .5, .16, 0, "#080812"); g.prost(-.56, -.2, 1.12, 3.7, .2, "#080812"); g.prost(-.46, -.1, .92, 3.5, .14, "#1b1b3a");
      if(on) g.alfa(.2, () => g.prost(-.9, -.55, 1.8, 4.4, .5, cy));
      c.lineWidth = .07; c.strokeStyle = on ? cy : "#22505c"; c.beginPath(); c.roundRect(-.4, -.04, .8, 3.38, .12); c.stroke();
      ["1", "0", "0"].forEach((s, i) => g.napis(s, 0, .55 + i * 1.08, .95, on || i === 1 ? "#ffd9ea" : "#5a2b48"));
    });
    g.w(W * .5 - T * .65, -T * .2, T, 0, () => {
      g.lamana([[-.6, .2], [-.6, -.5]], .12, "#080812"); g.lamana([[1.9, .2], [1.9, -.5]], .12, "#080812"); g.prost(-1.1, -1.75, 3.5, 1.36, .18, "#080812"); g.prost(-1, -1.65, 3.3, 1.16, .12, "#1b1b3a");
      g.alfa(.22, () => g.prost(-1.3, -1.95, 3.9, 1.76, .4, ro)); g.napis(`OI ${finalOI}`.slice(0, 2 + Math.min(5, Math.floor(t * 3) % 12)), .65, -1.06, .74, "#ffd9ea");
    });
  },

  skarbiec(g, t){
    const { c, T, W, H, LT } = g, ZL = "#e8b83e", ob = "#1c1206";
    g.warstwa("skarbiec", g => {
      g.tlo("#3b2a1c", () => { for(let s = 0, i = 0; s < g.LT; s += T * 1.5, i++){ const [x, y, f] = g.tor(s); g.w(x, y, T, f, () => { g.prost(-.74, -.5, 1.48, 1, 0, ["#4c3623", "#422f1f", "#563d28"][i % 3]); g.lamana([[-.6, -.12], [.5, -.16]], .03, "#2c1e13"); g.lamana([[-.4, .2], [.65, .17]], .03, "#2c1e13"); }); } });
      g.listwa(-T * .42, T * .13, "#8a8f98"); g.listwa(T * .4, T * .13, "#6a6f78"); for(let i = 0; i < 44; i++){ const [x, y] = g.tor(i / 44 * g.LT, -T * .42); g.kolo(x, y, T * .07, "#d3d8de"); }
      for(const [x, y, l, m] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1]]){ const { c: k } = g; k.save(); k.translate(x - l * T * .15, y - m * T * .15); k.scale(l * T, m * T); g.sciezka(new Path2D("M0 .2Q0 0 .2 0H2.3L2 .5L2.3 1.15H1.15V2.3L.5 2L0 2.3Z"), ZL, .14, ob); g.sciezka(new Path2D("M.2 0H2.3L2.15 .24H.3Q.24 .24 .24 .3V2.15L0 2.3V.2Q0 0 .2 0Z"), "#ffe08a"); g.kolo(.62, .62, .34, ob); g.kolo(.62, .62, .26, m > 0 ? (l > 0 ? "#e0455a" : "#3fb6e0") : "#57c96a"); g.wielokat([[.48, .6], [.6, .46], [.74, .56]], "#fff"); for(const [a, b] of [[1.75, .6], [.6, 1.75]]) g.kolo(a, b, .1, ob); k.restore(); }
    });
    // łańcuch jedzie wokół ramki
    const n = Math.round(LT / (T * .62)) & ~1, kr = LT / n, prz = t * T * .55;
    for(let j = 0; j < 2; j++) for(let i = j; i < n; i += 2){ const [x, y, f] = g.tor(i * kr + prz, -T * .02); g.w(x, y, T, f, () => { if(j){ g.prost(-.43, -.11, .86, .22, .11, ob); g.prost(-.38, -.065, .76, .13, .06, "#c3c9d1"); g.prost(-.34, -.055, .68, .05, .02, "#f1f4f7"); } else{ c.strokeStyle = ob; c.lineWidth = .26; c.beginPath(); c.roundRect(-.4, -.21, .8, .42, .21); c.stroke(); c.strokeStyle = "#a3aab4"; c.lineWidth = .15; c.stroke(); c.strokeStyle = "#e6eaee"; c.lineWidth = .04; c.beginPath(); c.moveTo(-.2, -.25); c.lineTo(.2, -.25); c.stroke(); } }); }
    const moneta = (x, y, r, f) => g.w(x, y, r, 0, () => { const k = Math.max(.12, Math.abs(cos(f))); g.elipsa(.08, .05, k + .1, 1.12, 0, ob); g.elipsa(.06, .03, k, 1, 0, "#a8741c"); g.elipsa(0, 0, k, 1, 0, ZL); g.elipsa(0, 0, k * .72, .72, 0, "#ffd968"); if(k > .35){ c.save(); c.scale(k, 1); g.napis("1", 0, 0, 1.1, "#a8741c"); c.restore(); } });
    // monety sypią się z góry i lądują na kupce
    for(let i = 0; i < 12; i++){ const o = 2.6 + los(i), q = mod(t / o + los(i + 3), 1), nr = Math.floor(t / o + los(i + 3)), x = i % 2 ? -T * (.4 + 1.3 * los(i + nr)) : W + T * (.4 + 1.3 * los(i + nr)), y = -T * 2 + q * q * (H + T * 2.6); g.alfa(gladko(q * 10), () => moneta(x, y, T * .34, t * 5 + i)); }
    const kupka = (x0, sz, wys, z) => { for(let r = 0; r < wys; r++) for(let i = 0; i <= sz - r * 1.5; i++){ const x = x0 + (i + r * .75 + (los(i + r * 7 + z) - .5) * .5) * T * .52, y = H + T * (1.35 - r * .36) + los(i + z) * T * .12; g.w(x, y, T * .4, (los(i * 3 + r + z) - .5) * .7, () => { g.elipsa(0, .12, 1.1, .66, 0, ob); g.elipsa(0, .1, 1, .55, 0, "#a8741c"); g.elipsa(0, 0, 1, .52, 0, ZL); g.elipsa(0, 0, .72, .34, 0, "#ffd968"); }); } };
    kupka(-T * 1.5, 10, 4, 1); kupka(W * .42, 8, 2, 30); kupka(W - T * 4.2, 11, 3, 60);
    for(const [x, y, b, r] of [[T * 1.2, H + T * .25, "#e0455a", .5], [W * .5, H + T * .62, "#57c96a", .42], [-T * .7, H + T * .75, "#3fb6e0", .4]]) g.w(x, y, T * r, sin(t + x) * .05, () => { g.wielokat([[-.9, -.2], [-.45, -.75], [.45, -.75], [.9, -.2], [0, .9]], b, .2, ob); g.wielokat([[-.9, -.2], [-.3, -.2], [0, .9]], jasny(b, .25)); g.wielokat([[.3, -.2], [.9, -.2], [0, .9]], ciemny(b, .25)); g.wielokat([[-.45, -.75], [.45, -.75], [.3, -.2], [-.3, -.2]], jasny(b, .5)); });
    // kłódka szyfrowa: cyfry się kręcą, na chwilę otwiera
    const o = 7, q = mod(t, o), otw = gladko((q - 4.2) * 4) * gladko((o - .25 - q) * 5), tr = q > 3.9 && q < 4.2 ? sin(q * 60) * .03 : 0;
    g.w(W - T * .85, H - T * .25, T * 1.5, tr, () => {
      c.save(); c.translate(0, -.55 - otw * .42); c.lineCap = "butt"; for(const [s, f] of [[.46, ob], [.3, "#a3aab4"], [.08, "#eef1f4"]]){ c.strokeStyle = f; c.lineWidth = s; c.beginPath(); c.moveTo(-.58, .5 - (otw > .05 ? .12 : 0)); c.lineTo(-.58, -.3); c.arc(0, -.3, .58, PI, 0); c.lineTo(.58, .5 + otw * .3); c.stroke(); } c.restore();
      g.prost(-1.12, -.62, 2.24, 1.74, .26, ob); g.prost(-1.02, -.52, 2.04, 1.54, .2, "#b8821f"); g.prost(-1.02, -.52, 2.04, 1.36, .2, ZL); g.prost(-.92, -.44, 1.84, .14, .07, "#ffe9a8");
      for(const [x, y] of [[-.84, -.14], [.84, -.14], [-.84, .68], [.84, .68]]) g.kolo(x, y, .07, "#8a5d14");
      [1, 0, 0].forEach((cel, i) => {
        const st = 1.4 + i * 1.1, v = q < st ? mod((st - q) * 9 + cel, 10) : cel, x = -.5 + i * .5; g.prost(x - .23, -.16, .46, .86, .08, ob); c.save(); c.beginPath(); c.roundRect(x - .18, -.11, .36, .76, .05); c.clip(); g.prost(x - .18, -.11, .36, .76, 0, "#f3ead8");
        for(let k = -1; k <= 1; k++){ const z = Math.round(v) + k, d = z - v; g.napis(String(mod(z, 10)), x, .27 + d * .6, .5, q > st ? "#1f7a3c" : "#2a1c0c", 800); } g.alfa(.35, () => { g.prost(x - .18, -.11, .36, .14, 0, "#000"); g.prost(x - .18, .51, .36, .14, 0, "#000"); }); c.restore();
      });
      if(otw > .3) for(let i = 0; i < 8; i++){ const f = i * PI / 4 + .3, r = 1.45 + .25 * otw; g.alfa(otw, () => g.lamana([[cos(f) * r, sin(f) * r * .9 - .1], [cos(f) * (r + .28), sin(f) * (r + .28) * .9 - .1]], .09, "#ffe08a")); }
    });
    for(let i = 0; i < 9; i++){ const k = Math.max(0, sin(t * 2 + i * 2.4)) ** 6, [x, y] = i < 5 ? [[-T * .8, H + T * .5], [T * 2.2, H + T * .9], [W * .55, H + T], [W - T * 3, H + T * .9], [W + T * 1.2, H + T * .9]][i] : g.tor(i * LT / 9, -T * .4); g.w(x, y, T * .45 * k, 0, () => g.sciezka(new Path2D("M0 -1Q.12 -.12 1 0Q.12 .12 0 1Q-.12 .12 -1 0Q-.12 -.12 0 -1Z"), "#fffbe0")); }
  },

  waz(g, t){
    const { c, T, W, H } = g, kr = T / 3, kol = Math.floor(W / kr), wi = Math.floor(H / kr), kx = W / kol, ky = H / wi, ZI = ["#7be04f", "#57b83a"];
    g.warstwa("waz", g => { g.tlo("#10241a", () => { for(let x = 0; x < kol; x++) for(let y = 0; y < wi; y++) if((x < 4 || y < 4 || x > kol - 5 || y > wi - 5)) g.prost(x * kx + kx * .07, y * ky + ky * .07, kx * .86, ky * .86, kx * .12, (x + y) % 2 ? "#173425" : "#1b3c2b"); }); });
    // środkowy pierścień siatki; jabłka leżą na jednym z trzech torów
    const a = kol - 3, b = wi - 3, N = 2 * (a + b);
    const pole = (i, w) => { i = mod(i, N); const [x, y] = i < a ? [1 + i, 1 + w] : i < a + b ? [kol - 2 - w, 1 + i - a] : i < 2 * a + b ? [kol - 2 - (i - a - b), wi - 2 - w] : [1 + w, wi - 2 - (i - 2 * a - b)]; return [x * kx, y * ky]; };
    const J = [.1, .2, .34, .45, .57, .7, .82, .93].map((k, i) => [Math.round(k * N), [-1, 1, 1, -1, 1, -1, 1, -1][i]]);
    const tor = i => { const m = mod(i, N); for(const [j, w] of J) if(m >= j - 3 && m <= j + 4) return w; return 0; };
    const krok = t * 15, gl = Math.floor(krok), dl = 40;
    J.forEach(([j, w], i) => { const za = mod(gl - j, N); if(za < dl + 14) return; const [x, y] = pole(j, w), p = 1 + .12 * sin(t * 5 + i); g.w(x + kx / 2, y + ky / 2, kx * .62 * p * Math.min(1, (za - dl - 14) / 4 + .2), 0, () => { g.kolo(0, .06, 1.12, "#10241a"); g.kolo(0, .08, .9, "#ff5a4f"); g.kolo(-.3, -.2, .25, "#ffd0c8"); g.lamana([[0, -.7], [.22, -1.15]], .25, "#8fe06a"); }); });
    const klocek = (x, y, f) => { g.prost(x - .5, y - .5, kx + 1, ky + 1, kx * .14, "#0b1a10"); g.prost(x + kx * .06, y + ky * .06, kx * .88, ky * .88, kx * .16, f); g.prost(x + kx * .16, y + ky * .14, kx * .68, ky * .24, kx * .1, jasny(f, .3)); };
    for(let i = dl; i >= 0; i--){ const m = gl - i, w = tor(m), p = tor(m - 1), kk = J.some(([j]) => mod(m, N) === j && mod(gl - j, N) < dl); const f = kk ? "#c8f56a" : ZI[mod(m, 4) < 2 ? 0 : 1]; if(p !== w) for(let v = Math.min(p, w); v <= Math.max(p, w); v++) klocek(...pole(m, v), f); else klocek(...pole(m, w), f); }
    const [gx, gy] = pole(gl, tor(gl)), [hx, hy] = pole(gl + 1, tor(gl)), dx = Math.sign(Math.round((hx - gx) / kx)), dy = Math.sign(Math.round((hy - gy) / ky));
    g.w(gx + kx / 2, gy + ky / 2, kx, Math.atan2(dy, dx), () => { if(gl % 10 < 4){ g.lamana([[.5, 0], [1.1, 0], [1.35, -.2]], .13, "#ff5a6f"); g.lamana([[1.1, 0], [1.35, .2]], .13, "#ff5a6f"); } g.prost(-.75, -.78, 1.5, 1.56, .35, "#0b1a10"); g.prost(-.64, -.67, 1.28, 1.34, .28, "#8ff05f"); for(const l of [-1, 1]){ g.kolo(.15, l * .36, .24, "#fff"); g.kolo(.22, l * .36, .13, "#0b1a10"); } });
    // licznik u góry
    const pkt = String(mod(Math.floor(t * 1.4) * 10, 10000)).padStart(4, "0");
    g.w(W * .5, -T * .55, T, 0, () => { g.prost(-1.95, -.72, 3.9, 1.36, .26, "#0b1a10"); g.prost(-1.82, -.6, 3.64, 1.12, .18, "#2e7d45"); g.prost(-1.66, -.46, 3.32, .84, .1, "#0b1a10"); g.napis(pkt, .55, -.04, .74, "#b9f58a"); g.kolo(-1.12, .02, .2, "#ff5a4f"); g.lamana([[-1.12, -.15], [-1.02, -.32]], .07, "#8fe06a"); });
    // pikselowe serca
    const S = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]; for(let k = 0; k < 3; k++){ const p = k === 2 && t % 1 < .5 ? "#4a2030" : "#ff5a6f", m = T * .13; S.forEach((r, y) => [...r].forEach((z, x) => { if(z === "1"){ g.prost(W + T * .55 + x * m - 1, T * (.9 + k * 1.1) + y * m - 1, m + 2, m + 2, 0, "#0b1a10"); } })); S.forEach((r, y) => [...r].forEach((z, x) => { if(z === "1") g.prost(W + T * .55 + x * m, T * (.9 + k * 1.1) + y * m, m + .3, m + .3, 0, x < 3 && y < 2 ? jasny(p, .3) : p); })); }
    // joystick wychyla się tam, dokąd skręca wąż
    const bok = mod(gl, N), kier = bok < a ? [1, 0] : bok < a + b ? [0, 1] : bok < 2 * a + b ? [-1, 0] : [0, -1], wych = [kier[0] * .55, kier[1] * .28];
    g.w(W - T * .9, H + T * .35, T * 1.35, 0, () => {
      g.wielokat([[-2.1, .95], [-1.65, -.35], [1.35, -.35], [1.65, .95]], "#2e7d45", .16, "#0b1a10"); g.prost(-2.1, .7, 3.75, .42, .08, "#0b1a10"); g.prost(-2.02, .76, 3.59, .3, .05, "#1d5230"); g.wielokat([[-1.6, -.3], [1.3, -.3], [1.36, -.12], [-1.66, -.12]], "#4fb169");
      g.elipsa(.5, .18, .72, .3, 0, "#0b1a10"); g.elipsa(.5, .15, .58, .22, 0, "#16341f"); const X = .5 + wych[0], Y = -1.25 + wych[1]; g.lamana([[.5, .15], [X, Y]], .36, "#0b1a10"); g.lamana([[.5, .15], [X, Y]], .22, "#c9d3cc"); g.kolo(X, Y, .6, "#0b1a10"); g.kolo(X, Y, .51, "#e5433d"); g.kolo(X + .06, Y + .08, .4, "#f2574f"); g.kolo(X - .18, Y - .18, .13, "#ffd7d2");
      [[-1.25, .28, "#ffcf3f"], [-.68, .05, "#4fb8ef"]].forEach(([x, y, f], i) => { const p = Math.floor(t * 3 + i * 1.5) % 4 === 0 ? .07 : 0; g.elipsa(x, y + .08, .3, .2, 0, "#0b1a10"); g.elipsa(x, y + .05, .24, .15, 0, ciemny(f, .4)); g.elipsa(x, y - .04 + p, .24, .15, 0, f); });
    });
  },

  kot(g, t){
    const { c, T, W, H, LT } = g, ob = "#231a24", RU = "#f2913d", RJ = "#ffc07a", KR = "#fff1de";
    g.warstwa("kot", g => {
      g.tlo("#38456b", () => { for(let i = 0; i < 26; i++){ const [x, y, f] = g.tor((i + .5) / 26 * g.LT, (i % 2 ? .16 : -.16) * T); g.w(x, y, T * .25, f + PI / 2 + (los(i) - .5) * .5, () => { g.elipsa(0, .25, .62, .5, 0, "#5a6a9c"); for(const [a, b] of [[-.62, -.25], [-.22, -.62], [.22, -.62], [.62, -.25]]) g.elipsa(a, b, .18, .25, 0, "#5a6a9c"); }); } });
      g.listwa(-T * .4, T * .08, "#8d9ccc"); g.listwa(T * .4, T * .08, "#252f4d");
    });
    // nitka od kłębka owija całą ramkę
    const P = []; for(let i = 0; i <= 150; i++) P.push(g.tor(g.s[2] + i / 150 * LT * .93, sin(i * .42 + t * 1.6) * T * .12 - T * .28)); g.lamana(P, T * .2, ob); g.lamana(P, T * .11, "#ff6f91");
    // kursor, za którym patrzy kot
    const kx = W * .3 + sin(t * .9) * W * .3, ky = -T * 1.35 + sin(t * 1.9) * T * .55, klik = t % 2.4 < .25;
    if(klik) g.okrag(kx, ky, T * (.3 + (t % 2.4) * 2.4), T * .08, "#9be3ff"); g.w(kx, ky, T * (klik ? .92 : 1.05), 0, () => g.sciezka(new Path2D("M0 0V1.15L.28 .9L.47 1.32L.7 1.22L.51 .81H.88Z"), "#fff", .2, ob));
    const oczy = (x, y, r, d, mr, f = "#8fe05a") => { for(const l of [-1, 1]){ if(mr) g.lamana([[x + l * r * 1.5 - r * .7, y], [x + l * r * 1.5 + r * .7, y]], r * .4, ob); else{ g.elipsa(x + l * r * 1.5, y, r * 1.15, r * 1.25, 0, ob); g.elipsa(x + l * r * 1.5, y, r * .92, r * 1.02, 0, f); g.elipsa(x + l * r * 1.5 + cos(d) * r * .38, y + sin(d) * r * .3, r * .36, r * .78, 0, ob); g.kolo(x + l * r * 1.5 - r * .25, y - r * .4, r * .2, "#fff"); } } };
    // duży kot na górnej krawędzi
    const cx = W - T * 3.1, cy = T * .25, dech = sin(t * 1.8) * .035, d = Math.atan2(ky - cy + T, kx - cx), mr = mod(t, 4.1) < .14;
    const O = []; for(let i = 0; i <= 20; i++){ const k = i / 20; O.push([cx + T * 1.9 + T * 1.35 * gladko(k * 2.2) + sin(t * 1.7 - k * 3) * T * .75 * k * k - T * .2 * k, cy - T * .45 + k * k * T * 4.6 + k * T * .4]); }
    g.sciezka(g.wstega(O, k => T * (.78 - .18 * k)), ob); g.kolo(...O[20], T * .3, ob); g.sciezka(g.wstega(O, k => T * (.56 - .16 * k)), RU); g.kolo(...O[20], T * .2, KR); for(const i of [5, 8, 11, 14]) g.sciezka(g.wstega(O.slice(i, i + 2), () => T * .5), "#c86a22"); g.sciezka(g.wstega(O.slice(16), k => T * (.44 - .04 * k)), KR);
    g.w(cx, cy, T, 0, () => {
      g.sciezka(new Path2D(`M-1.6 0C-1.7 ${-1.15 - dech} -.7 ${-1.5 - dech} .5 ${-1.45 - dech}C1.9 ${-1.4 - dech} 2.6 -.8 2.45 0Z`), RU, .2, ob); for(const x of [.5, 1.05, 1.6]) g.lamana([[x, -1.32 - dech + (x - .5) * .16], [x + .12, -.75]], .16, "#c86a22");
      g.sciezka(new Path2D("M1.35 .06C1.3 -.65 2.5 -.7 2.5 .06Z"), RU, .16, ob); g.prost(-1.5, -.18, 3.7, .24, .1, RU);
      for(const [x, f] of [[-.9, 0], [-.1, 1.5]]){ const r = klik && f ? -.2 : 0; g.prost(x - .3, -.3 + r, .6, .98, .28, ob); g.prost(x - .21, -.3 + r, .42, .89, .2, RU); g.prost(x - .21, .3 + r, .42, .3, .15, KR); }
      c.save(); c.translate(-.95, -1.25 - dech); c.rotate(clamp((kx - cx) / W, -1, .3) * .22 + sin(t * .8) * .03);
      for(const l of [-1, 1]){ const u = l < 0 && mod(t, 3) < .3 ? sin(t * 40) * .06 : 0; g.wielokat([[l * .95, -.25], [l * (.98 + u), -1.28], [l * .2, -.82]], RU, .18, ob); g.wielokat([[l * .8, -.45], [l * (.84 + u), -1], [l * .38, -.75]], "#ffa6a6"); }
      g.elipsa(0, 0, 1.18, .98, 0, ob); g.elipsa(0, 0, 1.08, .88, 0, RU); for(const x of [-.25, 0, .25]) g.lamana([[x, -.82], [x * .8, -.5]], .12, "#c86a22"); g.elipsa(0, .4, .58, .38, 0, KR);
      oczy(0, -.08, .25, d, mr); g.wielokat([[-.11, .2], [.11, .2], [0, .33]], "#ff7a8c", .05, ob); g.lamana([[-.2, .48], [0, .36], [.2, .48]], .055, ob); for(const l of [-1, 1]) for(const k of [-.06, .1]) g.lamana([[l * .6, .3 + k], [l * 1.35, .24 + k * 2.4]], .045, KR); c.restore();
    });
    // kłębek i mały kot w rogu
    const tur = sin(t * 1.3), bx = W - T * 2.6 + tur * T * .55, by = H + T * .35;
    g.w(bx, by, T * .95, tur * 2.2, () => { g.kolo(0, 0, 1.1, ob); g.kolo(0, 0, 1, "#ff6f91"); c.save(); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.clip(); for(let j = 0; j < 3; j++){ c.rotate(1.05); for(let i = -2; i <= 2; i++){ c.strokeStyle = i % 2 ? "#ff9db3" : "#d94a70"; c.lineWidth = .1; c.beginPath(); c.arc(0, 2.1 + j * .1, 1.9 + i * .22, PI * 1.25, PI * 1.75); c.stroke(); } } c.restore(); });
    g.w(W - T * .1, H + T * .75, T * 1.05, 0, () => {
      const SZ = "#8b93a8", SJ = "#c3c9d8"; c.save(); c.translate(.75, -.3); c.rotate(.5 + sin(t * 4) * .3); g.lamana([[0, 0], [.35, -.6], [.2, -1.25]], .42, ob); g.lamana([[0, 0], [.35, -.6], [.2, -1.25]], .25, SZ); c.restore();
      g.sciezka(new Path2D("M-.75 .4C-.95 -.8 -.4 -1.3 .15 -1.25C.95 -1.15 1.15 -.2 .95 .4Z"), SZ, .18, ob); g.elipsa(-.2, -.1, .4, .46, 0, SJ);
      const l2 = gladko(.5 - tur * 1.4); g.lamana([[-.4, -.5], [-1 - .25 * l2, -.75 + .45 * l2]], .46, ob); g.lamana([[-.4, -.5], [-1 - .25 * l2, -.75 + .45 * l2]], .29, SZ); g.kolo(-1 - .25 * l2, -.75 + .45 * l2, .17, SJ); g.prost(-.45, .1, .9, .36, .16, ob); g.prost(-.38, .12, .76, .26, .12, SJ);
      c.save(); c.translate(-.1, -1.55); c.rotate(-.1 + tur * .08); for(const l of [-1, 1]){ g.wielokat([[l * .78, -.25], [l * .84, -1.08], [l * .16, -.68]], SZ, .17, ob); g.wielokat([[l * .66, -.42], [l * .7, -.84], [l * .34, -.62]], "#ffb3c0"); } g.elipsa(0, 0, .98, .82, 0, ob); g.elipsa(0, 0, .88, .72, 0, SZ); g.elipsa(0, .32, .46, .31, 0, SJ); oczy(0, -.06, .21, 2.5 + tur * .4, mod(t + 1.6, 3.3) < .13, "#7fd4f5"); g.wielokat([[-.09, .16], [.09, .16], [0, .27]], "#ff7a8c", .05, ob); g.lamana([[-.15, .38], [0, .29], [.15, .38]], .05, ob); c.restore();
    });
  },

  equalizer(g, t){
    const { c, T, W, H, LT } = g, ob = "#0b0c14", tk = t * 2, ud = Math.exp(-mod(tk, 1) * 4.5), po = Math.exp(-mod(tk + .5, 1) * 6);
    const BR = ["#3fe0c5", "#57c7ff", "#8f7bff", "#ff5fb0", "#ffb347"];
    g.warstwa("equalizer", g => { g.tlo("#191a28", () => { for(let i = 0; i < 110; i++){ const [x, y, f] = g.tor(i / 110 * g.LT); g.w(x, y, T, f, () => g.prost(-.02, -.5, .05, 1, 0, "#23253a")); } }); });
    // słupki: segmenty wyrastają z ramki na zewnątrz
    const n = 92;
    for(let i = 0; i < n; i++){
      const k = i / n, s = (i + .5) / n * LT, [x, y, f] = g.tor(s, T * .1), pas = Math.abs(2 * mod(k * 2 + .12, 1) - 1), v = clamp(.12 + ud * (1 - pas) * .85 + po * pas * .55 + .4 * szum(t * 7 + i * 3.1, i) * (.5 + .5 * sin(i * .7 + t)) + .15 * sin(k * TAU * 6 + t * 3)), m = Math.max(1, Math.round(v * 9)), kol = mod(k * 5 + t * .12, 5), b = mix(BR[Math.floor(kol)], BR[(Math.floor(kol) + 1) % 5], kol % 1);
      g.w(x, y, T, f, () => { const sz = LT / n / T * .74; g.prost(-sz / 2 - .04, -m * .21 - .05, sz + .08, m * .21 + .3, .05, ob); for(let j = 0; j < m; j++) g.prost(-sz / 2, -j * .21 - .02, sz, .16, .03, j === m - 1 ? "#ffffff" : j > 6 ? jasny(b, .35) : b); g.prost(-sz / 2, .16, sz, .1, .03, ciemny(b, .45)); });
    }
    const puls = .5 + .5 * ud; g.listwa(T * .36, T * .1, mix("#2d2f47", BR[Math.floor(tk) % 5], puls));
    // głośniki
    const glosnik = (x, y, r, sila, f) => g.w(x, y, r, 0, () => {
      for(let i = 0; i < 2; i++){ const q = mod(tk + (f ? .5 : 0), 1) + i * .35; if(q < 1) g.alfa((1 - q) * .7, () => g.okrag(0, 0, 1.15 + q * .55, .06, BR[f ? 3 : 0])); }
      g.prost(-1.12, -1.12, 2.24, 2.24, .3, ob); g.prost(-1.02, -1.02, 2.04, 2.04, .24, "#3a3d58"); g.prost(-1.02, -1.02, 2.04, .16, .1, "#5c6088"); for(const a of [-.82, .82]) for(const b of [-.82, .82]) g.kolo(a, b, .09, ob); g.kolo(0, 0, .86, ob); g.kolo(0, 0, .78, "#23253a"); g.kolo(0, 0, .62 + sila * .07, "#4a4e70"); g.kolo(0, 0, .5 + sila * .08, "#31344f"); g.kolo(0, 0, .25 + sila * .07, f ? "#ff5fb0" : "#3fe0c5"); g.kolo(-.08, -.08, .1, "#fff");
    });
    glosnik(T * .05, T * .1, T * 1.15, ud, 0); glosnik(-T * .1, H - T * .1, T * 1.3, po, 1);
    // gramofon
    const x = W - T * .75, y = H - T * .35;
    g.w(x, y, T * 1.95, 0, () => {
      c.save(); c.translate(.06, .1); g.kolo(0, 0, 1.12, ob); c.restore(); g.kolo(0, 0, 1.08, ob); g.kolo(0, 0, 1.02, "#1d1e2c"); for(const r of [.92, .82, .72, .62]) g.okrag(0, 0, r, .025, "#343651"); c.save(); c.rotate(t * 3.4);
      for(const p of [0, PI]){ c.fillStyle = "rgba(255,255,255,.13)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1, p, p + .5); c.fill(); } g.kolo(0, 0, .46, BR[4]); c.fillStyle = BR[3]; c.beginPath(); c.arc(0, 0, .46, 0, PI); c.fill(); g.napis("C++", 0, -.2, .24, ob, 800); g.kolo(0, 0, .07, ob); c.restore();
      const r = .62 + .03 * sin(t * 6); g.kolo(.98, -1.02, .24, ob); g.kolo(.98, -1.02, .17, "#c9cde6"); const A = [[.98, -1.02], [1.02, -.3], [cos(.2) * r, sin(.2) * r + .05]]; g.lamana(A, .17, ob); g.lamana(A, .09, "#c9cde6"); g.w(...A[2], 1, .9, () => { g.prost(-.14, -.09, .3, .18, .04, ob); g.prost(-.1, -.05, .22, .1, .02, "#ff5fb0"); });
    });
    // nuty ulatują znad płyty
    for(let i = 0; i < 7; i++){ const q = mod(t * .28 + i / 7, 1), nx = (i % 2 ? W + T * (.5 + .8 * los(i)) : -T * (.5 + .8 * los(i + 3))) + sin(t * 2 + i) * T * .3, ny = H * (.85 - q * .75) - T; g.alfa(gladko(q * 6) * gladko((1 - q) * 4), () => g.w(nx, ny, T * .55, sin(t * 3 + i) * .25, () => { const f = BR[i % 5], A = [[.28, .5], [.28, -.8], [.85, -.55]]; g.lamana(A, .42, ob); g.elipsa(0, .55, .48, .38, -.3, ob); g.lamana(A, .18, f); g.elipsa(0, .55, .36, .26, -.3, f); })); }
  }
};
