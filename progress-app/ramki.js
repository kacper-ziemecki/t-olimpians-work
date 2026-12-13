/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — ramki banera: same kolory, z motywem i animowane

   <tol-ramka ramka="dfs" kolor="#5a9e6c"> rysuje na canvasie ramkę wokół swojego rodzica:
   grubość ramki = padding rodzica (.bn.z-ramka, .rm-prob w baner.css), więc działa w pionie i w poziomie.
   Rysunek jest w całości tutaj; w profilu i na karcie uczestnika zapisujemy tylko id ramki.

   Nowa ramka = wpis w RAMKI + funkcja w MOTYW o tym samym id (z „-ruch” = ta sama funkcja, tylko z ruchem).
   Grupa z duza: true to ramki z ozdobami poza banerem; ich rysunki są w ramki-duze.js, a tych z obraz: true
   w ramki-3d.js (gotowe obrazy z img/ramki/). Oba pliki dogrywamy, gdy są potrzebne.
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
    { id: "kod", nazwa: "Kod hakera", kolor: "#55c878" },
    { id: "oi", nazwa: "Znaczki OI" },
    { id: "oij", nazwa: "Znaczki OIJ" }
  ] },
  { grupa: "Animowane", lista: [
    { id: "klawiatura-ruch", nazwa: "Pisząca klawiatura" },
    { id: "graf-ruch", nazwa: "Rosnący graf" },
    { id: "dfs-ruch", nazwa: "DFS po drzewie" },
    { id: "kod-ruch", nazwa: "Płynący kod", kolor: "#55c878" }
  ] },
  { grupa: "Duże animowane", duza: true, lista: [
    { id: "smok-ruch", nazwa: "Czerwony smok", kolor: "#e2b04a" },
    { id: "burza-ruch", nazwa: "Burza", kolor: "#4cc9c0" },
    { id: "sztorm-ruch", nazwa: "Sztorm", kolor: "#d8b377" },
    { id: "orbita-ruch", nazwa: "Kosmos", kolor: "#a48be6" },
    { id: "oczy-ruch", nazwa: "Strażnicy", kolor: "#a874c9" },
    { id: "wisnia-ruch", nazwa: "Kwitnąca wiśnia", kolor: "#ee8db0" },
    { id: "miasto-ruch", nazwa: "Neonowe miasto", kolor: "#3fd8e8" },
    { id: "skarbiec-ruch", nazwa: "Skarbiec", kolor: "#e8b83e" },
    { id: "waz-ruch", nazwa: "Wąż", kolor: "#7be04f" },
    { id: "kot-ruch", nazwa: "Koty", kolor: "#ff8fa8" },
    { id: "equalizer-ruch", nazwa: "Equalizer", kolor: "#57c7ff" }
  ] },
  { grupa: "Realistyczne", duza: true, obraz: true, lista: [
    { id: "wiking-ruch", nazwa: "Wikingowie", kolor: "#d9a648" },
    { id: "wrak-ruch", nazwa: "Wrak", kolor: "#45b8aa" },
    { id: "katana-ruch", nazwa: "Brama torii", kolor: "#e8523c" },
    { id: "mech-ruch", nazwa: "Mech", kolor: "#ff9540" },
    { id: "komputer-ruch", nazwa: "Komputer", kolor: "#4fd69a" },
    { id: "astrolabium-ruch", nazwa: "Astrolabium", kolor: "#e3b75a" }
  ] }
];
const RAMKA = new Map(RAMKI.flatMap(g => g.lista.map(r => [r.id, { ...r, duza: !!g.duza, obraz: !!g.obraz }])));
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
function geometria(c, W, H, T, a, kto){
  const R = Math.min(W, H) * .06, Ri = W < H ? (W - 2 * T) * .044 : 10, h = T / 2;
  const boki = [
    { x: h, y: h, dx: 1, dy: 0, len: W - T }, { x: W - h, y: h, dx: 0, dy: 1, len: H - T },
    { x: W - h, y: H - h, dx: -1, dy: 0, len: W - T }, { x: h, y: H - h, dx: 0, dy: -1, len: H - T }
  ];
  const L = 2 * (W + H - 2 * T);
  const g = {
    c, W, H, T, a, kto, boki, L, R,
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
/* duże ramki: moduł (rysowane albo z obrazów) dogrywamy przy pierwszej takiej ramce na stronie */
const DUZE = {}, dogrywane = {};
const plikDuzej = r => r.obraz ? "ramki-3d" : "ramki-duze";
const wczytajDuze = plik => dogrywane[plik] ||= import(`/progress-app/${plik}.js`).then(m => { DUZE[plik] = m; }, () => { dogrywane[plik] = null; });
/* w jednej klatce ekranu rysujemy tyle ramek (najdłużej czekające pierwsze), ile zmieści się w 4 ms, żeby okno z wieloma ramkami nie szarpało */
function tik(teraz){
  petla = zywe.size ? requestAnimationFrame(tik) : 0;
  const od = performance.now();
  for(const r of [...zywe].filter(r => teraz - (r.kiedy || 0) >= 1000 / FPS - 2).sort((x, y) => (x.kiedy || 0) - (y.kiedy || 0))){
    r.kiedy = teraz; r.rysuj(teraz / 1000);
    if(performance.now() - od > 4) break;
  }
}

class TolRamka extends HTMLElement {
  static observedAttributes = ["kolor"];
  attributeChangedCallback(){ if(this.canvas) this.rysuj(); }
  connectedCallback(){
    this.canvas = this.canvas || this.appendChild(document.createElement("canvas"));
    const r = ramkaOf(this.getAttribute("ramka"));
    if(r && r.duza && !DUZE[plikDuzej(r)]) wczytajDuze(plikDuzej(r)).then(() => { if(this.isConnected) this.rysuj(); });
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
    const o = this.parentElement, id = this.getAttribute("ramka") || "", nazwa = id.replace(/-ruch$/, ""), r = ramkaOf(id) || {}, duza = r.duza, duze = duza && DUZE[plikDuzej(r)];
    const motyw = duza ? duze && duze.DUZE[nazwa] : MOTYW[nazwa];
    if(!o || !this.isConnected || !motyw) return;
    const W = o.offsetWidth, H = o.offsetHeight, T = parseFloat(getComputedStyle(o).paddingLeft);
    if(!W || !H || !T) return;
    const z = Math.ceil(T * (duza ? duze.ZAPAS : .6)), d = Math.min(2, devicePixelRatio || 1), k = this.canvas, w = Math.round((W + 2 * z) * d), h = Math.round((H + 2 * z) * d);
    if(k.width !== w || k.height !== h){ this.warstwy = new Map(); k.width = w; k.height = h; k.style.cssText = `left:${-z}px;top:${-z}px;width:${W + 2 * z}px;height:${H + 2 * z}px`; }
    const c = k.getContext("2d"), ruch = id.endsWith("-ruch") && !bezRuchu.matches;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, W + 2 * z, H + 2 * z);
    c.translate(z, z);
    const a = this.getAttribute("kolor");
    if(duza) return motyw(duze.geometria(c, W, H, T, d, this.warstwy, this), ruch ? t : T0);
    motyw(geometria(c, W, H, T, /^#[0-9a-f]{6}$/i.test(a) ? a : "#5a9e6c", this), ruch ? t : T0, ruch);
  }
}
customElements.define("tol-ramka", TolRamka);

/** Ramka do wstawienia jako ostatnie dziecko elementu z paddingiem; "" = cienka linia, którą rysuje sam CSS. */
export const ramkaHTML = (id, kolor) => id ? `<tol-ramka ramka="${id}" kolor="${kolor}"></tol-ramka>` : "";
