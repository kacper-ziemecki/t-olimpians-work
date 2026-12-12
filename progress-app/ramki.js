/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — ramki banera: same kolory, z motywem i animowane

   <tol-ramka ramka="dfs" kolor="#5a9e6c" liga="zloto"> rysuje na canvasie ramkę wokół swojego rodzica:
   grubość ramki = padding rodzica (.bn.z-ramka, .rm-prob w baner.css), więc działa w pionie i w poziomie.
   Rysunek jest w całości tutaj; w profilu i na karcie uczestnika zapisujemy tylko id ramki.

   Nowa ramka = wpis w RAMKI + funkcja w MOTYW o tym samym id (z „-ruch” = ta sama funkcja, tylko z ruchem).
   Funkcja dostaje g (geometria i pędzle niżej) i t (sekundy); bez ruchu t jest stałe.
   Czas jest wspólny dla wszystkich ramek, więc przerysowanie banera nie zaczyna animacji od nowa.
   ══════════════════════════════════════════════════════════════════ */

export const RAMKI = [
  { grupa: "Same kolory", lista: [
    { id: "", nazwa: "Cienka" },
    { id: "gruba", nazwa: "Gruba" },
    { id: "pasy", nazwa: "W pasy" }
  ] },
  { grupa: "Z motywem", lista: [
    { id: "medale", nazwa: "Medale" },
    { id: "kod", nazwa: "Kod hakera", kolor: "#55c878" },
    { id: "oi", nazwa: "Znaczki OI" },
    { id: "oij", nazwa: "Znaczki OIJ" },
    { id: "predator", nazwa: "Road to Predator" }
  ] },
  { grupa: "Animowane", lista: [
    { id: "medale-ruch", nazwa: "Wirujące medale" },
    { id: "klawiatura-ruch", nazwa: "Pisząca klawiatura" },
    { id: "graf-ruch", nazwa: "Rosnący graf" },
    { id: "dfs-ruch", nazwa: "DFS po drzewie" },
    { id: "kod-ruch", nazwa: "Płynący kod", kolor: "#55c878" },
    { id: "predator-ruch", nazwa: "Road to Predator" }
  ] }
];
const RAMKA = new Map(RAMKI.flatMap(g => g.lista).map(r => [r.id, r]));
export const ramkaOf = id => RAMKA.get(id) || null;

/* ─ kolory i drobne pomoce ─ */

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const jasny = (c, k) => mix(c, "#ffffff", k), ciemny = (c, k) => mix(c, "#0c0d0e", k);
const los = n => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const skok = x => { x = clamp(x); return 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };      // pojawienie się z lekkim odbiciem
const MONO = '"JetBrains Mono","Fira Code",ui-monospace,Consolas,monospace';
const TLO = "#1b1c1f", KOSC = "#e6e0d2";
const METAL = {
  zloto:  { l: "#f3e08c", t: "#d2b84f", w: "#98802c", b: "#5f4e17" },
  srebro: { l: "#f6f6f3", t: "#c6c8c8", w: "#888c8f", b: "#54585b" },
  braz:   { l: "#e2b68d", t: "#b5865d", w: "#7f583a", b: "#503521" }
};
const DROGA = [["braz", "#b08a64"], ["srebro", "#d0d0d0"], ["zloto", "#c9b752"], ["platyna", "#5eacb7"], ["master", "#afa1d8"], ["predator", "#d07f8c"]];

const obrazy = new Map();      // url → { img, ok, czeka: ramki do przerysowania }
function obraz(url, kto){
  let o = obrazy.get(url);
  if(!o){
    o = { img: new Image(), ok: false, czeka: new Set() };
    o.img.onload = () => { o.ok = true; o.czeka.forEach(x => x.rysuj()); o.czeka.clear(); };
    o.img.src = url;
    obrazy.set(url, o);
  }
  if(!o.ok) o.czeka.add(kto);
  return o.ok ? o.img : null;
}
const barwione = new Map();    // maska logo w danym kolorze
function maska(url, kolor, kto){
  const img = obraz(url, kto), k = url + kolor;
  if(!img) return null;
  if(!barwione.has(k)){
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = "source-in"; x.fillStyle = kolor; x.fillRect(0, 0, c.width, c.height);
    if(barwione.size > 40) barwione.clear();
    barwione.set(k, c);
  }
  return barwione.get(k);
}

