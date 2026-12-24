#!/usr/bin/env node
/*
 * Buduje na net.html dwie sekcje:
 *   „Algorytmy i struktury danych na finalistę OIJ” — tematy potrzebne na 100 pkt w co najmniej
 *       jednym punktowanym zadaniu II etapu (to II etap decyduje o awansie do finału),
 *   „Algorytmy i struktury danych na laureata OIJ” — tematy potrzebne w zadaniach I lub III etapu,
 *       których nie ma w żadnym zadaniu II etapu (laureat umie wszystko z obu sekcji),
 *       a na końcu każdej grupy dodatki: tematy potrzebne tylko w zawodach drużynowych OIG,
 *       na obozie OIJ albo w zadaniach próbnych (z odznaką źródła).
 *
 * Wejście:
 *   zadania-oij/tematy-zadan.json — dla każdego zadania z Szkopuła (OIJ, OIG, MOI, obozy):
 *       etap, zawody, link i klucze tematów, bez których nie ma 100 pkt („potrzebne”);
 *       klucze pochodzą z listy tematów w algorytmy-etapy.json.
 *   zadania-oij/algorytmy-etapy.json — opisy tematów: nazwa, grupa, krótki opis, zagadnienia
 *       pomocnicze (z linkami do lekcji C++ albo kompendium) i link do materiałów.
 *       Temat z "pokaz": false nie jest osobną kartą (np. „analiza przypadków” — to nie algorytm).
 *
 * Do „potrzebnych” generator dopisuje tematy, bez których dany temat nie działa (tabela WYMAGA,
 * np. BFS → kolejka), więc w tematy-zadan.json wystarczy wpisać sam BFS.
 *
 * O podziale finalista / laureat decydują punktowane zadania zawodów indywidualnych: OIJ XIV–XX,
 * OIG I–XI i MOI XII–XIII (razem z turą ukrytą). Zadania próbne („proba”: nie dają punktów),
 * zawody drużynowe OIG i obozy OIJ nie decydują o tytule — ich tematy trafiają tylko do dodatków
 * laureata. Zadania próbne są jednak pokazywane na kartach (na końcu listy, z dopiskiem „próbne”).
 *
 * Wygląd jak kompendium: grupy to karty kategorii (dwie kolumny; na telefonie zwinięte), temat to jeden
 * wiersz z liczbą zadań, a kliknięcie otwiera okienko #oeOkno z opisem, zagadnieniami, zadaniami i linkami
 * (treść okienka leży ukryta przy wierszu w .oe-szczegoly). Adres net.html#oe-<klucz> otwiera okienko tematu.
 * Szablony HTML i skrypt okienka są w etapy-wspolne.js — wspólne z sekcjami OI (tagi-oi/algorytmy-etapy.js).
 * Style są ręcznie w net.html (sekcja „OIJ: ALGORYTMY NA FINALISTĘ / LAUREATA”).
 *
 * Wyjście: HTML między znacznikami <!-- OIJ-ETAPY:START --> i <!-- OIJ-ETAPY:END --> w net.html.
 * Uruchom z dowolnego miejsca:  node zadania-oij/algorytmy-etapy.js
 * Z opcją --sprawdz tylko wypisuje podział tematów, bez zapisu.
 */
'use strict';
const path = require('path');
const {
    czytajJson, ETAP, rzymska, forma, liczbaZadan, wymien, odmien, domknij, pomocniczeHtml, linkiHtml, pigulka,
    zadanieHtml, czesciTresci, wierszHtml, katalogHtml, sekcjaHtml, metodaHtml, okno, wstawDoStrony,
} = require('./etapy-wspolne.js');

const DIR = __dirname;
const tylkoSprawdz = process.argv.includes('--sprawdz');

const dane = czytajJson(path.join(DIR, 'tematy-zadan.json'));
const opisy = czytajJson(path.join(DIR, 'algorytmy-etapy.json'));

const tematy = new Map(opisy.tematy.map((t) => [t.klucz, t]));
const bledy = [];

/* ── tematy, które zawsze idą w parze: kto potrzebuje klucza, potrzebuje też tych po prawej
      (np. BFS nie działa bez kolejki, DP na maskach bez masek bitowych) ── */
