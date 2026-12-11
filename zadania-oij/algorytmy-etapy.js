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
 * Wyjście: HTML między znacznikami <!-- OIJ-ETAPY:START --> i <!-- OIJ-ETAPY:END --> w net.html.
 * Uruchom z dowolnego miejsca:  node zadania-oij/algorytmy-etapy.js
 * Z opcją --sprawdz tylko wypisuje podział tematów, bez zapisu.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const ROOT = path.join(DIR, '..');
const NET = path.join(ROOT, 'net.html');
const czytajJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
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
function domknij(klucze) {
    const wynik = new Set(klucze);
    const stos = [...wynik];
    while (stos.length) for (const w of WYMAGA[stos.pop()] || []) if (!wynik.has(w)) { wynik.add(w); stos.push(w); }
    return [...wynik];
}

/* ── zadania: indywidualne (decydują o podziale) i dodatkowe (drużynowe OIG, obóz OIJ) ── */
const wszystkie = Object.entries(dane.zadania).map(([id, z]) => ({ id, ...z, potrzebne: domknij(z.potrzebne || []) }));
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
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const RZYM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV'];
const ETAP = ['', 'I', 'II', 'III'];
/* Szkopuł nazywa edycje XII i XIII raz OIG, raz MOI — na stronie zawsze MOI (tak jak w tekstach sekcji). */
const zawody = (z) => (z.comp === 'OIG' && z.edycja >= 12 ? 'MOI' : z.comp);
const edycja = (z) => `${RZYM[z.edycja]} ${zawody(z)}`;
const rokObozu = (z) => (String(z.zawody).match(/\b(20\d\d)\b/) || [, ''])[1];
const nowsze = (a, b) => (b.comp === 'OIJ') - (a.comp === 'OIJ') || b.edycja - a.edycja || a.nazwa.localeCompare(b.nazwa, 'pl');
const najpierwPunktowane = (a, b) => !!a.proba - !!b.proba || nowsze(a, b);
const liczbaTematow = (n) => (n === 1 ? '1 temat' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? `${n} tematy` : `${n} tematów`);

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

function zadanieHtml(z, zEtapem) {
    const opis = opisZadania(z, zEtapem);
    const tytul = `${z.nazwa} — ${opisZawodow(z)}`;
    const tresc = `<span class="oe-z-nazwa">${esc(z.nazwa)}</span><small>${esc(opis)}</small>`;
    const klasa = `oe-zad${z.proba ? ' oe-zad-proba' : ''}`;
    return z.szkopul
        ? `<li><a class="${klasa}" href="${esc(z.szkopul)}" target="_blank" rel="noopener" title="${esc(tytul)} — otwórz na Szkopule">${tresc}</a></li>`
        : `<li><span class="${klasa}" title="${esc(tytul)}">${tresc}</span></li>`;
}

/* Pierwsze 4 zadania widać od razu, reszta pokazuje się po kliknięciu „+N” (bez JS: :has(details[open]) w CSS). */
function listaZadan(lista, zEtapem, widoczne = 4) {
    const glowna = lista.slice(0, widoczne).map((z) => zadanieHtml(z, zEtapem)).join('');
    const reszta = lista.slice(widoczne);
    const wiecej = reszta.length
        ? reszta.map((z) => zadanieHtml(z, zEtapem).replace('<li>', '<li class="oe-z-reszta">')).join('')
            + `<li class="oe-z-wiecej"><details><summary title="Pokaż pozostałe zadania">+${reszta.length}</summary></details></li>`
        : '';
    return `<ul class="oe-zadania">${glowna}${wiecej}</ul>`;
}

/* ── linki: lekcje C++ (/c++_logika/plik.html#kotwica) i kompendium (#temat=kategoria/temat) muszą istnieć ── */
const tdxSlug = (s) => String(s || '')
    .replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (c) => 'acelnoszzACELNOSZZ'['ąćęłńóśźżĄĆĘŁŃÓŚŹŻ'.indexOf(c)])
    .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const kompendium = new Map(); // "kategoria/temat" -> czy temat ma treść
