#!/usr/bin/env node
/*
 * Buduje dane list zadań przy kafelkach „Sprawdzian wiedzy” (ZADANIA 1.0 / 2.0 / 3.0)
 * na materialy.html:
 *   zadania-oij/sprawdziany.json — katalog: zadania, tagi, trudność, linki do Szkopuła
 *       (czytają go też planer-app i progress-app),
 *   zadania-oij/sprawdziany-rozwiazania.json — pomysł i kod każdego zadania (strona
 *       wczytuje go dopiero po otwarciu rozwiązania).
 *   W katalogu jest też „etapyOlimpiady”: ile różnych zadań I, II i III etapu (wszystkie edycje
 *   OIJ, OIG i MOI z bazy, także te bez rozwiązania w zadania-oij/) trafiło do sprawdzianów —
 *   strona pokazuje to pod „Twój postęp zadań OIJ”.
 *   Pole „finalistaOij”: ile punktów w każdym etapie OIJ XIV–XX dałyby zadania ze sprawdzianów
 *   (pełne punkty za zadanie ze sprawdzianu, 0 za resztę i 0 z testu wiedzy) i czy to wystarczyłoby
 *   na tytuł finalisty — progi i zadania punktowane są w zadania-oij/progi-finalisty.json.
 *
 * Wejście:
 *   zadania-oij/sprawdziany-lista.json — które rozwiązania trafiają do którego
 *       sprawdzianu i z jakimi tagami (tag = "lekcja#część", np. "sortowanie#zachlanne"),
 *       oraz lista pominiętych plików z powodem. Wpis może mieć też:
 *         "rating": 1500 — własny szacunek trudności (wymagany, gdy baza ma tylko płaską
 *                          wartość zastępczą dla całego etapu, jak przy większości zadań OIG),
 *         "szkopul": "https://szkopul.edu.pl/problemset/problem/…/site/" — gdy w bazie
 *                          trzeba wskazać konkretne zadanie,
 *   zadania-oij/*.cpp — rozwiązania (nagłówek komentarza: nazwa, edycja, obserwacje);
 *       edycje OIJ, dawnej OIG (zawody indywidualne i drużynowe), MOI i obozów OIJ,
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

// zglos: gdzie trafiają problemy (domyślnie błędy, które blokują zapis).
function naglowek(plik, src, zglos = blad) {
    const m = src.match(/\/\*([\s\S]*?)\*\//);
    if (!m) { zglos(`${plik}: brak komentarza z opisem rozwiązania`); return null; }
    const wiersze = m[1].split('\n').filter((w) => w.trim() !== '');
    const wciecie = Math.min(...wiersze.map((w) => w.match(/^ */)[0].length));
    const linie = wiersze.map((w) => w.slice(wciecie).replace(/\s+$/, ''));

    const t = linie[0].match(/^(?:Zadanie:\s*)?(.+?)\s*\((\w+)\)\s*-\s*(.+)$/);
    if (!t) { zglos(`${plik}: nie rozumiem pierwszej linii komentarza: ${linie[0]}`); return null; }
    const [, nazwa, skrot] = t;
    const reszta = t[3].split(/\s{2,}\(/)[0].trim(); // bez dopisków o samym pliku

    // OIJ to dawna OIG (Olimpiada Informatyczna Gimnazjalistów); edycje XII i XIII nazywały się MOI.
    // OIG VII–XI miała osobno zawody indywidualne i drużynowe — w bazie to pole „tryb”.
    let rok, etap, edycja, oboz = null, olimpiada = 'OIJ', tryb = null, dopisek = '';
    const e = reszta.match(/^([IVX]+) OIJ,\s*(?:([IV]+) etap|zawody ([IV]+) stopnia)\s*,?\s*\(?([^)]*?)\)?$/);
    const g = reszta.match(/^([IVX]+) (OIG|MOI),\s*(?:zawody (drużynowe|indywidualne)(?:\s*\((próbne)\))?,\s*)?etap ([IV]+)$/);
    const o = reszta.match(/^Letni obóz treningowy OIJ (\d{4}), dzień (\d+)/);
    if (e) {
        rok = RZYM[e[1]];
        etap = RZYM[e[2] || e[3]];
        dopisek = (e[4] || '').trim();
        if (dopisek === 'próbne') dopisek = 'zadanie próbne';
    } else if (g) {
        rok = RZYM[g[1]];
        olimpiada = g[2];
        tryb = g[3] || null;
        etap = RZYM[g[5]];
        if (g[4]) dopisek = 'zawody próbne';
    } else if (o) {
        oboz = o[1];
        etap = 0;
        edycja = `Letni obóz OIJ ${o[1]} · dzień ${o[2]}`;
    } else {
        zglos(`${plik}: nie rozpoznaję edycji „${reszta}”`);
        return null;
    }
    const n = { nazwa, skrot, rok, etap, oboz, olimpiada, tryb, dopisek, edycja, linie: linie.slice(1), kodOd: m.index + m[0].length };
    if (!oboz) n.edycja = opisEdycji(n, etap);
    return n;
}

