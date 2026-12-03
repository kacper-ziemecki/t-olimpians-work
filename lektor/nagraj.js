#!/usr/bin/env node
/* Nagrania lektora AI — głos z ElevenLabs zamiast syntezy mowy przeglądarki (lektor/format.md, 9.3 i 14).
   Lekcję nagrywamy w długich BLOKACH, a nie zdanie po zdaniu: kolejne zdania (także te rozdzielone akcją, ciszą
   albo pytaniem) idą w jednym zapytaniu, więc lektor mówi jednym ciągiem — bez przerw między nagraniami i bez
   skoków barwy głosu. Zdania dzielimy dokładnie tak jak odtwarzacz (te same funkcje z lektor.js), a z czasów znaków,
   które zwraca ElevenLabs, spis zapisuje, gdzie w bloku zaczyna się i kończy każde zdanie i każde jego słowo.
   Pliki: lektor/nagrania/<strona>/<lekcja>.json (spis) i <lekcja>/<klucz>.mp3 (bloki i teksty pytań).

     node lektor/nagraj.js                   nagrywa to, czego brakuje (strony z "glos.nagrania" w manifeście)
     node lektor/nagraj.js --lekcja=int,cin  tylko te lekcje
     node lektor/nagraj.js --sucho           pokazuje podział na bloki i liczy, co trzeba nagrać (nic nie wydaje)
     node lektor/nagraj.js --sprzataj        do tego usuwa pliki mp3, których nie używa już żaden spis
     node lektor/nagraj.js --od-nowa         dzieli lekcje na bloki od zera (zwykle zostają bloki poprzedniego nagrania)
     node lektor/nagraj.js --mimo            nagrywa, nawet gdy według konta może zabraknąć kredytów

   Klucz API: zmienna ELEVENLABS_API_KEY albo plik .claude/elevenlabs-klucz.txt (folder .claude/ jest poza gitem).
   Głos, model i ustawienia: lektor/nagrania/glos.json — ich zmiana oznacza nowe nagrania wszystkich bloków. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

const KORZEN = path.resolve(__dirname, '..');
const API = 'https://api.elevenlabs.io';
const FORMAT = 'lektor-nagrania/2';
const ARG = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true]; }));
const NARAZ = Math.max(1, Math.min(5, +ARG.naraz || 3));     // tyle nagrań jednocześnie (plan Creator pozwala na 5)
const BLOK_MAX = 1800;     // znaków w bloku: dłuższy fragment dzielimy (ok. 2 min mowy, ok. 1 MB mp3)
const BLOK_MIN = 500;      // krótszych bloków nie tworzymy, chyba że lekcja jest krótka
const KONTEKST = 400;      // tyle znaków sąsiednich bloków dostaje model jako kontekst intonacji
// koszt podziału bloku przed zdaniem — im mniejszy, tym mniej słychać szew: po stopie uczeń i tak klika „Dalej”
const PODZIAL = { stop: 0, cisza: 1, rozdzial: 2, zdanie: 3, srodek: 9 };
const KONIEC_ZDANIA = /[.!?…:]["”')\]]*$/;
const SZEW = { 0: '‖', 1: '~', 2: '§', 3: '/', 9: '!' };   // --sucho: gdzie wypada szew między blokami (jak w PODZIAL)
const BRZEG = 0.35;        // s ciszy przed pierwszym i po ostatnim słowie bloku, które zostają w zdaniu (reszta brzegu odpada)

const czekaj = ms => new Promise(r => setTimeout(r, ms));
const zegar = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const skrot = (s, n = 60) => (s.length > n ? s.slice(0, n) + '…' : s);
const t3 = x => Math.round(x * 1000) / 1000;

// funkcje odtwarzacza: lektor.js uruchomiony bez strony przekazuje je przez globalThis.__lektorNode
function odtwarzacz() {
    let api = null;
    const kontekst = vm.createContext({
        console, performance,
        document: { currentScript: null, readyState: 'complete', addEventListener() {} },
        window: {},
        __lektorNode: x => { api = x; },
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, 'lektor.js'), 'utf8'), kontekst, { filename: 'lektor/lektor.js' });
    if (!api) throw new Error('lektor.js nie przekazał funkcji (__lektorNode)');
    return api;
}

function kluczApi() {
    if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
    const plik = path.join(KORZEN, '.claude', 'elevenlabs-klucz.txt');
    if (fs.existsSync(plik)) return fs.readFileSync(plik, 'utf8').replace(/^﻿/, '').trim();
    throw new Error('brak klucza API: ustaw ELEVENLABS_API_KEY albo zapisz klucz w .claude/elevenlabs-klucz.txt');
}

// Co lektor powie w lekcji: zdania z osi czasu (każde z kosztem podziału bloku tuż przed nim)
// i teksty pytań (pytanie, „dobrze”, „źle” — mówione poza osią czasu, każdy osobnym nagraniem).
function teksty(L, manifest, dane) {
    const sl = L.utworzSlownik(manifest.wymowa, dane.wymowa);
    const zdania = [], pytania = [], juz = new Set();
    let granica = Infinity, poprzednie = null, mowa = '';
    for (const u of L.zbudujOs(dane, sl)) {
        if (u.typ === 'zdanie') {
            const koszt = !poprzednie ? 0 : Math.min(granica, KONIEC_ZDANIA.test(poprzednie) ? PODZIAL.zdanie : PODZIAL.srodek);
            zdania.push({ mowa: u.mowa, koszt });
            poprzednie = u.mowa;
            mowa = (mowa + ' ' + u.mowa).slice(-KONTEKST);
            granica = Infinity;
        } else if (u.typ === 'stop') {
            granica = PODZIAL.stop;
            if (u.akcja.pytanie !== undefined) {
                const pyt = L.przetworz(String(u.akcja.pytanie), sl).mowa;
                for (const x of [u.akcja.pytanie, u.akcja.dobrze, u.akcja.zle]) {
                    const m = x ? L.przetworz(String(x), sl).mowa : '';
                    if (m && !juz.has(m)) { juz.add(m); pytania.push({ mowa: m, przed: m === pyt ? mowa.trim() : pyt }); }
                }
            }
        } else if (u.typ === 'cisza') granica = Math.min(granica, PODZIAL.cisza);
        else if (u.rozdzial !== undefined) granica = Math.min(granica, PODZIAL.rozdzial);
    }
    return { zdania, pytania };
}

// Bloki: kolejne zdania lekcji, najwyżej BLOK_MAX znaków. Za długi fragment dzielimy tam, gdzie szew najmniej słychać
// (po stopie, potem w ciszy, na początku rozdziału, na końcu zdania — nigdy w środku zdania), a z równie dobrych miejsc
// wybieramy najpóźniejsze, żeby bloków było jak najmniej.
function podzielNaBloki(zdania) {
    const bloki = [], dl = z => z.mowa.length + 1;
    let a = 0;
    while (a < zdania.length) {
        const reszta = zdania.slice(a).reduce((s, z) => s + dl(z), 0);
        if (reszta <= BLOK_MAX) { bloki.push(zdania.slice(a)); break; }
        let len = 0, best = -1, ostatni = a + 1;
        for (let j = a + 1; j < zdania.length; j++) {
            len += dl(zdania[j - 1]);                // blok = zdania a … j−1
            if (len > BLOK_MAX) break;
            ostatni = j;
            if (len >= BLOK_MIN && reszta - len >= BLOK_MIN / 2 && (best < 0 || zdania[j].koszt <= zdania[best].koszt)) best = j;
        }
        if (best < 0) best = ostatni;
        bloki.push(zdania.slice(a, best));
        a = best;
    }
    return bloki.map(z => ({ zdania: z, tekst: z.map(x => x.mowa).join(' ') }));
}

// Bloki lekcji. Blok poprzedniego nagrania zostaje, jeśli jego zdania nadal stoją w lekcji kolejno — wtedy poprawka
// jednego zdania nagrywa od nowa tylko jego blok. Resztę lekcji dzieli podzielNaBloki. Krótki nowy kawałek (poniżej
// BLOK_MIN) nie zostaje osobnym blokiem, jeśli szew przy nim nie wypada na stopie: nagrywamy go razem z sąsiednim blokiem.
function ulozBloki(zdania, stare) {
    const seg = [];                                  // kolejne odcinki lekcji: { a, b, stary } — zdania a … b−1
    let a = 0, wolne = 0;
    while (a < zdania.length) {
        const st = stare.find(x => a + x.zdania.length <= zdania.length && x.zdania.every((z, i) => zdania[a + i].mowa === z.m));
        if (!st) { a++; continue; }
        if (a > wolne) seg.push({ a: wolne, b: a, stary: null });
        seg.push({ a, b: a + st.zdania.length, stary: st });
        a = wolne = a + st.zdania.length;
    }
    if (zdania.length > wolne) seg.push({ a: wolne, b: zdania.length, stary: null });
    const znaki = x => zdania.slice(x.a, x.b).reduce((s, z) => s + z.mowa.length + 1, 0);
    for (let zmiana = true; zmiana;) {
        zmiana = false;
        for (let i = 0; i < seg.length; i++) {
            const x = seg[i];
            if (x.stary || znaki(x) >= BLOK_MIN) continue;
            const l = seg[i - 1], p = seg[i + 1];
            const doL = l && l.stary && zdania[x.a].koszt > 0, doP = p && p.stary && zdania[p.a].koszt > 0;
            if (doL || doP) { (doL ? l : p).stary = null; zmiana = true; }
        }
        for (let i = seg.length - 1; i > 0; i--)     // sąsiednie nowe odcinki dzielimy razem
            if (!seg[i].stary && !seg[i - 1].stary) { seg[i - 1].b = seg[i].b; seg.splice(i, 1); }
    }
    return seg.flatMap(x => x.stary
        ? [{ zdania: zdania.slice(x.a, x.b), tekst: zdania.slice(x.a, x.b).map(z => z.mowa).join(' ') }]
        : podzielNaBloki(zdania.slice(x.a, x.b)));
}

const kluczNagrania = (cfg, tekst) => crypto.createHash('sha1').update(JSON.stringify([cfg.glosId, cfg.model, cfg.format, cfg.ustawienia, cfg.seed, tekst])).digest('hex').slice(0, 12);

// długość pliku mp3 z nagłówków ramek (bez ramki Xing/Info, która nie niesie dźwięku)
function czasMp3(b) {
    let i = 0;
    if (b.length > 10 && b.toString('latin1', 0, 3) === 'ID3') i = 10 + ((b[6] & 0x7f) << 21 | (b[7] & 0x7f) << 14 | (b[8] & 0x7f) << 7 | (b[9] & 0x7f));
    const KBPS1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], KBPS2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
    const HZ = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
    let probki = 0, hz = 0, ramki = 0;
    while (i + 4 <= b.length) {
        if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) { i++; continue; }
        const wer = (b[i + 1] >> 3) & 3, warstwa = (b[i + 1] >> 1) & 3, bi = b[i + 2] >> 4, si = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1;
        if (wer === 1 || warstwa !== 1 || bi === 0 || bi === 15 || si === 3) { i++; continue; }
        const m1 = wer === 3, f = HZ[wer][si], dl = Math.floor((m1 ? 144 : 72) * (m1 ? KBPS1 : KBPS2)[bi] * 1000 / f) + pad;
        if (!ramki++ && /Xing|Info/.test(b.toString('latin1', i + 4, Math.min(b.length, i + 64)))) { i += dl; continue; }
        probki += m1 ? 1152 : 576;
        hz = f;
        i += dl;
    }
    return hz ? probki / hz : 0;
}

// Głośność pliku mp3 bez dekodowania. W każdej granulce MPEG-1 Layer III (576 próbek, 13 ms) koder zapisuje
// global_gain — krok kwantyzacji, który rośnie z głośnością. W mp3_44100_64 z ElevenLabs granulka z global_gain ≤ 140
// to w 99% cisza poniżej −50 dB, a mowa ma zwykle 150–185 (zmierzone na 186 tys. granulek 29 bloków, porównane
// z dekoderem przeglądarki). Przy cichym dźwięku to tylko przybliżenie: cichy wdech albo dźwięczny początek „d”, „b”
// też potrafi mieć ~135. Próg 146 wybrany na typy-zmiennych: 700 z 711 granic zdań wypada w ciszy poniżej −50 dB,
// pozostałe poniżej −37 dB (z samych czasów znaków: 481 z 711, a 201 w środku słowa); 140 i 150 dają gorzej.
// Zwraca { t0, krok, gg } — granulka k zaczyna się w sekundzie t0 + k·krok (t0 < 0: dekoder pomija opóźnienie
// kodera z nagłówka LAME, zwykle 576 + 529 próbek) — albo null dla innego formatu.
const CISZA_GG = 146;      // granulka z global_gain do tej wartości to cisza
function granulki(b) {
    let i = 0, ramki = 0, opoznienie = 1105, hz = 0;
    if (b.length > 10 && b.toString('latin1', 0, 3) === 'ID3') i = 10 + ((b[6] & 0x7f) << 21 | (b[7] & 0x7f) << 14 | (b[8] & 0x7f) << 7 | (b[9] & 0x7f));
    const KBPS = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HZ = [44100, 48000, 32000], gg = [];
    while (i + 4 <= b.length) {
        if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) { i++; continue; }
        const wer = (b[i + 1] >> 3) & 3, warstwa = (b[i + 1] >> 1) & 3, crc = !(b[i + 1] & 1), bi = b[i + 2] >> 4, si = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1, mono = (b[i + 3] >> 6) === 3;
        if (warstwa !== 1 || bi === 0 || bi === 15 || si === 3) { i++; continue; }
        if (wer !== 3) return null;                  // MPEG-2/2.5: inny układ ramki — bez wyrównywania do ciszy
        const dl = Math.floor(144 * KBPS[bi] * 1000 / HZ[si]) + pad, s0 = i + 4 + (crc ? 2 : 0);
        hz = HZ[si];
        if (!ramki++ && /Xing|Info/.test(b.toString('latin1', s0, Math.min(b.length, s0 + 40)))) {
            const lame = b.indexOf('LAME', s0);
            if (lame > 0 && lame + 23 < i + dl) opoznienie = ((b[lame + 21] << 4) | (b[lame + 22] >> 4)) + 529;
            i += dl;
            continue;
        }
        if (s0 + (mono ? 17 : 32) > b.length) break;
        let bit = 0;
        const czytaj = n => { let v = 0; for (let k = 0; k < n; k++, bit++) v = (v << 1) | ((b[s0 + (bit >> 3)] >> (7 - (bit & 7))) & 1); return v; };
        czytaj(9); czytaj(mono ? 5 : 3); czytaj(mono ? 4 : 8);       // main_data_begin, private_bits, scfsi
        for (let g = 0; g < 2; g++) {
            let m = 0;
            for (let ch = 0; ch < (mono ? 1 : 2); ch++) { czytaj(21); m = Math.max(m, czytaj(8)); czytaj(30); }   // part2_3_length + big_values, global_gain, reszta
            gg.push(m);
        }
        i += dl;
    }
    return hz && gg.length ? { t0: -opoznienie / hz, krok: 576 / hz, gg } : null;
}

// Granice zdań w środku prawdziwej ciszy. Czasy znaków z ElevenLabs bywają rozciągnięte na przerwę — wtedy nawet
// koniec ostatniej litery wypada tuż przed następnym słowem i granica z samych czasów znaków trafia w słowo (na
// typy-zmiennych 230 z 711 granic głośniej niż −50 dB, 201 w środku słowa). Dlatego każdą granicę przesuwamy na środek najdłuższej ciszy w pliku
// między początkiem ostatniego słowa zdania a początkiem pierwszego słowa następnego (+0,25 s, bo i on bywa spóźniony);
// gdy ciszy dłuższej niż 6 granulek brak — w najcichsze miejsce. Działa na gotowym pliku i jest powtarzalne,
// więc generator stosuje to także do bloków nagranych wcześniej.
// Zwraca, ile granic przesunęło się o ponad 20 ms i ile leży w krótkiej przerwie (bez 80 ms ciszy — w najcichszym miejscu).
const dodajCisze = (suma, w) => { suma.przesuniete += w.przesuniete; suma.bezCiszy += w.bezCiszy; };
function granicePoCiszy(zdania, gr) {
    const wynik = { przesuniete: 0, bezCiszy: 0 };
    if (!gr) return wynik;
    const czas = k => gr.t0 + k * gr.krok, nr = t => Math.round((t - gr.t0) / gr.krok);
    for (let j = 1; j < zdania.length; j++) {
        const a = zdania[j - 1], b = zdania[j];
        const lo = Math.max(a.od, (a.s.length ? a.s[a.s.length - 1][1] : a.od) + 0.1), hi = Math.min(b.do, (b.s.length ? b.s[0][1] : b.od) + 0.25);
        const k0 = Math.max(0, nr(lo)), k1 = Math.min(gr.gg.length - 1, nr(hi));
        if (k1 - k0 < 2) continue;
        let naj = null;
        for (let k = k0, start = -1; k <= k1 + 1; k++) {
            if (k <= k1 && gr.gg[k] <= CISZA_GG) { if (start < 0) start = k; continue; }
            if (start >= 0 && (!naj || k - start > naj.b - naj.a)) naj = { a: start, b: k };
            start = -1;
        }
        let t;
        if (naj && naj.b - naj.a >= 6) t = czas((naj.a + naj.b) / 2);
        else {                                       // krótka przerwa: najcichsze okno ±2 granulek
            let best = null;                         // najpierw najmniejsze maksimum, potem najmniejsza suma, potem najbliżej
            for (let k = k0 + 2; k <= k1 - 2; k++) {
                const okno = gr.gg.slice(k - 2, k + 3), m = Math.max(...okno), s = okno.reduce((x, y) => x + y, 0), o = Math.abs(czas(k + 0.5) - a.do);
                if (!best || m < best.m || (m === best.m && (s < best.s || (s === best.s && o < best.o)))) { best = { m, s, o }; t = czas(k + 0.5); }
            }
            wynik.bezCiszy++;
        }
        if (t === undefined) continue;
        t = t3(Math.max(a.od + 0.05, Math.min(b.do - 0.05, t)));
        if (Math.abs(t - a.do) > 0.02) wynik.przesuniete++;
        a.do = b.od = t;
    }
    return wynik;
}

// Zdania w bloku: od/do — granice zdania w sekundach bloku, s — początki słów [miejsce w tekście zdania, sekunda bloku]
// (po nich odtwarzacz odpala akcje ze środka zdania). Wstępnie granica dwóch zdań leży w połowie przerwy między nimi:
// od końca ostatniej LITERY zdania do początku pierwszej litery następnego — ElevenLabs rozkłada przerwę na kropkę
// i spację, więc koniec kropki wypada tuż przed następnym słowem; potem granicePoCiszy przesuwa ją do ciszy w pliku.
// Pierwsze zdanie bloku zaczyna się BRZEG s przed pierwszą
// literą, ostatnie kończy BRZEG s po ostatniej — dłuższa cisza na brzegach pliku odpada.
const LITERA = /[\p{L}\p{N}]/u;
function rozlozBlok(blok, al, d) {
    const tekst = blok.tekst, st = al && al.character_start_times_seconds, en = al && al.character_end_times_seconds;
    if (!st || !st.length || !en) throw new Error('ElevenLabs nie zwrócił czasów znaków');
    const zgodne = al.characters.join('') === tekst;
    if (!zgodne) console.warn(`\n  ! czasy znaków nie pasują do tekstu bloku, przybliżam: „${skrot(tekst, 50)}”`);
    const ix = i => (zgodne ? i : Math.min(st.length - 1, Math.round(i * st.length / tekst.length)));
    let poz = 0;
    const czesci = blok.zdania.map(z => {
        const m = z.mowa, a = poz;
        poz += m.length + 1;
        let f = 0, l = m.length - 1;
        while (f < m.length && !LITERA.test(m[f])) f++;
        while (l >= 0 && !LITERA.test(m[l])) l--;
        if (f >= m.length || l < 0) { f = m.length - m.trimStart().length; l = m.trimEnd().length - 1; }   // zdanie bez liter
        f += a;
        l += a;
        const s = [];
        for (let i = 0; i < m.length; i++) if (/\S/.test(m[i]) && (i === 0 || /\s/.test(m[i - 1]))) s.push([i, t3(st[ix(a + i)])]);
        return { m, poczatek: st[ix(f)], koniec: en[ix(l)], s };
    });
    const g = [Math.max(0, czesci[0].poczatek - BRZEG)];
    for (let j = 1; j < czesci.length; j++) g.push(Math.max(g[j - 1], (czesci[j - 1].koniec + czesci[j].poczatek) / 2));
    g.push(Math.max(g[g.length - 1], Math.min(d, czesci[czesci.length - 1].koniec + BRZEG)));
    return czesci.map((c, j) => ({ m: c.m, od: t3(g[j]), do: t3(g[j + 1]), s: c.s }));
}

async function nagraj(cfg, klucz, tekst, przed, za) {
    const cialo = { text: tekst, model_id: cfg.model, voice_settings: cfg.ustawienia };
    if (cfg.seed !== undefined) cialo.seed = cfg.seed;
    if (przed) cialo.previous_text = przed;
    if (za) cialo.next_text = za;
    const url = `${API}/v1/text-to-speech/${encodeURIComponent(cfg.glosId)}/with-timestamps?output_format=${encodeURIComponent(cfg.format)}`;
    for (let proba = 1; ; proba++) {
        let r, j;
        try {
            r = await fetch(url, { method: 'POST', headers: { 'xi-api-key': klucz, 'Content-Type': 'application/json' }, body: JSON.stringify(cialo) });
            j = await r.json().catch(() => ({}));
        } catch (e) {
            if (proba < 5) { await czekaj(1500 * proba); continue; }
            throw e;
        }
        if (r.ok && j.audio_base64) return { audio: Buffer.from(j.audio_base64, 'base64'), al: j.alignment, koszt: +r.headers.get('character-cost') || 0 };
        const st = (j && j.detail && j.detail.status) || '';
        if (((r.status === 429 && st !== 'quota_exceeded') || r.status >= 500) && proba < 6) { await czekaj(1000 * 2 ** proba); continue; }
        throw new Error(`HTTP ${r.status} ${st}: ${JSON.stringify((j && j.detail) || j).slice(0, 300)}`);
    }
}

async function konto(klucz) {
    try {
        const r = await fetch(`${API}/v1/user/subscription`, { headers: { 'xi-api-key': klucz } });
        if (!r.ok) return null;
        const j = await r.json();
        return { plan: j.tier, zuzyte: j.character_count, limit: j.character_limit };
    } catch (e) { return null; }
}

// spis nagrań lekcji: bloki w kolejności lekcji, jedno zdanie w linii (czytelne zmiany w gicie); potem teksty pytań
function zapiszSpis(p, cfg) {
    const bloki = p.bloki.filter(b => b.gotowe).map(({ gotowe: g }) =>
        `    {"plik": ${JSON.stringify(g.plik)}, "d": ${g.d}, "zdania": [\n${g.zdania.map(z => '      ' + JSON.stringify(z)).join(',\n')}\n    ]}`);
    const pyt = p.pytania.filter(t => t.gotowe).map(t => '    ' + JSON.stringify(t.mowa) + ': ' + JSON.stringify(t.gotowe));
    fs.mkdirSync(path.dirname(p.plikSpisu), { recursive: true });
    fs.writeFileSync(p.plikSpisu, `{\n  "format": "${FORMAT}",\n  "glos": ${JSON.stringify(cfg.nazwa)},\n  "model": ${JSON.stringify(cfg.model)},\n  "bloki": [\n${bloki.join(',\n')}\n  ],\n  "teksty": {\n${pyt.join(',\n')}\n  }\n}\n`);
}

async function main() {
    const L = odtwarzacz();
    const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'nagrania', 'glos.json'), 'utf8'));
    const tylko = typeof ARG.lekcja === 'string' ? new Set(ARG.lekcja.split(',').map(s => s.trim()).filter(Boolean)) : null;
    const prace = [];
    for (const f of fs.readdirSync(path.join(__dirname, 'skrypty')).filter(f => f.endsWith('.json'))) {
        const mp = path.join(__dirname, 'skrypty', f), man = JSON.parse(fs.readFileSync(mp, 'utf8'));
        if (!man.glos || !man.glos.nagrania) continue;
        const folder = path.resolve(path.dirname(mp), man.glos.nagrania);
        for (const w of man.lekcje || []) {
            if (!w || !w.id || !w.plik || (tylko && !tylko.has(w.id))) continue;
            const dane = JSON.parse(fs.readFileSync(path.resolve(path.dirname(mp), w.plik), 'utf8'));
            const plikSpisu = path.join(folder, w.id + '.json');
            const stareBloki = new Map(), stareTeksty = new Map();
            try {
                const s = JSON.parse(fs.readFileSync(plikSpisu, 'utf8'));
                if (s.format === FORMAT) {
                    for (const b of s.bloki || []) stareBloki.set(b.plik, b);
                    for (const [m, t] of Object.entries(s.teksty || {})) stareTeksty.set(m, t);
                } else console.log(`${w.id}: spis w starym formacie (${s.format}) — nagram lekcję od nowa`);
            } catch (e) { /* jeszcze nie ma */ }
            const jest = plik => fs.existsSync(path.join(folder, plik));
            const { zdania, pytania } = teksty(L, man, dane);
            const stare = ARG['od-nowa'] ? [] : [...stareBloki.values()].filter(b => Array.isArray(b.zdania) && b.zdania.length && jest(b.plik));
            const cisza = { przesuniete: 0, bezCiszy: 0 };
            const bloki = ulozBloki(zdania, stare).map(b => {
                const plik = w.id + '/' + kluczNagrania(cfg, b.tekst) + '.mp3', st = stareBloki.get(plik);
                const gotowe = st && jest(plik) ? st : null;
                // bloki nagrane wcześniej też: granice idą do ciszy w pliku (bez kosztu, wynik się nie zmienia przy kolejnym uruchomieniu)
                if (gotowe) dodajCisze(cisza, granicePoCiszy(gotowe.zdania, granulki(fs.readFileSync(path.join(folder, plik)))));
                return Object.assign(b, { plik, gotowe });
            });
            bloki.forEach((b, i) => {                // kontekst: koniec poprzedniego i początek następnego bloku
                b.przed = i > 0 ? bloki[i - 1].tekst.slice(-KONTEKST) : '';
                b.za = i + 1 < bloki.length ? bloki[i + 1].tekst.slice(0, KONTEKST) : '';
            });
            for (const t of pytania) {
                t.plik = w.id + '/' + kluczNagrania(cfg, t.mowa) + '.mp3';
                const st = stareTeksty.get(t.mowa);
                t.gotowe = st && st.plik === t.plik && jest(t.plik) ? st : null;
            }
            prace.push({ id: w.id, folder, plikSpisu, bloki, pytania, cisza });
        }
    }
    if (tylko) for (const id of tylko) if (!prace.some(p => p.id === id)) console.warn(`! nie ma lekcji „${id}” na stronach z nagraniami`);
    let ile = 0, znakow = 0;
    for (const p of prace) {
        const brakB = p.bloki.filter(b => !b.gotowe), brakT = p.pytania.filter(t => !t.gotowe);
        const zn = brakB.reduce((s, b) => s + b.tekst.length, 0) + brakT.reduce((s, t) => s + t.mowa.length, 0);
        ile += brakB.length + brakT.length;
        znakow += zn;
        const opis = p.bloki.map((b, i) => `${i ? ` ${SZEW[b.zdania[0].koszt] || '?'} ` : ''}${b.tekst.length}${b.gotowe ? '' : '*'}`).join('');
        console.log(`${p.id.padEnd(12)} bloki: ${opis} znaków · pytania: ${p.pytania.length} · do nagrania ${brakB.length + brakT.length} (${zn} znaków)`);
    }
    console.log(`Do nagrania: ${ile} plików, ${znakow} znaków (* = blok do nagrania; ElevenLabs liczy najwyżej 1 kredyt za znak).`);
    console.log('Szwy między blokami: ‖ na stopie (niesłyszalny), ~ w ciszy, § na rozdziale, / między zdaniami, ! w środku zdania.');
    if (ARG.sucho) return;

    const klucz = ile ? kluczApi() : null;
    if (klucz) {
        const k = await konto(klucz);
        if (k) {
            console.log(`Konto: plan ${k.plan}, zużyte ${k.zuzyte} z ${k.limit} kredytów.`);
            if (k.limit - k.zuzyte < znakow && !ARG.mimo) throw new Error(`może zabraknąć kredytów (zostało ${k.limit - k.zuzyte}, tekst ma ${znakow} znaków) — --mimo nagrywa mimo to`);
        }
    }
    let nagrane = 0, wydane = 0, bledy = 0, usuniete = 0, stop = false;
    for (const p of prace) {
        const zadania = [
            ...p.bloki.filter(b => !b.gotowe).map(b => ({ opis: b.tekst, zrob: async () => {
                const n = await nagraj(cfg, klucz, b.tekst, b.przed, b.za);
                const d = t3(czasMp3(n.audio));
                const zdania = rozlozBlok(b, n.al, d);
                dodajCisze(p.cisza, granicePoCiszy(zdania, granulki(n.audio)));
                fs.writeFileSync(path.join(p.folder, b.plik), n.audio);
                b.gotowe = { plik: b.plik, d, zdania };
                return n.koszt;
            } })),
            ...p.pytania.filter(t => !t.gotowe).map(t => ({ opis: t.mowa, zrob: async () => {
                const n = await nagraj(cfg, klucz, t.mowa, t.przed || '', '');
                fs.writeFileSync(path.join(p.folder, t.plik), n.audio);
                t.gotowe = { plik: t.plik, d: t3(czasMp3(n.audio)) };
                return n.koszt;
            } })),
        ];
        if (zadania.length) fs.mkdirSync(path.join(p.folder, p.id), { recursive: true });
        let i = 0, zrobione = 0;
        const pracownik = async () => {
            while (i < zadania.length && !stop) {
                const z = zadania[i++];
                try {
                    wydane += await z.zrob();
                    nagrane++;
                    zapiszSpis(p, cfg);           // po każdym nagraniu: przerwane nagrywanie nie traci tego, co już jest
                    if (++zrobione % 5 === 0 || zrobione === zadania.length) console.log(`  ${p.id}: ${zrobione}/${zadania.length}`);
                } catch (e) {
                    bledy++;
                    console.error(`  ✗ ${p.id}: „${skrot(z.opis)}” — ${e.message}`);
                    if (/quota_exceeded|missing_permissions|invalid_api_key|voice_not_found|unauthorized/.test(e.message)) stop = true;
                }
            }
        };
        await Promise.all(Array.from({ length: Math.min(NARAZ, zadania.length) }, pracownik));
        zapiszSpis(p, cfg);
        if (ARG.sprzataj) {
            const uzywane = new Set([...p.bloki, ...p.pytania].map(t => path.basename(t.plik))), kat = path.join(p.folder, p.id);
            for (const f of fs.existsSync(kat) ? fs.readdirSync(kat) : []) if (f.endsWith('.mp3') && !uzywane.has(f)) { fs.unlinkSync(path.join(kat, f)); usuniete++; }
        }
        const czas = p.bloki.reduce((s, b) => s + (b.gotowe ? b.gotowe.d : 0), 0), braki = [...p.bloki, ...p.pytania].filter(t => !t.gotowe).length;
        console.log(`${p.id.padEnd(12)} gotowe: ${p.bloki.length} bloków (${zegar(czas)} mowy) i ${p.pytania.length} tekstów pytań${braki ? ` — BRAKUJE ${braki}` : ''}` +
            `; granice zdań: przesunięte do ciszy w pliku ${p.cisza.przesuniete}, w krótkiej przerwie ${p.cisza.bezCiszy}`);
        if (stop) break;
    }
    console.log(`Nagrane: ${nagrane}, kredyty: ${wydane}, błędy: ${bledy}${ARG.sprzataj ? `, usunięte stare pliki: ${usuniete}` : ''}.`);
    if (bledy) process.exitCode = 1;
}

main().catch(e => { console.error('✗', e.message); process.exitCode = 1; });