const WYMAGA = {
    'bfs': ['kolejka'],
    'stos-monotoniczny': ['stos'],
    'drzewo-przedzialowe-lazy': ['drzewo-przedzialowe'],
    'dsu-parzystosc': ['dsu'],
    'nim-grundy': ['teoria-gier'],
    'sos-dp': ['dp-maski'],
    'dp-maski': ['maski-podzbiory', 'dp'],
    'maski-podzbiory': ['operacje-bitowe'],
    'memoizacja': ['rekurencja', 'dp'],
    'dp-plansza': ['dp'], 'lis': ['dp'], 'lis-nlogn': ['dp'], 'lcs': ['dp'], 'plecak': ['dp'], 'dp-drzewo': ['dp'],
    'dp-cyfry': ['dp'], 'dp-przedzialy': ['dp'], 'dp-zliczanie': ['dp'], 'dp-optymalizacja': ['dp'],
    'odwrotnosc-modulo': ['modulo'],
    'rozklad-duzych-liczb': ['rozklad'],
    'pick': ['pole-wielokata', 'punkty-kratowe'],
    'otoczka-wypukla': ['iloczyn-wektorowy'],
};

/* ── zadania: indywidualne (decydują o podziale) i dodatkowe (drużynowe OIG, obóz OIJ) ── */
const wszystkie = Object.entries(dane.zadania).map(([id, z]) => ({ id, ...z, potrzebne: domknij(z.potrzebne || [], WYMAGA) }));
for (const [k, w] of Object.entries(WYMAGA)) for (const x of [k, ...w]) if (!tematy.has(x)) bledy.push(`WYMAGA: nieznany temat „${x}”`);
const zadania = wszystkie.filter((z) => !z.druzynowe && !z.oboz && [1, 2, 3].includes(z.etap));
const dodatkowe = wszystkie.filter((z) => z.druzynowe || z.oboz);
for (const z of wszystkie) {
    if (!zadania.includes(z) && !dodatkowe.includes(z)) bledy.push(`${z.id}: zadanie bez etapu 1–3, a nie drużynowe ani z obozu`);
    if (!Array.isArray(dane.zadania[z.id].potrzebne)) bledy.push(`${z.id}: brak listy „potrzebne”`);
    for (const k of z.potrzebne) if (!tematy.has(k)) bledy.push(`${z.id}: nieznany temat „${k}”`);
}

/* ── w których etapach potrzebny jest każdy temat (o podziale decydują tylko zadania punktowane) ── */
const punktowane = zadania.filter((z) => !z.proba);
const probne = zadania.filter((z) => z.proba);
function wgEtapow(lista) {
    const m = new Map(); // klucz -> {1: [zadania], 2: [...], 3: [...]}
    for (const z of lista) {
        for (const k of z.potrzebne) {
            if (!m.has(k)) m.set(k, { 1: [], 2: [], 3: [] });
            m.get(k)[z.etap].push(z);
        }
    }
    return m;
}
const uzycie = wgEtapow(punktowane);
const uzycieProb = wgEtapow(probne);
const uzycieDod = new Map(); // klucz -> {druzynowe: [zadania], oboz: [...]}
for (const z of dodatkowe) {
    for (const k of z.potrzebne) {
        if (!uzycieDod.has(k)) uzycieDod.set(k, { druzynowe: [], oboz: [] });
        uzycieDod.get(k)[z.oboz ? 'oboz' : 'druzynowe'].push(z);
    }
}

const pokazywane = opisy.tematy.filter((t) => t.pokaz !== false);
const finalista = pokazywane.filter((t) => uzycie.has(t.klucz) && uzycie.get(t.klucz)[2].length > 0);
const laureatEtapy = pokazywane.filter((t) => uzycie.has(t.klucz) && uzycie.get(t.klucz)[2].length === 0);
const dodatki = pokazywane.filter((t) => !uzycie.has(t.klucz) && (uzycieDod.has(t.klucz) || uzycieProb.has(t.klucz)));
const laureat = [...laureatEtapy, ...dodatki]; // w każdej grupie najpierw tematy z etapów, potem dodatki
const nieuzyte = pokazywane.filter((t) => !uzycie.has(t.klucz) && !uzycieDod.has(t.klucz) && !uzycieProb.has(t.klucz));
const naStronie = new Set([...finalista, ...laureat].map((t) => t.klucz)); // tematy z własną kartą

