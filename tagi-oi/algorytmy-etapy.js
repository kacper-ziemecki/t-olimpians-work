#!/usr/bin/env node
/*
 * Buduje na net.html dwie sekcje — odpowiedniki sekcji OIJ (zadania-oij/algorytmy-etapy.js):
 *   „Algorytmy i struktury danych na finalistę OI” — tematy potrzebne na 100 pkt w co najmniej jednym
 *       punktowanym zadaniu II etapu (finalistą zostaje każdy, kto awansuje do III etapu),
 *   „Algorytmy i struktury danych na laureata OI” — tematy potrzebne w zadaniach I lub III etapu, których
 *       nie ma w żadnym punktowanym zadaniu II etapu (laureat umie wszystko z obu sekcji), a na końcu grup
 *       dodatki: tematy potrzebne tylko w dniach próbnych (nie dają punktów).
 *
 * Wejście:
 *   tagi-oi/tagi.json          — wszystkie zadania OI ze Szkopuła: edycja, etap, dzień, link (to samo źródło co tagi-oi.html),
 *   tagi-oi/tematy-zadan.json  — dla każdego zadania klucze tematów, bez których nie ma 100 pkt („potrzebne”),
 *   tagi-oi/algorytmy-etapy.json — teksty sekcji i lista tematów: nazwa, grupa, opis, zagadnienia pomocnicze, linki,
 *       „wymaga” (tematy, bez których ten nie działa; generator dopisuje je sam). Temat z "zOij": true bierze
 *       brakujące pola z zadania-oij/algorytmy-etapy.json, więc wspólne opisy są w jednym miejscu.
 *       Temat z "pokaz": false nie ma karty (np. „analiza przypadków” to nie algorytm).
 *
 * Dni próbne nie decydują o podziale; ich zadania są na kartach na końcu listy, z dopiskiem „próbne”.
 * W XXVII OI zamiast finału były eliminacje do IOI — liczą się jako III etap.
 *
 * Wyjście:
 *   net.html — HTML między <!-- OI-ETAPY:START --> i <!-- OI-ETAPY:END --> (nagłówki i wiersze tematów),
 *   tagi-oi/okienka.json — treść okienek tematów; skrypt okienka (etapy-wspolne.js) pobiera ją przy rozwinięciu
 *       sekcji, żeby nie powiększać net.html. Adres net.html#oe-oi-<klucz> otwiera okienko tematu.
 * Uruchom z dowolnego miejsca:  node tagi-oi/algorytmy-etapy.js
 * Z opcją --sprawdz tylko wypisuje podział tematów, bez zapisu.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
    ROOT, czytajJson, ETAP, rzymska, forma, liczbaZadan, odmien, domknij, pomocniczeHtml, linkiHtml, pigulka,
    zadanieHtml, czesciTresci, wierszHtml, katalogHtml, sekcjaHtml, metodaHtml, wstawDoStrony,
} = require('../zadania-oij/etapy-wspolne.js');

const DIR = __dirname;
const OKIENKA = 'tagi-oi/okienka.json';
const OSTATNICH = 10; // „dawne edycje” = temat niepotrzebny w tylu ostatnich edycjach
const tylkoSprawdz = process.argv.includes('--sprawdz');
const bledy = [];

/* ── dane ── */
const tagi = czytajJson(path.join(DIR, 'tagi.json'));
const przypisane = czytajJson(path.join(DIR, 'tematy-zadan.json')).zadania;
const opisy = czytajJson(path.join(DIR, 'algorytmy-etapy.json'));
const opisyOij = czytajJson(path.join(ROOT, 'zadania-oij', 'algorytmy-etapy.json'));
const zOij = new Map(opisyOij.tematy.map((t) => [t.klucz, t]));
const listaTematow = opisy.tematy.map((t) => {
    if (t.zOij && !zOij.has(t.klucz)) bledy.push(`${t.klucz}: zOij, ale nie ma go w zadania-oij/algorytmy-etapy.json`);
    return t.zOij ? { ...zOij.get(t.klucz), ...t } : t;
});
const tematy = new Map(listaTematow.map((t) => [t.klucz, t]));
if (tematy.size !== listaTematow.length) bledy.push('powtórzony klucz tematu');
const wymaga = Object.fromEntries(listaTematow.map((t) => [t.klucz, t.wymaga || []]));
for (const t of listaTematow) for (const w of wymaga[t.klucz]) if (!tematy.has(w)) bledy.push(`${t.klucz}: wymaga nieznanego tematu „${w}”`);