// „XI OIG · zawody drużynowe · II etap”, „XVII OIJ · I etap · zadanie otwarte”
function opisEdycji(n, etap) {
    const rzym = Object.keys(RZYM).find((k) => RZYM[k] === n.rok);
    return `${rzym} ${n.olimpiada}` + (n.tryb ? ` · zawody ${n.tryb}` : '') + ` · ${ETAP[etap]} etap`
        + (n.dopisek ? ` · ${n.dopisek}` : '');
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

// Kilka nazw w bazie zaczyna się od „Zadanie …”.
const bezZadanie = (s) => s.replace(/^Zadanie\s+/, '');
const nazwaBazy = (z) => norm(bezZadanie(z.name));

// OIJ i obozy nie mają trybu; zawody drużynowe OIG trzeba odróżnić od indywidualnych
// (w niektórych latach indywidualne nie mają w bazie trybu wcale).
function pasujeTryb(z, n) {
    if (n.olimpiada === 'OIJ' || n.oboz) return !z.tryb;
    return n.tryb === 'drużynowe' ? z.tryb === 'drużynowe' : z.tryb !== 'drużynowe';
}

function wBazie(plik, n, wpis, zglos = blad) {
    let k;
    if (wpis.szkopul) {
        k = baza.filter((z) => z.url === wpis.szkopul);
    } else if (n.oboz) {
        k = baza.filter((z) => z.stage === 0 && nazwaBazy(z) === norm(n.nazwa));
    } else {
        const tenRok = baza.filter((z) => z.year === n.rok && pasujeTryb(z, n));
        k = tenRok.filter((z) => z.stage === n.etap && nazwaBazy(z) === norm(n.nazwa));
        // Nazwa w nagłówku bywa odrobinę inna niż oficjalna — wtedy decyduje kod zadania.
        if (!k.length) k = tenRok.filter((z) => z.stage === n.etap && z.code === n.skrot);
        // Etap w nagłówku bywa inny niż w archiwum Szkopuła (np. XI OIG drużynowo) — wtedy wygrywa baza.
        if (!k.length) k = tenRok.filter((z) => nazwaBazy(z) === norm(n.nazwa));
    }
    // To samo zadanie wrzucone na Szkopuła kilka razy (identyczne treści) — bierzemy pierwszy link.
    if (k.length > 1 && k.every((z) => nazwaBazy(z) === nazwaBazy(k[0]) && z.stage === k[0].stage && z.year === k[0].year)) {
        k = [k[0]];
    }
    if (k.length !== 1) { zglos(`${plik}: ${k.length} pasujących zadań w zadania-oij.json`); return null; }
    if (!/^https:\/\/szkopul\.edu\.pl\/problemset\/problem\/[\w-]+\/site\/$/.test(k[0].url)) {
        zglos(`${plik}: nietypowy link do Szkopuła ${k[0].url}`);
        return null;
    }
    return k[0];
}

/* ── budowa ────────────────────────────────────────────────────── */
const wszystkiePliki = fs.readdirSync(DIR).filter((f) => f.endsWith('.cpp')).sort();
const wSprawdzianie = new Map();
const ids = new Set();
// Jedno zadanie z bazy — to samo zadanie wrzucone na Szkopuła kilka razy ma ten sam klucz.
const kluczBazy = (z) => [z.year, z.tryb || '', z.stage, nazwaBazy(z)].join('|');
const kluczeWSprawdzianach = new Set();
const wynik = {
    uwaga: 'Plik generowany przez zadania-oij/sprawdziany.js na podstawie sprawdziany-lista.json — nie edytuj ręcznie. Pomysły i kody rozwiązań są w sprawdziany-rozwiazania.json.',
    lekcje: {},
    sprawdziany: [],
    etapyOlimpiady: [],
    finalistaOij: [],
};
// Pomysł i kod każdego zadania idą do osobnego pliku: katalog wczytuje się razem ze stroną (postęp na mapie),
// a rozwiązania dopiero po otwarciu pierwszego z nich.
const rozwiazania = {
    uwaga: 'Plik generowany przez zadania-oij/sprawdziany.js — pomysł (z komentarza w pliku) i pełny kod każdego zadania z sprawdziany.json.',
    zadania: {},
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
        const z = wBazie(plik, n, wpis);
        if (!z) continue;
        kluczeWSprawdzianach.add(kluczBazy(z));
        // Etap z bazy (archiwum Szkopuła), chyba że baza go nie zna (0 poza obozem).
        const etap = n.oboz || !z.stage ? n.etap : z.stage;
        if (!n.oboz && etap !== n.etap) n.edycja = opisEdycji(n, etap);
        // Identyfikatory zadań OIJ i obozów zostają jak dawniej (planer i lista ucznia trzymają postęp pod nimi).
        const id = n.oboz ? `oboz${n.oboz}-${z.code}`
            : n.olimpiada === 'OIJ' ? `oij${n.rok}-${etap}-${z.code}`
                : `${n.olimpiada.toLowerCase()}${n.rok}-${etap}${n.tryb === 'drużynowe' ? 'd' : ''}-${z.code}`;
        if (ids.has(id)) { blad(`${plik}: powtórzony identyfikator ${id}`); continue; }
        ids.add(id);
        // Rating zastępczy z bazy (płaski dla całego etapu, bez źródła szacunku) musi mieć w liście własny szacunek.
        const zastepczy = z.est && !z.estZrodlo;
        if (zastepczy && !wpis.rating) blad(`${plik}: rating ${z.rating} w bazie to tylko wartość zastępcza — dopisz "rating" w sprawdziany-lista.json`);
        if (wpis.rating && !(wpis.rating >= 800 && wpis.rating <= 3600)) blad(`${plik}: dziwny rating ${wpis.rating}`);
        const tagi = (wpis.tagi || []).map((t) => tag(t, plik)).filter(Boolean);
        if (!tagi.length) blad(`${plik}: zadanie bez tagów`);
        const p = pomysl(n.linie);
        if (!p.punkty.length) blad(`${plik}: pusty opis pomysłu`);
        const kodOd = n.kodOd + (zrodlo.slice(n.kodOd).match(/^\s*/)[0].length);
        const o = {
            id,
            nazwa: bezZadanie(z.name),
            skrot: z.code,
            edycja: n.edycja,
            rating: wpis.rating || z.rating,
            szkopul: z.url,
            plik,
            tagi,
        };
        rozwiazania.zadania[id] = { pomysl: p, zrodlo, kodOd };
        if (z.est || wpis.rating) o.szac = true;
        if (z.omowienie) o.omowienie = z.omowienie;
        zadania.push(o);
    }
    zadania.sort((a, b) => (a.rating - b.rating) || a.nazwa.localeCompare(b.nazwa, 'pl'));
    wynik.sprawdziany.push({ nr: s.nr, etap: s.etap, progi: s.progi, zadania });
}

