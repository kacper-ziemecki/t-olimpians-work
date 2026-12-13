/* ══════════════════════════════════════════════════════════════════
   Listy z Olimpiady Matematycznej (OM), OM Juniorów (OMJ) i InstaLogiku dla zbuduj.js.

   Czym różnią się od OI i OIJ:
   - nie ma punktów za I etap, jest tylko lista zakwalifikowanych do II (u nas etap 1 bez miejsca),
   - zamiast województwa jest okręg albo miejscowość, więc każdy wiersz ma listę możliwych województw (woje),
   - w OM finalistą jest każdy zakwalifikowany do finału, a laureaci (I–IV stopnia) są na osobnej liście z punktami,
   - InstaLogik podaje tylko finał, osobno dla każdej klasy. VII edycja ogłosiła progi i liczby, bez nazwisk.
   ══════════════════════════════════════════════════════════════════ */

const fs = require("fs");

const OM = [70, 71, 72, 73, 74, 75, 76, 77];
const OMJ = { 14: ["XIV", "final"], 15: ["XVOMJ", "final"], 16: ["XVI", "tytuly"], 17: ["xvii", "tytuly"], 18: ["xviii", "tytuly"], 19: ["xix", "tytuly"], 20: ["xx", "tytuly"], 21: ["xxi", "tytuly"], 22: ["xxii", ""] };
const IL = [1, 2, 3, 4, 5, 6];

const OKREG = { "gda": ["pomorskie"], "kat": ["śląskie"], "kra": ["małopolskie"], "lub": ["lubelskie", "podlaskie"], "łód": ["łódzkie", "świętokrzyskie"], "poz": ["wielkopolskie"], "rze": ["podkarpackie"],
  "szc": ["zachodniopomorskie", "lubuskie"], "tor": ["kujawsko-pomorskie", "warmińsko-mazurskie"], "war": ["mazowieckie", "podlaskie"], "wro": ["dolnośląskie", "opolskie"] };

/* ─ HTML ─ */

const ENC = { nbsp: " ", amp: "&", quot: '"', oacute: "ó", Oacute: "Ó", lt: "<", gt: ">", ndash: "–" };
const tekst = s => s.replace(/<[^>]+>/g, " ").replace(/&(#?\w+);?/g, (c, n) => n in ENC ? ENC[n] : /^#\d+$/.test(n) ? String.fromCodePoint(+n.slice(1)) : c).replace(/\s+/g, " ").trim().normalize("NFC");
const bezSmieci = h => h.replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, "");
/** Wiersze tabel i teksty między nimi, po kolei: { kom: [...] } albo { nad: "nagłówek" }. Znaczniki komórek bywają niedomknięte. */
function* wiersze(h){
  h = bezSmieci(h);
  let poz = 0;
  for(const m of h.matchAll(/<tr\b[^>]*>([\s\S]*?)(?=<tr\b|<\/tr>|<\/tbody|<\/table|$)/g)){
    const nad = tekst(h.slice(poz, m.index));
    if(nad) yield { nad };
    poz = m.index + m[0].length;
    const html = [...m[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)(?=<t[dh]\b|<\/t[dh]>|$)/g)].map(x => x[1]);
    yield { kom: html.map(tekst), html, th: /<th\b/.test(m[1]) };
  }
}
const czyste = s => s.replace(/ \(.*\)$/, "").replace(/\s+/g, " ").trim();
const WOJ = ["dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie", "łódzkie", "małopolskie", "mazowieckie", "opolskie", "podkarpackie", "podlaskie", "pomorskie", "śląskie", "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie", "zachodniopomorskie"];
/** „Województwa łódzkie i świętokrzyskie…” → ["łódzkie", "świętokrzyskie"] */
const wojZ = t => WOJ.filter(w => new RegExp(`(^|[^\\p{L}-])${w}([^\\p{L}-]|$)`, "iu").test(t));

/* ─ OM ─ */

