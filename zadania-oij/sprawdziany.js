#!/usr/bin/env node
/*
 * Buduje zadania-oij/sprawdziany.json — dane list zadań przy kafelkach
 * „Sprawdzian wiedzy” (ZADANIA 1.0 / 2.0 / 3.0) na materialy.html.
 *
 * Wejście:
 *   zadania-oij/sprawdziany-lista.json — które rozwiązania trafiają do którego
 *       sprawdzianu i z jakimi tagami (tag = "lekcja#część", np. "sortowanie#zachlanne"),
 *       oraz lista pominiętych plików z powodem,
 *   zadania-oij/*.cpp — rozwiązania (nagłówek komentarza: nazwa, edycja, obserwacje),
 *   zadania-oij.json — linki do Szkopuła, rating trudności, omówienia,
 *   c++_logika/kursy.json — tytuły lekcji i nazwy ich części (z nich powstają tagi,
 *       więc tag zawsze jest prawdziwym tematem z lekcji).
 *
 * Uruchom z dowolnego miejsca:  node zadania-oij/sprawdziany.js
 * Na końcu wypisuje podsumowanie i zadania, których nie ma w żadnym sprawdzianie.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const ROOT = path.join(DIR, '..');
const czytajJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const lista = czytajJson(path.join(DIR, 'sprawdziany-lista.json'));
const baza = czytajJson(path.join(ROOT, 'zadania-oij.json'));
const kursy = czytajJson(path.join(ROOT, 'c++_logika', 'kursy.json'));

const bledy = [];
const blad = (msg) => { bledy.push(msg); };

/* ── tagi z lekcji ─────────────────────────────────────────────── */
const lekcje = new Map();
kursy.kursy.forEach((k, i) => lekcje.set(k.id, { ...k, kolej: i }));

// "Pomysły zachłanne" -> "pomysły zachłanne", ale "BFS — …" i "NWD i …" zostają.
function malaLitera(s) {
    return /^\p{Lu}\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
}

const uzyteLekcje = new Map();
function tag(spec, plik) {
    const [lid, cid] = spec.split('#');
    const l = lekcje.get(lid);
    if (!l) { blad(`${plik}: nieznana lekcja „${lid}” w tagu ${spec}`); return null; }
    const c = l.czesci.find((c) => c.id === cid && !c.baza && c.id !== 'porady');
    if (!c) { blad(`${plik}: lekcja „${lid}” nie ma części „${cid}” (tag ${spec})`); return null; }
    uzyteLekcje.set(l.id, { tytul: l.tytul, etap: l.etap, kolej: l.kolej });
    return {
        e: `${l.tytul} - ${malaLitera(c.nazwa)}`,
        u: l.url.replace(/^\//, '') + '#' + c.id,
        l: l.id,
    };
}

/* ── nagłówek rozwiązania ──────────────────────────────────────── */
const RZYM = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10,
    XI: 11, XII: 12, XIII: 13, XIV: 14, XV: 15, XVI: 16, XVII: 17, XVIII: 18, XIX: 19, XX: 20 };
const ETAP = ['', 'I', 'II', 'III'];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, ' ').trim();

