/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — robi liga/przyklady/<id zadania>.json: wejścia i wyjścia testów przykładowych wszystkich zadań OI i OIJ ze Szkopuła
   (układ pliku opisuje liga/testy.js)

     node liga/przyklady-zbuduj.mjs <folder na pobrane pliki>        z głównego folderu strony; za drugim razem pobiera tylko to, czego brakuje

   1. treści (PDF albo HTML) i paczki z testami ze Szkopuła   2. tekst z PDF-ów z położeniem słów: pdf.js w Chromie, tak jak w tresc.js
   3. przykłady z treści, a gdzie jest paczka, tam testy z paczki. Na końcu wypisuje, gdzie przykład z treści różni się od paczki
      (zwykle to inna dobra odpowiedź) i w których zadaniach nic nie znalazł (interaktywne, z biblioteką, przykład na rysunku).
   ══════════════════════════════════════════════════════════════════ */

import fs from "node:fs"; import http from "node:http"; import zlib from "node:zlib"; import { spawn } from "node:child_process";
const S = process.argv[2], W0 = process.cwd(), ZAP = W0 + "/liga/przyklady", CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
if(!S) throw new Error("Podaj folder na pobrane pliki.");
for(const d of ["tresci", "tekst", "paczki"]) fs.mkdirSync(S + "/" + d, { recursive: true });
const spij = ms => new Promise(r => setTimeout(r, ms));