async function om(pobierz, raport){
  const w = [], B = "https://om.sem.edu.pl/static/app_main/previous_olympiad/";
  for(const n of OM){
    const czytaj = async co => fs.readFileSync(await pobierz(`${B}${n}/${n}OM_${co}`), "utf8");
    let woje = null;
    for(const x of wiersze(await czytaj("second_stage"))){
      const nagl = x.nad || (x.kom.length === 1 ? x.kom[0] : "");
      if(nagl){ const k = OKREG[nagl.replace(/^Okręg /, "").slice(0, 3).toLowerCase()]; if(k) woje = k; continue; }
      if(x.th || x.kom.length < 6) continue;
      if(!woje) throw new Error("OM " + n + ": wiersz bez okręgu");
      w.push({ ol: "om", n, e: 1, imie: x.kom[1] + " " + x.kom[2], klasa: x.kom[3], miasto: x.kom[5], woje });
    }
    const fin = [];
    for(const x of wiersze(await czytaj("finalists"))) if(x.kom && !x.th && x.kom.length >= 6 && x.kom[1] !== "Imię") fin.push({ ol: "om", n, e: 3, imie: x.kom[1] + " " + x.kom[2], klasa: x.kom[3], miasto: x.kom[5], woje: null, tytul: "F" });
    const nagr = [];
    for(const x of wiersze(await czytaj("prizes"))) if(x.kom && x.kom.length === 3 && /^\d+$/.test(x.kom[1])) nagr.push({ imie: x.kom[0], p: +x.kom[1], t: x.kom[2] });
    if(n !== 71) for(const [i, x] of nagr.entries()){      // LXXI OM nie miała finału (pandemia): wyróżnienia po II etapie to nie są tytuły laureata
      const t = { I: "L1", II: "L2", III: "L3", IV: "L4" }[x.t], kto = fin.filter(f => zgodne(f.imie, x.imie));
      if(!t || kto.length !== 1){ raport.push(`  ${n} OM: laureat ${x.imie} (${x.t}) pasuje do ${kto.length} finalistów`); if(!t || kto.length) continue; }
      const f = kto[0] || { ol: "om", n, e: 3, imie: x.imie, klasa: "", miasto: "", woje: null };
      if(!kto[0]) fin.push(f);
      Object.assign(f, { tytul: t, suma: x.p, miejsce: nagr.findIndex(y => y.p === x.p) + 1 });
      if(i && x.p > nagr[i - 1].p) raport.push(`  ${n} OM: lista laureatów nie jest malejąca przy ${x.imie}`);
    }
    w.push(...fin);
  }
  return w;
}
let zgodne = null;      // porównanie nazwisk (klucz.js), ustawia wczytaj()

/* ─ OMJ ─ */

async function omj(pobierz){
  const w = [], U = "https://omj.edu.pl/";
  for(const [nr, [adres, final]] of Object.entries(OMJ)){
    const n = +nr, osoba = x => ({ ol: "omj", n, imie: x.kom[2] + " " + x.kom[1], klasa: x.kom[3], miasto: x.kom[5] });
    const dane = x => x.kom && !x.th && x.kom.length >= 6 && /^\d+\.?$/.test(x.kom[0]);
    let woje = null;
    for(const x of wiersze(fs.readFileSync(await pobierz(`${U}uczniowie-polfinal-${adres}`), "utf8"))){
      if(x.nad && /Województw/.test(x.nad)) woje = wojZ(x.nad.slice(x.nad.lastIndexOf("Województw")).split("(")[0]);
      if(!dane(x)) continue;
      if(!woje || !woje.length) throw new Error("OMJ " + n + ": wiersz bez województwa: " + x.kom.join(" | "));
      w.push({ ...osoba(x), e: 1, woje });
    }
    // XIV: tytuł finalisty miał każdy uczestnik finału, laureaci są na osobnej liście. XV: finał odwołany, finalistami są zakwalifikowani, laureatów nie było.
    const fin = [];
    if(final === "final") for(const x of wiersze(fs.readFileSync(await pobierz(`${U}uczniowie-final-${n === 14 ? "xiv" : "xv"}`), "utf8"))) if(dane(x)) fin.push({ ...osoba(x), e: 3, woje: null, tytul: "F" });
    const tyt = final === "tytuly" ? `laureacifinalisci-${adres.toLowerCase()}` : n === 14 ? "laureaci-xiv" : "";
    if(tyt){
      let t = null;
      for(const x of wiersze(fs.readFileSync(await pobierz(U + tyt), "utf8"))){
        if(x.nad){
          const m = /.*(?:Laureat|Laureaci|laureaci) (III|II|I) stopnia|.*(finaliści|Finaliści)|.*(Wyróżnienie)/.exec(x.nad.slice(-160));
          if(m) t = m[1] ? "L" + m[1].length : m[2] ? "F" : "-";      // wyróżniony w XVI OMJ nie jest na liście finalistów
        }
        if(!dane(x)) continue;
        if(!t) throw new Error("OMJ " + n + ": wiersz bez tytułu: " + x.kom.join(" | "));
        if(t === "-") continue;
        const o = { ...osoba(x), e: 3, woje: null, tytul: t }, byl = fin.find(f => f.imie === o.imie && f.miasto === o.miasto);
        if(byl) byl.tytul = t; else fin.push(o);
      }
    }
    w.push(...fin);
  }
  return w;
}