/* ─ g: geometria ramki ─
   W×H = cały baner, T = grubość ramki, boki = linia środkowa od lewego górnego rogu zgodnie z zegarem. */
function geometria(c, W, H, T, a, liga, kto){
  const R = Math.min(W, H) * .06, Ri = W < H ? (W - 2 * T) * .044 : 10, h = T / 2;
  const boki = [
    { x: h, y: h, dx: 1, dy: 0, len: W - T }, { x: W - h, y: h, dx: 0, dy: 1, len: H - T },
    { x: W - h, y: H - h, dx: -1, dy: 0, len: W - T }, { x: h, y: H - h, dx: 0, dy: -1, len: H - T }
  ];
  const L = 2 * (W + H - 2 * T);
  const g = {
    c, W, H, T, a, liga, kto, boki, L, R,
    /* punkt na linii środkowej w odległości s od rogu; w = odsunięcie w poprzek (dodatnie = do środka banera) */
    pt(s, w = 0){
      s = ((s % L) + L) % L;
      for(const b of boki){ if(s <= b.len) return [b.x + b.dx * s - b.dy * w, b.y + b.dy * s + b.dx * w]; s -= b.len; }
      return [h, h];
    },
    pas(){ const p = new Path2D(); p.roundRect(0, 0, W, H, R); p.roundRect(T, T, W - 2 * T, H - 2 * T, Ri); return p; },
    /* ścięta bryła ramki: kolor, jasna górna krawędź, ciemny spód jak w klawiszu */
    tlo(kolor, wzor){
      const p = g.pas();
      c.save();
      c.clip(p, "evenodd");
      c.fillStyle = kolor; c.fillRect(0, 0, W, H);
      if(wzor) wzor();
      c.lineWidth = Math.max(1.5, T * .1);
      c.strokeStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.roundRect(0, c.lineWidth * .5, W, H * 2, R); c.stroke();
      c.strokeStyle = "rgba(0,0,0,.34)"; c.lineWidth *= 2.4; c.beginPath(); c.roundRect(-2 * T, -H, W + 4 * T, 2 * H, R); c.stroke();
      c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = Math.max(2, T * .16); c.beginPath(); c.roundRect(T, T, W - 2 * T, H - 2 * T, Ri); c.stroke();
      c.restore();
    },
    kolo(x, y, r, f){ c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); },
    linia(p, q, szer, f){ c.strokeStyle = f; c.lineWidth = szer; c.lineCap = "round"; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); },
    /* klawisz o środku (x, y); p = wciśnięcie 0–1 */
    klawisz(x, y, w, h, kolor, p = 0){
      const e = T * .13, r = Math.min(w, h) * .24, dy = e * p;
      c.fillStyle = "#0e0f10"; c.beginPath(); c.roundRect(x - w / 2 - 1, y - h / 2, w + 2, h + 1.5, r); c.fill();
      c.fillStyle = ciemny(kolor, .42); c.beginPath(); c.roundRect(x - w / 2, y - h / 2 + dy, w, h - dy, r); c.fill();
      c.fillStyle = kolor; c.beginPath(); c.roundRect(x - w / 2, y - h / 2 + dy, w, h - e, r); c.fill();
      c.fillStyle = jasny(kolor, .13); c.beginPath(); c.roundRect(x - w / 2 + w * .1, y - h / 2 + dy + h * .06, w * .8, h - e - h * .17, r * .8); c.fill();
      return y - h / 2 + dy + (h - e) * .48;      // środek wierzchu: tu trafia napis
    },
    napis(s, x, y, px, f, gr = 700){ c.font = `${gr} ${px}px ${MONO}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = f; c.fillText(s, x, y + px * .04); },
    /* n równych miejsc na boku i między rogami, bez samych rogów */
    miejsca(i, krok, min = 1){
      const b = boki[i], n = Math.max(min, Math.round(b.len / krok) - 1);
      return Array.from({ length: n }, (_, j) => { const s = b.len * (j + 1) / (n + 1); return [b.x + b.dx * s, b.y + b.dy * s]; });
    }
  };
  return g;
}

function gwiazda(c, x, y, r, f){
  c.fillStyle = f; c.beginPath();
  for(let i = 0; i < 10; i++){ const k = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .44 : r; c.lineTo(x + Math.cos(k) * q, y + Math.sin(k) * q); }
  c.closePath(); c.fill();
}
/* medal; obrot = kąt wirowania, polysk = położenie smugi światła 0–1 */
function medal(c, x, y, r, m, obrot = 0, polysk = -1){
  const k = Math.cos(obrot), s = Math.max(.1, Math.abs(k)), gr = Math.sin(obrot) * r * .2;
  c.save(); c.translate(x, y);
  c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(0, r * .16, r * s, r, 0, 0, 7); c.fill();
  c.fillStyle = m.b; c.beginPath(); c.ellipse(-gr, 0, r * s, r, 0, 0, 7); c.ellipse(-gr / 2, 0, r * s, r, 0, 0, 7); c.fill();
  c.scale(s, 1);
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = m.t; c.fill(); c.clip();
  c.fillStyle = m.l; c.beginPath(); c.arc(0, 0, r, 0, 7); c.arc(r * .1, r * .14, r * .97, 0, 7, true); c.fill();
  c.fillStyle = m.w; c.beginPath(); c.arc(0, 0, r * .74, 0, 7); c.fill();
  c.fillStyle = mix(m.t, m.w, .35); c.beginPath(); c.arc(0, r * .06, r * .7, 0, 7); c.fill();
  if(k > 0){ gwiazda(c, 0, r * .1, r * .52, m.b); gwiazda(c, 0, 0, r * .52, m.l); }
  else{ c.strokeStyle = m.l; c.lineWidth = r * .16; c.beginPath(); c.arc(0, 0, r * .36, 0, 7); c.stroke(); }
  if(polysk >= 0 && polysk <= 1){
    c.globalAlpha = .6; c.fillStyle = "#fffdf2"; c.rotate(.5);
    c.fillRect(-r * 1.9 + polysk * r * 3.6, -r * 2, r * .34, r * 4);
  }
  c.restore();
}
/* czteroramienny błysk */
function blysk(c, x, y, r, sila){
  if(sila <= 0) return;
  c.fillStyle = "#fffbe8"; c.globalAlpha = clamp(sila); c.beginPath();
  for(let i = 0; i < 8; i++){ const k = i * Math.PI / 4, q = i % 2 ? r * .16 : r; c.lineTo(x + Math.cos(k) * q, y + Math.sin(k) * q); }
  c.closePath(); c.fill(); c.globalAlpha = 1;
}

/* ─ motywy ─ */

const KOD = ["while(!AC) think();", "0xC0DEBA5E", "ssh root@t-olimpians", "dp[i][j]=min(dp[i-1][j],x)", "./brute < in.txt | diff - out", "mask |= 1LL<<k", "return dfs(v,u)+1;", "ios::sync_with_stdio(0)", "01001111 01001001 01001010", "ACCESS GRANTED", "push_back({w,u})", "100/100 OK"].join("  ");
const ZNAKI = "01{}<>;=+*#&|xXABCDEF789$%/\\[]";
const PISANIE = ["#include <bits/stdc++.h>", "int main() {", "sort(a, a + n);", "dfs(root);", "cout << wynik;", "T-OLIMPIANS"];
const RZAD = "QWERTYUIOPASDFGHJKLZXCVBNM<>{}()[];+=*#0123456789";

const MOTYW = {
  gruba(g){ g.tlo(g.a); },

  pasy(g){
    const { c, W, H, T } = g, k = T * .8;
    g.tlo(ciemny(g.a, .58), () => {
      c.fillStyle = g.a;
      for(let x = -H; x < W + k; x += 2 * k){ c.beginPath(); c.moveTo(x, H); c.lineTo(x + k, H); c.lineTo(x + k + H, 0); c.lineTo(x + H, 0); c.fill(); }
    });
  },

  medale(g, t, ruch){
    const { c, T, boki, a } = g;
    g.tlo(TLO, () => {      // wstążka, na której wiszą medale
      for(const [w, f] of [[.66, ciemny(a, .35)], [.44, a], [.12, KOSC]]){
        c.strokeStyle = f; c.lineWidth = T * w; c.strokeRect(T / 2, T / 2, g.W - T, g.H - T);
      }
    });
    const kolej = ["srebro", "braz", "zloto"];
    let n = 0;
    const smuga = nr => ruch ? (t * .9 - nr * .13) % 3.2 : .3;
    boki.forEach((b, i) => g.miejsca(i, T * 2).forEach(([x, y]) => { n++; medal(c, x, y, T * .47, METAL[kolej[n % 3]], ruch ? t * 1.7 - n * .42 : 0, smuga(n)); }));
    boki.forEach((b, i) => {
      medal(c, b.x, b.y, T * .72, METAL.zloto, ruch ? Math.sin(t * 1.3 + i * 1.6) * .75 : 0, smuga(i * 5));
      if(ruch){ const f = (t * .55 + i * .27) % 1; blysk(c, b.x + T * .4, b.y - T * .42, T * .55 * Math.sin(f * Math.PI), f < .5 ? 1 : 2 - 2 * f); }
    });
  },

  kod(g, t, ruch){
    const { c, W, H, T, a, boki } = g, zn = T * .43, szer = zn * .62, blady = ciemny(a, .5);
    g.tlo("#0d1210");
    c.save(); c.clip(g.pas(), "evenodd");
    c.font = `700 ${zn}px ${MONO}`; c.textBaseline = "middle"; c.textAlign = "left";
    // góra i dół: linijki kodu płynące w przeciwne strony
    [[0, .29, 1], [0, .73, -.6], [H - T, .29, -1], [H - T, .73, .6]].forEach(([y0, k, v], r) => {
      const dl = KOD.length * szer, x0 = -(((t * v * T * .9 + r * 211) % dl) + dl) % dl;
      c.fillStyle = r % 2 ? blady : a;
      const od = Math.floor(-x0 / szer), ile = Math.ceil(W / szer) + 2;
      for(let j = 0; j < ile; j++) c.fillText(KOD[(od + j) % KOD.length], x0 + (od + j) * szer, y0 + T * k);
    });
    // boki: deszcz znaków
    c.fillStyle = "#0d1210"; c.fillRect(0, T, T, H - 2 * T); c.fillRect(W - T, T, T, H - 2 * T);
    c.textAlign = "center";
    const wiersze = Math.ceil((H - 2 * T) / (zn * 1.06));
    for(let k = 0; k < 4; k++){
      const x = (k < 2 ? 0 : W - T) + T * (k % 2 ? .73 : .29), okres = wiersze * .62;
      for(let r = 0; r < wiersze; r++){
        const za = (((t * (5 + k * 1.3) + los(k + 5) * 50 - r) % okres) + okres) % okres, sila = 1 - za / okres;
        const nr = Math.floor(los(r * 31 + k * 977 + (ruch ? Math.floor(t * 2.5 + los(r + k * 50) * 9) : 0)) * ZNAKI.length);
        c.globalAlpha = .12 + .88 * sila * sila;
        c.fillStyle = za < 1 ? jasny(a, .75) : a;
        c.fillText(ZNAKI[nr], x, T + (r + .5) * zn * 1.06);
      }
    }
    c.restore();
    ["</>", "{ }", ruch && t % 1.1 > .55 ? ">" : ">_", "#!"].forEach((s, i) => {
      const b = boki[i], d = T * 1.12, y = g.klawisz(b.x, b.y, d, d, i === 2 ? a : "#26302a");
      g.napis(s === ">" ? "> " : s, b.x, y, T * .46, i === 2 ? "#0d1210" : a);
    });
  },

  oi: g => znaczki(g, "oi"),
  oij: g => znaczki(g, "oij"),

  /* od brązu w prawym dolnym rogu, dołem, lewym bokiem i górą do Predatora */
  predator(g, t, ruch){
    const { c, W, H, T, boki } = g, gdzie = DROGA.findIndex(d => d[0] === g.liga), B = W - T, C = H - T, S = B + C;
    const stacje = [S, S + B / 2, S + B, S + B + C / 2, 2 * S, 2 * S + B];      // odległości od lewego górnego rogu
    g.tlo(TLO);
    const odcinek = (od, doS, szer, f, kreski) => {
      c.strokeStyle = f; c.lineWidth = szer; c.lineCap = "butt"; c.lineJoin = "round";
      c.setLineDash(kreski || []); c.lineDashOffset = ruch ? -t * T * .9 : 0;
      c.beginPath(); c.moveTo(...g.pt(od));
      for(const r of [S + B, 2 * S]) if(r > od && r < doS) c.lineTo(...g.pt(r));
      c.lineTo(...(doS >= 2 * S + B ? [W - T / 2, T / 2] : g.pt(doS))); c.stroke(); c.setLineDash([]);
    };
    for(let i = 0; i < 5; i++){
      const zrobiony = i < gdzie, f = DROGA[i + 1][1];
      odcinek(stacje[i], stacje[i + 1], T * .6, "#0f1011");
      odcinek(stacje[i], stacje[i + 1], T * .46, zrobiony ? mix(DROGA[i][1], f, .5) : "#34373b");
      odcinek(stacje[i], stacje[i + 1], T * .07, zrobiony ? "#fff8e2" : "#6b6f75", [T * .34, T * .3]);
    }
    if(ruch){      // światła jadące od ligi ucznia w stronę Predatora
      const od = stacje[Math.max(0, gdzie)], dl = stacje[5] - od;
      if(dl > 0) for(let i = 0; i < 3; i++){
        const s = od + ((t * T * 3.2 + i * dl / 3) % dl);
        for(let j = 7; j >= 0; j--){ c.globalAlpha = .85 * (1 - j / 8); const q = s - j * T * .13; if(q > od) g.kolo(...g.pt(Math.min(q, 2 * S + B - .01)), T * (.17 - j * .012), jasny(DROGA[5][1], .55 - j * .06)); }
        c.globalAlpha = 1;
      }
    }
    // prawy bok: napis
    const b = boki[1], px = Math.min(T * .5, C * .62 / 16 / .74);
    c.save(); c.translate(b.x, T / 2 + C / 2 + T * .1); c.rotate(Math.PI / 2);
    c.font = `800 ${px}px ${MONO}`; c.textAlign = "center"; c.textBaseline = "middle";
    if("letterSpacing" in c) c.letterSpacing = px * .12 + "px";
    c.fillStyle = ruch ? mix(DROGA[5][1], "#ffffff", .25 + .25 * Math.sin(t * 2.4)) : DROGA[5][1];
    c.fillText("ROAD TO PREDATOR", 0, 0);
    c.restore();
    DROGA.forEach(([id], i) => {
      const [x, y] = i === 5 ? [W - T / 2, T / 2] : g.pt(stacje[i]), img = obraz(`/img/rangi/klawisz-${id}.svg`, g.kto);
      const d = T * (i === 5 ? 1.95 : 1.5) * (ruch && i === Math.max(0, gdzie) ? 1 + .07 * Math.sin(t * 3.4) : ruch && i === 5 ? 1 + .04 * Math.sin(t * 2.4) : 1);
      if(ruch && i === 5){
        const s = c.createRadialGradient(x, y, 0, x, y, T * 1.15);
        s.addColorStop(0, "rgba(226,92,110,.85)"); s.addColorStop(1, "rgba(226,92,110,0)");
        c.globalAlpha = .55 + .4 * Math.sin(t * 2.4); c.fillStyle = s; c.fillRect(x - T * 1.2, y - T * 1.2, T * 2.4, T * 2.4); c.globalAlpha = 1;
      }
      if(!img) return;
      if(i > gdzie && i < 5){ g.kolo(x, y, d * .42, TLO); c.globalAlpha = .5; }
      c.drawImage(img, x - d / 2, y - d / 2, d, d);
      c.globalAlpha = 1;
    });
  },

  klawiatura(g, t){
    const { c, T, W, H, a, boki } = g, K = [];
    g.tlo("#141517");
    // kolejne klawisze dookoła; środek dołu zajmuje ekran z pisanym tekstem
    boki.forEach((b, i) => {
      const n = Math.round(b.len / (T * .98)), d = b.len / n, ekran = i === 2 ? Math.max(1, Math.round(n * .2)) : -1;
      for(let j = 0; j < n; j++){
        if(ekran > 0 && j >= ekran && j <= n - ekran) continue;
        K.push({ x: b.x + b.dx * d * j, y: b.y + b.dy * d * j, w: (b.dx ? d : T) * .93, h: (b.dy ? d : T) * .93 });
      }
      if(ekran > 0) g.ekran = { x: W / 2, w: d * (n - 2 * ekran + 1) - T * .06 };
    });
    const znak = i => RZAD[i % RZAD.length];
    // który znak właśnie piszemy
    const czas = PISANIE.map(p => p.length * .13 + 1.5), suma = czas.reduce((x, y) => x + y, 0);
    let q = t % suma, f = 0;
    while(q >= czas[f]) q -= czas[f++];
    const tekst = PISANIE[f], ile = Math.min(tekst.length, Math.floor(q / .13) + 1);
    K.forEach((k, i) => {
      let p = 0;
      for(let j = Math.max(0, ile - 4); j < ile; j++){
        const z = tekst[j].toUpperCase();
        if(RZAD.indexOf(z) === i % RZAD.length) p = Math.max(p, 1 - (q - j * .13) / .42);
      }
      p = clamp(p);
      const baza = i % 11 === 4 ? "#d8d1c1" : i % 7 === 2 ? ciemny(a, .25) : "#3b3e43", kolor = mix(baza, a, p);
      if(p > .02){ c.globalAlpha = p * .5; c.fillStyle = a; c.beginPath(); c.roundRect(k.x - k.w * .62, k.y - k.h * .62, k.w * 1.24, k.h * 1.24, T * .3); c.fill(); c.globalAlpha = 1; }
      const y = g.klawisz(k.x, k.y, k.w, k.h, kolor, Math.min(1, p * 1.6));
      g.napis(znak(i), k.x, y, T * .42, p > .3 || baza === "#d8d1c1" ? "#1b1c1e" : "#d9d5ca");
    });
    const e = g.ekran, y = H - T / 2, px = Math.min(T * .5, e.w / 25 / .6);
    c.fillStyle = "#0b0f0d"; c.beginPath(); c.roundRect(e.x - e.w / 2, y - T * .43, e.w, T * .86, T * .2); c.fill();
    c.strokeStyle = ciemny(a, .4); c.lineWidth = 1; c.stroke();
    c.font = `700 ${px}px ${MONO}`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = a;
    const x = e.x - e.w / 2 + T * .25;
    c.fillText(tekst.slice(0, ile), x, y + px * .06);
    if(t % .9 < .55 || ile < tekst.length) c.fillRect(x + ile * px * .6 + 1, y - px * .5, px * .5, px);
  },

  /* graf rośnie od losowego wierzchołka w obie strony, na końcu przechodzi po nim fala BFS */
  graf(g, t){
    const { c, T, L, a, boki } = g, OKRES = 9, nr = Math.floor(t / OKRES), q = t - nr * OKRES;
    g.tlo("#16181a");
    const V = [];
    let s0 = 0;
    boki.forEach((b, i) => {
      const n = Math.max(2, Math.round(b.len / (T * .92)));
      for(let j = 0; j < n; j++){
        const z = nr * 1009 + V.length * 17, s = s0 + b.len * (j + (j ? (los(z) - .5) * .5 : 0)) / n;
        V.push({ s, bok: i, rog: !j, p: g.pt(s, j ? (j % 2 ? 1 : -1) * (.14 + los(z + 1) * .18) * T : 0), r: T * (j ? .13 + los(z + 2) * .07 : .24) });
      }
      s0 += b.len;
    });
    const n = V.length, st = Math.floor(los(nr + 3) * n), odl = i => { const d = Math.abs(i - st); return Math.min(d, n - d); };
    const czas = i => .25 + odl(i) / (n / 2) * 4, znika = clamp((OKRES - q) / .7), fala = (q - 5.2) / 2.6 * (n / 2 + 4);
    const kraw = [];
    V.forEach((v, i) => {
      kraw.push([i, (i + 1) % n]);
      const k = (i + 2) % n, w = V[(i + 1) % n];
      if(!w.rog && los(nr * 31 + i * 7) < .72) kraw.push([i, k]);
    });
    c.globalAlpha = znika;
    for(const [i, j] of kraw){
      const [u, w] = czas(i) <= czas(j) ? [i, j] : [j, i], k = clamp((q - czas(u) - .12) / .4);
      if(k <= 0) continue;
      const A = V[u].p, B = V[w].p, f = fala > Math.max(odl(u), odl(w)) ? a : "#6d7279";
      g.linia(A, [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], T * .075, f);
    }
    V.forEach((v, i) => {
      const k = skok((q - czas(i)) / .4), front = clamp(1 - Math.abs(fala - odl(i)) / 1.6);
      if(q < czas(i)) return;
      if(front) { c.globalAlpha = znika * front * .45; g.kolo(...v.p, v.r * 2.2, a); c.globalAlpha = znika; }
      g.kolo(...v.p, v.r * k + T * .05, "#0e0f10");
      g.kolo(...v.p, v.r * k, fala > odl(i) ? a : i === st ? jasny(a, .5) : KOSC);
    });
    c.globalAlpha = 1;
  },

  /* korzeń na środku góry, dwa poddrzewa schodzą bokami na dół; kolejność odwiedzania jak w prawdziwym DFS-ie */
  dfs(g, t){
    const { c, T, L, W, a } = g, V = [{ p: g.pt((W - T) / 2), r: T * .27 }], kroki = [];
    for(const str of [-1, 1]){
      const n = Math.floor((L / 2 - T * .7) / (T * 1.5));
      let ojciec = 0;
      const pien = [];
      for(let k = 1; k <= n; k++){
        const s = (W - T) / 2 + str * k * T * 1.5, bok = k % 2 ? 1 : -1, i = V.length;
        V.push({ p: g.pt(s, bok * T * .13), r: T * .18, o: ojciec });
        kroki.push([ojciec, i, .17]); pien.push([i, ojciec]);
        if(k < n) for(const [ds, dw] of k % 3 ? [[.62, -.3]] : [[.5, -.32], [.95, -.3]]){
          V.push({ p: g.pt(s + str * ds * T, bok * dw * T), r: T * .12, o: i });
          kroki.push([i, V.length - 1, .13], [V.length - 1, i, .09]);
        }
        ojciec = i;
      }
      pien.reverse().forEach(([i, o]) => kroki.push([i, o, .05]));
    }
    const suma = kroki.reduce((x, k) => x + k[2], 0), q = t % (suma + 2.2), byl = new Set([0]), krawedzie = new Set();
    let r = q, j = 0, glowa = V[0].p, aktywny = 0;
    for(; j < kroki.length; j++){
      const [u, w, d] = kroki[j], A = V[u].p, B = V[w].p;
      if(r < d){ const k = r / d; glowa = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; aktywny = u; break; }
      r -= d; aktywny = w; glowa = B;
      if(V[w].o === u){ byl.add(w); krawedzie.add(w); }
    }
    const koniec = clamp((q - suma - 1.5) / .7);      // po przejściu całości drzewo gaśnie
    const sciezka = new Set();
    for(let v = aktywny; v !== undefined; v = V[v].o) sciezka.add(v);
    const wizyta = mix(ciemny(a, .22), "#4b4f55", koniec);
    g.tlo("#16181a");
    V.forEach((v, i) => { if(i) g.linia(V[v.o].p, v.p, T * .085, krawedzie.has(i) ? (sciezka.has(i) && j < kroki.length ? jasny(a, .45) : wizyta) : "#4b4f55"); });
    if(j < kroki.length) g.linia(V[kroki[j][0]].p, glowa, T * .1, jasny(a, .45));
    V.forEach((v, i) => {
      g.kolo(...v.p, v.r + T * .05, "#0e0f10");
      g.kolo(...v.p, v.r, !byl.has(i) ? "#63686f" : sciezka.has(i) && j < kroki.length ? jasny(a, .45) : mix(a, "#63686f", koniec));
    });
    if(j < kroki.length){ c.globalAlpha = .35; g.kolo(...glowa, T * .36, "#ffffff"); c.globalAlpha = 1; g.kolo(...glowa, T * .17, "#ffffff"); }
  }
};

function znaczki(g, id){
  const { c, T, a, boki } = g, url = `/img/logos/wyniki/${id}-maska.png`;
  const logo = (x, y, d, f) => { const m = maska(url, f, g.kto); if(m) c.drawImage(m, x - d / 2, y - d / 2, d, d); };
  g.tlo(mix(TLO, a, .1));
  boki.forEach((b, i) => g.miejsca(i, T * 1.12, 3).forEach(([x, y], j) => {
    if(j % 2) logo(x, y, T * .74, a);
    else{ const k = g.klawisz(x, y, T * .84, T * .84, "#3a3d42"); logo(x, k, T * .6, KOSC); }
  }));
  boki.forEach(b => { const d = T * 1.3, y = g.klawisz(b.x, b.y, d, d, a); logo(b.x, y, d * .76, "#17181a"); });
}

/* ─ element ─ */

const FPS = 30, T0 = 4.1;      // T0 = chwila, którą pokazuje ramka bez ruchu
const bezRuchu = matchMedia("(prefers-reduced-motion: reduce)");
const zywe = new Set();
let petla = 0;
/* w jednej klatce ekranu rysujemy najwyżej dwie ramki (najdłużej czekające), żeby okno z wieloma ramkami nie szarpało */
function tik(teraz){
  petla = zywe.size ? requestAnimationFrame(tik) : 0;
  [...zywe].filter(r => teraz - (r.kiedy || 0) >= 1000 / FPS - 2).sort((x, y) => (x.kiedy || 0) - (y.kiedy || 0)).slice(0, 2)
    .forEach(r => { r.kiedy = teraz; r.rysuj(teraz / 1000); });
}

class TolRamka extends HTMLElement {
  static observedAttributes = ["kolor", "liga"];
  attributeChangedCallback(){ if(this.canvas) this.rysuj(); }
  connectedCallback(){
    this.canvas = this.canvas || this.appendChild(document.createElement("canvas"));
    this.setAttribute("aria-hidden", "true");
    this.ro = new ResizeObserver(() => this.rysuj());
    this.ro.observe(this);
    if(/-ruch$/.test(this.getAttribute("ramka")) && !bezRuchu.matches){
      this.io = new IntersectionObserver(w => {
        if(w[w.length - 1].isIntersecting) zywe.add(this); else zywe.delete(this);
        if(zywe.size && !petla) petla = requestAnimationFrame(tik);
      });
      this.io.observe(this);
    }else document.fonts.ready.then(() => this.rysuj());
    this.rysuj();
  }
  disconnectedCallback(){ zywe.delete(this); this.ro.disconnect(); if(this.io) this.io.disconnect(); this.io = null; }
  rysuj(t = performance.now() / 1000){
    const o = this.parentElement, id = this.getAttribute("ramka") || "", motyw = MOTYW[id.replace(/-ruch$/, "")];
    if(!o || !this.isConnected || !motyw) return;
    const W = o.offsetWidth, H = o.offsetHeight, T = parseFloat(getComputedStyle(o).paddingLeft);
    if(!W || !H || !T) return;
    const z = Math.ceil(T * .6), d = Math.min(2, devicePixelRatio || 1), k = this.canvas, w = Math.round((W + 2 * z) * d), h = Math.round((H + 2 * z) * d);
    if(k.width !== w || k.height !== h){ k.width = w; k.height = h; k.style.cssText = `left:${-z}px;top:${-z}px;width:${W + 2 * z}px;height:${H + 2 * z}px`; }
    const c = k.getContext("2d"), ruch = id.endsWith("-ruch") && !bezRuchu.matches;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, W + 2 * z, H + 2 * z);
    c.translate(z, z);
    const a = this.getAttribute("kolor");
    motyw(geometria(c, W, H, T, /^#[0-9a-f]{6}$/i.test(a) ? a : "#5a9e6c", this.getAttribute("liga") || "", this), ruch ? t : T0, ruch);
  }
}
customElements.define("tol-ramka", TolRamka);

/** Ramka do wstawienia jako ostatnie dziecko elementu z paddingiem; "" = cienka linia, którą rysuje sam CSS. */
export const ramkaHTML = (id, kolor, liga) => id ? `<tol-ramka ramka="${id}" kolor="${kolor}" liga="${liga || ""}"></tol-ramka>` : "";
