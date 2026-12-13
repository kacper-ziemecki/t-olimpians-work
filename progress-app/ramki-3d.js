/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — realistyczne ramki banera (modele własne, policzone raz w 3D i zapisane jako obrazy)

   img/ramki/<id>-<wariant>-0.webp to ramka bez świateł, -1, -2… to same światła (ogień, lampiony, RGB),
   dodawane z jasnością zależną od czasu, a -s0, -s1 to arkusze klatek części, które się kręcą.
   Warianty: d = pion, m = pion w miniaturze, p = poziom (niskie paski na podium w telefonie).
   Iskry, śnieg, liście i bąble rysujemy na żywo.

   ramki.js dogrywa ten plik dopiero wtedy, gdy któraś z tych ramek jest na stronie. Interfejs jak w ramki-duze.js:
   ZAPAS, geometria() i DUZE; wpis w RAMKI ma w grupie obraz: true.
   Jednostka T = grubość ramki; (0, 0) = środek banera, y w górę, z = wysokość nad ścianą.
   ══════════════════════════════════════════════════════════════════ */

export const ZAPAS = 3.4;

/* pół szerokości i wysokości banera w T, dokładnie tak, jak liczył je renderer */
const PION = [6.579, 8.772], POZIOM = [15.28, 8.6];
let PX = PION[0], PY = PION[1];

