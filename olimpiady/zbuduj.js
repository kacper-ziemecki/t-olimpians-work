/* ══════════════════════════════════════════════════════════════════
   Baza wyników OI, OIJ, OM, OMJ i InstaLogiku: pobiera oficjalne listy i składa z nich bazę.

     node olimpiady/zbuduj.js [folder bazy z nazwiskami] [--od-nowa]

   Źródła: oi.edu.pl (HTML) i oij.edu.pl (HTML od XIX, wcześniej PDF → potrzebny pdftotext, jest w Git Bashu),
   a dla OM, OMJ i InstaLogiku osobny plik inne-listy.js.
   Co powstaje i dlaczego na stronę idzie plik bez nazwisk: README.md obok.
   Nowa edycja: dopisz wiersz w LISTY (albo numer w inne-listy.js) i uruchom jeszcze raz z --od-nowa.
   ══════════════════════════════════════════════════════════════════ */

const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { klucz, kluczHasz } = require("./klucz.js"), inneListy = require("./inne-listy.js");

const NAZWISKA = path.resolve(process.argv.slice(2).find(a => !a.startsWith("--")) || path.join(__dirname, "..", "baza-olimpiad"));
const ZRODLA = path.join(NAZWISKA, "zrodla"), OD_NOWA = process.argv.includes("--od-nowa");