function naglowek(plik, src) {
    const m = src.match(/\/\*([\s\S]*?)\*\//);
    if (!m) { blad(`${plik}: brak komentarza z opisem rozwiązania`); return null; }
    const wiersze = m[1].split('\n').filter((w) => w.trim() !== '');
    const wciecie = Math.min(...wiersze.map((w) => w.match(/^ */)[0].length));
    const linie = wiersze.map((w) => w.slice(wciecie).replace(/\s+$/, ''));

    const t = linie[0].match(/^(?:Zadanie:\s*)?(.+?)\s*\((\w+)\)\s*-\s*(.+)$/);
    if (!t) { blad(`${plik}: nie rozumiem pierwszej linii komentarza: ${linie[0]}`); return null; }
    const [, nazwa, skrot] = t;
    const reszta = t[3].split(/\s{2,}\(/)[0].trim(); // bez dopisków o samym pliku

    let rok, etap, edycja, oboz = null;
    const e = reszta.match(/^([IVX]+) OIJ,\s*(?:([IV]+) etap|zawody ([IV]+) stopnia)\s*,?\s*\(?([^)]*?)\)?$/);
    const o = reszta.match(/^Letni obóz treningowy OIJ (\d{4}), dzień (\d+)/);
    if (e) {
        rok = RZYM[e[1]];
        etap = RZYM[e[2] || e[3]];
        let dopisek = (e[4] || '').trim();
        if (dopisek === 'próbne') dopisek = 'zadanie próbne';
        edycja = `${e[1]} OIJ · ${ETAP[etap]} etap` + (dopisek ? ` · ${dopisek}` : '');
    } else if (o) {
        oboz = o[1];
        etap = 0;
        edycja = `Letni obóz OIJ ${o[1]} · dzień ${o[2]}`;
    } else {
        blad(`${plik}: nie rozpoznaję edycji „${reszta}”`);
        return null;
    }
    return { nazwa, skrot, rok, etap, oboz, edycja, linie: linie.slice(1), kodOd: m.index + m[0].length };
}

// "Obserwacje: 1. … 2. … Złożoność: …" -> punkty z podpunktami i złożoność.
function pomysl(linie) {
    const punkty = [];
    let zlozonosc = null, akt = null, wciecieSub = -1, gdzie = null;
    const dopisz = (s, dodatek) => (s ? s + ' ' : '') + dodatek;
    for (const w of linie) {
        const tekst = w.trim();
        const wc = w.match(/^ */)[0].length;
        let m;
        if (/^Obserwacje:$/.test(tekst)) continue;
        if (wc === 0 && /^\(.*\)$/.test(tekst)) continue; // dopisek o pliku
        if (wc === 0 && (m = tekst.match(/^Złożoność:\s*(.*)$/))) {
            zlozonosc = m[1];
            gdzie = 'zl';
        } else if (wc === 0 && (m = tekst.match(/^\d+\.\s+(.*)$/))) {
            akt = { t: m[1], sub: [], po: '' };
            punkty.push(akt);
            wciecieSub = -1;
            gdzie = 't';
        } else if (akt && (m = tekst.match(/^(?:-\s+|([a-z]\))\s+)(.*)$/))) {
            akt.sub.push(m[1] ? `${m[1]} ${m[2]}` : m[2]);
            wciecieSub = wc;
            gdzie = 'sub';
        } else if (gdzie === 'zl') {
            zlozonosc = dopisz(zlozonosc, tekst);
        } else if (akt && gdzie === 'sub' && wc > wciecieSub) {
            akt.sub[akt.sub.length - 1] = dopisz(akt.sub[akt.sub.length - 1], tekst);
        } else if (akt && akt.sub.length) {
            akt.po = dopisz(akt.po, tekst);
            gdzie = 'po';
        } else if (akt) {
            akt.t = dopisz(akt.t, tekst);
        } else {
            punkty.push({ t: tekst, sub: [], po: '' });
            akt = punkty[punkty.length - 1];
            gdzie = 't';
        }
    }
    // "… Złożoność: O(N)." wpisane na końcu ostatniego punktu
    const ost = punkty[punkty.length - 1];
    if (!zlozonosc && ost) {
        const m = ost.t.match(/^(.*?)\s*Złożoność:\s*(.+)$/);
        if (m) { ost.t = m[1]; zlozonosc = m[2]; }
    }
    return {
        punkty: punkty.map((p) => {
            const o = { t: p.t };
            if (p.sub.length) o.sub = p.sub;
            if (p.po) o.po = p.po;
            return o;
        }),
        zlozonosc,
    };
}

function wBazie(plik, n) {
    let k;
    if (n.oboz) {
        k = baza.filter((z) => z.stage === 0 && norm(z.name) === norm(n.nazwa));
    } else {
        k = baza.filter((z) => z.year === n.rok && z.stage === n.etap && norm(z.name) === norm(n.nazwa));
        // Nazwa w nagłówku bywa odrobinę inna niż oficjalna — wtedy decyduje kod zadania.
        if (k.length !== 1) k = baza.filter((z) => z.year === n.rok && z.stage === n.etap && z.code === n.skrot);
    }
    if (k.length !== 1) { blad(`${plik}: ${k.length} pasujących zadań w zadania-oij.json`); return null; }
    if (!/^https:\/\/szkopul\.edu\.pl\/problemset\/problem\/[\w-]+\/site\/$/.test(k[0].url)) {
        blad(`${plik}: nietypowy link do Szkopuła ${k[0].url}`);
        return null;
    }
    return k[0];
}

/* ── budowa ────────────────────────────────────────────────────── */
const wszystkiePliki = fs.readdirSync(DIR).filter((f) => f.endsWith('.cpp')).sort();
const wSprawdzianie = new Map();
const ids = new Set();
const wynik = {
    uwaga: 'Plik generowany przez zadania-oij/sprawdziany.js na podstawie sprawdziany-lista.json — nie edytuj ręcznie.',
    lekcje: {},
    sprawdziany: [],
};