const zadania = tagi.zadania.map((z) => {
    const wpis = przypisane[z.id];
    if (!wpis || !Array.isArray(wpis.potrzebne)) bledy.push(`${z.id}: brak listy „potrzebne” w tematy-zadan.json`);
    const klucze = (wpis && wpis.potrzebne) || [];
    for (const k of klucze) if (!tematy.has(k)) bledy.push(`${z.id}: nieznany temat „${k}”`);
    return { ...z, proba: /próbny/.test(z.dzien), eliminacje: /^elem/.test(z.tura || ''), potrzebne: domknij(klucze, wymaga) };
});
for (const id of Object.keys(przypisane)) if (!tagi.zadania.some((z) => z.id === id)) bledy.push(`tematy-zadan.json: nieznane zadanie ${id}`);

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
const PUSTE = { 1: [], 2: [], 3: [] };
const uzycie = wgEtapow(punktowane);
const uzycieProb = wgEtapow(probne);

const pokazywane = listaTematow.filter((t) => t.pokaz !== false);
const finalista = pokazywane.filter((t) => uzycie.has(t.klucz) && uzycie.get(t.klucz)[2].length > 0);
const laureatEtapy = pokazywane.filter((t) => uzycie.has(t.klucz) && uzycie.get(t.klucz)[2].length === 0);
const dodatki = pokazywane.filter((t) => !uzycie.has(t.klucz) && uzycieProb.has(t.klucz));
const laureat = [...laureatEtapy, ...dodatki]; // w każdej grupie najpierw tematy z etapów, potem dodatki
const nieuzyte = pokazywane.filter((t) => !uzycie.has(t.klucz) && !uzycieProb.has(t.klucz));
const naStronie = new Set([...finalista, ...laureat].map((t) => t.klucz)); // tematy z własną kartą

/* ── edycje ── */
const wEtapie = (e) => punktowane.filter((z) => z.etap === e);
const edycje = (lista) => [...new Set(lista.map((z) => z.edycja))].sort((a, b) => a - b);
const zakres = (l) => (l.length > 1 ? `${rzymska(l[0])}–${rzymska(l[l.length - 1])}` : rzymska(l[0]));
const edycje2 = edycje(wEtapie(2));
const ostatnia = edycje2[edycje2.length - 1]; // ostatnia edycja z zadaniami II etapu
const odNowych = ostatnia - OSTATNICH + 1; // od tej edycji liczy się „niedawno”
const niedawno = (lista) => lista.some((z) => z.edycja >= odNowych);
const zakresNowych = zakres([odNowych, ostatnia]);

/* ── zadanie w okienku ── */
const nowsze = (a, b) => !!a.proba - !!b.proba || b.edycja - a.edycja || a.nazwa.localeCompare(b.nazwa, 'pl');
const nazwaEtapu = (z) => (z.eliminacje ? 'eliminacje IOI' : `${ETAP[z.etap]} etap`);
function zadanie(z, zEtapem) {
    const zawody = [`${rzymska(z.edycja)} OI (${tagi.lata[z.edycja]})`, z.eliminacje ? 'eliminacje do IOI (zamiast finału)' : `${ETAP[z.etap]} etap`,
        z.dzien && !z.proba ? z.dzien : '', z.proba ? 'dzień próbny, bez punktów' : ''].filter(Boolean).join(', ');
    return zadanieHtml({
        nazwa: z.nazwa, tytul: `${z.nazwa} — ${zawody}`, url: `${z.url}?key=statement`, proba: z.proba,
        opis: `${rzymska(z.edycja)} OI${zEtapem ? ` · ${nazwaEtapu(z)}` : ''}${z.proba ? ' · próbne' : ''}`,
    });
}