/* ── pomocnicze ── */
/* Szkopuł nazywa edycje XII i XIII raz OIG, raz MOI — na stronie zawsze MOI (tak jak w tekstach sekcji). */
const zawody = (z) => (z.comp === 'OIG' && z.edycja >= 12 ? 'MOI' : z.comp);
const edycja = (z) => `${rzymska(z.edycja)} ${zawody(z)}`;
const rokObozu = (z) => (String(z.zawody).match(/\b(20\d\d)\b/) || [, ''])[1];
const nowsze = (a, b) => (b.comp === 'OIJ') - (a.comp === 'OIJ') || b.edycja - a.edycja || a.nazwa.localeCompare(b.nazwa, 'pl');
const najpierwPunktowane = (a, b) => !!a.proba - !!b.proba || nowsze(a, b);

function opisZadania(z, zEtapem) {
    if (z.oboz) return `obóz OIJ ${rokObozu(z)}`.trim();
    if (z.druzynowe) return `${edycja(z)} · drużynowe, ${ETAP[z.etap]} etap`;
    return `${edycja(z)}${zEtapem ? ` · ${ETAP[z.etap]} etap` : ''}${z.proba ? ' · próbne' : ''}`;
}

/* Pełny opis zawodów do dymku, złożony z pól (surowe nazwy ze Szkopuła są niejednolite). */
function opisZawodow(z) {
    if (z.oboz) return z.zawody; // np. „Letni obóz treningowy OIJ 2020, dzień 2”
    const czesci = [edycja(z)];
    if (z.druzynowe) czesci.push('zawody drużynowe');
    czesci.push(`${ETAP[z.etap]} etap`);
    if (z.ukryta) czesci.push('tura ukryta');
    if (/zadanie otwarte/.test(z.zawody)) czesci.push('zadanie otwarte');
    if (z.proba) czesci.push('zadanie próbne, bez punktów');
    return czesci.join(', ');
}

const zadanie = (z, zEtapem) => zadanieHtml({ nazwa: z.nazwa, opis: opisZadania(z, zEtapem), tytul: `${z.nazwa} — ${opisZawodow(z)}`, url: z.szkopul, proba: z.proba });
const adresTematu = (klucz) => (naStronie.has(klucz) ? `#oe-${klucz}` : null);