/* ile warstw światła i które części się kręcą: okno = [x0, y0, x1, y1] w T, kol i wr = siatka arkusza, rzedy = 1 + warstwy światła w arkuszu */
const OBRAZY = /*OBRAZY*/{
  wiking: {g: 2, s: {d: [], p: []}},
  wrak: {g: 2, s: {d: [], p: []}},
  katana: {g: 3, s: {d: [], p: []}},
  mech: {g: 2, s: {d: [{okno: [4.279, -10.522, 7.779, -7.022], klatki: 10, kol: 10, wr: 1, na: 24, rzedy: 3}], p: [{okno: [12.98, -10.35, 16.48, -6.85], klatki: 10, kol: 10, wr: 1, na: 24, rzedy: 3}]}},
  komputer: {g: 3, s: {d: [{okno: [3.879, -10.692, 8.1915, -6.3795], klatki: 8, kol: 8, wr: 1, na: 22, rzedy: 4}, {okno: [-8.929, 7.322, -5.3353, 10.9158], klatki: 8, kol: 8, wr: 1, na: 22, rzedy: 4}], p: [{okno: [12.58, -10.52, 16.88, -6.22], klatki: 8, kol: 8, wr: 1, na: 22, rzedy: 4}, {okno: [-17.63, 7.15, -14.03, 10.75], klatki: 8, kol: 8, wr: 1, na: 22, rzedy: 4}]}},
  astrolabium: {g: 2, s: {d: [{okno: [3.279, -10.362, 8.3727, -5.2058], klatki: 36, kol: 25, wr: 2, na: 11, rzedy: 1}], p: [{okno: [11.98, -10.19, 17.08, -5.04], klatki: 36, kol: 36, wr: 1, na: 11, rzedy: 1}]}}
}/*KONIEC*/;

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const los = n => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), gl = x => { x = cl(x); return x * x * (3 - 2 * x); }, mod = (a, b) => ((a % b) + b) % b;
const szum = (x, z = 0) => { const i = Math.floor(x), f = gl(x - i); return los(i * 31 + z * 977) * (1 - f) + los((i + 1) * 31 + z * 977) * f; };
const migot = (t, z) => .72 + .28 * (.6 * szum(t * 7, z) + .4 * szum(t * 17, z + 5));
/* gotowe plamki: jasne kółko z miękkim brzegiem w danym kolorze */
const plamki = new Map();
function plamka(kol, s = [[0, 1], [.25, .55], [.6, .14], [1, 0]]){ const id = kol + s; let k = plamki.get(id); if(!k){ k = document.createElement("canvas"); k.width = k.height = 64; const c = k.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); for(const [p, a] of s) g.addColorStop(p, `rgba(${kol},${a})`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); plamki.set(id, k); } return k; }
function rysik(c, W, H, Tx, Ty, poz){ const T = (Tx + Ty) / 2, g = { c, T, W, H, poz,
  p: (x, y, z = 0) => [(x + PX) * Tx, (PY - y + .17 * z) * Ty],
  blask(x, y, rx, ry, kol, a = 1, s){ if(a <= .003) return; c.globalAlpha = Math.min(1, a); c.drawImage(plamka(kol, s), x - rx, y - ry, 2 * rx, 2 * ry); },
  dodaj(f){ c.save(); c.globalCompositeOperation = "lighter"; f(); c.restore(); c.globalAlpha = 1; },
  /* ogień z kosza: kłęby unoszą się, zwężają i stygną */
  ogien(x, y, r, h, t, n = 46){ g.dodaj(() => { for(let i = 0; i < n; i++){ const v = .75 + .6 * los(i), f = mod(t * v + los(i + 50), 1), k = Math.floor(t * v + los(i + 50)), a = (los(i * 7 + k) - .5) * 2, zw = 1 - f * .85; const X = x + (a * r * zw + sin(t * 3.1 + i + f * 5) * r * .22 * f), Y = y - f * h * (.55 + .6 * (1 - Math.abs(a))), R = r * (.52 - .36 * f) * (.8 + .5 * los(i + 9)); const s = Math.min(1, f * 7) * (1 - f) ; g.blask(X, Y, R, R * 1.55, f < .22 ? "255,214,128" : f < .5 ? "255,142,44" : "226,66,14", s * .55); } g.blask(x, y - h * .25, r * 2.6, h * .95, "255,120,30", .16 * migot(t, 3)); }); },
  iskry(x, y, r, h, t, n = 14, kol = "255,170,70"){ g.dodaj(() => { for(let i = 0; i < n; i++){ const v = .16 + .16 * los(i + 3), f = mod(t * v + los(i), 1), k = Math.floor(t * v + los(i)), X = x + (los(i * 3 + k) - .5) * r + sin(t * 1.7 + i * 2 + f * 6) * r * .35 * f, Y = y - f * h, s = T * (.045 + .05 * los(i + 8)) * (1 - f * .5); g.blask(X, Y, s * 2.6, s * 2.6, kol, (1 - f) * .9 * (.6 + .4 * sin(t * 19 + i * 5))); } }); },
  gwiazdka(x, y, r, a, kol = "255,244,214"){ g.dodaj(() => { g.blask(x, y, r, r, kol, a * .7); g.blask(x, y, r * 2.6, r * .10, kol, a); g.blask(x, y, r * .10, r * 2.6, kol, a); }); },
}; return g; }
/* czerwony listek klonu rysowany raz */
let listek = null; const klon = () => { if(listek) return listek; const k = listek = document.createElement("canvas"); k.width = k.height = 96; const c = k.getContext("2d"); c.translate(48, 52); const q = c.createRadialGradient(-6, -8, 4, 0, 0, 46); q.addColorStop(0, "#ff7a3c"); q.addColorStop(.5, "#d62a18"); q.addColorStop(1, "#7d0f0c"); c.fillStyle = q; c.beginPath(); const R = []; for(let i = 0; i < 7; i++){ const a = -Math.PI / 2 + (i - 3) * .72, l = [26, 34, 42, 46, 42, 34, 26][i]; R.push([a - .30, 13], [a - .14, l * .62], [a, l], [a + .14, l * .62]); } R.forEach(([a, l], i) => c[i ? "lineTo" : "moveTo"](cos(a) * l, sin(a) * l)); c.lineTo(3, 12); c.lineTo(2, 40); c.lineTo(-1, 40); c.lineTo(-2, 12); c.closePath(); c.fill(); c.strokeStyle = "rgba(90,8,6,.55)"; c.lineWidth = 1.3; for(let i = 0; i < 7; i++){ const a = -Math.PI / 2 + (i - 3) * .72; c.beginPath(); c.moveTo(0, 10); c.lineTo(cos(a) * 32, sin(a) * 32); c.stroke(); } return k; };
const pada = (g, n, t, f) => { for(let i = 0; i < n; i++){ const v = .045 + .04 * los(i + 1), u = t * v + los(i + 40), q = mod(u, 1), k = Math.floor(u); f(i, q, los(i * 13 + k), k); } };