/* ─ 1. pobieranie ─ */
{
const W = W0, T = S + "/tresci/", B = "https://szkopul.edu.pl/problemset/problem/", m = new Map();
const zbierz = (x, z) => { if(Array.isArray(x)) x.forEach(y => zbierz(y, z)); else if(x && typeof x === "object"){ const u = /szkopul\.edu\.pl\/problemset\/problem\/([^/]+)/.exec(x.url || ""); if(u) m.set(u[1], { id: u[1], z, kod: x.code, rok: x.year, etap: x.stage, nazwa: x.name }); else Object.values(x).forEach(y => zbierz(y, z)); } };
for(const [f, z] of [["zadania-oi.json", "OI"], ["zadania-oij.json", "OIJ"]]) zbierz(JSON.parse(fs.readFileSync(W + "/" + f, "utf8")), z);
fs.writeFileSync(S + "/zadania.json", JSON.stringify([...m.values()])); console.log("zadań:", m.size);
const kol = [...m.keys()].filter(id => !fs.existsSync(T + id + ".pliki.json")), zle = []; let n = 0;
const wez = async u => { for(let i = 0; ; i++) try{ const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if(r.status >= 500) throw new Error(r.status); return r; }catch(e){ if(i > 2) throw e; await new Promise(r => setTimeout(r, 1500)); } };
await Promise.all(Array.from({ length: 6 }, async () => { while(kol.length){ const id = kol.shift(); try{
  const p = await wez(B + id + "/statement/");
  if(p.ok && (p.headers.get("Content-Type") || "").startsWith("application/pdf")) fs.writeFileSync(T + id + ".pdf", Buffer.from(await p.arrayBuffer()));
  else fs.writeFileSync(T + id + ".html", await (await wez(B + id + "/site/?key=statement")).text());
  const t = await (await wez(B + id + "/site/?key=files")).text();
  fs.writeFileSync(T + id + ".pliki.json", JSON.stringify([...t.matchAll(/<a[^>]*href="([^"]*\/attachment\/\d+\/)"[^>]*>([\s\S]*?)<\/a>/g)].map(x => ({ url: x[1], nazwa: x[2].replace(/<[^>]*>/g, "").trim() }))));
  if(++n % 200 === 0) console.log(n);
}catch(e){ zle.push(id + " " + e.message); } } }));
console.log("gotowe", n, "błędy", zle.length, zle.slice(0, 5).join("; "));
}
{
const T = S + "/tresci/"; let n = 0, b = 0, zle = [];
const l = fs.readdirSync(T).filter(f => f.endsWith(".pliki.json")).flatMap(f => JSON.parse(fs.readFileSync(T + f)).map((p, i) => ({ id: f.slice(0, -11), i, ...p })));
fs.writeFileSync(S + "/paczki.json", JSON.stringify(l)); console.log("załączników", l.length, [...new Set(l.map(x => x.nazwa.replace(/_[A-Za-z0-9]{7}(?=\.)/, "").replace(/^[a-z]{3,4}/, "")))].slice(0, 60).join(" "));
const k = l.filter(x => /\.(zip|tar\.gz|tgz)$/i.test(x.nazwa));
await Promise.all([1, 2, 3, 4].map(async () => { while(k.length){ const p = k.shift(), f = `${S}/paczki/${p.id}.${p.i}${/zip$/i.test(p.nazwa) ? ".zip" : ".tgz"}`; if(fs.existsSync(f)) continue; try{ const r = await fetch("https://szkopul.edu.pl" + p.url, { signal: AbortSignal.timeout(40000) }); if(!r.ok) throw new Error(r.status); const d = Buffer.from(await r.arrayBuffer()); fs.writeFileSync(f, d); n++; b += d.length; }catch(e){ zle.push(p.nazwa + " " + e.message); } } }));
console.log("pobrane", n, (b / 1e6).toFixed(0) + " MB", "błędy", zle.join("; "));
}

/* ─ 2. tekst z PDF-ów ─ */
{
const T = S + "/tresci/", D = S + "/tekst/";
const kol = fs.readdirSync(T).filter(f => f.endsWith(".pdf") && !fs.existsSync(D + f.replace(".pdf", ".json"))).map(f => f.slice(0, -4)); let n = 0, zle = [];
const STR = `<!doctype html><meta charset=utf-8><script type=module>
const PJ="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/";const P=await import(PJ+"pdf.min.mjs");P.GlobalWorkerOptions.workerSrc=PJ+"pdf.worker.min.mjs";
const w=new P.PDFWorker();for(;;){const id=await(await fetch("/nast")).text();if(!id)break;try{
const pdf=await P.getDocument({url:"/p/"+id,worker:w,isEvalSupported:false,cMapUrl:PJ.replace("legacy/build/","cmaps/"),cMapPacked:true,standardFontDataUrl:PJ.replace("legacy/build/","standard_fonts/")}).promise,o=[];
for(let i=1;i<=pdf.numPages;i++){const s=await pdf.getPage(i),v=s.getViewport({scale:1}),t=await s.getTextContent();o.push(t.items.filter(x=>x.str).map(x=>[+x.transform[4].toFixed(1),+(v.height-x.transform[5]).toFixed(1),+x.width.toFixed(1),+Math.abs(x.transform[3]).toFixed(1),(t.styles[x.fontName]||{}).fontFamily+"|"+x.fontName,x.str]))}
await fetch("/z/"+id,{method:"POST",body:JSON.stringify(o)});pdf.destroy()}catch(e){await fetch("/b/"+id,{method:"POST",body:String(e)})}}
window.koniec=1</script>`;
const sv = http.createServer(async (q, r) => { const [, a, id] = q.url.split("/"), cialo = () => new Promise(ok => { const b = []; q.on("data", d => b.push(d)).on("end", () => ok(Buffer.concat(b))); });
  if(a === "nast") return r.end(kol.shift() || ""); if(a === "p") return r.end(fs.readFileSync(T + id + ".pdf"));
  if(a === "z"){ fs.writeFileSync(D + id + ".json", await cialo()); n++; return r.end(); } if(a === "b"){ zle.push(id + " " + await cialo()); return r.end(); }
  r.setHeader("Content-Type", "text/html"); r.end(STR); });
await new Promise(ok => sv.listen(8431, "127.0.0.1", ok));
if(kol.length){
  const okna = [1, 2, 3, 4].map(i => spawn(CHROME, ["--headless=new", "--user-data-dir=" + S + "/chrome" + i, "--no-first-run", "--remote-debugging-port=" + (9560 + i), "http://127.0.0.1:8431/"], { stdio: "ignore" })), ile = kol.length;
  for(const od = Date.now(); n + zle.length < ile && Date.now() - od < 300000;) await spij(300);
  okna.forEach(p => p.kill());
}
console.log("teksty", n, "błędy", zle.length, zle.slice(0, 3)); sv.close();
}

/* ─ 3. przykłady ─ */
const wczytaj = (S, id) => JSON.parse(fs.readFileSync(S + "/tekst/" + id + ".json", "utf8"));
/** strona → wiersze [{ y, el: [[x, y, w, h, font, s]] }] */
function wiersze(str){ const w = []; for(const e of [...str].filter(e => e[5].trim()).sort((a, b) => a[1] - b[1] || a[0] - b[0])){ const o = w.at(-1); if(o && Math.abs(o.y - e[1]) < 2.6) o.el.push(e); else w.push({ y: e[1], el: [e] }); } w.forEach(l => l.el.sort((a, b) => a[0] - b[0])); return w; }
const napis = l => l.el.reduce((s, e, i) => { const p = l.el[i - 1]; return s + (p && e[0] - p[0] - p[2] > 14 ? "   ⟶   " : p && e[0] - p[0] - p[2] > 1.2 ? " " : "") + e[5]; }, "");
const Z = JSON.parse(fs.readFileSync(S + "/zadania.json", "utf8")), PACZKI = JSON.parse(fs.readFileSync(S + "/paczki.json", "utf8"));
const norma = s => s.replace(/\r/g, "").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/^\n+|\n+$/g, "");
/* ─ HTML: pary <pre> ─ */
const ENC = { lt: "<", gt: ">", amp: "&", quot: '"', nbsp: " ", minus: "-" }, enc = s => s.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&(\w+);/g, (m, n) => ENC[n] ?? m);
function zHtml(id){
  const t = fs.readFileSync(S + "/tresci/" + id + ".html", "utf8"), a = t.indexOf('class="nav-content"'), c = t.slice(a, t.indexOf('class="footer-content"', a)), p = [];
  let we = null, k = 0;
  for(const m of c.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/gi)){
    const przed = enc(c.slice(k, m.index)).replace(/\s+/g, " ").trim().slice(-90); k = m.index + m[0].length;
    if(/(wynik\w*|odpowied\w*|wyj\S*ci\w*)[^.]{0,45}:?$/i.test(przed) && we !== null){ p.push([we, norma(enc(m[1]))]); we = null; }
    else if(/(dan\w+|wej\S*ci\w*|pliku? \S+)[^.]{0,45}:?$/i.test(przed)) we = norma(enc(m[1])); else we = null;
  }
  return { p };
}
/* ─ PDF ─ */
const STOPKA = /Olimpiad[ay] Informatyczn|Olimpiada .{0,3}nansowana|w ramach zadania publicznego|oij?\.edu\.pl|i turniejów w latach|v\. ?\d\.\d|Sfinansowano ze|Edukacji Narodowej/;
const rowne = (a, b) => a[4].split("|")[1] === b;
/** Wiersze elementów o foncie f → tekst; odstępy odtwarzamy z położenia, bo to krój o stałej szerokości. */
function tekst(l, f, x0){
  const e = l.flatMap(w => w.el).filter(e => rowne(e, f) && e[5].trim().length > 1), sz = e.length ? e.map(e => e[2] / e[5].length).sort((a, b) => a - b)[e.length >> 1] : 5.2, dy = [];
  const out = []; let y = null;
  for(const w of l){
    const el = w.el.filter(e => rowne(e, f)); if(!el.length) continue;
    if(y !== null){ const d = w.y - y; if(d > 0) dy.push(d); out.push(d); } y = w.y;
    let s = ""; for(const q of el){ const kol = Math.round((q[0] - x0) / sz); s = kol > s.length ? s.padEnd(kol) : s; s += q[5]; } out.push(s);
  }
  const m = dy.length ? Math.min(...dy) : 0;
  return norma(out.map(o => typeof o === "number" ? (m && o > 1.75 * m && o < 2.4 * m ? "\n\n" : "\n") : o).join("")).replace(/[−–]/g, "-").replace(/[’‘]/g, "'").replace(/[”“]/g, '"');
}
function zPdf(id){
  const str = wczytaj(S, id), W = str.flatMap((s, i) => wiersze(s).filter(w => !STOPKA.test(napis(w)) && w.y < 800).map(w => ({ ...w, y: w.y + i * 10000 }))), p = [], n = {};
  const WE = /^\s*(Wej\S{1,3}cie dla testu (\S+?):?|(Dla|natomiast dla|zaś dla|a dla)\b.{0,12}\bdanych( wej\S*)?( \S+)?:?)\s*$/i, WY = /^\s*(Wyj\S{1,3}cie dla testu (\S+?):?|.{0,25}(wynikiem|odpowied\S+|wynik|odpowiedzi\S*)\b.{0,25}:?)\s*$/i;
  const same = (w, re) => { const g = []; for(const e of w.el){ const q = g.at(-1); if(q && e[0] - q.k < 14){ q.s += e[5]; q.k = e[0] + e[2]; } else g.push({ x: e[0], k: e[0] + e[2], s: e[5], f: e[4].split("|")[1] }); } return g.length && g.every(q => re.test(q.s.trim())) ? g : null; };
  for(let i = 0; i < W.length; i++){
    const kol = same(W[i], /^Wej\S{1,3}cie:$/);
    if(kol && W[i + 1]){
      const f = W[i + 1].el[0][4].split("|")[1]; let j = i + 1; while(j < W.length && !same(W[j], /^Wyj\S{1,3}cie:$/) && W[j].el.some(e => rowne(e, f))) j++;
      if(!W[j] || !same(W[j], /^Wyj\S{1,3}cie:$/)) continue; let m = j + 1; while(m < W.length && W[m].el.every(e => rowne(e, f)) && W[m].y - W[m - 1].y < 40) m++;
      const cz = (a, b, c) => { const l = W.slice(a, b).map(l => ({ ...l, el: l.el.filter(e => e[0] >= kol[c].x - 4 && (c + 1 === kol.length || e[0] < kol[c + 1].x - 4)) })); return tekst(l, f, kol[c].x); };
      for(let c = 0; c < kol.length; c++){ const a = cz(i + 1, j, c), b = cz(j + 1, m, c); if(a && b){ p.push([a, b]); n[p.length === 1 ? "0" : "0" + String.fromCharCode(96 + p.length)] = [a, b]; } }
      i = m - 1; continue;
    }
    const pol = []; for(const e of W[i].el){ const o = pol.at(-1), q = o && o.at(-1); if(q && e[0] - q[0] - q[2] < 14) o.push(e); else pol.push([e]); }
    const gr = pol.map(g => ({ x: g[0][0], f: g[0][4].split("|")[1], s: napis({ el: g }).trim() })), we = gr.find(g => WE.test(g.s)); if(!we) continue;
    let wy = gr.find(g => g !== we && WY.test(g.s)), iw = i; const etyk = we.f;
    /* do końca przykładu: następna etykieta albo zwykły tekst */
    const koniec = (od, f) => { let j = od; for(; j < W.length; j++){ const l = W[j], ma = l.el.some(e => rowne(e, f)); if(ma && !l.el.some(e => rowne(e, etyk) && (wy || e[0] < 250) && /[a-ząćęłńóśźż]{3}/i.test(e[5]))) continue; if(!ma && !wy && l.el[0][0] > 250) continue; if(!ma && l.el[0][0] > 90 && !/[a-ząćęłńóśźż]{4}/i.test(napis(l))) continue; break; } return j; };
    if(!W[i + 1]) continue;
    const f = [...W[i + 1].el].filter(e => !rowne(e, etyk) && (!wy || e[0] < wy.x - 4))[0]?.[4].split("|")[1]; if(!f) continue;
    let kon = koniec(i + 1, f), a, b;
    if(wy){ const x0 = Math.min(...W.slice(i + 1, kon).flatMap(l => l.el).filter(e => rowne(e, f) && e[0] < wy.x - 4).map(e => e[0])); const cz = g => W.slice(i + 1, kon).map(l => ({ ...l, el: l.el.filter(g) }));
      a = tekst(cz(e => e[0] < wy.x - 4), f, x0); b = tekst(cz(e => e[0] >= wy.x - 4), f, Math.min(...cz(e => e[0] >= wy.x - 4).flatMap(l => l.el).filter(e => rowne(e, f)).map(e => e[0]))); }
    else{ const g = W[kon]; if(!g || !WY.test(napis(g))) continue; const k2 = koniec(kon + 1, f), x = l => Math.min(...l.flatMap(l => l.el).filter(e => rowne(e, f)).map(e => e[0]));
      a = tekst(W.slice(i + 1, kon), f, x(W.slice(i + 1, kon))); b = tekst(W.slice(kon + 1, k2), f, x(W.slice(kon + 1, k2))); kon = k2; }
    if(!a) continue;
    const naz = /testu (\S+?):?\s*$/.exec(we.s); if(naz) n[(/(\d+[a-z]*)$/.exec(naz[1]) || [0, naz[1]])[1]] = [a, b]; p.push([a, b]); i = kon - 1;
  }
  if(!p.length){
    const lewe = W.map(w => ({ ...w, el: w.el.filter(e => e[0] < 250) })).filter(w => w.el.length), i = lewe.findIndex(w => /^\s*Dla danych wej\S*:/.test(napis(w))), j = lewe.findIndex((w, k) => k > i && /^\s*popraw\S+ (wynik|odpowied)/.test(napis(w)));
    if(i >= 0 && j > i + 1){ const f = lewe[i + 1].el[0][4].split("|")[1]; let m = j + 1; while(m < lewe.length && lewe[m].el.every(e => rowne(e, f))) m++;
      const a = tekst(lewe.slice(i + 1, j), f, lewe[i + 1].el[0][0]), b = m > j + 1 ? tekst(lewe.slice(j + 1, m), f, lewe[j + 1].el[0][0]) : ""; if(a && b) p.push([a, b]); }
  }
  return { p, n };
}
/* ─ paczki ─ */
function pliki(f){ const d = fs.readFileSync(f), m = new Map();
  if(f.endsWith(".zip")){ let e = d.length - 22; while(e >= 0 && d.readUInt32LE(e) !== 0x06054b50) e--; let o = d.readUInt32LE(e + 16); for(let i = d.readUInt16LE(e + 10); i--;){ const met = d.readUInt16LE(o + 10), sk = d.readUInt32LE(o + 20), nl = d.readUInt16LE(o + 28), lo = d.readUInt32LE(o + 42), naz = d.toString("utf8", o + 46, o + 46 + nl), st = lo + 30 + d.readUInt16LE(lo + 26) + d.readUInt16LE(lo + 28), r = d.subarray(st, st + sk); if(/\.(in|out)$/.test(naz)) m.set(naz, () => met ? zlib.inflateRawSync(r) : r); o += 46 + nl + d.readUInt16LE(o + 30) + d.readUInt16LE(o + 32); } }
  else{ const t = zlib.gunzipSync(d); for(let o = 0; o + 512 < t.length;){ const naz = t.toString("utf8", o, o + 100).replace(/\0.*$/s, ""), roz = parseInt(t.toString("latin1", o + 124, o + 136), 8) || 0; if(!naz){ o += 512; continue; } const st = o + 512; if(/\.(in|out)$/.test(naz)) m.set(naz, () => t.subarray(st, st + roz)); o = st + Math.ceil(roz / 512) * 512; } }
  return m; }