[...uzyteLekcje.entries()]
    .sort((a, b) => a[1].kolej - b[1].kolej)
    .forEach(([id, l]) => { wynik.lekcje[id] = l; });

/* ── ile zadań z każdego etapu olimpiady jest w sprawdzianach ──── */
// Wszystkie zadania etapu = różne zadania z bazy (wszystkie edycje OIJ, OIG i MOI), także te, których
// rozwiązania nie ma jeszcze w zadania-oij/. Etap jak przy budowie: z bazy, a gdy baza go nie zna
// (0 poza obozem) — z nagłówka rozwiązania. Zadania z obozów nie należą do żadnego etapu.
const ostrzezenia = [];
const wpisyListy = new Map(lista.sprawdziany.flatMap((s) => s.zadania.map((w) => [w.plik, w])));
const etapZadania = new Map(); // klucz bazy -> etap 1–3
for (const plik of wszystkiePliki) {
    const zglos = (msg) => ostrzezenia.push(msg);
    const zrodlo = fs.readFileSync(path.join(DIR, plik), 'utf8').replace(/\r\n/g, '\n');
    const n = naglowek(plik, zrodlo, zglos);
    if (!n || n.oboz) continue;
    const z = wBazie(plik, n, wpisyListy.get(plik) || {}, zglos);
    if (z) etapZadania.set(kluczBazy(z), z.stage || n.etap);
}
for (const z of baza) {
    if (z.stage && !etapZadania.has(kluczBazy(z))) etapZadania.set(kluczBazy(z), z.stage);
}
for (const etap of [1, 2, 3]) {
    const klucze = [...etapZadania].filter(([, e]) => e === etap).map(([k]) => k);
    wynik.etapyOlimpiady.push({
        etap,
        wSprawdzianach: klucze.filter((k) => kluczeWSprawdzianach.has(k)).length,
        wszystkich: klucze.length,
    });
}