/* Wszystko, co wiadomo o temacie w danej sekcji: zadania-dowody, odznaka, liczniki. */
function daneTematu(t, rodzaj) {
    const u = uzycie.get(t.klucz);
    const p = uzycieProb.get(t.klucz) || PUSTE;
    const ileProbnych = p[1].length + p[2].length + p[3].length;
    const w = { dodatek: !u, odznaka: '', krotka: '' };
    if (u) {
        /* zadania z etapów sekcji: najpierw punktowane, na końcu próbne z tych samych etapów */
        const etapy = rodzaj === 'finalista' ? [2] : [3, 1];
        const gdzie = rodzaj === 'finalista' ? 'II etapu' : 'I i III etapu';
        const punkt = etapy.flatMap((e) => u[e]);
        w.dowody = [...punkt, ...etapy.flatMap((e) => p[e])].sort(nowsze);
        if (!niedawno(punkt)) {
            const kiedy = Math.max(...punkt.map((z) => z.edycja));
            const tytul = `W punktowanych zadaniach ${gdzie} ten temat był ostatnio potrzebny w ${rzymska(kiedy)} OI (${tagi.lata[kiedy]}), a w ostatnich ${OSTATNICH} edycjach (${zakresNowych}) ani razu`;
            w.odznaka = `<span class="oe-odznaka" title="${tytul}">tylko dawne edycje</span>`;
            w.krotka = `<span class="oe-odznaka" title="${tytul}">dawne</span>`;
        }
        w.etykieta = `Zadania z ${[1, 2, 3].filter((e) => w.dowody.some((z) => z.etap === e)).map((e) => ETAP[e]).join(' i ')} etapu`;
        const tytulLicznika = `W ilu punktowanych zadaniach (według etapów)${ileProbnych ? ' i w ilu zadaniach próbnych' : ''} ten temat był potrzebny na 100 pkt`;
        w.pigulki = [2, 1, 3].filter((e) => u[e].length).map((e) => pigulka(u[e].length, `${ETAP[e]} etap`, tytulLicznika))
            .concat(ileProbnych ? [pigulka(ileProbnych, forma(ileProbnych, ['próbne', 'próbne', 'próbnych']), tytulLicznika)] : []);
        w.ile = punkt.length;
        w.tytulIle = `${liczbaZadan(punkt.length)} ${gdzie} z punktami, w których ten temat był potrzebny na 100 pkt`;
    } else {
        /* dodatek: temat tylko z zadań dnia próbnego */
        w.dowody = [...p[1], ...p[2], ...p[3]].sort(nowsze);
        const tytul = 'Ten temat nie był potrzebny w żadnym punktowanym zadaniu OI — tylko w zadaniach z dnia próbnego, za które nie ma punktów. To dodatek dla ambitnych.';
        w.odznaka = `<span class="oe-odznaka oe-odznaka-dodatek" title="${tytul}">${ileProbnych === 1 ? 'zadanie próbne' : 'zadania próbne'}</span>`;
        w.krotka = `<span class="oe-odznaka oe-odznaka-dodatek" title="${tytul}">dodatek</span>`;
        w.etykieta = ileProbnych === 1 ? 'Zadanie próbne' : 'Zadania próbne';
        w.pigulki = [pigulka(ileProbnych, forma(ileProbnych, ['próbne', 'próbne', 'próbnych']), 'W ilu zadaniach próbnych ten temat był potrzebny na 100 pkt')];
        w.ile = ileProbnych;
        w.tytulIle = `${liczbaZadan(ileProbnych)} z dnia próbnego, w których ten temat był potrzebny na 100 pkt`;
    }
    return w;
}

/* ── wiersze na stronie + treść okienek do osobnego pliku ── */
const okienka = { zadania: {}, tematy: {} };
/* zagadnienie pomocnicze prowadzi do karty OI, a gdy temat ma kartę tylko w sekcjach OIJ — do niej */
const kartyOij = new Set([...fs.readFileSync(path.join(ROOT, 'net.html'), 'utf8').matchAll(/<li id="oe-(?!oi-)([\w-]+)"/g)].map((m) => m[1]));
const adresTematu = (klucz) => (naStronie.has(klucz) ? `#oe-oi-${klucz}` : kartyOij.has(klucz) ? `#oe-${klucz}` : null);
const istnieje = (klucz) => tematy.has(klucz) || zOij.has(klucz);
function wiersz(t, rodzaj, maks) {
    if (!t.opis) bledy.push(`${t.klucz}: brak opisu`);
    if (!opisy.grupy.includes(t.grupa)) bledy.push(`${t.klucz}: nieznana grupa „${t.grupa}”`);
    const w = daneTematu(t, rodzaj);
    const zEtapem = rodzaj !== 'finalista';
    /* zadanie jest w wielu tematach, więc w treści zostaje tylko {{id}}, a gotowy wpis jest raz w okienka.zadania */
    const miejsca = w.dowody.map((z) => {
        const id = z.id + (zEtapem ? '' : '-bez-etapu');
        okienka.zadania[id] = zadanie(z, zEtapem);
        return `{{${id}}}`;
    });
    okienka.tematy[`oi-${t.klucz}`] = {
        meta: w.odznaka + w.pigulki.join(''),
        tresc: czesciTresci({
            opis: t.opis, pomocnicze: pomocniczeHtml(t, { istnieje, adresTematu, bledy }),
            etykieta: w.etykieta, zadania: miejsca, linki: linkiHtml(t, bledy),
        }).join(''),
    };
    return wierszHtml({ klucz: `oi-${t.klucz}`, nazwa: t.nazwa, dodatek: w.dodatek, krotka: w.krotka, ile: w.ile, tytulIle: w.tytulIle, maks });
}
function katalog(lista, rodzaj) {
    const maks = Math.max(...lista.map((t) => daneTematu(t, rodzaj).ile));
    return katalogHtml(opisy.grupy.map((g) => ({ nazwa: g, wiersze: lista.filter((t) => t.grupa === g).map((t) => wiersz(t, rodzaj, maks)) })));
}