/* Wszystko, co wiadomo o temacie w danej sekcji: zadania-dowody, odznaka, liczniki. */
function daneTematu(t, rodzaj) {
    if (!t.opis) bledy.push(`${t.klucz}: brak opisu`);
    const u = uzycie.get(t.klucz);
    const p = uzycieProb.get(t.klucz) || { 1: [], 2: [], 3: [] };
    const ileProbnych = p[1].length + p[2].length + p[3].length;
    const w = { dodatek: !u, odznaka: '', krotka: '' };
    if (u) {
        /* zadania z etapów sekcji: najpierw punktowane, na końcu próbne z tych samych etapów */
        const etapy = rodzaj === 'finalista' ? [2] : [3, 1];
        const punkt = etapy.flatMap((e) => u[e]);
        w.dowody = [...punkt, ...etapy.flatMap((e) => p[e])].sort(najpierwPunktowane);
        if (!punkt.some((z) => z.comp === 'OIJ')) {
            const gdzie = rodzaj === 'finalista' ? 'II etapu' : 'I i III etapu';
            const tytul = `W punktowanych zadaniach ${gdzie} ten temat był dotąd potrzebny tylko w dawnej OIG lub MOI (edycje do 2018/19), a w OIJ jeszcze nie`;
            w.odznaka = `<span class="oe-odznaka" title="${tytul}">tylko OIG / MOI</span>`;
            w.krotka = `<span class="oe-odznaka" title="${tytul}">OIG / MOI</span>`;
        }
        w.etykieta = `Zadania z ${[1, 2, 3].filter((e) => w.dowody.some((z) => z.etap === e)).map((e) => ETAP[e]).join(' i ')} etapu`;
        const tytulLicznika = `W ilu punktowanych zadaniach zawodów indywidualnych (według etapów)${ileProbnych ? ' i w ilu zadaniach próbnych' : ''} ten temat był potrzebny na 100 pkt`;
        w.pigulki = [2, 1, 3].filter((e) => u[e].length).map((e) => pigulka(u[e].length, `${ETAP[e]} etap`, tytulLicznika))
            .concat(ileProbnych ? [pigulka(ileProbnych, forma(ileProbnych, ['próbne', 'próbne', 'próbnych']), tytulLicznika)] : []);
        w.ile = punkt.length;
        w.tytulIle = `${liczbaZadan(punkt.length)} ${rodzaj === 'finalista' ? 'II etapu' : 'I i III etapu'} z punktami, w których ten temat był potrzebny na 100 pkt`;
    } else {
        /* dodatek: temat tylko z zawodów drużynowych OIG, z obozu OIJ albo z zadań próbnych */
        const d = uzycieDod.get(t.klucz) || { druzynowe: [], oboz: [] };
        const pr = [...p[1], ...p[2], ...p[3]];
        w.dowody = [...d.druzynowe, ...d.oboz, ...pr].sort(nowsze);
        const zrodla = [d.druzynowe.length && 'drużynowe OIG', d.oboz.length && 'obóz OIJ', pr.length && (pr.length === 1 ? 'zadanie próbne' : 'zadania próbne')].filter(Boolean);
        const miejsca = [d.druzynowe.length && 'w zawodach drużynowych OIG', d.oboz.length && 'na letnim obozie treningowym OIJ', pr.length && 'w zadaniach próbnych, za które nie ma punktów'].filter(Boolean);
        const tytul = `Ten temat nie był potrzebny w żadnym punktowanym zadaniu zawodów indywidualnych (OIJ, OIG, MOI) — tylko ${wymien(miejsca)}. To dodatek dla ambitnych.`;
        w.odznaka = `<span class="oe-odznaka oe-odznaka-dodatek" title="${tytul}">${zrodla.join(' + ')}</span>`;
        w.krotka = `<span class="oe-odznaka oe-odznaka-dodatek" title="${tytul}">dodatek</span>`;
        const kod = [d.druzynowe.length && 'd', d.oboz.length && 'o', pr.length && 'p'].filter(Boolean).join('');
        w.etykieta = { d: 'Zadania z zawodów drużynowych OIG', o: 'Zadania z obozu OIJ', do: 'Zadania z zawodów drużynowych i obozu', p: pr.length === 1 ? 'Zadanie próbne' : 'Zadania próbne', dp: 'Zadania drużynowe i próbne', op: 'Zadania z obozu i próbne', dop: 'Zadania drużynowe, z obozu i próbne' }[kod];
        const tytulLicznika = `W ilu zadaniach ${wymien([d.druzynowe.length && 'zawodów drużynowych OIG', d.oboz.length && 'obozu OIJ', pr.length && 'próbnych'].filter(Boolean))} ten temat był potrzebny na 100 pkt`;
        w.pigulki = [d.druzynowe.length && pigulka(d.druzynowe.length, 'drużynowe', tytulLicznika), d.oboz.length && pigulka(d.oboz.length, 'obóz', tytulLicznika),
            pr.length && pigulka(pr.length, forma(pr.length, ['próbne', 'próbne', 'próbnych']), tytulLicznika)].filter(Boolean);
        w.ile = w.dowody.length;
        w.tytulIle = `${liczbaZadan(w.dowody.length)} spoza punktowanych zawodów indywidualnych, w których ten temat był potrzebny na 100 pkt`;
    }
    return w;
}

function wiersz(t, rodzaj, grupa, maks) {
    const w = daneTematu(t, rodzaj);
    return wierszHtml({
        klucz: t.klucz, nazwa: t.nazwa, dodatek: w.dodatek, krotka: w.krotka, ile: w.ile, tytulIle: w.tytulIle, maks,
        szczegoly: {
            kat: `${rodzaj === 'finalista' ? 'Na finalistę OIJ' : 'Na laureata OIJ'} · ${grupa}`,
            meta: w.odznaka + w.pigulki.join(''),
            tresc: czesciTresci({
                opis: t.opis, pomocnicze: pomocniczeHtml(t, { istnieje: (k) => tematy.has(k), adresTematu, bledy }),
                etykieta: w.etykieta, zadania: w.dowody.map((z) => zadanie(z, rodzaj !== 'finalista')), linki: linkiHtml(t, bledy),
            }),
        },
    });
}

function katalog(lista, rodzaj) {
    const maks = Math.max(...lista.map((t) => daneTematu(t, rodzaj).ile));
    return katalogHtml(opisy.grupy.map((g) => ({ nazwa: g, wiersze: lista.filter((t) => t.grupa === g).map((t) => wiersz(t, rodzaj, g, maks)) })));
}