const MAX = 150000, POCZ = 1500;
function zPaczek(id){ const w = {}; let url = "";
  for(const p of PACZKI.filter(p => p.id === id && /\.(zip|tar\.gz|tgz)$/i.test(p.nazwa))){ const f = `${S}/paczki/${id}.${p.i}${/zip$/i.test(p.nazwa) ? ".zip" : ".tgz"}`; if(!fs.existsSync(f)) continue; const m = pliki(f);
    for(const [n, d] of m){ if(!n.endsWith(".in") || /__MACOSX/.test(n)) continue; const baza = n.split("/").pop().slice(0, -3), out = [...m.keys()].find(x => x.split("/").pop() === baza + ".out" && !/__MACOSX/.test(x)); if(!out) continue; const naz = (/(\d+[a-z]*)$/.exec(baza) || [])[1]; if(!naz) continue; w[naz] = [d(), m.get(out)()]; url = p.url; } }
  return { w, url }; }
const caly = (id, pdf) => pdf ? wczytaj(S, id).flat().map(e => e[5]).join(" ").replace(/\s+/g, " ") : enc(fs.readFileSync(S + "/tresci/" + id + ".html", "utf8")).replace(/\s+/g, " ");
/* ─ całość ─ */
const st = {}, brak = [], rozne = [], dziwne = []; let zgodne = 0, bajty = 0; const wynik = {};
for(const z of Z){
  const pdf = fs.existsSync(S + "/tekst/" + z.id + ".json"), kl = z.z + " " + String(z.rok).padStart(2); st[kl] ||= { zad: 0, z_przykładem: 0, z_paczką: 0 }; st[kl].zad++;
  let t; try{ t = pdf ? zPdf(z.id) : zHtml(z.id); }catch(e){ t = { p: [] }; brak.push(kl + " " + z.kod + " BŁĄD " + e.message); }
  const { w, url } = zPaczek(z.id), T = {}, nazw = t.n && Object.keys(t.n).length ? t.n : null;
  t.p = t.p.filter(([a, b]) => a && b);
  if(nazw) for(const [n, [a, b]] of Object.entries(nazw)) if(a && b) T[n] = [a, b];
  for(const [n, [a, b]] of Object.entries(w)){
    const A = norma(a.toString("utf8")), B = norma(b.toString("utf8")), ze = nazw ? nazw[n] : /^0a?$/.test(n) ? t.p[0] : null;
    if(ze){ const s = x => x.split("\n").map(l => l.trim().split(/\s+/).join(" ")).filter(Boolean).join("\n"); if(s(ze[0]) === s(A) && s(ze[1]) === s(B)) zgodne++; else rozne.push(`${kl} ${z.kod} ${n}\n  PDF ${JSON.stringify(ze).slice(0, 260)}\n  ZIP ${JSON.stringify([A.slice(0, 120), B.slice(0, 120)])}`); }
    T[n] = [A, B].map(x => x.length > MAX ? { ile: x.length, pocz: x.slice(0, POCZ) } : x);
  }
  if(t.p.length) st[kl].z_przykładem++; else if(!Object.keys(w).length) brak.push(kl + " " + z.kod + (pdf ? " pdf " : " html ") + z.nazwa);
  if(Object.keys(w).length) st[kl].z_paczką++;
  for(const [a, b] of t.p) if(/[^\x20-\x7e\n]/.test(a + b)) dziwne.push(kl + " " + z.kod + " " + JSON.stringify([a, b]).slice(0, 150));
  const o = {}; if(Object.keys(T).length) o.t = T; if(!nazw && t.p.length) o.p = t.p; if(url) o.paczka = url; if(/dowoln\S* z nich|jedn\S* z nich|którąkolwiek|którykolwiek|dowoln\S+ (poprawn|prawidłow)|wypisać dowoln|wypisz dowoln/i.test(caly(z.id, pdf))) o.wiele = 1;
  if(o.t || o.p){ wynik[z.id] = o; bajty += JSON.stringify(o).length; }
}
console.log(Object.entries(st).map(([k, v]) => k + " " + Object.values(v).join("/")).join(" | ")); console.log("zadań z danymi", Object.keys(wynik).length, "z", Z.length, (bajty / 1e6).toFixed(2) + " MB", "| zgodnych z paczką", zgodne, "różnych", rozne.length);
console.log("BRAK", brak.length + "\n" + brak.join("\n").slice(0, 3500)); console.log("RÓŻNE\n" + rozne.slice(0, 14).join("\n")); console.log("DZIWNE", dziwne.length + "\n" + dziwne.slice(0, 15).join("\n"));
{ fs.mkdirSync(ZAP, { recursive: true }); for(const [id, o] of Object.entries(wynik)) fs.writeFileSync(ZAP + "/" + id + ".json", JSON.stringify(o)); }
process.exit(0);