/* swiatlo(t) = jasność kolejnych warstw światła, efekt(g, t) = to, co rysujemy na żywo */
const SCENY = {
  wiking: { swiatlo: t => [.55 + .45 * (.5 + .5 * sin(t * 1.5)), migot(t, 1)], efekt(g, t){ const { T } = g, [x, y] = g.p(-PX - 1.1, -PY - .60, 1.2); g.ogien(x, y, T * .82, T * 2.5, t); g.iskry(x, y - T, T * 1.8, T * 7, t, 16); const [a, b] = g.p(PX - .75, -PY + .55, 1.9); g.dodaj(() => g.blask(a, b, T * 2.1, T * 3, "70,220,235", .13 * (.5 + .5 * sin(t * 1.5)))); pada(g, 26, t, (i, q, l) => { const [X, Y] = g.p(-PX - 3 + 2 * (PX + 3) * l + .6 * sin(t * .9 + i), (PY + 3) * (1 - 2 * q)); g.blask(X, Y, T * (.07 + .07 * los(i)), T * (.07 + .07 * los(i)), "240,246,255", .8 * Math.min(1, q * 8, (1 - q) * 8), [[0, 1], [.5, .8], [1, 0]]); }); } },
  wrak: { swiatlo: t => [.78 + .22 * szum(t * 1.6, 2) - (szum(t * 1.3, 9) > .86 ? .45 * szum(t * 22, 4) : 0), .35 + .65 * (.5 + .5 * sin(t * .8 + 1.2 * sin(t * .37)))], efekt(g, t){ const { c, T } = g;
    g.dodaj(() => { c.save(); for(let i = 0; i < 4; i++){ const x = (i * .27 + .16) * g.W + .9 * T * sin(t * .23 + i * 2), w = T * (1.1 + .5 * sin(t * .31 + i)), a = .050 * (.5 + .5 * sin(t * .5 + i * 1.7)); const q = c.createLinearGradient(0, -2.6 * T, 0, 15 * T); q.addColorStop(0, "rgba(150,240,235,0)"); q.addColorStop(.2, `rgba(150,240,235,${a})`); q.addColorStop(1, "rgba(150,240,235,0)"); c.globalAlpha = 1; c.fillStyle = q; c.beginPath(); c.moveTo(x, -2.6 * T); c.lineTo(x + w, -2.6 * T); c.lineTo(x + w * 2.4 - 3.6 * T, 15 * T); c.lineTo(x - 3.6 * T, 15 * T); c.fill(); } c.restore(); });
    const b = (x, y, r, a) => { c.globalAlpha = a; const q = c.createRadialGradient(x - r * .3, y - r * .35, r * .05, x, y, r); q.addColorStop(0, "rgba(255,255,255,.75)"); q.addColorStop(.18, "rgba(210,250,250,.16)"); q.addColorStop(.72, "rgba(160,235,240,.10)"); q.addColorStop(.92, "rgba(205,255,255,.62)"); q.addColorStop(1, "rgba(205,255,255,0)"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); g.blask(x + r * .32, y + r * .38, r * .34, r * .26, "255,255,255", a * .5); };
    for(let i = 0; i < 16; i++){ const v = .10 + .07 * los(i + 5), u = t * v + los(i), q = mod(u, 1), k = Math.floor(u), l = los(i * 7 + k), hel = i < 10, x0 = hel ? PX + .85 + .3 * l : -PX - 1.9 + 1.6 * l, y0 = hel ? -PY + 1.1 : -PY - 1; const [X, Y] = g.p(x0 + (.18 + .5 * q) * sin(t * 2.1 + i * 1.9) + q * .5, y0 + q * (hel ? PY * 1.5 : PY * .9), 2); b(X, Y, T * (.09 + .20 * los(i + 2)) * (.6 + .6 * q), Math.min(1, q * 9, (1 - q) * 5)); } c.globalAlpha = 1; } },
  katana: { swiatlo: t => [migot(t * .55, 1), migot(t * .55, 7), Math.pow(.5 + .5 * sin(t * 1.1), 3)], efekt(g, t){ const { c, T } = g; for(const s of [-1, 1]){ const [x, y] = g.p(s * (PX + 1.75), PY - 1.95, .6); g.dodaj(() => g.blask(x, y, T * 2.5, T * 2.7, "255,150,60", .17 * migot(t * .55, s < 0 ? 1 : 7))); }
    { const f = mod(t * .2, 1) * 2.2 - .3; if(f < 1.1){ const L = g.poz ? 1.29 : 1, x = -7.4 + 15.2 * f, [X, Y] = g.p(x * L, -PY - .22 - (g.poz ? .005 : .010) * x * x, 1.7); if(x > -3.4 && x < 7.4) g.gwiazdka(X, Y, T * .55, .95 * sin(Math.PI * cl((x + 3.4) / 10.8)), "255,250,235"); } }
    const k = klon(); pada(g, 17, t, (i, q, l) => { const [X, Y] = g.p(-PX - 2.8 + 2 * (PX + 2.4) * l + 1.5 * sin(t * .7 + i * 2) + 2.2 * q, (PY + 2.4) * (1 - 2 * q)), s = T * (.30 + .28 * los(i + 3)); c.save(); c.globalAlpha = Math.min(1, q * 8, (1 - q) * 8); c.translate(X, Y); c.rotate(t * (.5 + los(i)) * (i % 2 ? 1 : -1) + i); c.scale(.35 + .65 * Math.abs(cos(t * (1.1 + los(i + 6)) + i)), 1); c.drawImage(k, -s, -s, 2 * s, 2 * s); c.restore(); }); c.globalAlpha = 1; } },
  mech: { swiatlo: t => [.70 + .30 * sin(t * 2.2), mod(t, 1.5) < .14 || (mod(t, 1.5) > .28 && mod(t, 1.5) < .42) ? 1 : .18], efekt(g, t){ const { T } = g, [x, y] = g.p(PX - .55, -PY + .35, 1.7); g.dodaj(() => { g.blask(x, y, T * 2.3, T * 2.3, "60,200,255", .22 + .10 * sin(t * 2.2)); const [a, b] = g.p(0, PY + .62, 1.3), s = sin(t * 1.3); g.blask(a, b, T * 1.2, T * 1.2, "80,215,255", .40); g.blask(a + s * T * .95, b, T * .55, T * .16, "170,240,255", .7); });
    for(const s of [-1, 1]) for(let i = 0; i < 7; i++){ const o = mod(t + (s > 0 ? 2.4 : 0), 4.8), f = o * .85 - i * .10; if(f <= 0 || f >= 1) continue; const [X, Y] = g.p(s * (PX + .7 + f * 1.8), 1 + f * 1.1 + .4 * (los(i) - .5), 1); g.blask(X, Y, T * (.25 + f * .85), T * (.22 + f * .7), "214,226,232", .26 * (1 - f)); } g.c.globalAlpha = 1; } },
  komputer: { swiatlo: t => { const f = t * .22; return [0, 1, 2].map(i => Math.max(0, 1 / 3 + 2 / 3 * cos(TAU * (f - i / 3)))); }, efekt(){} },
  astrolabium: { swiatlo: t => [.35 + .65 * (.5 + .5 * sin(t * .9)), 1], efekt(g, t){ const { T } = g; g.dodaj(() => { const [a, b] = g.p(PX - .75, -PY + 1.25, 2); g.blask(a, b, T * 2.6, T * 2.6, "255,180,80", .26 + .07 * sin(t * 1.7)); const [x, y] = g.p(-PX - .45, PY + .55, 1); g.blask(x, y, T * 2.5, T * 2.5, "150,185,255", .16 * (.5 + .5 * sin(t * .9))); });
    for(let i = 0; i < 16; i++){ const f = mod(t * (.22 + .12 * los(i)) + los(i + 4), 1); if(f > .5) continue; const b = i % 4, s = (los(i * 5 + 1) - .5) * 1.7, [X, Y] = g.p(b === 0 ? -PX + .42 : b === 1 ? PX - .42 : s * PX * .9, b < 2 ? s * PY * .9 : b === 2 ? PY - .5 : -PY + .4, .3); g.gwiazdka(X, Y, T * (.22 + .22 * los(i + 8)), sin(Math.PI * f * 2) * .95, "200,222,255"); }
    const o = mod(t, 6.5); if(o < .9){ const f = o / .9; g.dodaj(() => { for(let k = 0; k < 14; k++){ const q = f - k * .014, [X, Y] = g.p(PX - 8.6 + 11 * q, PY + 2.8 - 4.2 * q); g.blask(X, Y, T * .20 * (1 - k / 15), T * .20 * (1 - k / 15), "205,228,255", sin(Math.PI * f) * (1 - k / 14)); } }); } } }
};