for (const c of czytajJson(path.join(ROOT, 'network-data.json'))) {
    for (const t of c.topics) {
        const nazwa = typeof t === 'string' ? t : t.name;
        const tresc = typeof t !== 'string' && (t.sections || []).some((s) => (s.links || []).length + (s.tasks || []).length + (s.videos || []).length > 0);
        kompendium.set(`${tdxSlug(c.cat)}/${tdxSlug(nazwa)}`, !!tresc);
    }
}
const kotwiceLekcji = new Map(); // plik -> Set(id)
function sprawdzLink(url, gdzie) {
    let m;
    if ((m = url.match(/^\/c\+\+_logika\/([\w-]+\.html)#([\w-]+)$/))) {
        if (!kotwiceLekcji.has(m[1])) {
            const p = path.join(ROOT, 'c++_logika', m[1]);
            kotwiceLekcji.set(m[1], fs.existsSync(p) ? new Set([...fs.readFileSync(p, 'utf8').matchAll(/\bid="([^"]+)"/g)].map((x) => x[1])) : null);
        }
        const ids = kotwiceLekcji.get(m[1]);
        if (!ids) bledy.push(`${gdzie}: nie ma lekcji ${m[1]}`);
        else if (!ids.has(m[2])) bledy.push(`${gdzie}: w lekcji ${m[1]} nie ma kotwicy #${m[2]}`);
    } else if ((m = url.match(/^#temat=([a-z0-9-]+\/[a-z0-9-]+)$/))) {
        if (!kompendium.has(m[1])) bledy.push(`${gdzie}: nie ma tematu kompendium ${m[1]}`);
        else if (!kompendium.get(m[1])) bledy.push(`${gdzie}: temat kompendium ${m[1]} jest pusty`);
    } else if (!/^https:\/\//.test(url)) {
        bledy.push(`${gdzie}: nieobsługiwany adres „${url}”`);
    }
}

/* Zagadnienia pomocnicze: chipy z nazwami (link do karty tematu na stronie albo do lekcji), a ich wyjaśnienia
   rozwija przycisk „wyjaśnienia” na końcu wiersza (bez JS: :has(details[open]) w CSS; na komputerze też dymek title). */
function pomocniczeHtml(t) {
    if (!t.pomocnicze || !t.pomocnicze.length) return '';
    const chipy = t.pomocnicze.map((p) => {
        const tytul = p.opis ? ` title="${esc(p.opis)}"` : '';
        const opis = p.opis ? `<span class="oe-chip-opis">${esc(p.opis)}</span>` : '';
        if (p.temat && !tematy.has(p.temat)) bledy.push(`${t.klucz}: pomocniczy temat „${p.temat}” nie istnieje`);
        if (p.link) sprawdzLink(p.link, `${t.klucz} → „${p.nazwa}”`);
        if (p.temat && naStronie.has(p.temat)) {
            return `<li><a class="oe-chip oe-chip-temat" href="#oe-${esc(p.temat)}"${tytul}>${esc(p.nazwa)}</a>${opis}</li>`;
        }
        if (p.link) return `<li><a class="oe-chip" href="${esc(p.link)}"${tytul}>${esc(p.nazwa)}</a>${opis}</li>`;
        return `<li><span class="oe-chip"${tytul}>${esc(p.nazwa)}</span>${opis}</li>`;
    });
    const przycisk = t.pomocnicze.some((p) => p.opis)
        ? `<li class="oe-pokaz"><details><summary title="Pokaż albo ukryj wyjaśnienia zagadnień"></summary></details></li>`
        : '';
    return `<div class="oe-wiersz"><span class="oe-etykieta">Pomaga zrozumieć</span><ul class="oe-chipy">${chipy.join('')}${przycisk}</ul></div>`;
}

function linkiHtml(t) {
    const linki = (t.linki || []).map((l) => {
        sprawdzLink(l.url, `${t.klucz} → link „${l.nazwa}”`);
        return `<a class="compendium-topic-link" href="${esc(l.url)}"${/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : ''}>${esc(l.nazwa)}</a>`;
    });
    return linki.length ? `<div class="oe-linki">${linki.join('')}</div>` : '';
}

const wymien = (lista) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} i ${lista[lista.length - 1]}` : lista[0] || '');

function kartaHtml(t, rodzaj) {
    if (!t.opis) bledy.push(`${t.klucz}: brak opisu`);
    const u = uzycie.get(t.klucz);
    const p = uzycieProb.get(t.klucz) || { 1: [], 2: [], 3: [] };
    const ileProbnych = p[1].length + p[2].length + p[3].length;
    let dowody, odznaka = '', etykieta, licznik, tytulLicznika, klasa = 'oe-temat';
    if (u) {
        /* zadania z etapów sekcji: najpierw punktowane, na końcu próbne z tych samych etapów */
        const etapy = rodzaj === 'finalista' ? [2] : [3, 1];
        const punkt = etapy.flatMap((e) => u[e]);
        dowody = [...punkt, ...etapy.flatMap((e) => p[e])].sort(najpierwPunktowane);
        if (!punkt.some((z) => z.comp === 'OIJ')) {
            const gdzie = rodzaj === 'finalista' ? 'II etapu' : 'I i III etapu';
            odznaka = `<span class="oe-odznaka" title="W punktowanych zadaniach ${gdzie} ten temat był dotąd potrzebny tylko w dawnej OIG lub MOI (edycje do 2018/19), a w OIJ jeszcze nie">tylko OIG / MOI</span>`;
        }
        etykieta = `Zadania z ${[1, 2, 3].filter((e) => dowody.some((z) => z.etap === e)).map((e) => ETAP[e]).join(' i ')} etapu`;
        licznik = [2, 1, 3].filter((e) => u[e].length).map((e) => `${ETAP[e]} etap: <b>${u[e].length}</b>`)
            .concat(ileProbnych ? [`próbne: <b>${ileProbnych}</b>`] : []).join(' · ');
        tytulLicznika = `W ilu punktowanych zadaniach zawodów indywidualnych (według etapów)${ileProbnych ? ' i w ilu zadaniach próbnych' : ''} ten temat był potrzebny na 100 pkt`;
    } else {
        /* dodatek: temat tylko z zawodów drużynowych OIG, z obozu OIJ albo z zadań próbnych */
        const d = uzycieDod.get(t.klucz) || { druzynowe: [], oboz: [] };
        const pr = [...p[1], ...p[2], ...p[3]];
        dowody = [...d.druzynowe, ...d.oboz, ...pr].sort(nowsze);
        const zrodla = [d.druzynowe.length && 'drużynowe OIG', d.oboz.length && 'obóz OIJ', pr.length && (pr.length === 1 ? 'zadanie próbne' : 'zadania próbne')].filter(Boolean);
        const miejsca = [d.druzynowe.length && 'w zawodach drużynowych OIG', d.oboz.length && 'na letnim obozie treningowym OIJ', pr.length && 'w zadaniach próbnych, za które nie ma punktów'].filter(Boolean);
        odznaka = `<span class="oe-odznaka oe-odznaka-dodatek" title="Ten temat nie był potrzebny w żadnym punktowanym zadaniu zawodów indywidualnych (OIJ, OIG, MOI) — tylko ${wymien(miejsca)}. To dodatek dla ambitnych.">${zrodla.join(' + ')}</span>`;
        const kod = [d.druzynowe.length && 'd', d.oboz.length && 'o', pr.length && 'p'].filter(Boolean).join('');
        etykieta = { d: 'Zadania z zawodów drużynowych OIG', o: 'Zadania z obozu OIJ', do: 'Zadania z zawodów drużynowych i obozu', p: pr.length === 1 ? 'Zadanie próbne' : 'Zadania próbne', dp: 'Zadania drużynowe i próbne', op: 'Zadania z obozu i próbne', dop: 'Zadania drużynowe, z obozu i próbne' }[kod];
        licznik = [d.druzynowe.length && `drużynowe: <b>${d.druzynowe.length}</b>`, d.oboz.length && `obóz: <b>${d.oboz.length}</b>`, pr.length && `próbne: <b>${pr.length}</b>`].filter(Boolean).join(' · ');
        tytulLicznika = `W ilu zadaniach ${wymien([d.druzynowe.length && 'zawodów drużynowych OIG', d.oboz.length && 'obozu OIJ', pr.length && 'próbnych'].filter(Boolean))} ten temat był potrzebny na 100 pkt`;
        klasa += ' oe-dodatek';
    }
    return `<article class="${klasa}" id="oe-${esc(t.klucz)}">
                    <div class="oe-temat-gora">
                        <h4>${esc(t.nazwa)}</h4>
                        ${odznaka}
                    </div>
                    <p class="oe-opis">${t.opis}</p>
                    ${pomocniczeHtml(t)}
                    <div class="oe-wiersz"><span class="oe-etykieta">${etykieta}</span>${listaZadan(dowody, rodzaj !== 'finalista')}</div>
                    <div class="oe-stopka"><span class="oe-licznik" title="${tytulLicznika}">${licznik}</span>${linkiHtml(t)}</div>
                </article>`;
}

function grupyHtml(lista, rodzaj) {
    return opisy.grupy
        .map((g) => {
            const wGrupie = lista.filter((t) => t.grupa === g);
            if (!wGrupie.length) return '';
            return `<section class="oe-grupa reveal">
                <h3 class="oe-grupa-tytul">${esc(g)} <small>${liczbaTematow(wGrupie.length)}</small></h3>
                <div class="oe-siatka">
                ${wGrupie.map((t) => kartaHtml(t, rodzaj)).join('\n                ')}
                </div>
            </section>`;
        })
        .join('\n            ');
}

/* ── statystyki do nagłówków ── */
const wEtapie = (e) => zadania.filter((z) => z.etap === e);
const zOij = (lista) => lista.filter((z) => z.comp === 'OIJ').length;
const edycjeOij = [...new Set(zadania.filter((z) => z.comp === 'OIJ').map((z) => z.edycja))].sort((a, b) => a - b);
const zakresOij = `${RZYM[edycjeOij[0]]}–${RZYM[edycjeOij[edycjeOij.length - 1]]}`; // np. XIV–XX
const liczbaEdycji = new Set(zadania.map((z) => z.edycja)).size;
const s = opisy.sekcje;
/* Polska odmiana po liczbie: {{1 temat|2 tematy|5 tematów}} → forma dla liczby stojącej tuż przed nawiasem,
   a gdy przed nawiasem nie ma liczby — dla liczby z parametru (np. wielkiej liczby w polu paska). */
const forma = (n, [jeden, kilka, wiele]) => (n === 1 ? jeden
    : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? kilka : wiele);
const zamien = (tekst, liczba) => tekst
    .replace(/\{N\}/g, zadania.length).replace(/\{ND\}/g, dodatkowe.length)
    .replace(/\{N1\}/g, wEtapie(1).length).replace(/\{N2\}/g, wEtapie(2).length).replace(/\{N3\}/g, wEtapie(3).length)
    .replace(/\{FL\}/g, finalista.length + laureat.length)
    .replace(/\{F\}/g, finalista.length).replace(/\{LE\}/g, laureatEtapy.length).replace(/\{LD\}/g, dodatki.length).replace(/\{L\}/g, laureat.length)
    .replace(/\{OIJ2\}/g, zOij(wEtapie(2))).replace(/\{OIJ13\}/g, zOij(wEtapie(1)) + zOij(wEtapie(3)))
    .replace(/\{OIJ\}/g, zakresOij).replace(/\{E\}/g, liczbaEdycji).replace(/\{NP\}/g, probne.length)
    .replace(/(\d+)(\s+)\{\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}\}/g, (_, n, sp, a, b, c) => n + sp + forma(Number(n), [a, b, c]))
    .replace(/\{\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}\}/g, (cale, a, b, c) => {
        if (!Number.isFinite(liczba)) { bledy.push(`odmiana bez liczby: ${cale}`); return c; }
        return forma(liczba, [a, b, c]);
    });

function sekcjaHtml(rodzaj, lista) {
    const c = s[rodzaj];
    return `<div id="${c.id}" class="oe-sekcja oe-${rodzaj}">
        <div class="section-header reveal">
            <span class="section-label">${esc(c.etykieta)}</span>
            <h2>${c.tytul}</h2>
            ${c.wstep.map((p) => `<p>${zamien(p)}</p>`).join('\n            ')}
        </div>
        <div class="oe-pasek reveal">
            ${c.pasek.map((p) => `<div class="oe-pasek-pole"><b>${zamien(p.liczba)}</b><span>${zamien(p.opis, Number(zamien(p.liczba)))}</span></div>`).join('\n            ')}
        </div>
        <div class="oe-grupy">
            ${grupyHtml(lista, rodzaj)}
        </div>
    </div>`;
}

const html = `<!-- OIJ-ETAPY:START — generowane przez node zadania-oij/algorytmy-etapy.js, nie edytuj ręcznie -->
    ${sekcjaHtml('finalista', finalista)}

    ${sekcjaHtml('laureat', laureat)}

    <details class="oe-metoda reveal">
        <summary>${esc(s.metoda.tytul)}</summary>
        ${s.metoda.akapity.map((p) => `<p>${zamien(p)}</p>`).join('\n        ')}
    </details>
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

const net = fs.readFileSync(NET, 'utf8');
const re = /<!-- OIJ-ETAPY:START[\s\S]*?<!-- OIJ-ETAPY:END -->/;
if (!re.test(net)) {
    console.error('Brak znaczników <!-- OIJ-ETAPY:START … OIJ-ETAPY:END --> w net.html');
    process.exit(1);
}
fs.writeFileSync(NET, net.replace(re, () => html));
console.log('Zapisano sekcje w net.html');