/* ── czy zadania ze sprawdzianów wystarczyłyby na tytuł finalisty OIJ ── */
// Uczestnik dostaje pełne punkty za każde zadanie ze sprawdzianów, 0 za resztę i 0 z testu wiedzy.
// Finalista = w każdym etapie z progiem ma co najmniej tyle punktów, ile wynosi próg.
const progiFinalisty = czytajJson(path.join(DIR, 'progi-finalisty.json'));
const RZYM_Z_LICZBY = Object.fromEntries(Object.entries(RZYM).map(([r, n]) => [n, r]));
const uwagiFinalista = [];
const idyWSprawdzianach = new Set(wynik.sprawdziany.flatMap((s) => s.zadania.map((z) => z.id)));
for (const ed of progiFinalisty.edycje) {
    const etapy = ed.etapy.map((e) => {
        if (e.odbyl === false) return { etap: e.etap, odbyl: false };
        const o = { etap: e.etap, pkt: 0, maks: e.test || 0, zadan: e.zadania.length, wSprawdzianach: 0 };
        for (const z of e.zadania) {
            const kod = typeof z === 'string' ? z : z.kod;
            const pkt = typeof z === 'string' ? 100 : z.pkt;
            if (!baza.some((b) => b.year === ed.rok && b.stage === e.etap && b.code === kod)) {
                blad(`progi-finalisty.json: zadania ${kod} (${RZYM_Z_LICZBY[ed.rok]} OIJ, ${ETAP[e.etap]} etap) nie ma w zadania-oij.json`);
            }
            o.maks += pkt;
            if (idyWSprawdzianach.has(`oij${ed.rok}-${e.etap}-${kod}`)) { o.pkt += pkt; o.wSprawdzianach++; }
        }
        if (e.test) o.test = e.test;
        if (e.prog != null) o.prog = e.prog;
        // Zadanie tej edycji w sprawdzianach, którego nie ma ani wśród punktowanych, ani próbnych — pewnie literówka w kodzie.
        const znane = new Set([...e.zadania.map((z) => (typeof z === 'string' ? z : z.kod)), ...(e.proby || [])]);
        for (const id of idyWSprawdzianach) {
            const m = id.match(/^oij(\d+)-(\d)-(.+)$/);
            if (m && +m[1] === ed.rok && +m[2] === e.etap && !znane.has(m[3])) {
                uwagiFinalista.push(`progi-finalisty.json: ${id} jest w sprawdzianach, ale nie ma go ani w „zadania”, ani w „proby”`);
            }
        }
        return o;
    });
    wynik.finalistaOij.push({
        rok: ed.rok,
        edycja: `${RZYM_Z_LICZBY[ed.rok]} OIJ`,
        lata: ed.lata,
        tytul: ed.tytul,
        etapy,
        finalista: etapy.every((e) => e.prog == null || e.pkt >= e.prog),
    });
}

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
const wyjscieRozw = path.join(DIR, 'sprawdziany-rozwiazania.json');
fs.writeFileSync(wyjscieRozw, JSON.stringify(rozwiazania) + '\n');

const kb = (p) => (fs.statSync(p).size / 1024).toFixed(0) + ' KB';
console.log(`Zapisano ${path.relative(ROOT, wyjscie)} (${kb(wyjscie)}) i ${path.relative(ROOT, wyjscieRozw)} (${kb(wyjscieRozw)})`);
for (const s of wynik.sprawdziany) {
    const [a, b] = s.progi;
    const grupy = [s.zadania.filter((z) => z.rating < a).length,
        s.zadania.filter((z) => z.rating >= a && z.rating < b).length,
        s.zadania.filter((z) => z.rating >= b).length];
    console.log(`  Sprawdzian ${s.nr}.0: ${s.zadania.length} zadań (rozgrzewka ${grupy[0]}, średnie ${grupy[1]}, trudne ${grupy[2]})`);
}
console.log('  Z każdego etapu olimpiady w sprawdzianach: ' + wynik.etapyOlimpiady
    .map((e) => `${ETAP[e.etap]} etap ${e.wSprawdzianach} z ${e.wszystkich} (${Math.round(100 * e.wSprawdzianach / e.wszystkich)}%)`)
    .join(', '));
console.log(`  Tytuł finalisty OIJ za same zadania ze sprawdzianów (0 z testu): ${wynik.finalistaOij.filter((e) => e.finalista).length} z ${wynik.finalistaOij.length} edycji`);
for (const ed of wynik.finalistaOij) {
    console.log(`    ${ed.edycja.padEnd(10)} ${ed.finalista ? 'tak' : 'NIE'}  ` + ed.etapy
        .map((e) => `${ETAP[e.etap]}: ${e.odbyl === false ? 'nie było' : `${e.pkt}/${e.maks}${e.prog != null ? ` (próg ${e.prog})` : ''}`}`)
        .join(', '));
}
if (ostrzezenia.length) console.warn('  Uwaga — tych plików nie ma w liczeniu etapów:\n    ' + ostrzezenia.join('\n    '));
if (uwagiFinalista.length) console.warn('  Uwaga:\n    ' + uwagiFinalista.join('\n    '));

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