/* obrazy jednej ramki w jednym wariancie: wczytane raz, wspólne dla wszystkich banerów */
const zestawy = new Map();
const obraz = async u => { const o = await fetch(u); if(!o.ok) throw new Error(u); return createImageBitmap(await o.blob()); };
function zestaw(id, w, kto){
  const k = `${id}-${w}`; let z = zestawy.get(k);
  if(!z){
    const o = OBRAZY[id], s = o.s[w === "p" ? "p" : "d"], u = n => `/img/ramki/${k}-${n}.webp`;
    z = { czeka: new Set(), gotowe: null }; zestawy.set(k, z);
    Promise.all([obraz(u(0)), Promise.all(Array.from({ length: o.g }, (_, i) => obraz(u(i + 1)))), Promise.all(s.map(async (q, i) => ({ ...q, i: await obraz(u("s" + i)) })))])
      .then(([pod, g, sek]) => { z.gotowe = { pod, g, sek }; z.czeka.forEach(r => r.rysuj()); z.czeka.clear(); }, () => zestawy.delete(k));
  }
  if(!z.gotowe) z.czeka.add(kto);
  return z.gotowe;
}
/* obraz pomniejszony raz do rozmiaru na ekranie, w połowach, żeby nie ząbkował; miejsce po ruchomych częściach wycięte */
function zmniejsz(i, w, h, pr, dziury){
  let a = i, aw = i.width, ah = i.height;
  while(aw > pr[2] * 2){ const n = document.createElement("canvas"); n.width = Math.ceil(aw / 2); n.height = Math.ceil(ah / 2); n.getContext("2d").drawImage(a, 0, 0, n.width, n.height); a = n; aw = n.width; ah = n.height; }
  const n = document.createElement("canvas"); n.width = w; n.height = h;
  const c = n.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(a, 0, 0, aw, ah, ...pr);
  for(const q of dziury) c.clearRect(...q);
  return n;
}