/* ─ InstaLogik ─ */

async function il(pobierz){
  const w = [], S = "https://instalogik.pl/?page=custom&content=";
  const tresc = h => { const m = /"contentSrc":"(https:\/\/instalogik-[^"]+\.html)"/.exec(h); if(!m) throw new Error("InstaLogik: strona bez treści"); return m[1]; };
  for(const n of IL) for(const k of n === 1 ? [0] : [4, 5, 6, 7, 8]){
    let klasa = k, ile = 0;
    for(const x of wiersze(fs.readFileSync(await pobierz(S + (k ? `wyniki_${n}_edycja_klasy_${k}` : "wyniki_1_edycja"), tresc), "utf8"))){
      if(x.nad){ const m = /dla klas (\d)/.exec(x.nad); if(m) klasa = +m[1]; continue; }
      if(x.th) continue;
      const i = x.kom.findIndex(v => /^(Laureat|Finalista)/.test(v)), bezPkt = x.kom.length === 3;
      if(i < 0) throw new Error("InstaLogik " + n + ": wiersz bez tytułu: " + x.kom.join(" | "));
      const m = /^Laureat (III|II|I) /.exec(x.kom[i]), szk = /^(.*?)(?:<br>)\s*([^<]*), woj\. ([^<]+)/s.exec(x.html.at(-1));
      const woj = szk ? szk[3].trim().toLowerCase() : "", p = bezPkt ? "" : x.kom[2];
      w.push({ ol: "il", n, e: 3, imie: x.kom[bezPkt ? 0 : 1], klasa: String(klasa), miasto: szk ? szk[2].trim() : "", woje: WOJ.includes(woj) ? [woj] : null, miejsce: bezPkt || !x.kom[0] ? null : +x.kom[0], suma: p === "" ? null : +p, tytul: m ? "L" + m[1].length : "F" });
      ile++;
    }
    if(ile < 20) throw new Error(`InstaLogik ${n}, klasa ${k}: tylko ${ile} wierszy`);
  }
  return w;
}

/** Wszystkie wyniki: [{ ol, n, e, imie, klasa, miasto, woje, miejsce, suma, tytul }]; woje = możliwe województwa, null = nieznane. pobierz(adres, dalej) → ścieżka pliku. */
module.exports = async function wczytaj(pobierz, klucz, raport){
  zgodne = (a, b) => klucz(a) === klucz(b);
  const w = [...await om(pobierz, raport), ...await omj(pobierz), ...await il(pobierz)];
  // miejscowość → województwo: z InstaLogiku i z okręgów, które mają jedno województwo; tylko gdy jednoznaczne
  const miasta = new Map();
  for(const x of w) if(x.miasto && x.woje && x.woje.length === 1){ const m = x.miasto.toLowerCase(); if(!miasta.has(m)) miasta.set(m, new Set()); miasta.get(m).add(x.woje[0]); }
  for(const x of w){
    x.imie = czyste(x.imie.replace(/[_*]/g, " "));
    const z = miasta.get((x.miasto || "").toLowerCase()), mozliwe = z ? [...z] : null, wsp = mozliwe && x.woje ? x.woje.filter(v => mozliwe.includes(v)) : mozliwe;
    if(wsp && wsp.length) x.woje = wsp;
    x.miejsce = x.miejsce || null; if(x.suma === undefined) x.suma = null; x.tytul = x.tytul || "";
  }
  return w;
};