/* ── teksty sekcji ── */
const s = opisy.sekcje;
const LICZBY = {
    F: finalista.length, F10: finalista.filter((t) => niedawno(uzycie.get(t.klucz)[2])).length,
    LE: laureatEtapy.length, LE10: laureatEtapy.filter((t) => niedawno([...uzycie.get(t.klucz)[1], ...uzycie.get(t.klucz)[3]])).length,
    LD: dodatki.length, FL: finalista.length + laureat.length,
    N: zadania.length, NP: probne.length, N1: wEtapie(1).length, N2: wEtapie(2).length, N3: wEtapie(3).length,
    E2: edycje2.length, EDYCJE: zakres(edycje(zadania)), EDYCJE2: zakres(edycje2), NOWE: zakresNowych, OSTATNICH,
    /* zadania z analizą naszego kodu i takie, które znamy tylko z treści (nie mamy jeszcze rozwiązania) */
    KOD: zadania.filter((z) => z.zrodlo !== 'tresc').length, BEZ: zadania.filter((z) => z.zrodlo === 'tresc').length,
};
const zamien = (tekst, liczba) => odmien(tekst.replace(/\{([A-Z][A-Z0-9]*)\}/g, (cale, k) => {
    if (!(k in LICZBY)) { bledy.push(`nieznane pole ${cale} w tekstach sekcji`); return cale; }
    return LICZBY[k];
}), liczba, bledy);

function sekcja(rodzaj, lista, plik) {
    const c = s[rodzaj];
    return sekcjaHtml({
        id: c.id, rodzaj, etykieta: c.etykieta, tytul: c.tytul, ile: lista.length,
        pasek: c.pasek.map((p) => ({ liczba: zamien(p.liczba), opis: zamien(p.opis, Number(zamien(p.liczba))) })),
        wstep: c.wstep.map((p) => zamien(p)),
        legenda: `Liczba przy temacie to punktowane zadania ${rodzaj === 'finalista' ? 'II etapu' : 'I i III etapu'}, w których był potrzebny${rodzaj === 'laureat' && dodatki.length ? ' (przy dodatkach: zadania z dni próbnych)' : ''}.`,
        katalog: katalog(lista, rodzaj),
        okienka: { kat: rodzaj === 'finalista' ? 'Na finalistę OI' : 'Na laureata OI', plik },
    });
}

/* ── raport ── */
const krotko = (t) => { const u = uzycie.get(t.klucz) || uzycieProb.get(t.klucz) || PUSTE; return `${t.klucz} ${u[2].length}/${u[1].length}/${u[3].length}`; };
console.log(`Zadań: ${zadania.length}, punktowanych ${punktowane.length} (I: ${LICZBY.N1}, II: ${LICZBY.N2}, III: ${LICZBY.N3}), próbnych ${probne.length}; edycje ${LICZBY.EDYCJE}, II etap ${LICZBY.EDYCJE2}, ostatnie ${OSTATNICH}: ${zakresNowych}`);
console.log(`Finalista (${finalista.length}, w tym ${LICZBY.F10} niedawno; liczby: II/I/III etap): ${finalista.map(krotko).join(', ')}`);
console.log(`Laureat z etapów (${laureatEtapy.length}, w tym ${LICZBY.LE10} niedawno): ${laureatEtapy.map(krotko).join(', ')}`);
console.log(`Laureat, dodatki (${dodatki.length}): ${dodatki.map(krotko).join(', ')}`);
if (nieuzyte.length) console.log(`Opisane, ale w żadnym zadaniu: ${nieuzyte.map((t) => t.klucz).join(', ')}`);

/* treść okienek zależy od wierszy, a adres pliku od jego treści (?v=skrót), więc najpierw sekcje, potem skrót */
const MIEJSCE = 'PLIK-Z-OKIENKAMI';
const sekcje = [sekcja('finalista', finalista, MIEJSCE), sekcja('laureat', laureat, MIEJSCE)];
const json = JSON.stringify(okienka);
const plik = `${OKIENKA}?v=${crypto.createHash('sha1').update(json).digest('hex').slice(0, 8)}`;
const html = `<!-- OI-ETAPY:START — generowane przez node tagi-oi/algorytmy-etapy.js, nie edytuj ręcznie -->
    ${sekcje.join('\n\n    ').split(MIEJSCE).join(plik)}

    ${metodaHtml(s.metoda.tytul, s.metoda.akapity.map((p) => zamien(p)))}
    <!-- OI-ETAPY:END -->`;

if (bledy.length) {
    console.error('\nBłędy:\n  ' + [...new Set(bledy)].join('\n  '));
    process.exit(1);
}
if (tylkoSprawdz) process.exit(0);

wstawDoStrony('OI-ETAPY', html);
fs.writeFileSync(path.join(ROOT, OKIENKA), json + '\n');
console.log(`Zapisano sekcje w net.html (${Math.round(html.length / 1024)} KB) i ${OKIENKA} (${Math.round(json.length / 1024)} KB)`);