for (const s of lista.sprawdziany) {
    const zadania = [];
    for (const wpis of s.zadania) {
        const plik = wpis.plik;
        if (wSprawdzianie.has(plik)) { blad(`${plik}: jest już w sprawdzianie ${wSprawdzianie.get(plik)}`); continue; }
        wSprawdzianie.set(plik, s.nr);
        const sciezka = path.join(DIR, plik);
        if (!fs.existsSync(sciezka)) { blad(`${plik}: nie ma takiego pliku`); continue; }
        const zrodlo = fs.readFileSync(sciezka, 'utf8').replace(/\r\n/g, '\n');
        const n = naglowek(plik, zrodlo);
        if (!n) continue;
        const z = wBazie(plik, n);
        if (!z) continue;
        const id = n.oboz ? `oboz${n.oboz}-${z.code}` : `oij${n.rok}-${n.etap}-${z.code}`;
        if (ids.has(id)) { blad(`${plik}: powtórzony identyfikator ${id}`); continue; }
        ids.add(id);
        const tagi = (wpis.tagi || []).map((t) => tag(t, plik)).filter(Boolean);
        if (!tagi.length) blad(`${plik}: zadanie bez tagów`);
        const p = pomysl(n.linie);
        if (!p.punkty.length) blad(`${plik}: pusty opis pomysłu`);
        const kodOd = n.kodOd + (zrodlo.slice(n.kodOd).match(/^\s*/)[0].length);
        const o = {
            id,
            nazwa: z.name,
            skrot: z.code,
            edycja: n.edycja,
            rating: z.rating,
            szkopul: z.url,
            plik,
            tagi,
            pomysl: p,
            zrodlo,
            kodOd,
        };
        if (z.est) o.szac = true;
        if (z.omowienie) o.omowienie = z.omowienie;
        zadania.push(o);
    }
    zadania.sort((a, b) => (a.rating - b.rating) || a.nazwa.localeCompare(b.nazwa, 'pl'));
    wynik.sprawdziany.push({ nr: s.nr, etap: s.etap, progi: s.progi, zadania });
}

[...uzyteLekcje.entries()]
    .sort((a, b) => a[1].kolej - b[1].kolej)
    .forEach(([id, l]) => { wynik.lekcje[id] = l; });

/* ── pominięte ─────────────────────────────────────────────────── */
const pominiete = lista.pominiete || {};
for (const plik of Object.keys(pominiete)) {
    if (!wszystkiePliki.includes(plik)) blad(`pominiete: nie ma pliku ${plik}`);
    if (wSprawdzianie.has(plik)) blad(`${plik}: jest jednocześnie w sprawdzianie i na liście pominiętych`);
}
const bezDecyzji = wszystkiePliki.filter((f) => !wSprawdzianie.has(f) && !(f in pominiete));

if (bledy.length) {
    console.error('Błędy — sprawdziany.json NIE został zapisany:\n  ' + bledy.join('\n  '));
    process.exit(1);
}

const wyjscie = path.join(DIR, 'sprawdziany.json');
fs.writeFileSync(wyjscie, JSON.stringify(wynik) + '\n');

const kb = (fs.statSync(wyjscie).size / 1024).toFixed(0);
console.log(`Zapisano ${path.relative(ROOT, wyjscie)} (${kb} KB)`);
for (const s of wynik.sprawdziany) {
    const [a, b] = s.progi;
    const grupy = [s.zadania.filter((z) => z.rating < a).length,
        s.zadania.filter((z) => z.rating >= a && z.rating < b).length,
        s.zadania.filter((z) => z.rating >= b).length];
    console.log(`  Sprawdzian ${s.nr}.0: ${s.zadania.length} zadań (rozgrzewka ${grupy[0]}, średnie ${grupy[1]}, trudne ${grupy[2]})`);
}

const opisPliku = (plik) => {
    const src = fs.readFileSync(path.join(DIR, plik), 'utf8').replace(/\r\n/g, '\n');
    const n = naglowek(plik, src);
    return n ? `${n.nazwa} (${n.edycja})` : plik;
};
const wgPowodu = new Map();
for (const [plik, powod] of Object.entries(pominiete)) {
    const grupa = powod.split(' (')[0];
    if (!wgPowodu.has(grupa)) wgPowodu.set(grupa, []);
    wgPowodu.get(grupa).push(`${opisPliku(plik)}${powod.includes(' (') ? ' — ' + powod.slice(powod.indexOf('(') + 1, -1) : ''}`);
}
console.log(`\nNie dodane do sprawdzianów (${Object.keys(pominiete).length}):`);
for (const [grupa, zad] of wgPowodu) {
    console.log(`  ${grupa}:`);
    zad.forEach((z) => console.log(`    - ${z}`));
}
if (bezDecyzji.length) {
    console.log(`\nUwaga: ${bezDecyzji.length} plików nie ma ani w sprawdzianach, ani w „pominiete”:`);
    bezDecyzji.forEach((f) => console.log('    - ' + f));
}