/** To, czego potrzebuje rysunek: płótno, wymiary banera w px, T, gęstość ekranu, pamięć tej ramki i element do odświeżenia po wczytaniu obrazów. */
export const geometria = (c, W, H, T, d, pamiec, kto) => ({ c, W, H, T, d, pamiec, kto });

function rysuj(id, { c, W, H, d, pamiec, kto }, t){
  const poz = W > H; [PX, PY] = poz ? POZIOM : PION;
  const Tx = W / (2 * PX), Ty = H / (2 * PY), D = zestaw(id, poz ? "p" : Tx * d <= 17 ? "m" : "d", kto), S = SCENY[id];
  if(!D) return;
  const k = c.canvas, zx = (k.width - W * d) / 2, zy = (k.height - H * d) / 2, X = x => zx + (x + PX) * Tx * d, Y = y => zy + (PY - y) * Ty * d;
  let m = pamiec.get("obrazy");
  if(!m){
    const sek = D.sek.map(s => { const x = Math.round(X(s.okno[0])), y = Math.round(Y(s.okno[3])); return { ...s, r: [x, y, Math.round(X(s.okno[2])) - x, Math.round(Y(s.okno[1])) - y] }; });
    const pr = [X(-PX - ZAPAS), Y(PY + ZAPAS), 2 * (PX + ZAPAS) * Tx * d, 2 * (PY + ZAPAS) * Ty * d], n = i => zmniejsz(i, k.width, k.height, pr, sek.map(s => s.r));
    m = { pod: n(D.pod), g: D.g.map(n), sek }; pamiec.set("obrazy", m);
  }
  const klatka = (s, rzad) => { const n = Math.floor(mod(t * s.na, s.klatki)), w = s.i.width / s.kol, h = s.i.height / (s.wr * s.rzedy); c.drawImage(s.i, (n % s.kol) * w, (Math.floor(n / s.kol) + rzad * s.wr) * h, w, h, ...s.r); };
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(m.pod, 0, 0); for(const s of m.sek) klatka(s, 0);
  c.globalCompositeOperation = "lighter";
  S.swiatlo(t).forEach((a, i) => { if(a < .01) return; c.globalAlpha = Math.min(1, a); c.drawImage(m.g[i], 0, 0); for(const s of m.sek) if(s.rzedy > 1) klatka(s, i + 1); });
  c.restore();
  c.save(); S.efekt(rysik(c, W, H, Tx, Ty, poz), t); c.restore();
}
export const DUZE = Object.fromEntries(Object.keys(SCENY).map(id => [id, (g, t) => rysuj(id, g, t)]));