const oi = s => `https://oi.edu.pl/l/${s}/`, oij = s => `https://oij.edu.pl/${s}`;
/* ktore = [etap, adres, opcje]; przesun = ile miejsc jest na wcześniejszej liście tego samego etapu */
const LISTY = [
  ...[27, 28, 29, 30, 31, 32].map(n => ["oi", n, [1, 2, 3].map(e => [e, oi(`${n}oi_${e}etap_wyniki`), n === 27 && e === 3 ? { alfabetycznie: true } : {}])]),
  ["oi", 33, [[1, oi("33oi_1etap_wyniki")], [2, oi("33oi_finalisci")], [2, oi("33oi_2etap_wyroznienia"), { dalej: true }], [3, oi("33oi_3etap_wyniki")]]],
  ["oi", 34, [[1, oi("34oi_1etap_wyniki")]]],
  ["oij", 14, [[1, oij("oij14/etap1/wyniki.pdf")], [2, oij("oij14/etap2/wyniki.pdf"), { tytuly: true }]]],      // III etapu nie było (pandemia): tytuły przyznano po II
  ...[15, 16, 17, 18].map(n => ["oij", n, [1, 2, 3].map(e => [e, oij(`oij${n}/etap${e}/wyniki.pdf`)])]),
  ...[19, 20].map(n => ["oij", n, [1, 2, 3].map(e => [e, oij(`oij${n}/etap${e}/wyniki/`)])])
];
const rok = (ol, n) => n + { oi: 1993, oij: 2006, om: 1949, omj: 2005, il: 2019 }[ol];      // rok, w którym kończy się edycja: XXX OI = 2023, XX OIJ = 2026
const RZYM = n => ["", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"][Math.floor(n / 10)] + ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][n % 10];
const WOJ = ["dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie", "łódzkie", "małopolskie", "mazowieckie", "opolskie", "podkarpackie", "podlaskie", "pomorskie", "śląskie", "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie", "zachodniopomorskie", "zagranica"];

/* ─ pobieranie ─ */

/* dalej = strona zawiera tylko adres właściwej treści: (html) → adres */
async function plik(url, dalej){
  const f = path.join(ZRODLA, url.replace(/^https:\/\//, "").replace(/\/$/, "").replace(/[^\w.-]+/g, "_") + (url.endsWith(".pdf") ? "" : ".html"));
  if(OD_NOWA || !fs.existsSync(f)){
    let r = await fetch(url);
    if(r.ok && dalej) r = await fetch(dalej(await r.text()));
    if(!r.ok) throw new Error(`${r.status} ${url}`);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  return f;
}

/* ─ wiersze: { nr, imie, klasa, woj, pkt: [kolumny], suma, tytul } ─ */

const ENC = { nbsp: " ", amp: "&", quot: '"', oacute: "ó", Oacute: "Ó", lt: "<", gt: ">", ndash: "–", "#39": "'" };
const tekst = s => s.replace(/<[^>]+>/g, " ").replace(/&(#?\w+);/g, (c, n) => n in ENC ? ENC[n] : /^#\d+$/.test(n) ? String.fromCodePoint(+n.slice(1)) : c).replace(/\s+/g, " ").trim().normalize("NFC");
/** Nagłówek nad tabelą → tytuł; inny tekst nie zmienia poprzedniego. */
function tytulZ(t){
  t = t.replace(/ﬁ/g, "fi");
  const m = /laureac\S*(?: i laureatki)? (III|II|I) (?:miejsca|stopnia)/i.exec(t);
  if(m) return "L" + m[1].length;
  if(/finali\S+.*wyróżnieniem/i.test(t)) return "FW";
  return /finali(ści|stów|stek)/i.test(t) ? "F" : "";
}

function zHtml(h){
  h = h.replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, "");
  const w = [];
  let poz = 0, tytul = "";
  for(const m of h.matchAll(/<table[\s\S]*?<\/table>/g)){
    const nad = tekst(h.slice(poz, m.index)).slice(-90);      // tuż nad tabelą; dalej jest menu strony
    tytul = tytulZ(nad.replace(/.*(\d{4}\/\d{4}|stopnia \S+ OIJ)/, "")) || tytul;
    poz = m.index + m[0].length;
    const r = [...m[0].matchAll(/<tr[^>]*>([\s\S]*?)(?=<tr|<\/table)/g)].map(x => [...x[1].matchAll(/<t[dh][^>]*>([\s\S]*?)(?=<t[dh]|<\/tr|$)/g)].map(c => tekst(c[1])));
    const g = r[0].map(x => x.toLowerCase()), kol = n => g.findIndex(x => n.test(x));
    const iNr = kol(/^miejsce$/) >= 0 ? kol(/^miejsce$/) : kol(/^(l\.?p\.?|#)$/), iIm = kol(/^imię/), razem = / [ii] nazwisko/.test(g[iIm]), iKl = kol(/^kl/), iWoj = kol(/^woj/);
    for(const x of r.slice(1)){
      if(x.join("") === "") continue;
      let j = x.findIndex((v, i) => i > iIm && WOJ.includes(v.toLowerCase()));      // przecinek w nazwie szkoły rozbija czasem wiersz na więcej kolumn
      if(j < iWoj){
        if(x.length !== g.length) throw new Error("Wiersz bez województwa: " + x.join(" | "));
        j = iWoj; x[j] = "";      // puste albo z literówką
      }
      const pkt = x.slice(j + 1);
      w.push({ nr: +x[iNr] || 0, imie: razem ? x[iIm] : x[iIm] + " " + x[iIm + 1], klasa: iKl < 0 ? "" : x[iKl], woj: x[j].toLowerCase(), suma: pkt.at(-1) ? +pkt.at(-1) : null, pkt: pkt.slice(0, -1).map(v => v === "" ? null : +v), zad: g.slice(iWoj + 1, -1), tytul });
    }
  }
  return w;
}

const STOPKA = /^(Wyniki zawodów|.{0,2}\s?Olimpiada Informatyczna Juniorów|oij\.edu\.pl|Olimpiada finansowana|w ramach zadania|i turniejów|\d+\/\d+$|Poniższa lista|Finalistów podano)/;
function zPdf(f){
  const t = execFileSync("pdftotext", ["-raw", "-enc", "UTF-8", "-nopgbrk", f, "-"], { encoding: "utf8", maxBuffer: 1 << 26 }).replace(/ﬁ/g, "fi").replace(/ﬂ/g, "fl").normalize("NFC");
  const w = [], woj = [...WOJ].sort((a, b) => b.length - a.length).join("|");
  let bufor = "", tytul = "", zad = [];
  const wiersze = t.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  for(const [i, l] of wiersze.entries()){
    if(STOPKA.test(l)) continue;
    if(/^(Laureaci|Finaliści)( |$)/.test(l) && !/\d/.test(l)){ tytul = tytulZ(l); continue; }
    if(/^# imię nazwisko/.test(l)){ bufor = "#"; }
    if(bufor[0] === "#"){      // nagłówek bywa złamany na dwa–trzy wiersze, kończy go „suma”
      bufor += " " + l;
      if(/ suma$/.test(l)){ zad = bufor.split("województwo")[1].trim().replace(/tura testowa/i, "test").split(" ").slice(0, -1); bufor = ""; }
      continue;
    }
    // wyraz przeniesiony do następnego wiersza tracił łącznik; nazwisko i województwo dwuczłonowe go zachowują
    const dwa = /(warmińsko|kujawsko)-$/.test(bufor) || /^\p{Lu}\p{Ll}/u.test(l);
    bufor = !bufor ? l : !/\p{L}-$/u.test(bufor) ? bufor + " " + l : (dwa ? bufor : bufor.slice(0, -1)) + l;
    const m = new RegExp(`^(?:(\\d+)\\. )?(\\D+?) (\\d) (.*) (${woj})((?: \\d+)*)$`).exec(bufor);
    if(!m || !m[6] && /^\d+( \d+)+$/.test(wiersze[i + 1] || "")) continue;      // punkty bywają dopiero w następnym wierszu
    const p = m[6].trim() ? m[6].trim().split(" ").map(Number) : [];
    w.push({ nr: +m[1] || 0, imie: m[2], klasa: m[3], woj: m[5], suma: p.length ? p.at(-1) : null, pkt: p.slice(0, -1), zad, tytul, niepelny: p.length && p.length !== zad.length + 1 });
    bufor = "";
  }
  if(bufor) throw new Error("Nierozczytany koniec pliku " + f + ": " + bufor.slice(0, 200));
  return w;
}

/* ─ wyróżnienia za I etap (odznaki „na maksa”): z sumy kolumn, które widać na liście ─ */
function naMaksa(ol, n, w){
  if(w.niepelny || w.pkt.includes(null)) return "";      // w PDF puste kolumny znikają, a puste = 0 pkt
  if(ol === "oi") return w.pkt.every(p => p === 100) ? "m" : "";
  const test = w.zad.findIndex(z => /^test$/i.test(z)), reszta = w.pkt.filter((p, i) => i !== test);
  const szkolne = n === 20 ? 4 : 0;      // XX OIJ: cztery zadania części szkolnej po 25 pkt, potem test i trzy domowe
  if(test < 0) throw new Error("Brak kolumny testu: " + ol + n);
  return (w.pkt[test] === (n <= 16 ? 300 : 200) ? "t" : "") + (szkolne && reszta.slice(0, szkolne).every(p => p === 25) ? "s" : "") + (reszta.slice(szkolne).every(p => p === 100) ? "d" : "");
}

/* ─ łączenie wyników w osoby ─ */

/* Rok ukończenia 8. klasy z klasy na liście (przybliżony: w starym liceum po gimnazjum wychodzi rok później). Po nim odróżniamy imienników. */
function rocznik(ol, klasa, r){
  const m = /(\d)\s*(\D*)/.exec(klasa || "");
  if(ol === "il" || ol === "omj" && +m[1] > 3) return r + 8 - m[1];
  if(ol === "omj") return r === 2019 ? r + 2 - m[1] : null;      // w XIV OMJ startowały jeszcze gimnazja
  if(!m || ol === "oij" && +m[1] < 4) return null;      // na listach OIJ „1” to klasa wpisana przez pomyłkę
  if(ol === "om" && klasa > 8) return r + 8 - klasa;      // część list OM liczy klasy od 1 do 12
  return ol === "oij" || /sp/i.test(m[2]) || +m[1] > 5 ? r + 8 - m[1] : r - m[1];
}
/* Odległość dwóch napisów: wstawienie, usunięcie, zamiana litery albo przestawienie sąsiednich = 1 */
function odl(a, b){
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for(let j = 0; j <= b.length; j++) d[0][j] = j;
  for(let i = 1; i <= a.length; i++) for(let j = 1; j <= b.length; j++){
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if(i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
/* Kto jest na liście etapu, musiał być na poprzedniej. Gdy go tam nie ma, a jest ktoś podobny, kto dalej nie przeszedł, to ta sama osoba z literówką: błędny zapis dostaje wszędzie klucz z późniejszej listy. */
function literowki(teraz, przed, wszystkie, raport, opis){
  const wsp = (a, b) => !a.woje || !b.woje || a.woje.some(v => b.woje.includes(v));
  const ma = new Set(przed.map(x => x.k)), tu = new Set(teraz.map(x => x.k));
  for(const x of teraz.filter(x => !ma.has(x.k))){
    const pod = przed.filter(p => !tu.has(p.k) && odl(p.k, x.k) <= 2 && (!x.miasto || x.miasto === p.miasto));
    if(pod.length === 1){ const zly = pod[0].k; wszystkie.filter(w => w.k === zly && wsp(w, pod[0])).forEach(w => w.k = x.k); raport.push(`  ${opis}: literówka na wcześniejszej liście, połączono (${x.imie} = ${pod[0].imie})`); }
    else raport.push(`  ${opis}: nie ma na wcześniejszej liście: ${x.imie}`);
  }
}
const wspolne = (a, b) => !!a && !!b && a.some(v => b.includes(v));
/* Ilu osób o tym imieniu i nazwisku można się spodziewać: liczba różnych nazwisk przy tym imieniu × liczba różnych imion przy tym nazwisku / wszyscy. */
function popularnosc(klucze){
  const im = {}, na = {};
  for(const k of klucze){ const [a, b] = k.split(" "); im[a] = (im[a] || 0) + 1; na[b] = (na[b] || 0) + 1; }
  return k => { const [a, b] = k.split(" "); return im[a] * na[b] / klucze.length; };
}
const CZESTE = .15;      // od tylu nazwisko uznajemy za popularne i bez wspólnego województwa startów nie łączymy
function osoby(wyniki){
  const grupy = new Map(), kolej = [];
  for(const w of wyniki){ if(!grupy.has(w.k)) grupy.set(w.k, []); grupy.get(w.k).push(w); }
  const ilu = popularnosc([...grupy.keys()]);
  for(const [k, g] of grupy){
    const czeste = ilu(k) > CZESTE;
    // 1. starty: etapy jednej edycji to jedna osoba; dwóch imienników na jednej liście rozdziela województwo, a potem kolejność
    const starty = [];
    for(const w of [...g].sort((a, b) => a.rok - b.rok || a.ol.localeCompare(b.ol) || a.e - b.e)){
      const ok = starty.filter(s => s[0].ol === w.ol && s[0].n === w.n && !s.some(x => x.e === w.e));
      const s = ok.length < 2 ? ok[0] : (w.miasto && ok.find(s => s.some(x => x.miasto === w.miasto && x.klasa === w.klasa))) || ok.find(s => s.at(-1).e === w.e - 1 && s.some(x => wspolne(x.woje, w.woje))) || ok.find(s => s.at(-1).e === w.e - 1) || ok[0];
      if(s) s.push(w); else starty.push([w]);
    }
    // 2. starty z różnych lat: ta sama osoba, jeśli zgadza się rocznik; w tym samym województwie klasa może się mylić o więcej. Starty bez klasy na końcu.
    const opis = starty.map(s => ({ s, ol: s[0].ol, n: s[0].n, rok: s[0].rok, woj: s.flatMap(x => x.woje || []), r: (s.filter(x => x.rocznik !== null).at(-1) || { rocznik: null }).rocznik }));
    const zbiory = [];
    for(const x of opis.sort((a, b) => (a.r === null) - (b.r === null) || a.rok - b.rok)){
      const to = z => z.some(y => y.woj.some(v => x.woj.includes(v)));
      const ok = zbiory.filter(z => !z.some(y => y.ol === x.ol && y.n === x.n) && (!czeste || to(z) || !x.woj.length)).filter(z => {
        const r = z.map(y => y.r).filter(y => y !== null);
        return !r.length || r.every(y => x.r !== null ? Math.abs(y - x.r) <= (!to(z) || czeste ? 1 : z.some(y => Math.abs(y.rok - x.rok) <= 1) ? 3 : 2) : x.rok - y >= -6 && x.rok - y <= 5);
      });
      const bliski = z => Math.min(...z.map(y => Math.abs(y.rok - x.rok)));
      const z = ok.sort((a, b) => to(b) - to(a) || bliski(a) - bliski(b))[0];
      if(z) z.push(x); else zbiory.push([x]);
    }
    for(const z of zbiory) kolej.push({ k, wyniki: z.flatMap(x => x.s) });
  }
  return kolej;
}

/* ─ całość ─ */

(async () => {
  fs.mkdirSync(ZRODLA, { recursive: true });
  const wszystkie = [], raport = [];
  for(const [ol, n, ktore] of LISTY){
    const naEtap = {};
    for(const [e, url, o = {}] of ktore){
      const f = await plik(url), w = f.endsWith(".pdf") ? zPdf(f) : zHtml(fs.readFileSync(f, "utf8"));
      const przed = o.dalej ? naEtap[e].length : 0, opis = `${RZYM(n)} ${ol.toUpperCase()}, etap ${e}`;
      // miejsce = numer pierwszej osoby z tą samą sumą; osoby bez punktów są na liście alfabetycznej i miejsca nie mają
      let nr = 0, suma = null, m = 0;
      for(const x of w){
        nr = Math.max(nr + 1, x.nr);
        if(x.suma !== null && suma !== null && x.suma > suma) throw new Error(`${opis}: suma rośnie przy ${nr}`);
        if(x.suma !== suma || x.suma === null) m = x.nr || nr;
        suma = x.suma;
        if(x.suma === null && !o.alfabetycznie && e < 3) throw new Error(`${opis}: wiersz bez sumy`);
        if(x.suma !== null && x.zad.length && !x.niepelny){      // sprawdzenie odczytu: suma zadań bez próbnych (z gwiazdką) = suma
          const s = x.pkt.reduce((a, p, i) => a + (/\*/.test(x.zad[i]) ? 0 : p || 0), 0);
          if(s !== x.suma) raport.push(`  ${opis}: suma kolumn ${s} ≠ ${x.suma} w wierszu ${nr}`);
        }
        const imie = x.imie.replace(/ \(.*\)$/, "").replace(/_/g, " ").replace(/\s+/g, " ").trim();      // „(Katowice)” przy imiennikach
        const r = { k: klucz(imie), ol, n, e, rok: rok(ol, n), imie, woje: x.woj ? [x.woj] : null, klasa: x.klasa, rocznik: rocznik(ol, x.klasa, rok(ol, n)), miejsce: x.suma === null ? null : m + przed, suma: x.suma,
          tytul: e === 3 ? x.tytul || "F" : o.tytuly ? x.tytul || "F" : "", maks: e === 1 ? naMaksa(ol, n, x) : "" };
        (naEtap[e] = naEtap[e] || []).push(r);
        wszystkie.push(r);
      }
    }
    for(const e in naEtap){
      const l = naEtap[e], tyt = {}; l.forEach(x => { if(x.tytul) tyt[x.tytul] = (tyt[x.tytul] || 0) + 1; });
      raport.push(`${RZYM(n)} ${ol.toUpperCase()} etap ${e}: ${l.length} osób, ostatnie miejsce ${Math.max(...l.map(x => x.miejsce || 0)) || "–"}, bez miejsca ${l.filter(x => !x.miejsce).length}${Object.keys(tyt).length ? ", tytuły " + JSON.stringify(tyt) : ""}`);
      if(naEtap[e - 1]) literowki(l, naEtap[e - 1], wszystkie, raport, `${RZYM(n)} ${ol.toUpperCase()} etap ${e}`);
    }
  }

  const inne = {};
  for(const x of await inneListy(plik, klucz, raport)){
    const r = { ...x, k: klucz(x.imie), rok: rok(x.ol, x.n), rocznik: rocznik(x.ol, x.klasa, rok(x.ol, x.n)), maks: "" }, id = x.ol + " " + x.n;
    if(!r.k){ raport.push(`  ${RZYM(x.n)} ${x.ol.toUpperCase()}: pominięto wiersz bez pełnego nazwiska`); continue; }
    ((inne[id] = inne[id] || {})[x.e] = inne[id][x.e] || []).push(r);
    wszystkie.push(r);
  }
  for(const [id, et] of Object.entries(inne)){
    const opis = `${RZYM(+id.split(" ")[1])} ${id.split(" ")[0].toUpperCase()}`;
    for(const e in et){ const tyt = {}; et[e].forEach(x => { if(x.tytul) tyt[x.tytul] = (tyt[x.tytul] || 0) + 1; }); raport.push(`${opis} etap ${e}: ${et[e].length} osób${Object.keys(tyt).length ? ", tytuły " + JSON.stringify(tyt) : ""}`); }
    if(et[1] && et[3]) literowki(et[3], et[1], wszystkie.filter(x => x.ol + " " + x.n === id), raport, opis + " etap 3");
  }

  const os = osoby(wszystkie), baza = {};
  os.sort((a, b) => a.k.localeCompare(b.k, "pl"));
  for(const o of os){
    o.wyniki.sort((a, b) => a.rok - b.rok || a.ol.localeCompare(b.ol) || a.e - b.e);
    const znane = o.wyniki.filter(x => x.woje), jedno = znane.filter(x => x.woje.length === 1);
    o.woj = jedno.length ? jedno.at(-1).woje[0] : znane.length ? znane.at(-1).woje.join(" lub ") : "";
    o.imie = o.wyniki.reduce((a, x) => x.imie.length > a.length ? x.imie : a, "");
    const h = await kluczHasz(o.k);
    (baza[h] = baza[h] || []).push({ woj: o.woj, w: o.wyniki.map(x => [x.ol, x.n, x.e, x.miejsce || 0, x.suma === null ? -1 : x.suma, x.tytul, x.maks]) });
  }
  const daty = [...LISTY.map(([ol, n, k]) => [ol, n, Math.max(...k.map(x => x[0]))]), ...Object.entries(inne).map(([id, et]) => [id.split(" ")[0], +id.split(" ")[1], Math.max(...Object.keys(et))])];
  const haszy = Object.keys(baza).sort();
  const plikBazy = `{"osoby":{\n` + haszy.map(h => `"${h}":${JSON.stringify(baza[h])}`).join(",\n") + "\n}}\n";
  const wersja = require("crypto").createHash("sha256").update(plikBazy).digest("hex").slice(0, 10);
  fs.writeFileSync(path.join(__dirname, "baza.json"), plikBazy);
  fs.writeFileSync(path.join(__dirname, "wersja.js"), `/* Zapisuje zbuduj.js. Nowa wersja = konta przy najbliższym wejściu sprawdzą swoje wyniki od nowa. */\nexport const WERSJA = "${wersja}";\nexport const EDYCJE = ${JSON.stringify(daty)};      // [olimpiada, edycja, ostatni etap w bazie]\n`);

  const TYT = { L1: "laureat I stopnia", L2: "laureat II stopnia", L3: "laureat III stopnia", L4: "laureat IV stopnia", FW: "finalista z wyróżnieniem", F: "finalista" };
  const csv = [["imię i nazwisko", "województwo", "olimpiada", "edycja", "rok", "etap", "miejsce", "punkty", "tytuł"], ...os.flatMap(o => o.wyniki.map(x => [x.imie, (x.woje || []).join(" lub "), x.ol.toUpperCase(), RZYM(x.n), x.rok, x.e, x.miejsce || "", x.suma === null ? "" : x.suma, TYT[x.tytul] || ""]))];
  fs.writeFileSync(path.join(NAZWISKA, "wyniki-oi-oij.csv"), "﻿" + csv.map(r => r.map(v => /[;"]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v).join(";")).join("\r\n") + "\r\n");
  fs.writeFileSync(path.join(NAZWISKA, "osoby.json"), JSON.stringify(os.map(o => ({ imie: o.imie, wojewodztwo: o.woj, wyniki: o.wyniki.map(x => ({ olimpiada: x.ol.toUpperCase(), edycja: RZYM(x.n), rok: x.rok, etap: x.e, miejsce: x.miejsce, punkty: x.suma, tytul: TYT[x.tytul] || null })) })), null, 1));
  const imiennicy = haszy.filter(h => baza[h].length > 1).length;
  raport.push(`Razem: ${wszystkie.length} wyników, ${os.length} osób, nazwiska z imiennikami: ${imiennicy}`);
  console.log(raport.join("\n"));
})().catch(e => { console.error(e); process.exit(1); });