/* ── statystyki do nagłówków ── */
const wEtapie = (e) => zadania.filter((z) => z.etap === e);
const zOij = (lista) => lista.filter((z) => z.comp === 'OIJ').length;
const edycjeOij = [...new Set(zadania.filter((z) => z.comp === 'OIJ').map((z) => z.edycja))].sort((a, b) => a - b);
const zakresOij = `${rzymska(edycjeOij[0])}–${rzymska(edycjeOij[edycjeOij.length - 1])}`; // np. XIV–XX
const liczbaEdycji = new Set(zadania.map((z) => z.edycja)).size;
const s = opisy.sekcje;
const zamien = (tekst, liczba) => odmien(tekst
    .replace(/\{N\}/g, zadania.length).replace(/\{ND\}/g, dodatkowe.length)
    .replace(/\{N1\}/g, wEtapie(1).length).replace(/\{N2\}/g, wEtapie(2).length).replace(/\{N3\}/g, wEtapie(3).length)
    .replace(/\{FL\}/g, finalista.length + laureat.length)
    .replace(/\{F\}/g, finalista.length).replace(/\{LE\}/g, laureatEtapy.length).replace(/\{LD\}/g, dodatki.length).replace(/\{L\}/g, laureat.length)
    .replace(/\{OIJ2\}/g, zOij(wEtapie(2))).replace(/\{OIJ13\}/g, zOij(wEtapie(1)) + zOij(wEtapie(3)))
    .replace(/\{OIJ\}/g, zakresOij).replace(/\{E\}/g, liczbaEdycji).replace(/\{NP\}/g, probne.length), liczba, bledy);

function sekcja(rodzaj, lista) {
    const c = s[rodzaj];
    return sekcjaHtml({
        id: c.id, rodzaj, etykieta: c.etykieta, tytul: c.tytul, ile: lista.length,
        pasek: c.pasek.map((p) => ({ liczba: zamien(p.liczba), opis: zamien(p.opis, Number(zamien(p.liczba))) })),
        wstep: c.wstep.map((p) => zamien(p)),
        legenda: `Liczba przy temacie to punktowane zadania ${rodzaj === 'finalista' ? 'II etapu' : 'I i III etapu'}, w których był potrzebny${rodzaj === 'laureat' ? ' (przy dodatkach: zadania drużynowe, z obozu i próbne)' : ''}.`,
        katalog: katalog(lista, rodzaj),
    });
}

const html = `<!-- OIJ-ETAPY:START — generowane przez node zadania-oij/algorytmy-etapy.js, nie edytuj ręcznie -->
    ${sekcja('finalista', finalista)}

    ${sekcja('laureat', laureat)}

    ${metodaHtml(s.metoda.tytul, s.metoda.akapity.map((p) => zamien(p)))}

    ${okno}
    <!-- OIJ-ETAPY:END -->`;

/* ── raport ── */
console.log(`Zadań indywidualnych: ${zadania.length} (I: ${wEtapie(1).length}, II: ${wEtapie(2).length}, III: ${wEtapie(3).length}), w tym próbnych: ${probne.length}; drużynowych i z obozu: ${dodatkowe.length}; edycje OIJ ${zakresOij}, wszystkich edycji ${liczbaEdycji}`);
console.log(`Finalista (${finalista.length}): ${finalista.map((t) => t.klucz).join(', ')}`);
console.log(`Laureat z etapów (${laureatEtapy.length}): ${laureatEtapy.map((t) => t.klucz).join(', ')}`);
console.log(`Laureat, dodatki (${dodatki.length}): ${dodatki.map((t) => t.klucz).join(', ')}`);
if (nieuzyte.length) console.log(`Opisane, ale w żadnym zadaniu: ${nieuzyte.map((t) => t.klucz).join(', ')}`);
for (const t of [...finalista, ...laureat]) {
    if (!opisy.grupy.includes(t.grupa)) bledy.push(`${t.klucz}: nieznana grupa „${t.grupa}”`);
}

if (bledy.length) {
    console.error('\nBłędy:\n  ' + [...new Set(bledy)].join('\n  '));
    process.exit(1);
}
if (tylkoSprawdz) process.exit(0);

wstawDoStrony('OIJ-ETAPY', html);
console.log('Zapisano sekcje w net.html');
