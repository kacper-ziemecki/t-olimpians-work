/* Lektor AI — odtwarzacz skryptów lekcji.
   Format skryptów (lektor/1) i wymagane zachowanie opisuje lektor/format.md.
   Podłączenie na stronie lekcji:
     <link rel="stylesheet" href="../lektor/lektor.css">
     <script src="../lektor/lektor.js" data-skrypt="../lektor/skrypty/<strona>.json" defer></script>
   Tryb sprawdzania: <strona>?lektor=sprawdz (opcjonalnie &lekcja=<id>). */
(function () {
'use strict';

const SKRYPT = document.currentScript;
const WERSJA = 'lektor/1';
const ZNAKI_NA_S = 14;          // punkt wyjścia szacunku długości zdania (znaki na sekundę przy 1×)
const PRZERWA = 0.3;            // s przerwy po zdaniu
const MAX_ZDANIE = 180;         // dłuższe zdania tniemy (Chrome urywa długie wypowiedzi)
const SKOK = 10;                // s — przyciski −10 s / +10 s
const PREDKOSCI = [0.75, 1, 1.25, 1.5];
const KOLORY = ['niebieski', 'zielony', 'fioletowy', 'pomaranczowy', 'czerwony'];
const STYLE = ['ramka', 'marker', 'podkreslenie'];
const SKROTY = ['np', 'm.in', 'itd', 'itp', 'tzn', 'tj', 'tzw', 'ok', 'wg'];
const GLOWNE = ['mow', 'czekaj', 'rozdzial', 'podswietl', 'odznacz', 'przewin', 'odkryj', 'zakryj', 'scena', 'sym', 'zatrzymaj', 'pytanie'];
const OPCJE = { mow: ['tempo'], czekaj: ['napis'], rozdzial: [], podswietl: ['styl', 'kolor', 'dymek', 'dodaj', 'nazwa', 'bezPrzewijania', 'skupienie'], odznacz: [], przewin: ['gdzie'], odkryj: [], zakryj: [], scena: ['odNowa'], sym: ['w'], zatrzymaj: [], pytanie: ['odpowiedzi', 'dobra', 'dobrze', 'zle'] };
const W_ZDANIU = ['podswietl', 'odznacz', 'przewin', 'odkryj', 'zakryj', 'scena', 'sym'];
const RODZAJE_CELU = ['css', 'kod', 'wyjscie', 'wejscie', 'tekst', 'akapit', 'naglowek', 'ramka', 'karta', 'tabela', 'quiz', 'cwiczenia'];
const DODATKI_CELU = { kod: ['linie', 'fragment'], wyjscie: ['linie', 'fragment'], wejscie: ['linie', 'fragment'], tabela: ['wiersz', 'kolumna'], quiz: ['czesc'] };
const SLOWNIK_DOMYSLNY = {
    'cout': 'si aut', 'cin': 'si in', 'endl': 'end el', 'std': 'es te de',
    'iostream': 'aj o strim', '#include': 'hasz inklud', 'include': 'inklud', 'namespace': 'nejmspejs',
    'using': 'juzing', 'main': 'mejn', 'return': 'ritern', 'double': 'dabl',
    'char': 'czar', 'bool': 'bul', 'true': 'tru', 'false': 'fols',
    'const': 'konst', 'else': 'els', 'while': 'łajl', 'size': 'sajz',
    'getline': 'get lajn', 'setprecision': 'set presiżyn', 'fixed': 'fikst', 'boolalpha': 'bul alfa',
    'static_cast': 'statik kast', 'unsigned': 'ansajnd', 'short': 'szort', 'void': 'wojd',
    'C++': 'ce plus plus',
    '<<': 'strzałki', '>>': 'strzałki', '\\n': 'bekslesz en', '::': 'dwa dwukropki',
    '==': 'jest równe', '!=': 'jest różne od', '<=': 'jest mniejsze lub równe', '>=': 'jest większe lub równe',
    '&&': 'i', '||': 'lub', '++': 'plus plus', '+=': 'plus równa się', '-=': 'minus równa się',
};

/* ───────────────────────── drobiazgi ───────────────────────── */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s).replace(/\s+/g, ' ').trim();
const teraz = () => performance.now() / 1000;
const ogranicz = (x, a, b) => Math.max(a, Math.min(b, x));
const ostrzez = (...a) => console.warn('[lektor]', ...a);
const zegar = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const malyRuch = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rodzajKroku = k => GLOWNE.find(x => Object.prototype.hasOwnProperty.call(k, x));
function el(tag, klasa, html) { const e = document.createElement(tag); if (klasa) e.className = klasa; if (html !== undefined) e.innerHTML = html; return e; }

/* ───────────────────────── mowa: znaczniki, zdania, słownik ───────────────────────── */
// Zakresy znaczników w tekście: `kod` i [[pokaż|czytaj]] (w [[ ]] fragmenty w ` ` są nieprzezroczyste).
function znaczniki(s) {
    const r = [];
    let i = 0;
    while (i < s.length) {
        if (s.startsWith('[[', i)) {
            let j = i + 2, k = false;
            while (j < s.length && (k || !s.startsWith(']]', j))) { if (s[j] === '`') k = !k; j++; }
            r.push({ a: i, b: Math.min(j + 2, s.length), typ: 'para', ok: j < s.length });
            i = j + 2;
            continue;
        }
        if (s[i] === '`') {
            const j = s.indexOf('`', i + 1), b = j < 0 ? s.length : j + 1;
            r.push({ a: i, b, typ: 'kod', ok: j >= 0 });
            i = b;
            continue;
        }
        i++;
    }
    return r;
}

// Podział tekstu na zdania → zakresy [a, b) w tekście źródłowym.
function podzielNaZdania(s) {
    const m = s.split('');
    for (const z of znaczniki(s)) for (let i = z.a; i < z.b; i++) m[i] = 'x';
    const t = m.join(''), surowe = [];
    let start = 0;
    for (let i = 0; i < t.length; i++) {
        if (t[i] === '\n') { surowe.push([start, i]); start = i + 1; continue; }
        if ('.!?…'.includes(t[i])) {
            let j = i;
            while (j + 1 < t.length && '.!?…'.includes(t[j + 1])) j++;
            if (j + 1 >= t.length || /\s/.test(t[j + 1])) {
                const przed = t.slice(start, i).match(/([\p{L}.]+)$/u);
                const skrot = j === i && t[i] === '.' && przed && SKROTY.includes(przed[1].toLowerCase());
                if (!skrot) { surowe.push([start, j + 1]); start = j + 1; }
            }
            i = j;
        }
    }
    if (start < t.length) surowe.push([start, t.length]);
    const wynik = [];
    for (let [a, b] of surowe) {
        while (a < b && /\s/.test(s[a])) a++;
        while (b > a && /\s/.test(s[b - 1])) b--;
        if (b > a) wynik.push(...podzielDlugie(s, t, a, b));
    }
    return wynik;
}
function podzielDlugie(s, t, a, b) {
    if (b - a <= MAX_ZDANIE) return [[a, b]];
    const srodek = (a + b) / 2;
    let best = -1;
    for (let i = a + 20; i < b - 20; i++) {
        let kand = -1;
        if ((t[i] === ',' || t[i] === ';') && t[i + 1] === ' ') kand = i + 1;
        else if (t[i] === ' ' && t[i + 1] === '—' && t[i + 2] === ' ') kand = i;
        if (kand >= 0 && (best < 0 || Math.abs(kand - srodek) < Math.abs(best - srodek))) best = kand;
    }
    if (best < 0) return [[a, b]];
    let c = best, d = best;
    while (c < b && /\s/.test(s[c])) c++;
    while (d > a && /\s/.test(s[d - 1])) d--;
    return [...podzielDlugie(s, t, a, d), ...podzielDlugie(s, t, c, b)];
}

function utworzSlownik(...dopiski) {
    const m = Object.assign({}, SLOWNIK_DOMYSLNY, ...dopiski.filter(Boolean));
    const klucze = Object.keys(m).filter(k => k && k !== '//').sort((x, y) => y.length - x.length);
    const slowo = c => c !== undefined && /[\p{L}\p{N}_]/u.test(c);
    return {
        m,
        zamien(txt) {
            let out = '', i = 0;
            petla: while (i < txt.length) {
                for (const k of klucze) {
                    if (!txt.startsWith(k, i)) continue;
                    if (slowo(k[0]) && slowo(txt[i - 1])) continue;
                    if (slowo(k[k.length - 1]) && slowo(txt[i + k.length])) continue;
                    out += ' ' + m[k] + ' ';     // spacje: sąsiednie zamiany nie sklejają się („std::cout”)
                    i += k.length;
                    continue petla;
                }
                out += txt[i++];
            }
            return out;
        },
    };
}
const BEZ_SLOWNIKA = { zamien: t => t };

// Fragment „pokaż” ze znacznika [[…|…]] — może mieć własne `kod`.
const htmlZKodem = s => s.split('`').map((c, k) => k % 2 ? '<code>' + esc(c) + '</code>' : esc(c)).join('');
const pogrub = h => h.replace(/\*\*([\s\S]+?)\*\*/g, '<b>$1</b>');

// Tekst skryptu → { html (napisy), mowa (to, co dostaje syntezator) }.
function przetworz(src, sl) {
    let html = '', mowa = '', i = 0;
    for (const z of znaczniki(src)) {
        const zwykly = src.slice(i, z.a);
        html += esc(zwykly);
        mowa += sl.zamien(zwykly);
        const w = src.slice(z.a, z.b);
        if (z.typ === 'kod') {
            const k = z.ok ? w.slice(1, -1) : w.slice(1);
            html += '<code>' + esc(k) + '</code>';
            mowa += sl.zamien(k);
        } else {
            const wn = z.ok ? w.slice(2, -2) : w.slice(2), sep = wn.lastIndexOf('|');
            html += htmlZKodem(sep < 0 ? wn : wn.slice(0, sep));
            mowa += sep < 0 ? wn : wn.slice(sep + 1);
        }
        i = z.b;
    }
    html += esc(src.slice(i));
    mowa += sl.zamien(src.slice(i));
    return { html: pogrub(html), mowa: mowa.replace(/\*\*/g, '').replace(/\s+/g, ' ').replace(/ ([,.;:!?…)])/g, '$1').trim() };
}
const tekstHtml = s => przetworz(String(s == null ? '' : s), BEZ_SLOWNIKA).html;

// Krok „mow” → lista zdań z akcjami ze środka zdania.
function zdaniaKroku(krok, sl) {
    let src = '';
    const akcje = [];
    if (typeof krok.mow === 'string') src = krok.mow;
    else if (Array.isArray(krok.mow)) for (const cz of krok.mow) {
        if (typeof cz === 'string') src += cz;
        else if (cz && typeof cz === 'object') akcje.push({ poz: src.length, akcja: cz });
    }
    const zakresy = podzielNaZdania(src);
    // akcja należy do pierwszego zdania, które kończy się za nią (albo do ostatniego)
    const doZdania = x => { const j = zakresy.findIndex(([, b]) => x.poz < b); return j < 0 ? zakresy.length - 1 : j; };
    return zakresy.map(([a, b], idx) => {
        const p = przetworz(src.slice(a, b), sl);
        const moje = akcje.filter(x => doZdania(x) === idx);
        return {
            html: p.html,
            mowa: p.mowa,
            akcje: moje.map(x => {
                const off = ogranicz(x.poz - a, 0, b - a);
                return { ulamek: off / Math.max(1, b - a), offMowy: off ? przetworz(src.slice(a, a + off), sl).mowa.length : 0, akcja: x.akcja };
            }),
        };
    });
}

/* ───────────────────────── cele na stronie ───────────────────────── */
function wezlyTekstu(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
            const p = n.parentElement;
            return !p || p.closest('script,style,.lk-ui') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        },
    });
    const out = [];
    let n;
    while ((n = w.nextNode())) out.push(n);
    return out;
}
// Znormalizowany tekst kontenera (białe znaki zwinięte) z mapą znak → (węzeł, offset).
function mapaTekstu(root) {
    let t = '', spacja = true;
    const mapa = [];
    for (const n of wezlyTekstu(root)) {
        const s = n.data;
        for (let i = 0; i < s.length; i++) {
            if (/\s/.test(s[i])) { if (!spacja) { t += ' '; mapa.push([n, i]); spacja = true; } }
            else { t += s[i]; mapa.push([n, i]); spacja = false; }
        }
    }
    return { t, mapa };
}
function zakresZMapy(m, i, j) {
    const r = document.createRange();
    r.setStart(m.mapa[i][0], m.mapa[i][1]);
    r.setEnd(m.mapa[j - 1][0], m.mapa[j - 1][1] + 1);
    return r;
}
// Surowe offsety w textContent kontenera → Range.
function zakresWKontenerze(kontener, a, b) {
    const r = document.createRange();
    let poz = 0, startOk = false;
    for (const n of wezlyTekstu(kontener)) {
        const len = n.data.length;
        if (!startOk && a <= poz + len) { r.setStart(n, a - poz); startOk = true; }
        if (startOk && b <= poz + len) { r.setEnd(n, b - poz); return r; }
        poz += len;
    }
    return null;
}
const wystapienia = (t, f) => { const o = []; if (!f) return o; let i = -1; while ((i = t.indexOf(f, i + 1)) !== -1) o.push(i); return o; };
function liniePomiar(kontener) {
    const tekst = wezlyTekstu(kontener).map(n => n.data).join('');
    const starty = [0];
    for (let i = 0; i < tekst.length; i++) if (tekst[i] === '\n') starty.push(i + 1);
    let ile = starty.length;
    if (ile > 1 && starty[ile - 1] === tekst.length) ile--;
    return { tekst, starty, ile, koniec: k => (k + 1 < starty.length ? starty[k + 1] - 1 : tekst.length) };
}
function parsujLinie(spec, ile, raport) {
    if (typeof spec === 'number') spec = String(spec);
    if (typeof spec !== 'string' || !/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(spec.replace(/\s/g, ''))) { raport.blad(`linie "${spec}" — zły zapis`); return null; }
    const out = [];
    for (const cz of spec.replace(/\s/g, '').split(',')) {
        const [a, b = a] = cz.split('-').map(Number);
        if (a < 1 || b > ile || a > b) raport.blad(`linie ${cz} poza 1–${ile}`);
        for (let i = Math.max(1, a); i <= Math.min(b, ile); i++) out.push(i);
    }
    return out;
}
// Pasy linii kodu: wysokość linii z odstępu dwóch niepustych linii, szerokość z ramki (pre).
function prostokatyLinii(kontener, ramka, numery) {
    const m = liniePomiar(kontener);
    let A = -1, B = -1;
    for (let k = 0; k < m.ile; k++) if (m.tekst.slice(m.starty[k], m.koniec(k)).trim()) { if (A < 0) A = k; B = k; }
    const rr = ramka.getBoundingClientRect();
    if (A < 0) return [rr];
    const zmierz = k => { const r = zakresWKontenerze(kontener, m.starty[k], m.koniec(k)); return r ? r.getBoundingClientRect() : null; };
    const rA = zmierz(A), rB = B > A ? zmierz(B) : null;
    if (!rA || !rA.height) return [rr];
    const lh = rB && rB.height ? (rB.top - rA.top) / (B - A) : (parseFloat(getComputedStyle(kontener).lineHeight) || rA.height * 1.5);
    const top0 = rA.top - (lh - rA.height) / 2 - A * lh;
    const nr = [...new Set(numery)].sort((x, y) => x - y), out = [];
    let g0 = null, gp = null;
    const dodaj = () => out.push(new DOMRect(rr.left, top0 + (g0 - 1) * lh, rr.width, (gp - g0 + 1) * lh));
    for (const n of nr) { if (g0 === null) g0 = gp = n; else if (n === gp + 1) gp = n; else { dodaj(); g0 = gp = n; } }
    if (g0 !== null) dodaj();
    return out;
}
// Prostokąty zakresu tekstu, scalone w obrębie jednej linii.
function prostokatyZakresu(r) {
    const out = [];
    for (const x of r.getClientRects()) {
        if (!x.width || !x.height) continue;
        const o = out.find(y => Math.abs(y.top - x.top) < 3 && Math.abs(y.bottom - x.bottom) < 3);
        if (o) { const l = Math.min(o.left, x.left), p = Math.max(o.right, x.right); o.x = l; o.width = p - l; }
        else out.push(new DOMRect(x.left, x.top, x.width, x.height));
    }
    return out;
}
const sumaProstokatow = rs => {
    if (!rs.length) return null;
    const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top));
    return new DOMRect(l, t, Math.max(...rs.map(r => r.right)) - l, Math.max(...rs.map(r => r.bottom)) - t);
};
const tytulZ = (el, sel) => { const t = sel ? el.querySelector(sel) : el; return t ? norm(t.textContent) : ''; };
function poTytule(kandydaci, tekst) {
    tekst = norm(tekst);
    const d = kandydaci.filter(k => k.t === tekst);
    return d.length ? d : kandydaci.filter(k => k.t.startsWith(tekst));
}
function blokKodu(zakres, tytul) {
    return poTytule([...zakres.querySelectorAll('.code-block')].map(b => ({ el: b, t: tytulZ(b, '.code-block-title') })), tytul);
}
function ramkaPoBloku(blok, wejscie) {
    for (let n = blok.nextElementSibling; n; n = n.nextElementSibling) {
        if (n.classList.contains('code-block')) break;
        if (n.classList.contains('output-box') && n.classList.contains('wejscie-box') === wejscie) return n;
    }
    return null;
}
const celEl = elx => ({ typ: 'el', el: elx, prostokaty: () => [elx.getBoundingClientRect()] });

const pamiecCelow = new WeakMap();
// Cel ze skryptu → { typ, el, prostokaty() }; błędy i ostrzeżenia idą do raport.blad / raport.uwaga.
function rozwiaz(cel, ctx) {
    if (cel && typeof cel === 'object' && pamiecCelow.has(cel) && !ctx.bezPamieci) return pamiecCelow.get(cel);
    const wynik = rozwiazTeraz(typeof cel === 'string' ? { css: cel } : cel, ctx);
    if (wynik && cel && typeof cel === 'object') pamiecCelow.set(cel, wynik);
    return wynik;
}
function rozwiazTeraz(cel, ctx) {
    const R = ctx.raport;
    if (!cel || typeof cel !== 'object') { R.blad('cel nie jest obiektem ani tekstem'); return null; }
    const rodzaje = RODZAJE_CELU.filter(k => k in cel);
    if (rodzaje.length !== 1) { R.blad(`cel musi mieć jeden rodzaj (${RODZAJE_CELU.join(', ')}), ma: ${rodzaje.join(', ') || 'żaden'}`); return null; }
    const r = rodzaje[0], v = cel[r], opis = JSON.stringify(cel);
    for (const k of Object.keys(cel)) if (k !== r && !['ktory', 'w', 'zakres', '//'].includes(k) && !(DODATKI_CELU[r] || []).includes(k)) R.blad(`nieznany dodatek celu "${k}" w ${opis}`);
    let zakres = ctx.sekcja;
    if (cel.zakres === 'strona') zakres = document.body;
    else if (typeof cel.zakres === 'string' && cel.zakres[0] === '#') zakres = document.getElementById(cel.zakres.slice(1));
    else if (cel.zakres !== undefined) zakres = null;
    if (cel.w !== undefined && zakres) { const w = rozwiaz(cel.w, ctx); zakres = w && w.el; }
    if (!zakres) { R.blad(`nie ma obszaru do szukania dla ${opis}`); return null; }
    const ktory = Number.isInteger(cel.ktory) && cel.ktory > 0 ? cel.ktory : 1;
    const wybierz = (lista, co, dotyczyKtory = true) => {
        if (!lista.length) { R.blad(`nie ma ${co}: ${opis}`); return null; }
        if (dotyczyKtory && ktory > lista.length) { R.blad(`ktory=${ktory}, a dopasowań jest ${lista.length}: ${opis}`); return null; }
        if (lista.length > 1 && (!dotyczyKtory || cel.ktory === undefined)) R.uwaga(`${lista.length} dopasowania (${co}) bez "ktory": ${opis}`);
        return lista[dotyczyKtory ? ktory - 1 : 0];
    };
    switch (r) {
        case 'css': {
            let lista;
            try { lista = [...zakres.querySelectorAll(v)]; } catch (e) { R.blad(`zły selektor ${v}`); return null; }
            const e = wybierz(lista, `elementu ${v}`);
            return e && celEl(e);
        }
        case 'kod': case 'wyjscie': case 'wejscie': {
            const zFragmentem = cel.fragment !== undefined;
            const b = wybierz(blokKodu(zakres, v), 'bloku kodu', !zFragmentem);
            if (!b) return null;
            let kontener, ramka;
            if (r === 'kod') { kontener = b.el.querySelector('pre code') || b.el.querySelector('pre'); ramka = b.el.querySelector('pre') || b.el; }
            else {
                kontener = ramka = ramkaPoBloku(b.el, r === 'wejscie');
                if (!kontener) { R.blad(`blok ${b.t} nie ma ramki ${r === 'wejscie' ? 'Wejście' : 'Wyjście'}`); return null; }
            }
            const m = liniePomiar(kontener);
            const numery = cel.linie !== undefined ? parsujLinie(cel.linie, m.ile, R) : null;
            if (cel.linie !== undefined && !numery) return null;
            // gdzie kończy się tekst tych linii i ile miejsca zostaje do prawego brzegu ramki (na dymek obok kodu)
            const bok = nr => () => {
                let prawo = -Infinity;
                for (const n of nr) {
                    const z = zakresWKontenerze(kontener, m.starty[n - 1], m.koniec(n - 1));
                    if (z) for (const x of z.getClientRects()) if (x.width) prawo = Math.max(prawo, x.right);
                }
                if (prawo === -Infinity) return null;
                return { prawo, granica: ramka.getBoundingClientRect().right - (parseFloat(getComputedStyle(ramka).borderRightWidth) || 0) - 6 };
            };
            if (zFragmentem) {
                const lista = [];
                const linie = numery || Array.from({ length: m.ile }, (_, k) => k + 1);
                for (const n of linie) {
                    const a = m.starty[n - 1], tekst = m.tekst.slice(a, m.koniec(n - 1));
                    for (const p of wystapienia(tekst, String(cel.fragment))) lista.push(a + p);
                }
                const p = wybierz(lista, `fragmentu "${cel.fragment}"`);
                if (p === null || p === undefined) return null;
                const dl = String(cel.fragment).length, linia = m.starty.filter(s => s <= p).length;
                return { typ: 'tekst', el: kontener, prostokaty: () => { const z = zakresWKontenerze(kontener, p, p + dl); return z ? prostokatyZakresu(z) : []; }, bok: bok([linia]) };
            }
            if (numery) return { typ: 'linie', el: r === 'kod' ? b.el : kontener, prostokaty: () => prostokatyLinii(kontener, ramka, numery), bok: bok(numery) };
            return celEl(r === 'kod' ? b.el : kontener);
        }
        case 'tekst': case 'akapit': {
            const mt = mapaTekstu(zakres), f = norm(v);
            const p = wybierz(wystapienia(mt.t, f), 'tekstu');
            if (p === null || p === undefined) return null;
            const zakresTekstu = () => zakresZMapy(mt, p, p + f.length);
            let rodzic = mt.mapa[p][0].parentElement;
            if (r === 'akapit') {
                while (rodzic && rodzic !== zakres && /^inline/.test(getComputedStyle(rodzic).display)) rodzic = rodzic.parentElement;
                return celEl(rodzic || zakres);
            }
            return { typ: 'tekst', el: rodzic, prostokaty: () => prostokatyZakresu(zakresTekstu()) };
        }
        case 'naglowek': {
            const e = wybierz(poTytule([...zakres.querySelectorAll('h2, h3')].map(h => ({ el: h, t: norm(h.textContent) })), v), 'nagłówka');
            return e && celEl(e.el);
        }
        case 'ramka': {
            const e = wybierz(poTytule([...zakres.querySelectorAll('.ramka')].map(x => ({ el: x, t: tytulZ(x, '.ramka-tytul') })), v), 'ramki');
            return e && celEl(e.el);
        }
        case 'karta': {
            const k = [...zakres.querySelectorAll('.part-card, .krok-plan-karta, .tip-card')].map(x => ({ el: x, t: tytulZ(x, 'h4, .tip-title') }));
            const e = wybierz(poTytule(k, v), 'karty');
            return e && celEl(e.el);
        }
        case 'tabela': {
            const tabele = [...zakres.querySelectorAll('table')];
            let t;
            if (typeof v === 'number') { t = tabele[v - 1]; if (!t) { R.blad(`tabela ${v} poza 1–${tabele.length}`); return null; } }
            else { const e = wybierz(poTytule(tabele.map(x => ({ el: x, t: tytulZ(x, 'th') })), v), 'tabeli'); t = e && e.el; }
            if (!t) return null;
            const wiersze = [...t.querySelectorAll('tbody tr')];
            const w = cel.wiersz, k = cel.kolumna;
            if (w !== undefined && !(w >= 1 && w <= wiersze.length)) { R.blad(`wiersz ${w} poza 1–${wiersze.length}`); return null; }
            if (w !== undefined && k === undefined) return celEl(wiersze[w - 1]);
            if (k !== undefined) {
                const komorki = (w !== undefined ? [wiersze[w - 1]] : [...t.querySelectorAll('tr')]).map(tr => tr.children[k - 1]).filter(Boolean);
                if (!komorki.length) { R.blad(`kolumna ${k} poza tabelą`); return null; }
                if (komorki.length === 1) return celEl(komorki[0]);
                return { typ: 'el', el: t, prostokaty: () => [sumaProstokatow(komorki.map(c => c.getBoundingClientRect()))] };
            }
            return celEl(t);
        }
        case 'quiz': {
            const quizy = [...zakres.querySelectorAll('.quiz')];
            const q = Number.isInteger(v) ? quizy[v - 1] : null;
            if (!q) { R.blad(`quiz ${v} poza 1–${quizy.length}`); return null; }
            if (cel.czesc === undefined) return celEl(q);
            const sel = { pytanie: '.quiz-pyt', kod: '.quiz-kod', odpowiedz: '.quiz-odp' }[cel.czesc];
            const c = sel && q.querySelector(sel);
            if (!c) { R.blad(`zła część quizu "${cel.czesc}"`); return null; }
            return celEl(c);
        }
        case 'cwiczenia': {
            const e = v === true ? zakres.querySelector('[data-cwiczenia]') : zakres.querySelector(`.cw-karta[data-id="${CSS.escape(String(v))}"]`);
            if (!e) { R.blad(`nie ma ${v === true ? 'bloku ćwiczeń' : 'ćwiczenia ' + v}`); return null; }
            return celEl(e);
        }
    }
    return null;
}
// Elementy .reveal są niewidoczne, dopóki nie dostaną klasy visible.
// Strona wsuwa je wtedy z dołu (40 px przez 0,7 s), a ramka rysowana w trakcie lądowałaby za nisko —
// dlatego cel lektora, jego przodków i ukrytą jeszcze zawartość odsłaniamy od razu, bez wjazdu.
function odslon(e) {
    if (!e) return;
    const lista = [];
    for (let x = e; x && x !== document.body; x = x.parentElement) if (x.classList && x.classList.contains('reveal')) lista.push(x);
    if (e.querySelectorAll) lista.push(...e.querySelectorAll('.reveal:not(.visible)'));
    if (!lista.length) return;
    for (const x of lista) { x.style.transition = 'none'; x.classList.add('visible'); }
    void document.body.offsetHeight;                   // stan końcowy od razu (przerywa też trwający wjazd)
    setTimeout(() => lista.forEach(x => { x.style.transition = ''; }), 60);
}
// Widoczna część celu w przewijanych pojemnikach — np. długa linia kodu w <pre> z paskiem przewijania na telefonie.
// Bez tego ramka wychodziłaby poza blok kodu, na tekst obok.
function obszarPrzewijany(cel) {
    let ob = null;
    for (let x = cel.typ === 'el' ? cel.el && cel.el.parentElement : cel.el; x && x !== document.body && x !== document.documentElement; x = x.parentElement) {
        const s = getComputedStyle(x);
        if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
        const b = x.getBoundingClientRect(), L = b.left + x.clientLeft, T = b.top + x.clientTop;
        ob = ob ? { left: Math.max(ob.left, L), top: Math.max(ob.top, T), right: Math.min(ob.right, L + x.clientWidth), bottom: Math.min(ob.bottom, T + x.clientHeight) }
            : { left: L, top: T, right: L + x.clientWidth, bottom: T + x.clientHeight };
    }
    return ob;
}
function przytnij(r, ob) {
    if (!ob) return r;
    const l = Math.max(r.left, ob.left), t = Math.max(r.top, ob.top), p = Math.min(r.right, ob.right), d = Math.min(r.bottom, ob.bottom);
    return p - l > 0.5 && d - t > 0.5 ? new DOMRect(l, t, p - l, d - t) : null;
}
// Fragment kodu poza widocznym kawałkiem przewijanej w bok ramki → przewiń ją tak, żeby było go widać;
// przy całych liniach — do początku linii. Pierwotne położenie wraca przy resecie strony.
function pokazWPoziomie(cel) {
    if (!cel || cel.typ === 'el' || !cel.el) return;
    let x = cel.el;
    while (x && x !== document.body && !(/(auto|scroll)/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 1)) x = x.parentElement;
    if (!x || x === document.body) return;
    let dx = -x.scrollLeft;
    if (cel.typ !== 'linie') {
        let r = null;
        try { r = sumaProstokatow(cel.prostokaty().filter(q => q && q.width > 0)); } catch (e) { r = null; }
        if (!r) return;
        const b = x.getBoundingClientRect(), L = b.left + x.clientLeft + 12, R = b.left + x.clientLeft + x.clientWidth - 12;
        dx = r.right > R ? Math.min(r.right - R, r.left - L) : r.left < L ? r.left - L : 0;
    }
    if (Math.abs(dx) < 1) return;
    if (!P.przewiniete.has(x)) P.przewiniete.set(x, x.scrollLeft);
    x.scrollLeft += dx;
}

/* ───────────────────────── warstwa podświetleń ───────────────────────── */
const Uklad = { pasek: null, panel: null };
const Warstwa = {
    el: null, mrok: null, divy: [], dymki: new Map(), podpis: '', zestaw: '', zmiana: 0, nr: 0,
    init() {
        if (this.el) return;
        this.el = el('div', 'lk-warstwa lk-ui');
        this.el.setAttribute('aria-hidden', 'true');
        this.mrok = el('div', 'lk-mrok');
        this.mrok.hidden = true;
        this.el.appendChild(this.mrok);
        document.body.appendChild(this.el);
    },
    rysuj(lista, wymus) {
        this.init();
        // Współrzędne liczymy od zmierzonego początku warstwy, a nie od (0,0) dokumentu:
        // marginesy albo position na <body> strony nie przesuną wtedy podświetleń.
        const o = this.el.getBoundingClientRect(), rys = [];
        for (const h of lista) {
            if (!h.nr) h.nr = ++this.nr;
            let rs = [];
            try {
                const ob = obszarPrzewijany(h.cel);
                rs = h.cel.prostokaty().filter(r => r && r.width > 0 && r.height > 0).map(r => przytnij(r, ob)).filter(Boolean);
            } catch (e) { rs = []; }
            rs.forEach((r, i) => {
                const pad = h.styl === 'ramka' ? 6 : 2, x = r.left - o.left, y = r.top - o.top;
                const d = { h, i, r, styl: h.styl, kolor: h.kolor, x: x - pad, y: y - (h.styl === 'ramka' ? pad : 1), w: r.width + 2 * pad, hh: r.height + (h.styl === 'ramka' ? 2 * pad : 2) };
                if (h.styl === 'podkreslenie') { d.x = x; d.w = r.width; d.y = y + r.height; d.hh = 3; }
                rys.push(d);
            });
        }
        const podpis = rys.map(d => [d.styl, d.kolor, d.h.dymek || '', Math.round(d.x), Math.round(d.y), Math.round(d.w), Math.round(d.hh)].join(',')).join('|') + '#' + document.documentElement.scrollHeight;
        if (!wymus && podpis === this.podpis) return;
        this.podpis = podpis;
        // Nowy zestaw podświetleń przechodzi płynnie na nowe miejsce (efekt wskaźnika). Gdy zestaw ten sam,
        // a cel tylko się przesuwa (animacja .reveal, rozwinięta odpowiedź), ramka idzie za nim bez opóźnienia.
        const zestaw = lista.map(h => h.nr).join(','), nowyZestaw = zestaw !== this.zestaw;
        if (nowyZestaw) { this.zestaw = zestaw; this.zmiana = teraz(); }
        this.el.classList.toggle('lk-sledz', teraz() - this.zmiana > 0.35);
        rys.forEach((d, k) => {
            let e = this.divy[k];
            if (!e) { e = el('div'); this.el.appendChild(e); this.divy[k] = e; }
            // daleki przeskok (inne miejsce strony) — ramka staje od razu na celu, zamiast przelatywać nad tekstem
            const skok = nowyZestaw && e.lkY !== undefined && (Math.abs(e.lkY - d.y) > 160 || Math.abs(e.lkX - d.x) > 320);
            e.className = `lk-hl lk-hl-${d.styl} lk-k-${d.kolor}`;
            e.style.cssText = `${skok ? 'transition:none;' : ''}left:${d.x}px;top:${d.y}px;width:${d.w}px;height:${d.hh}px`;
            e.lkX = d.x;
            e.lkY = d.y;
            if (d.h.nowy) { e.classList.remove('lk-puls'); void e.offsetWidth; e.classList.add('lk-puls'); }
        });
        this.divy.splice(rys.length).forEach(e => e.remove());
        lista.forEach(h => { h.nowy = false; });
        // dymki: jeden na podświetlenie, przy śledzeniu przesuwany (nie tworzony od nowa, więc nie miga)
        const { gora } = obszarWidoczny(null), vw = document.documentElement.clientWidth, zostaja = new Set();
        for (const d of rys) {
            if (d.i !== 0 || !d.h.dymek) continue;
            zostaja.add(d.h);
            let b = this.dymki.get(d.h);
            if (!b) { b = el('div', `lk-dymek lk-k-${d.kolor}`, tekstHtml(d.h.dymek)); this.el.appendChild(b); this.dymki.set(d.h, b); }
            const bw = b.offsetWidth, bh = b.offsetHeight;
            // 1) w kodzie: obok końca linii, jeśli jest tam miejsce — wtedy dymek nie zasłania żadnego tekstu
            let bok = null;
            try { bok = d.h.cel.bok ? d.h.cel.bok() : null; } catch (e) { bok = null; }
            const zBoku = !!bok && bok.granica - bok.prawo >= bw + 24;
            b.classList.toggle('lk-dymek-bok', zBoku);
            if (zBoku) {
                b.classList.remove('lk-dymek-pod');
                b.style.left = (bok.prawo - o.left + 14) + 'px';
                b.style.top = (d.r.top - o.top + d.r.height / 2 - bh / 2) + 'px';
                continue;
            }
            // 2) nad celem; gdy tam nie widać (menu strony, brzeg okna) — pod nim
            const x = ogranicz(d.x + d.w / 2, -o.left + bw / 2 + 8, -o.left + vw - bw / 2 - 8);
            let y = d.y - bh - 9;
            const pod = y < -o.top + gora;
            if (pod) y = d.y + d.hh + 9;
            b.classList.toggle('lk-dymek-pod', pod);
            b.style.left = x + 'px';
            b.style.top = y + 'px';
        }
        for (const [h, b] of this.dymki) if (!zostaja.has(h)) { b.remove(); this.dymki.delete(h); }
        // przyciemnienie reszty strony (warstwa „mroku” pokrywa cały dokument)
        const skup = lista.some(h => h.skupienie) && rys.length;
        this.mrok.hidden = !skup;
        if (skup) {
            const W = document.documentElement.scrollWidth, H = document.documentElement.scrollHeight;
            const mx = -window.scrollX - o.left, my = -window.scrollY - o.top;
            let p = `M0 0H${W}V${H}H0Z`;
            for (const d of rys) p += `M${d.x - mx - 4} ${d.y - my - 4}h${d.w + 8}v${d.hh + 8}h${-(d.w + 8)}Z`;
            this.mrok.style.cssText = `left:${mx}px;top:${my}px;width:${W}px;height:${H}px;clip-path:path(evenodd,'${p}')`;
        }
    },
};

/* ───────────────────────── przewijanie ───────────────────────── */
function obszarWidoczny(r) {
    let gora = 8;
    const nav = document.querySelector('.navbar');
    if (nav) {
        const n = nav.getBoundingClientRect();
        if (n.bottom > 0 && n.height < 200 && getComputedStyle(nav).position === 'fixed') gora = Math.max(gora, n.bottom + 10);
    }
    let dol = window.innerHeight - 8;
    if (Uklad.pasek && !Uklad.pasek.hidden) dol = Math.min(dol, Uklad.pasek.getBoundingClientRect().top - 10);
    if (Uklad.panel && !Uklad.panel.hidden) {
        const p = Uklad.panel.getBoundingClientRect();
        if (!r || (r.left < p.right && r.right > p.left)) dol = Math.min(dol, p.top - 10);
    }
    if (dol - gora < 120) dol = gora + 120;
    return { gora, dol };
}
let programoweDo = 0;
function przewinOkno(y, plynnie) {
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    programoweDo = teraz() + (plynnie ? 1.6 : 0.4);
    if (plynnie && !malyRuch()) { window.scrollTo({ top: y, behavior: 'smooth' }); return; }
    const h = document.documentElement, stary = h.style.scrollBehavior;
    h.style.scrollBehavior = 'auto';                 // strona ma html { scroll-behavior: smooth }
    try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); }   // przerywa trwające płynne przewijanie
    catch (e) { window.scrollTo(0, y); }
    h.style.scrollBehavior = stary;
}
function prostokatCelu(cel) {
    let rs = [];
    try { rs = cel.prostokaty().filter(r => r && r.height > 0); } catch (e) { rs = []; }
    if (!rs.length && cel.el) rs = [cel.el.getBoundingClientRect()];
    return sumaProstokatow(rs);
}
function przewinDoCelu(cel, gdzie, plynnie, tylkoGdyTrzeba) {
    const r = cel && prostokatCelu(cel);
    if (!r) return;
    const { gora, dol } = obszarWidoczny(r);
    if (tylkoGdyTrzeba && r.top >= gora && r.bottom <= dol) return;
    const wys = dol - gora;
    const y = (gdzie === 'gora' || r.height > wys * 0.9)
        ? window.scrollY + r.top - gora - 6
        : window.scrollY + r.top + r.height / 2 - (gora + wys / 2);
    przewinOkno(y, plynnie);
}

/* ───────────────────────── symulacje: elementy scen ───────────────────────── */
const KW = new Set(['using', 'namespace', 'return', 'if', 'else', 'while', 'for', 'do', 'break', 'continue', 'true', 'false', 'const', 'struct', 'class', 'sizeof', 'static_cast', 'switch', 'case', 'default', 'new', 'delete', 'template', 'typename', 'public', 'private']);
const TYPY_CPP = new Set(['int', 'double', 'char', 'string', 'bool', 'long', 'short', 'unsigned', 'signed', 'void', 'float', 'auto', 'size_t', 'vector', 'pair', 'map', 'set']);
function tokeny(linia) {
    const out = [];
    let i = 0, m;
    while (i < linia.length) {
        const r = linia.slice(i);
        if (r.startsWith('//')) { out.push({ t: r, k: 'cm' }); break; }
        if ((m = /^#\s*\w+/.exec(r))) {
            out.push({ t: m[0], k: 'pp' });
            i += m[0].length;
            const m2 = /^\s*<[^>]*>/.exec(linia.slice(i));
            if (m2) { out.push({ t: m2[0], k: 'inc' }); i += m2[0].length; }
            continue;
        }
        if (r[0] === '"' || r[0] === "'") {
            let j = 1;
            while (j < r.length && r[j] !== r[0]) { if (r[j] === '\\') j++; j++; }
            out.push({ t: r.slice(0, j + 1), k: 'str' });
            i += j + 1;
            continue;
        }
        if ((m = /^(\d+\.?\d*([eE][+-]?\d+)?|\.\d+)(ULL|ull|LL|ll|L|l|U|u|f|F)?/.exec(r)) && !/\w/.test(linia[i - 1] || '')) { out.push({ t: m[0], k: 'num' }); i += m[0].length; continue; }
        if ((m = /^[A-Za-z_]\w*/.exec(r))) {
            const w = m[0];
            out.push({ t: w, k: KW.has(w) ? 'kw' : TYPY_CPP.has(w) ? 'tp' : /^\s*\(/.test(linia.slice(i + w.length)) ? 'fn' : 'var' });
            i += w.length;
            continue;
        }
        if ((m = /^[+\-*/%=<>!&|^~?:;,.]+/.exec(r))) { out.push({ t: m[0], k: 'op' }); i += m[0].length; continue; }
        out.push({ t: r[0], k: '' });
        i++;
    }
    return out;
}
// Linia kodu jako HTML z kolorami; zazn = [a, b) — zaznaczony fragment.
function liniaHtml(linia, zazn) {
    let out = '', poz = 0;
    for (const tk of tokeny(linia)) {
        const a = poz, b = poz + tk.t.length;
        poz = b;
        const owin = (x, y) => { if (y <= x) return ''; const s = esc(tk.t.slice(x - a, y - a)); return tk.k ? `<span class="lk-t-${tk.k}">${s}</span>` : s; };
        if (!zazn || b <= zazn[0] || a >= zazn[1]) { out += owin(a, b); continue; }
        const x = Math.max(a, zazn[0]), y = Math.min(b, zazn[1]);
        out += owin(a, x) + `<mark class="lk-m">${owin(x, y)}</mark>` + owin(y, b);
    }
    return out;
}
function tekstZMarkami(t, marki) {
    const kl = Array.from({ length: t.length }, () => []);
    for (const [[a, b], k] of marki) for (let i = a; i < b && i < t.length; i++) kl[i].push('lk-' + k);
    let out = '', i = 0;
    while (i < t.length) {
        const klucz = kl[i].join(' ');
        let j = i;
        while (j < t.length && kl[j].join(' ') === klucz) j++;
        const s = esc(t.slice(i, j));
        out += klucz ? `<mark class="${klucz}">${s}</mark>` : s;
        i = j;
    }
    return out;
}
function liniePage(tytul, R) {
    const b = blokKodu(document.body, String(tytul));
    if (!b.length) { R.blad(`nie ma na stronie bloku kodu "${tytul}"`); return ['']; }
    if (b.length > 1) R.uwaga(`kilka bloków kodu pasuje do "${tytul}"`);
    const c = b[0].el.querySelector('pre code') || b[0].el.querySelector('pre');
    const linie = (c ? c.textContent : '').split('\n');
    if (linie.length > 1 && linie[linie.length - 1] === '') linie.pop();
    return linie;
}
const tytulBloku = t => String(t).split(' — ')[0];
function wartoscHtml(z, kody) {
    const w = z.wartosc, typ = String(z.typ || '').replace(/^const\s+/, '').trim();
    if (w === null || w === undefined) return '<span class="lk-smieci" title="śmieci — zmienna bez nadanej wartości">?</span>';
    if (/string/.test(typ)) return `<span class="lk-w-str">"${esc(w)}"</span>`;
    if (typ === 'char') {
        const zn = typeof w === 'number' ? String.fromCharCode(w) : String(w);
        const pok = { '\n': '\\n', '\t': '\\t', ' ': '␣' }[zn] || zn;
        return `<span class="lk-w-str">'${esc(pok)}'</span>${kody && zn ? `<small class="lk-w-kod">${zn.charCodeAt(0)}</small>` : ''}`;
    }
    if (typeof w === 'boolean') return `<span class="lk-w-bool">${w}</span>`;
    return `<span class="lk-w-num">${esc(String(w))}</span>`;
}
function czytaj(st, rodzaj, R) {
    if (st.blad) { R.blad('wejście jest w stanie błędu — kolejne wczytanie się nie uda'); return undefined; }
    const t = st.tekst, ws = c => c === ' ' || c === '\t' || c === '\n' || c === '\r';
    let p = st.poz;
    if (rodzaj === 'linia') {
        if (p >= t.length) { st.blad = 'koniec danych — zmienna bez zmian'; st.ostatni = null; return undefined; }
        const e = t.indexOf('\n', p), k = e < 0 ? t.length : e;
        st.ostatni = [p, k];
        st.poz = e < 0 ? t.length : e + 1;
        return t.slice(p, k);
    }
    if (typeof rodzaj === 'number') {
        const b = Math.min(t.length, p + Math.max(0, rodzaj));
        st.ostatni = [p, b];
        st.poz = b;
        return t.slice(p, b);
    }
    const wzor = { liczba: /^[+-]?\d+/, ulamek: /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/, znak: /^[\s\S]/, slowo: /^[^ \t\n\r]+/ }[rodzaj];
    if (!wzor) { R.blad(`nieznany rodzaj wczytaj "${rodzaj}"`); return undefined; }
    while (p < t.length && ws(t[p])) p++;
    if (p >= t.length) { st.poz = p; st.blad = 'koniec danych — zmienna bez zmian'; st.ostatni = null; return undefined; }
    const m = wzor.exec(t.slice(p));
    if (!m) { st.poz = p; st.blad = 'błąd wczytania — zmienna dostaje 0'; st.ostatni = null; return 0; }
    st.ostatni = [p, p + m[0].length];
    st.poz = p + m[0].length;
    if (rodzaj === 'liczba') { const b = BigInt(m[0]); return b > 9007199254740991n || b < -9007199254740991n ? m[0].replace(/^\+/, '') : Number(m[0]); }
    return rodzaj === 'ulamek' ? Number(m[0]) : m[0];
}
const ZAKRESY = { 'char': [-128n, 127n], 'short': [-32768n, 32767n], 'int': [-2147483648n, 2147483647n], 'unsigned int': [0n, 4294967295n], 'long long': [-(2n ** 63n), 2n ** 63n - 1n], 'unsigned long long': [0n, 2n ** 64n - 1n] };
function duza(v) {
    if (typeof v === 'bigint') return v;
    if (typeof v === 'number') { if (!Number.isInteger(v)) throw new Error('to nie liczba całkowita'); return BigInt(v); }
    return BigInt(String(v).trim());
}
function ustawZakres(st, x) { const n = st.max - st.min + 1n; const y = ((x - st.min) % n + n) % n + st.min; st.przep = y !== x; st.v = y; }
const ulamekZakresu = (st, v) => { const d = st.max - st.min; return d > 0n ? Number((v - st.min) * 100000n / d) / 100000 : 0; };

// Typy elementów: pola definicji, operacje, stan początkowy, operacja, HTML, tytuł domyślny.
const TYP_EL = {
    kod: {
        pola: ['z', 'kod'], ops: ['linia', 'zaznacz', 'ustaw'],
        init: (d, R) => {
            if ((d.z === undefined) === (d.kod === undefined)) R.blad(`element kod "${d.id}": podaj dokładnie jedno z "z" i "kod"`);
            return { linie: d.z !== undefined ? liniePage(d.z, R) : String(d.kod == null ? '' : d.kod).split('\n'), linia: null, zazn: null, tytul: d.z !== undefined ? tytulBloku(d.z) : 'Kod' };
        },
        op(st, n, v, ops, c) {
            if (n === 'linia') {
                if (v !== null && !(Number.isInteger(v) && v >= 1 && v <= st.linie.length)) c.R.blad(`linia ${v} poza 1–${st.linie.length}`);
                st.linia = v;
                c.ef.push({ typ: 'linia' });
            } else if (n === 'zaznacz') {
                if (v === null) st.zazn = null;
                else if (typeof v === 'string' || typeof v === 'number') st.zazn = { linie: parsujLinie(v, st.linie.length, c.R) || [] };
                else if (v && v.fragment !== undefined) {
                    const f = String(v.fragment), k = v.ktory || 1;
                    let licz = 0, wynik = null;
                    st.linie.forEach((l, i) => { for (const p of wystapienia(l, f)) if (++licz === k) wynik = { linia: i, a: p, b: p + f.length }; });
                    if (!wynik) c.R.blad(`w kodzie nie ma ${k}. wystąpienia "${f}"`);
                    st.zazn = wynik ? { frag: wynik } : null;
                } else c.R.blad('zaznacz: linie ("2-3") albo {"fragment": …}');
            } else if (n === 'ustaw') {
                st.linie = typeof v === 'string' ? v.split('\n') : liniePage(v && v.z, c.R);
                st.linia = null;
                st.zazn = null;
                if (v && v.z) st.tytul = tytulBloku(v.z);
            }
        },
        html(st) {
            const zl = st.zazn && st.zazn.linie ? new Set(st.zazn.linie) : null;
            return `<div class="lk-kod">${st.linie.map((l, i) => {
                const fr = st.zazn && st.zazn.frag && st.zazn.frag.linia === i ? [st.zazn.frag.a, st.zazn.frag.b] : null;
                return `<div class="lk-kl${st.linia === i + 1 ? ' lk-akt' : ''}${zl && zl.has(i + 1) ? ' lk-zazn' : ''}"><span class="lk-kn">${i + 1}</span><span class="lk-kt">${liniaHtml(l, fr) || ' '}</span></div>`;
            }).join('')}</div>`;
        },
        tytul: st => st.tytul,
    },
    konsola: {
        pola: ['tekst', 'wiersze', 'spacje'], ops: ['wypisz', 'wpisz', 'wyczysc', 'ustaw'],
        init: d => ({ kawalki: d.tekst ? [{ t: String(d.tekst), u: false }] : [], wiersze: d.wiersze || 6, spacje: !!d.spacje }),
        op(st, n, v, ops, c) {
            if (n === 'wypisz' || n === 'wpisz') {
                if (typeof v !== 'string') { c.R.blad(`${n}: oczekiwany tekst`); return; }
                st.kawalki.push({ t: v, u: n === 'wpisz' });
                c.ef.push({ typ: 'pisz', ile: v.length });
            } else if (n === 'wyczysc') st.kawalki = [];
            else if (n === 'ustaw') st.kawalki = [{ t: String(v), u: false }];
        },
        html(st, ogon) {
            let h = '';
            st.kawalki.forEach((k, i) => {
                let t = k.t;
                if (ogon && i === st.kawalki.length - 1) t = t.slice(0, Math.max(0, t.length - ogon));
                let s = esc(t);
                if (st.spacje) s = s.replace(/ /g, '<span class="lk-ws">·</span>').replace(/\n/g, '<span class="lk-ws">↵</span>\n');
                h += k.u ? `<span class="lk-wpis">${s}</span>` : s;
            });
            return `<pre class="lk-konsola" style="--wiersze:${st.wiersze}">${h}<span class="lk-kursor"></span></pre>`;
        },
        tytul: () => 'Ekran',
    },
    wejscie: {
        pola: ['tekst'], ops: ['wczytaj', 'do', 'ustaw', 'pozycja'],
        init: d => ({ tekst: String(d.tekst == null ? '' : d.tekst), poz: 0, blad: null, ostatni: null }),
        op(st, n, v, ops, c) {
            if (n === 'do') { if (ops.wczytaj === undefined) c.R.blad('"do" bez "wczytaj"'); return; }
            if (n === 'ustaw') { st.tekst = String(v); st.poz = 0; st.blad = null; st.ostatni = null; return; }
            if (n === 'pozycja') {
                if (!(Number.isInteger(v) && v >= 0 && v <= st.tekst.length)) c.R.blad(`pozycja ${v} poza 0–${st.tekst.length}`);
                st.poz = ogranicz(v | 0, 0, st.tekst.length);
                st.ostatni = null;
                return;
            }
            const w = czytaj(st, v, c.R);
            c.ef.push({ typ: 'czytaj' });
            if (ops.do === undefined) return;
            const [eid, nazwa] = String(ops.do).split('.');
            const cel = c.scena.element(eid);
            if (!cel || cel.def.typ !== 'pamiec') { c.R.blad(`"do": brak elementu pamięci "${eid}"`); return; }
            const z = cel.stan.zmienne.find(x => x.nazwa === nazwa);
            if (!z) { c.R.blad(`"do": brak zmiennej "${nazwa}" (najpierw "nowa")`); return; }
            if (w !== undefined) { z.wartosc = w; c.ef.push({ typ: 'lot', el: eid, nazwa }); }
        },
        html(st) {
            let h = '';
            for (let i = 0; i < st.tekst.length; i++) {
                const ch = st.tekst[i], kl = ['lk-z'];
                if (i < st.poz) kl.push('lk-z-zjedz');
                if (st.ostatni && i >= st.ostatni[0] && i < st.ostatni[1]) kl.push('lk-z-czyt');
                if (i === st.poz) kl.push('lk-z-kursor');
                if (/\s/.test(ch)) kl.push('lk-z-ws');
                h += `<span class="${kl.join(' ')}">${ch === ' ' ? '␣' : ch === '\n' ? '↵' : ch === '\t' ? '⇥' : esc(ch)}</span>${ch === '\n' ? '<br>' : ''}`;
            }
            if (st.poz >= st.tekst.length) h += '<span class="lk-z lk-z-kursor lk-z-koniec"> </span>';
            return `<div class="lk-wej">${h}</div>${st.blad ? `<div class="lk-wej-blad">${esc(st.blad)}</div>` : ''}`;
        },
        tytul: () => 'Wejście',
    },
    pamiec: {
        pola: ['zmienne', 'kody'], ops: ['nowa', 'ustaw', 'usun', 'zaznacz', 'blad'],
        init: d => ({ zmienne: (d.zmienne || []).map(z => Object.assign({}, z)), zazn: [], kody: !!d.kody }),
        op(st, n, v, ops, c) {
            const znajdz = nazwa => st.zmienne.find(z => z.nazwa === nazwa);
            if (n === 'nowa') for (const z of [].concat(v)) {
                if (!z || !z.nazwa) { c.R.blad('nowa: zmienna bez nazwy'); continue; }
                if (znajdz(z.nazwa)) { c.R.blad(`zmienna ${z.nazwa} już jest`); continue; }
                st.zmienne.push(Object.assign({}, z));
                c.ef.push({ typ: 'nowy', nazwa: z.nazwa });
            }
            else if (n === 'ustaw') {
                if (!v || typeof v !== 'object') { c.R.blad('ustaw: obiekt {nazwa: wartość}'); return; }
                for (const [nazwa, w] of Object.entries(v)) {
                    const z = znajdz(nazwa);
                    if (!z) { c.R.blad(`brak zmiennej ${nazwa}`); continue; }
                    z.wartosc = w;
                    c.ef.push({ typ: 'blysk', nazwa });
                }
            }
            else if (n === 'usun') for (const nazwa of [].concat(v)) { const i = st.zmienne.findIndex(z => z.nazwa === nazwa); if (i < 0) c.R.blad(`brak zmiennej ${nazwa}`); else st.zmienne.splice(i, 1); }
            else if (n === 'zaznacz') { st.zazn = v === null ? [] : [].concat(v); for (const nazwa of st.zazn) if (!znajdz(nazwa)) c.R.blad(`brak zmiennej ${nazwa}`); }
            else if (n === 'blad') { if (!znajdz(v)) c.R.blad(`brak zmiennej ${v}`); c.ef.push({ typ: 'trzes', nazwa: v }); }
        },
        html(st) {
            if (!st.zmienne.length) return '<div class="lk-pam lk-pusto">jeszcze nie ma żadnej zmiennej</div>';
            return `<div class="lk-pam">${st.zmienne.map(z => `<div class="lk-zm${st.zazn.includes(z.nazwa) ? ' lk-zazn' : ''}${z.const ? ' lk-stala' : ''}" data-nazwa="${esc(z.nazwa)}"><span class="lk-zm-typ">${z.const ? '🔒 const ' : ''}${esc(z.typ || '')}</span><span class="lk-zm-wart">${wartoscHtml(z, st.kody)}</span><span class="lk-zm-nazwa">${esc(z.nazwa)}</span></div>`).join('')}</div>`;
        },
        tytul: () => 'Pamięć',
    },
    wyrazenie: {
        pola: ['tekst'], ops: ['zaznacz', 'zamien', 'ustaw'],
        init: d => ({ formy: [{ t: String(d.tekst == null ? '' : d.tekst) }], zazn: null }),
        op(st, n, v, ops, c) {
            const ost = st.formy[st.formy.length - 1];
            const gdzie = (tekst, k) => wystapienia(ost.t, String(tekst))[(k || 1) - 1];
            if (n === 'ustaw') { st.formy = [{ t: String(v) }]; st.zazn = null; }
            else if (n === 'zaznacz') {
                if (v === null) { st.zazn = null; return; }
                const o = typeof v === 'object' ? v : { tekst: v };
                const p = gdzie(o.tekst, o.ktory);
                if (p === undefined) { c.R.blad(`"${o.tekst}" nie występuje w "${ost.t}"`); return; }
                st.zazn = [p, p + String(o.tekst).length];
            } else if (n === 'zamien') {
                if (!v || typeof v !== 'object' || v.co === undefined || v.na === undefined) { c.R.blad('zamien: {"co": …, "na": …}'); return; }
                for (const k of Object.keys(v)) if (!['co', 'na', 'opis', 'ktory', '//'].includes(k)) c.R.blad(`zamien nie ma pola "${k}"`);
                const p = gdzie(v.co, v.ktory);
                if (p === undefined) { c.R.blad(`"${v.co}" nie występuje w "${ost.t}"`); return; }
                const co = String(v.co), na = String(v.na);
                ost.uzyte = [p, p + co.length];
                st.formy.push({ t: ost.t.slice(0, p) + na + ost.t.slice(p + co.length), nowe: [p, p + na.length], opis: v.opis });
                st.zazn = null;
                c.ef.push({ typ: 'zamien' });
            }
        },
        html(st) {
            const ost = st.formy.length - 1;
            return `<div class="lk-wyr">${st.formy.map((f, i) => {
                const marki = [];
                if (i < ost && f.uzyte) marki.push([f.uzyte, 'uzyte']);
                if (f.nowe) marki.push([f.nowe, 'nowe']);
                if (i === ost && st.zazn) marki.push([st.zazn, 'zazn']);
                return `<div class="lk-wyr-l${i < ost ? ' lk-stara' : ' lk-akt'}"><span class="lk-wyr-rowna">${i ? '=' : ''}</span><span class="lk-wyr-t">${tekstZMarkami(f.t, marki)}</span>${f.opis ? `<span class="lk-wyr-opis">${tekstHtml(f.opis)}</span>` : ''}</div>`;
            }).join('')}</div>`;
        },
        tytul: () => 'Obliczenia',
    },
    tabela: {
        pola: ['naglowki', 'wiersze'], ops: ['zaznacz', 'ustaw', 'dodaj'],
        init: d => ({ naglowki: (d.naglowki || []).map(String), wiersze: (d.wiersze || []).map(w => [].concat(w).map(String)), zazn: null }),
        op(st, n, v, ops, c) {
            const nw = st.wiersze.length, nk = st.naglowki.length || (st.wiersze[0] || []).length;
            const okW = w => Number.isInteger(w) && w >= 1 && w <= nw, okK = k => Number.isInteger(k) && k >= 1 && k <= nk;
            if (n === 'zaznacz') {
                if (v === null) { st.zazn = null; return; }
                const [w, k] = (v && v.komorka) || [v && v.wiersz, v && v.kolumna];
                if (w !== undefined && !okW(w)) c.R.blad(`wiersz ${w} poza 1–${nw}`);
                if (k !== undefined && !okK(k)) c.R.blad(`kolumna ${k} poza 1–${nk}`);
                st.zazn = { w, k };
            } else if (n === 'ustaw') {
                const [w, k] = (v && v.komorka) || [];
                if (!okW(w) || !okK(k)) { c.R.blad(`komórka ${w},${k} poza tabelą`); return; }
                st.wiersze[w - 1][k - 1] = String(v.wartosc);
                c.ef.push({ typ: 'komorka', w, k });
            } else if (n === 'dodaj') {
                if (!Array.isArray(v)) { c.R.blad('dodaj: lista komórek'); return; }
                if (nk && v.length !== nk) c.R.blad('nowy wiersz ma inną liczbę komórek niż nagłówek');
                st.wiersze.push(v.map(String));
                c.ef.push({ typ: 'komorka', w: st.wiersze.length });
            }
        },
        html(st) {
            const z = st.zazn || {};
            const zaz = (w, k) => (z.w !== undefined && z.k !== undefined) ? (w === z.w && k === z.k) : z.w !== undefined ? w === z.w : z.k !== undefined ? k === z.k : false;
            const glowa = st.naglowki.length ? `<thead><tr>${st.naglowki.map((h, k) => `<th class="${z.w === undefined && zaz(0, k + 1) ? 'lk-zazn' : ''}">${tekstHtml(h)}</th>`).join('')}</tr></thead>` : '';
            return `<table class="lk-tab">${glowa}<tbody>${st.wiersze.map((r, w) => `<tr data-w="${w + 1}">${r.map((x, k) => `<td data-k="${k + 1}" class="${zaz(w + 1, k + 1) ? 'lk-zazn' : ''}">${tekstHtml(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        },
        tytul: () => '',
    },
    napis: {
        pola: ['tekst', 'indeksy'], ops: ['zaznacz', 'ustaw', 'dopisz'],
        init: d => ({ tekst: String(d.tekst == null ? '' : d.tekst), indeksy: d.indeksy !== false, zazn: [] }),
        op(st, n, v, ops, c) {
            if (n === 'ustaw') { st.tekst = String(v); st.zazn = []; }
            else if (n === 'dopisz') { st.tekst += String(v); c.ef.push({ typ: 'mrugnij' }); }
            else if (n === 'zaznacz') {
                if (v === null) { st.zazn = []; return; }
                let idx = [];
                if (typeof v === 'number') idx = [v];
                else if (Array.isArray(v)) idx = v;
                else {
                    const m = /^(\d+)(?:-(\d+))?$/.exec(String(v).trim());
                    if (m) { const a = +m[1], b = m[2] === undefined ? a : +m[2]; for (let i = a; i <= b; i++) idx.push(i); }
                    else c.R.blad(`zaznacz "${v}" — zły zapis`);
                }
                for (const i of idx) if (!(Number.isInteger(i) && i >= 0 && i < st.tekst.length)) c.R.blad(`indeks ${i} poza 0–${st.tekst.length - 1}`);
                st.zazn = idx;
            }
        },
        html(st) {
            if (!st.tekst.length) return '<div class="lk-napis-el lk-pusto">pusty napis ""</div>';
            return `<div class="lk-napis-el">${[...st.tekst].map((ch, i) => `<span class="lk-zn${st.zazn.includes(i) ? ' lk-zazn' : ''}"><b>${ch === ' ' ? '␣' : esc(ch)}</b>${st.indeksy ? `<i>${i}</i>` : ''}</span>`).join('')}</div>`;
        },
        tytul: () => 'string',
    },
    zakres: {
        pola: ['dla', 'min', 'max', 'wartosc'], ops: ['ustaw', 'dodaj', 'pomnoz'],
        init(d, R) {
            let min = 0n, max = 100n;
            if (d.dla !== undefined) { if (ZAKRESY[d.dla]) [min, max] = ZAKRESY[d.dla]; else R.blad(`nieznany typ zakresu "${d.dla}"`); }
            else { try { min = duza(d.min); max = duza(d.max); } catch (e) { R.blad('zakres: podaj "dla" albo "min" i "max"'); } }
            const st = { min, max, v: 0n, przep: false, dla: d.dla };
            try { ustawZakres(st, duza(d.wartosc === undefined ? 0 : d.wartosc)); } catch (e) { R.blad(`zła wartość ${d.wartosc}`); }
            st.przep = false;
            return st;
        },
        op(st, n, v, ops, c) {
            let x;
            try { x = duza(v); } catch (e) { c.R.blad(`${n}: zła liczba ${v}`); return; }
            const przed = st.v;
            const surowa = n === 'ustaw' ? x : n === 'dodaj' ? st.v + x : st.v * x;
            ustawZakres(st, surowa);
            c.ef.push({ typ: 'zakres', przed, gora: surowa > st.max, dol: surowa < st.min });
        },
        html(st) {
            const f = ulamekZakresu(st, st.v);
            const zero = st.min < 0n && st.max > 0n ? ulamekZakresu(st, 0n) : null;
            return `<div class="lk-zakres"><div class="lk-zak-wart" style="--f:${f}">${esc(st.v.toString())}</div><div class="lk-zak-pasek">${zero !== null ? `<span class="lk-zak-zero" style="--f:${zero}"></span>` : ''}<span class="lk-zak-znacznik" style="--f:${f}"></span></div><div class="lk-zak-opis"><span>${esc(st.min.toString())}</span>${zero !== null ? '<span>0</span>' : ''}<span>${esc(st.max.toString())}</span></div>${st.przep ? '<div class="lk-zak-przep">przepełnienie! liczba przekręciła się na drugi koniec</div>' : ''}</div>`;
        },
        tytul: st => st.dla ? `zakres ${st.dla}` : 'zakres',
    },
    notatka: {
        pola: ['tekst', 'rodzaj'], ops: ['ustaw', 'rodzaj'],
        init: d => ({ tekst: String(d.tekst == null ? '' : d.tekst), rodzaj: d.rodzaj || 'info' }),
        op(st, n, v, ops, c) {
            if (n === 'ustaw') st.tekst = String(v);
            else { if (!['info', 'zapamietaj', 'uwaga', 'blad'].includes(v)) c.R.blad(`zły rodzaj notatki "${v}"`); st.rodzaj = v; }
            c.ef.push({ typ: 'mrugnij' });
        },
        html: st => `<div class="lk-notatka lk-n-${esc(st.rodzaj)}">${st.rodzaj === 'blad' ? esc(st.tekst) : tekstHtml(st.tekst)}</div>`,
        tytul: st => ({ info: 'Notatka', zapamietaj: 'Zapamiętaj', uwaga: 'Uwaga', blad: 'Kompilator' }[st.rodzaj] || 'Notatka'),
    },
};

class Scena {
    constructor(id, def, R) {
        this.id = id;
        this.def = def && typeof def === 'object' ? def : {};
        this.R = R || RAPORT_CICHY;
        this.elementy = (this.def.elementy || []).filter(e => e && TYP_EL[e.typ]).map(e => ({ def: e, stan: null }));
        this.reset();
    }
    reset() {
        for (const e of this.elementy) {
            e.stan = TYP_EL[e.def.typ].init(e.def, this.R);
            e.stan.ukryty = !!e.def.ukryty;
        }
    }
    element(id) { return this.elementy.find(e => e.def.id === id); }
    op(id, ops, live, R) {
        R = R || RAPORT_CICHY;
        const e = this.element(id);
        if (!e) { R.blad(`scena "${this.id}" nie ma elementu "${id}"`); return; }
        if (!ops || typeof ops !== 'object') { R.blad(`operacje dla "${id}" muszą być obiektem`); return; }
        const ef = [];
        for (const [n, v] of Object.entries(ops)) {
            if (n === '//') continue;
            if (n === 'pokaz' || n === 'ukryj') { e.stan.ukryty = n === 'ukryj'; continue; }
            if (n === 'mrugnij') { ef.push({ typ: 'mrugnij' }); continue; }
            const t = TYP_EL[e.def.typ];
            if (!t.ops.includes(n)) { R.blad(`element ${e.def.typ} nie ma operacji "${n}"`); continue; }
            t.op(e.stan, n, v, ops, { scena: this, ef, R, def: e.def });
        }
        if (live) Panel.odswiez(this, e, ef);
    }
}
const RAPORT_CICHY = { blad: m => ostrzez(m), uwaga: () => {} };

/* ───────────────────────── panel symulacji ───────────────────────── */
function animuj(e, klasa) { if (!e || malyRuch()) return; e.classList.remove(klasa); void e.offsetWidth; e.classList.add(klasa); }
const Panel = {
    el: null, tresc: null, tytulEl: null, scena: null, timery: new Set(),
    init() {
        if (this.el) return;
        this.el = el('div', 'lk-panel lk-ui');
        this.el.hidden = true;
        this.el.setAttribute('role', 'region');
        this.el.setAttribute('aria-label', 'Symulacja');
        this.el.innerHTML = '<div class="lk-panel-gora"><span class="lk-panel-ikona" aria-hidden="true">▣</span><span class="lk-panel-tytul"></span><button type="button" class="lk-panel-zwin" title="Zwiń / rozwiń symulację" aria-label="Zwiń lub rozwiń symulację">▾</button></div><div class="lk-panel-tresc"></div>';
        this.tytulEl = this.el.querySelector('.lk-panel-tytul');
        this.tresc = this.el.querySelector('.lk-panel-tresc');
        this.el.querySelector('.lk-panel-gora').addEventListener('click', () => { this.el.classList.toggle('lk-zwiniety'); rysuj(true); });
        document.body.appendChild(this.el);
        Uklad.panel = this.el;
    },
    timer(fn, ms) { const id = setTimeout(() => { this.timery.delete(id); fn(); }, ms); this.timery.add(id); },
    stop() { this.timery.forEach(clearTimeout); this.timery.clear(); document.querySelectorAll('.lk-lot').forEach(x => x.remove()); },
    pokaz(sc) {
        this.init();
        this.stop();
        const nowa = this.scena !== sc || this.el.hidden;
        this.scena = sc;
        this.el.hidden = false;
        this.tytulEl.textContent = sc.def.tytul || 'Symulacja';
        this.el.classList.toggle('lk-szeroki', sc.def.uklad === 'poziomo');
        this.tresc.className = 'lk-panel-tresc ' + (sc.def.uklad === 'poziomo' ? 'lk-poziomo' : 'lk-pionowo');
        this.tresc.innerHTML = '';
        for (const e of sc.elementy) {
            const w = el('div', 'lk-el lk-el-' + e.def.typ);
            w.dataset.id = e.def.id;
            w.innerHTML = '<div class="lk-el-tytul"></div><div class="lk-el-cialo"></div>';
            this.tresc.appendChild(w);
            this.renderuj(e);
        }
        if (nowa) animuj(this.el, 'lk-wjazd');
    },
    ukryj() { if (!this.el) return; this.stop(); this.el.hidden = true; this.scena = null; },
    dom(e) { return this.tresc ? this.tresc.querySelector(`.lk-el[data-id="${CSS.escape(e.def.id)}"]`) : null; },
    renderuj(e, ogon) {
        const w = this.dom(e);
        if (!w) return;
        const t = TYP_EL[e.def.typ];
        w.hidden = !!e.stan.ukryty;
        const tyt = e.def.tytul !== undefined ? e.def.tytul : t.tytul(e.stan);
        const te = w.querySelector('.lk-el-tytul');
        te.textContent = tyt || '';
        te.hidden = !tyt;
        w.querySelector('.lk-el-cialo').innerHTML = t.html(e.stan, ogon);
        const kons = w.querySelector('.lk-konsola');
        if (kons) kons.scrollTop = kons.scrollHeight;
        const akt = w.querySelector('.lk-kl.lk-akt');
        if (akt) {
            const box = this.tresc, a = akt.getBoundingClientRect(), b = box.getBoundingClientRect();
            if (a.top < b.top) box.scrollTop -= b.top - a.top + 8;
            else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom + 8;
        }
    },
    odswiez(sc, e, ef) {
        if (this.scena !== sc || !this.el || this.el.hidden) return;
        const w = this.dom(e);
        if (!w) return;
        const pisz = ef.find(x => x.typ === 'pisz');
        if (pisz && !malyRuch()) this.pisz(e, pisz.ile);
        else this.renderuj(e);
        for (const x of ef) {
            if (x.typ === 'mrugnij') animuj(w, 'lk-mig');
            else if (x.typ === 'linia') animuj(w.querySelector('.lk-kl.lk-akt'), 'lk-blysk');
            else if (x.typ === 'nowy' || x.typ === 'blysk' || x.typ === 'trzes') animuj(w.querySelector(`.lk-zm[data-nazwa="${CSS.escape(x.nazwa)}"]`), { nowy: 'lk-pojaw', blysk: 'lk-blysk', trzes: 'lk-trzes' }[x.typ]);
            else if (x.typ === 'zamien') animuj(w.querySelector('.lk-wyr-l.lk-akt'), 'lk-pojaw');
            else if (x.typ === 'komorka') animuj(w.querySelector(`tr[data-w="${x.w}"]` + (x.k ? ` td[data-k="${x.k}"]` : '')), 'lk-blysk');
            else if (x.typ === 'czytaj') animuj(w.querySelector('.lk-wej'), 'lk-mig');
            else if (x.typ === 'zakres') this.zakres(w, e, x);
            else if (x.typ === 'lot') this.lot(sc, w, x);
        }
    },
    pisz(e, ile) {
        const czas = Math.min(1500, 45 * ile), co = 30, kroki = Math.max(1, Math.round(czas / co));
        let k = 0;
        this.renderuj(e, ile);
        const tik = () => { k++; this.renderuj(e, Math.round(ile * (1 - k / kroki))); if (k < kroki) this.timer(tik, co); };
        this.timer(tik, co);
    },
    zakres(w, e, x) {
        const m = w.querySelector('.lk-zak-znacznik'), etyk = w.querySelector('.lk-zak-wart');
        if (!m || malyRuch()) return;
        const st = e.stan, f = ulamekZakresu(st, st.v), fp = ulamekZakresu(st, x.przed);
        const ustaw = (v, bez) => { [m, etyk].forEach(n => { if (!n) return; if (bez) n.style.transition = 'none'; n.style.setProperty('--f', v); if (bez) { void n.offsetWidth; n.style.transition = ''; } }); };
        ustaw(fp, true);
        if (x.gora || x.dol) {
            requestAnimationFrame(() => ustaw(x.gora ? 1 : 0));
            this.timer(() => { ustaw(x.gora ? 0 : 1, true); requestAnimationFrame(() => ustaw(f)); animuj(w.querySelector('.lk-zak-przep'), 'lk-trzes'); }, 480);
        } else requestAnimationFrame(() => ustaw(f));
    },
    lot(sc, w, x) {
        const cel = sc.element(x.el);
        const czyt = [...w.querySelectorAll('.lk-z.lk-z-czyt')];
        const pudlo = this.tresc.querySelector(`.lk-el[data-id="${CSS.escape(x.el)}"] .lk-zm[data-nazwa="${CSS.escape(x.nazwa)}"]`);
        if (!cel) return;
        if (!czyt.length || !pudlo || malyRuch()) { this.renderuj(cel); animuj(this.tresc.querySelector(`.lk-el[data-id="${CSS.escape(x.el)}"] .lk-zm[data-nazwa="${CSS.escape(x.nazwa)}"]`), 'lk-blysk'); return; }
        const z = sumaProstokatow(czyt.map(c => c.getBoundingClientRect())), d = pudlo.getBoundingClientRect();
        const lot = el('div', 'lk-lot lk-ui', esc(czyt.map(c => c.textContent).join('')));
        lot.style.left = z.left + 'px';
        lot.style.top = z.top + 'px';
        document.body.appendChild(lot);
        requestAnimationFrame(() => { lot.style.transform = `translate(${d.left + d.width / 2 - z.left - z.width / 2}px, ${d.top + d.height / 2 - z.top - z.height / 2}px) scale(1.15)`; });
        this.timer(() => {
            lot.remove();
            this.renderuj(cel);
            animuj(this.tresc.querySelector(`.lk-el[data-id="${CSS.escape(x.el)}"] .lk-zm[data-nazwa="${CSS.escape(x.nazwa)}"]`), 'lk-blysk');
        }, 650);
    },
};

/* ───────────────────────── oś czasu ───────────────────────── */
// kroki → jednostki: zdanie (czas z długości), cisza (podany czas), akcja (0 s), stop (0 s, zegar stoi)
function zbudujOs(dane, sl) {
    const os = [];
    (dane.kroki || []).forEach((k, idx) => {
        if (typeof k === 'string') k = { mow: k };
        if (!k || typeof k !== 'object' || Array.isArray(k)) return;
        const r = rodzajKroku(k);
        if (!r) return;
        if (r === 'mow') {
            const zd = zdaniaKroku(k, sl);
            if (!zd.length) { if (Array.isArray(k.mow)) k.mow.filter(x => x && typeof x === 'object').forEach(a => os.push({ typ: 'akcja', akcja: a, krok: idx })); return; }
            zd.forEach(z => os.push(Object.assign({ typ: 'zdanie', tempo: +k.tempo > 0 ? +k.tempo : 1, krok: idx }, z)));
        } else if (r === 'czekaj') os.push({ typ: 'cisza', sek: Math.max(0, +k.czekaj || 0), napis: k.napis, krok: idx });
        else if (r === 'zatrzymaj' || r === 'pytanie') os.push({ typ: 'stop', akcja: k, krok: idx });
        else os.push({ typ: 'akcja', akcja: k, krok: idx, rozdzial: r === 'rozdzial' ? String(k.rozdzial) : undefined });
    });
    return os;
}

/* ───────────────────────── odtwarzacz ───────────────────────── */
const P = {
    manifest: null, manifestUrl: null,
    wpis: null, dane: null, sl: null, sekcja: null, os: [], sceny: {},
    stan: 'brak',            // brak | gra | pauza | czeka | koniec
    i: 0, offset: 0, start: 0, odpalone: 0,
    gen: 0, utId: 0, timery: [],
    predkosc: 1, cps: ZNAKI_NA_S, zmierzone: [], cache: null,
    glos: null, granice: false, ut: null, odblokowane: false,
    podsw: [], przew: null, otwarte: new Map(), przewiniete: new Map(), biezaca: null, widoczna: null, rozdzial: '',
};
const UI = {};
const G = () => (P.manifest && P.manifest.glos) || {};
const ctxCelu = R => ({ sekcja: P.sekcja || document.body, raport: R || RAPORT_CICHY });
const tempoMowy = u => ogranicz((+G().tempo || 1) * ((u && u.tempo) || 1) * P.predkosc, 0.3, 3);

function dlugosc(k) {
    const u = P.os[k];
    if (!u) return 0;
    if (u.typ === 'zdanie') {
        const r = tempoMowy(u), m = P.zmierzone[k];
        return m ? m.d * m.r / r : u.mowa.length / (P.cps * r) + PRZERWA;
    }
    return u.typ === 'cisza' ? u.sek / P.predkosc : 0;
}
function czasy() {
    if (P.cache) return P.cache;
    const s = [];
    let t = 0;
    for (let k = 0; k < P.os.length; k++) { s.push(t); t += dlugosc(k); }
    return (P.cache = { s, T: t });
}
function czasTeraz() {
    const { s, T } = czasy();
    if (P.i >= P.os.length) return T;
    let t = s[P.i] + P.offset;
    if (P.stan === 'gra' && P.start) t += Math.min(teraz() - P.start, Math.max(0, dlugosc(P.i) - P.offset - 0.05));
    return t;
}
function zmierz(k, u, d) {
    if (!(d > 0.25)) return;
    const r = tempoMowy(u);
    P.zmierzone[k] = { d: d + PRZERWA, r };
    const obs = u.mowa.length / (d * r);
    if (obs > 4 && obs < 40) P.cps = P.cps * 0.75 + obs * 0.25;
    P.cache = null;
}
function timer(fn, ms) { const id = setTimeout(fn, Math.max(0, ms)); P.timery.push(id); return id; }
// unieważnij wszystko, co gra: mowę, timery i spóźnione zdarzenia
function ucisz() {
    P.gen++;
    P.utId++;
    P.timery.forEach(clearTimeout);
    P.timery = [];
    if (window.speechSynthesis) speechSynthesis.cancel();
}

function wykonaj(g) {
    if (g !== P.gen) return;
    while (P.i < P.os.length && P.os[P.i].typ === 'akcja') { zastosuj(P.os[P.i].akcja, true); P.i++; }
    if (P.i >= P.os.length) { koniecLekcji(); return; }
    odswiezPasek();
    const u = P.os[P.i];
    if (u.typ === 'zdanie') mowZdanie(u, g);
    else if (u.typ === 'cisza') ciszaJednostki(u, g);
    else stopJednostki(u);
}
function nastepna(g) {
    if (g !== P.gen) return;
    P.i++;
    P.offset = 0;
    P.start = 0;
    P.odpalone = 0;
    wykonaj(g);
}
function mowZdanie(u, g) {
    const k = P.i, est = dlugosc(k);
    pokazNapis(u.html);
    const odpalone = new Set();
    const odpal = j => { if (g !== P.gen || odpalone.has(j)) return; odpalone.add(j); P.odpalone++; zastosuj(u.akcje[j].akcja, true); };
    u.akcje.forEach((a, j) => { if (a.ulamek <= 0) odpal(j); });
    const akcjeZCzasu = () => u.akcje.forEach((a, j) => { if (a.ulamek > 0) timer(() => { if (!P.granice) odpal(j); }, a.ulamek * Math.max(0.2, est - PRZERWA) * 1000); });
    let skonczone = false;
    const koniec = zmierzony => {
        if (g !== P.gen || skonczone) return;
        skonczone = true;
        u.akcje.forEach((_, j) => odpal(j));
        if (zmierzony && P.start) zmierz(k, u, teraz() - P.start);
        timer(() => nastepna(g), zmierzony ? 150 / P.predkosc : 0);
    };
    if (!P.glos) {                                   // tryb napisów: zegar według szacunku
        P.start = teraz();
        akcjeZCzasu();
        timer(() => koniec(false), est * 1000);
        return;
    }
    const id = ++P.utId;
    let ruszyla = false;
    const wypowiedz = () => {
        const ut = new SpeechSynthesisUtterance(u.mowa);
        ut.voice = P.glos;
        ut.lang = P.glos.lang;
        ut.rate = tempoMowy(u);
        ut.pitch = ogranicz(+G().wysokosc || 1, 0, 2);
        ut.onstart = () => { if (id !== P.utId || ruszyla) return; ruszyla = true; P.nieudane = 0; P.start = teraz(); akcjeZCzasu(); };
        ut.onboundary = e => {
            if (id !== P.utId || typeof e.charIndex !== 'number') return;
            P.granice = true;
            u.akcje.forEach((a, j) => { if (a.offMowy <= e.charIndex) odpal(j); });
        };
        ut.onend = () => { if (id === P.utId && ruszyla) koniec(true); };
        ut.onerror = e => {
            if (id !== P.utId || e.error === 'interrupted' || e.error === 'canceled') return;
            ostrzez('błąd syntezy mowy:', e.error);
            if (e.error === 'not-allowed') { pauza(); pokazNapis('Kliknij ▶, żeby lektor zaczął mówić.', true); return; }
            koniec(false);
        };
        P.ut = ut;                                   // trzymamy referencję (Chrome gubi zdarzenia porzuconych wypowiedzi)
        speechSynthesis.speak(ut);
    };
    // mowa nie ruszyła: jeszcze jedna próba, potem to zdanie same napisy; po dwóch takich zdaniach — tryb napisów
    timer(() => { if (id !== P.utId || ruszyla) return; ostrzez('mowa nie ruszyła — ponawiam'); speechSynthesis.cancel(); setTimeout(() => { if (id === P.utId && !ruszyla) wypowiedz(); }, 80); }, 2500);
    timer(() => {
        if (id !== P.utId || ruszyla) return;
        P.nieudane = (P.nieudane || 0) + 1;
        ostrzez(`synteza mowy nie rusza (${P.nieudane}×) — to zdanie pokażę w napisach`);
        P.utId++;
        speechSynthesis.cancel();
        if (P.nieudane >= 2) ustawTrybNapisow();
        P.start = teraz();
        akcjeZCzasu();
        timer(() => koniec(false), est * 1000);
    }, 6000);
    timer(() => { if (id === P.utId && !skonczone) { ostrzez('wypowiedź się nie skończyła — idę dalej'); P.utId++; speechSynthesis.cancel(); koniec(false); } }, (est * 3 + 8) * 1000);
    wypowiedz();
}
function ciszaJednostki(u, g) {
    pokazNapis(u.napis ? tekstHtml(u.napis) : '', true);
    P.start = teraz();
    timer(() => nastepna(g), (dlugosc(P.i) - P.offset) * 1000);
}
function stopJednostki(u) {
    P.stan = 'czeka';
    P.start = 0;
    if (u.akcja.pytanie !== undefined) pokazPytanie(u.akcja);
    else pokazZatrzymanie(u.akcja.zatrzymaj);
    odswiezPasek();
}
function dalejZeStopu() {
    if (P.stan !== 'czeka') return;
    ukryjStop();
    ucisz();
    P.stan = 'gra';
    const g = P.gen;
    P.i++;
    P.offset = 0;
    odswiezPasek();
    setTimeout(() => wykonaj(g), 60);
}
// mowa poza osią czasu (pytania i odpowiedzi na nie)
function powiedz(src) {
    if (!P.glos || !src) return;
    const p = przetworz(String(src), P.sl);
    if (!p.mowa) return;
    P.utId++;
    speechSynthesis.cancel();
    const ut = new SpeechSynthesisUtterance(p.mowa);
    ut.voice = P.glos;
    ut.lang = P.glos.lang;
    ut.rate = ogranicz((+G().tempo || 1) * P.predkosc, 0.3, 3);
    ut.pitch = ogranicz(+G().wysokosc || 1, 0, 2);
    P.ut = ut;
    setTimeout(() => speechSynthesis.speak(ut), 40);
}

function pauza() {
    if (P.stan !== 'gra') return;
    const t = czasTeraz(), u = P.os[P.i];
    ucisz();
    P.offset = u && u.typ === 'cisza' ? ogranicz(t - czasy().s[P.i], 0, dlugosc(P.i)) : 0;
    P.start = 0;
    P.stan = 'pauza';
    odswiezPasek();
}
function graj() {
    if (!P.dane || P.stan === 'gra') return;
    if (P.stan === 'czeka') { dalejZeStopu(); return; }
    if (P.stan === 'koniec') { przejdzDo(0, 0, true); return; }
    // zdanie zaczyna się od początku, więc cofamy akcje, które w nim już się wykonały
    if (P.odpalone && P.os[P.i] && P.os[P.i].typ === 'zdanie') odtworzStan(P.i, false);
    P.odpalone = 0;
    ucisz();
    P.stan = 'gra';
    const g = P.gen;
    odswiezPasek();
    setTimeout(() => wykonaj(g), 60);
}
const przelacz = () => (P.stan === 'gra' ? pauza() : graj());
function skocz(delta) {
    if (!P.dane) return;
    const tt = czasTeraz(), { s, T } = czasy(), cel = ogranicz(tt + delta, 0, T);
    let k = P.os.length, off = 0;
    for (let j = 0; j < P.os.length; j++) { const d = dlugosc(j); if (d > 0 && cel < s[j] + d) { k = j; break; } }
    if (k < P.os.length) {
        if (P.os[k].typ === 'zdanie') { if (delta > 0 && s[k] <= tt + 0.01) k++; }
        else off = Math.max(0, cel - s[k]);
    }
    przejdzDo(k, off, P.stan === 'gra' || P.stan === 'czeka');
}
function przejdzDo(k, off, grac) {
    ucisz();
    ukryjStop();
    // akcje stojące w miejscu lądowania (rozdział, scena, podświetlenie) należą do tego samego momentu
    while (k < P.os.length && P.os[k].typ === 'akcja') { k++; off = 0; }
    odtworzStan(k, false);
    P.i = k;
    P.offset = off;
    P.start = 0;
    P.odpalone = 0;
    if (k >= P.os.length) { koniecLekcji(); return; }
    const u = P.os[k];
    pokazNapis(u.typ === 'zdanie' ? u.html : u.typ === 'cisza' && u.napis ? tekstHtml(u.napis) : '', u.typ !== 'zdanie');
    if (grac) { P.stan = 'gra'; const g = P.gen; setTimeout(() => wykonaj(g), 60); }
    else P.stan = 'pauza';
    odswiezPasek();
}
// stan strony = reset + wszystkie akcje przed jednostką k wykonane bez animacji
function odtworzStan(k, plynnie) {
    const h = document.documentElement;
    h.classList.add('lk-od-razu');
    resetStrony();
    for (let j = 0; j < k && j < P.os.length; j++) {
        const u = P.os[j];
        if (u.typ === 'akcja') zastosuj(u.akcja, false);
        else if (u.typ === 'zdanie') for (const a of u.akcje) zastosuj(a.akcja, false);
    }
    if (P.widoczna && P.sceny[P.widoczna]) Panel.pokaz(P.sceny[P.widoczna]);
    else Panel.ukryj();
    if (P.przew) przewinDoCelu(P.przew.cel, P.przew.gdzie, plynnie, !P.przew.zawsze);
    rysuj(true);
    requestAnimationFrame(() => requestAnimationFrame(() => h.classList.remove('lk-od-razu')));
}
function resetStrony() {
    P.podsw = [];
    for (const [d, bylo] of P.otwarte) d.open = bylo;
    P.otwarte.clear();
    for (const [x, bylo] of P.przewiniete) x.scrollLeft = bylo;
    P.przewiniete.clear();
    for (const sc of Object.values(P.sceny)) sc.reset();
    P.biezaca = P.widoczna = null;
    P.rozdzial = '';
    P.przew = P.sekcja ? { cel: celEl(P.sekcja), gdzie: 'gora', zawsze: true } : null;
}
function zastosuj(krok, live, R) {
    R = R || RAPORT_CICHY;
    try {
        const r = rodzajKroku(krok);
        switch (r) {
            case 'rozdzial': P.rozdzial = String(krok.rozdzial); break;
            case 'podswietl': {
                const cel = rozwiaz(krok.podswietl, ctxCelu(R));
                if (!cel) break;
                if (!krok.dodaj) P.podsw = [];
                P.podsw.push({ cel, styl: STYLE.includes(krok.styl) ? krok.styl : (cel.typ === 'el' ? 'ramka' : 'marker'), kolor: KOLORY.includes(krok.kolor) ? krok.kolor : 'niebieski', dymek: krok.dymek, nazwa: krok.nazwa, skupienie: !!krok.skupienie, nowy: live });
                odslon(cel.el);
                pokazWPoziomie(cel);
                if (!krok.bezPrzewijania) { P.przew = { cel, gdzie: 'srodek', zawsze: false }; if (live) przewinDoCelu(cel, 'srodek', true, true); }
                if (live) rysujZaraz();
                break;
            }
            case 'odznacz':
                P.podsw = krok.odznacz === 'wszystko' ? [] : P.podsw.filter(x => x.nazwa !== krok.odznacz);
                if (live) rysujZaraz();
                break;
            case 'przewin': {
                const cel = rozwiaz(krok.przewin, ctxCelu(R));
                if (!cel) break;
                odslon(cel.el);
                P.przew = { cel, gdzie: krok.gdzie === 'gora' ? 'gora' : 'srodek', zawsze: true };
                if (live) przewinDoCelu(cel, P.przew.gdzie, true, false);
                break;
            }
            case 'odkryj': case 'zakryj': {
                const cel = rozwiaz(krok[r], ctxCelu(R));
                const d = cel && cel.el && (cel.el.matches('details') ? cel.el : cel.el.querySelector('details'));
                if (!d) { if (cel) R.blad('w celu nie ma rozwijanej odpowiedzi (details)'); break; }
                odslon(d);
                if (!P.otwarte.has(d)) P.otwarte.set(d, d.open);
                d.open = r === 'odkryj';
                if (live) rysujZaraz();
                break;
            }
            case 'scena': {
                if (krok.scena === null) { P.widoczna = null; if (live) { Panel.ukryj(); rysujZaraz(); } break; }
                const sc = P.sceny[krok.scena];
                if (!sc) { R.blad(`nie ma sceny "${krok.scena}"`); break; }
                if (krok.odNowa) sc.reset();
                P.biezaca = P.widoczna = krok.scena;
                if (live) {
                    Panel.pokaz(sc);
                    if (P.przew && !P.przew.zawsze) przewinDoCelu(P.przew.cel, 'srodek', true, true);
                    rysujZaraz();
                }
                break;
            }
            case 'sym': {
                const id = krok.w !== undefined ? krok.w : P.biezaca, sc = P.sceny[id];
                if (!sc) { R.blad(`sym bez sceny (${id})`); break; }
                if (!krok.sym || typeof krok.sym !== 'object') { R.blad('sym: obiekt {element: operacje}'); break; }
                for (const [e, ops] of Object.entries(krok.sym)) if (e !== '//') sc.op(e, ops, live, R);
                break;
            }
            default: R.blad(`krok "${r}" nie jest akcją`);
        }
    } catch (e) { R.blad('krok pominięty: ' + e.message); ostrzez(e); }
}

/* ───────────────────────── podświetlenia i pasek ───────────────────────── */
let animDo = 0;
function rysuj(wymus) { if (P.dane || wymus) Warstwa.rysuj(P.podsw, wymus); sprawdzWroc(); }
// Przez chwilę mierz cel w każdej klatce: przewijanie, wjazd elementów .reveal (0,7 s + opóźnienia w siatkach),
// rozwijanie odpowiedzi. Rysowanie i tak nic nie robi, gdy położenie się nie zmieniło.
function sledz(sek) {
    const bylo = animDo > teraz();
    animDo = Math.max(animDo, teraz() + sek);
    if (!bylo) requestAnimationFrame(function petla() { rysuj(false); if (teraz() < animDo && P.dane) requestAnimationFrame(petla); });
}
function rysujZaraz() { rysuj(true); sledz(1.6); }
function sprawdzWroc() {
    if (!UI.wroc) return;
    let widac = true;
    const h = P.podsw[P.podsw.length - 1];
    if (h && P.dane && teraz() > programoweDo) {
        const r = prostokatCelu(h.cel);
        if (r) { const { gora, dol } = obszarWidoczny(r); widac = r.bottom > gora && r.top < dol; }
    }
    UI.wroc.hidden = widac;
}
function pokazNapis(html, cichy) {
    if (!UI.napis) return;
    UI.napis.innerHTML = html || '';
    UI.napis.classList.toggle('lk-cichy', !!cichy);
}
function ukryjStop() { if (UI.stop) { UI.stop.hidden = true; UI.stop.innerHTML = ''; } }
function pokazZatrzymanie(tekst) {
    UI.stop.hidden = false;
    UI.stop.innerHTML = `<div class="lk-zatrz"><div class="lk-zatrz-tekst">${tekstHtml(tekst)}</div><button type="button" class="lk-dalej">Dalej ▶</button></div>`;
    const b = UI.stop.querySelector('.lk-dalej');
    b.addEventListener('click', dalejZeStopu);
    b.focus({ preventScroll: true });
}
function pokazPytanie(k) {
    const odp = Array.isArray(k.odpowiedzi) ? k.odpowiedzi : [], dobra = +k.dobra;
    UI.stop.hidden = false;
    UI.stop.innerHTML = `<div class="lk-pyt"><div class="lk-pyt-tresc">${przetworz(String(k.pytanie), BEZ_SLOWNIKA).html}</div><div class="lk-pyt-odp">${odp.map((o, j) => `<button type="button" class="lk-odp" data-j="${j + 1}"><span class="lk-odp-lit">${'ABCDEFGH'[j] || j + 1}</span>${tekstHtml(o)}</button>`).join('')}</div><div class="lk-pyt-info" hidden></div><button type="button" class="lk-dalej" hidden>Dalej ▶</button></div>`;
    let odpowiedziano = false;
    UI.stop.querySelectorAll('.lk-odp').forEach(b => b.addEventListener('click', () => {
        if (odpowiedziano) return;
        odpowiedziano = true;
        const j = +b.dataset.j, ok = j === dobra;
        UI.stop.querySelectorAll('.lk-odp').forEach(x => { x.disabled = true; if (+x.dataset.j === dobra) x.classList.add('lk-dobra'); });
        if (!ok) b.classList.add('lk-zla');
        const txt = ok ? k.dobrze : k.zle, info = UI.stop.querySelector('.lk-pyt-info');
        info.hidden = !txt;
        info.className = 'lk-pyt-info ' + (ok ? 'lk-ok' : 'lk-zle');
        info.innerHTML = (ok ? '✓ ' : '✗ ') + tekstHtml(txt || '');
        const dal = UI.stop.querySelector('.lk-dalej');
        dal.hidden = false;
        dal.focus({ preventScroll: true });
        powiedz(txt);
    }));
    UI.stop.querySelector('.lk-dalej').addEventListener('click', dalejZeStopu);
    powiedz(k.pytanie);
}
function koniecLekcji() {
    ucisz();
    P.i = P.os.length;
    P.offset = 0;
    P.start = 0;
    P.stan = 'koniec';
    P.podsw = [];
    P.widoczna = null;
    Panel.ukryj();
    rysuj(true);
    pokazNapis('');
    const cw = P.sekcja && P.sekcja.querySelector('[data-cwiczenia]');
    UI.stop.hidden = false;
    UI.stop.innerHTML = `<div class="lk-koniec"><div class="lk-koniec-tekst">🎉 Koniec lekcji: <b>${esc((P.wpis && P.wpis.tytul) || '')}</b></div><div class="lk-koniec-przyciski"><button type="button" class="lk-b lk-od-nowa">↺ Od początku</button>${cw ? '<button type="button" class="lk-dalej lk-do-cw">Do ćwiczeń →</button>' : ''}</div></div>`;
    UI.stop.querySelector('.lk-od-nowa').addEventListener('click', () => przejdzDo(0, 0, true));
    const b = UI.stop.querySelector('.lk-do-cw');
    if (b) b.addEventListener('click', () => { odslon(cw); przewinDoCelu(celEl(cw), 'gora', true, false); });
    odswiezPasek();
}
function odswiezPasek() {
    if (!UI.pasek || !P.dane) return;
    const { T } = czasy(), t = czasTeraz();
    UI.czas.textContent = `${zegar(t)} / ${zegar(T)}`;
    UI.pelny.style.width = (T ? (100 * t / T) : 0).toFixed(2) + '%';
    UI.postep.setAttribute('aria-valuenow', Math.round(t));
    UI.postep.setAttribute('aria-valuemax', Math.round(T));
    const gra = P.stan === 'gra';
    UI.graj.textContent = gra ? '❚❚' : '▶';
    UI.graj.setAttribute('aria-label', gra ? 'Pauza' : 'Odtwórz');
    UI.graj.classList.toggle('lk-gra', gra);
    UI.rozdzial.textContent = P.rozdzial;
    UI.rozdzial.hidden = !P.rozdzial;
    if (UI.ostatnieT !== Math.round(T)) rysujZnaczniki();
}
function rysujZnaczniki() {
    const { s, T } = czasy();
    UI.ostatnieT = Math.round(T);
    UI.znaczniki.innerHTML = '';
    if (!T) return;
    P.os.forEach((u, k) => {
        if (u.rozdzial === undefined) return;
        const b = el('button', 'lk-znacznik');
        b.type = 'button';
        b.title = u.rozdzial;
        b.setAttribute('aria-label', 'Rozdział: ' + u.rozdzial);
        b.style.left = (100 * s[k] / T) + '%';
        b.addEventListener('click', e => { e.stopPropagation(); przejdzDo(k, 0, P.stan === 'gra' || P.stan === 'czeka'); });
        UI.znaczniki.appendChild(b);
    });
}
function ustawTrybNapisow() {
    P.glos = null;
    if (UI.info) UI.info.hidden = false;
}
function zmienPredkosc() {
    P.predkosc = PREDKOSCI[(PREDKOSCI.indexOf(P.predkosc) + 1) % PREDKOSCI.length];
    UI.predkosc.textContent = String(P.predkosc).replace('.', ',') + '×';
    P.cache = null;
    if (P.stan === 'gra' && P.os[P.i] && P.os[P.i].typ === 'zdanie') { pauza(); graj(); }
    odswiezPasek();
}

function zbudujUI() {
    if (UI.pasek) return;
    const p = el('div', 'lk-pasek lk-ui');
    p.hidden = true;
    p.setAttribute('role', 'region');
    p.setAttribute('aria-label', 'Lekcja z AI');
    p.innerHTML = `
<div class="lk-gora"><div class="lk-napis" aria-live="polite"></div><button type="button" class="lk-wroc" hidden>↩ Wróć do lektora</button></div>
<div class="lk-stop" hidden></div>
<div class="lk-ster">
  <button type="button" class="lk-b lk-wstecz" title="Cofnij o 10 s (strzałka w lewo)" aria-label="Cofnij o 10 sekund">−10 s</button>
  <button type="button" class="lk-b lk-graj" title="Odtwórz / pauza (spacja)" aria-label="Odtwórz">▶</button>
  <button type="button" class="lk-b lk-naprzod" title="10 s do przodu (strzałka w prawo)" aria-label="10 sekund do przodu">+10 s</button>
  <div class="lk-os">
    <div class="lk-meta"><span class="lk-kto"></span><span class="lk-rozdzial" hidden></span><span class="lk-info" hidden title="Ta przeglądarka nie ma polskiego głosu — lekcja pokazuje same napisy">tylko napisy</span><span class="lk-czas">0:00 / 0:00</span></div>
    <div class="lk-postep" role="slider" aria-label="Postęp lekcji" aria-valuemin="0" tabindex="0"><div class="lk-postep-pelny"></div><div class="lk-znaczniki"></div></div>
  </div>
  <button type="button" class="lk-b lk-predkosc" title="Prędkość mowy">1×</button>
  <button type="button" class="lk-b lk-cc lk-wl" title="Napisy" aria-pressed="true">CC</button>
  <button type="button" class="lk-b lk-zamknij" title="Zamknij lekcję (Esc)" aria-label="Zamknij lekcję">✕</button>
</div>`;
    document.body.appendChild(p);
    const q = s => p.querySelector(s);
    Object.assign(UI, { pasek: p, napis: q('.lk-napis'), wroc: q('.lk-wroc'), stop: q('.lk-stop'), graj: q('.lk-graj'), czas: q('.lk-czas'), rozdzial: q('.lk-rozdzial'), postep: q('.lk-postep'), pelny: q('.lk-postep-pelny'), znaczniki: q('.lk-znaczniki'), predkosc: q('.lk-predkosc'), cc: q('.lk-cc'), info: q('.lk-info'), kto: q('.lk-kto') });
    Uklad.pasek = p;
    q('.lk-wstecz').addEventListener('click', () => skocz(-SKOK));
    q('.lk-naprzod').addEventListener('click', () => skocz(SKOK));
    UI.graj.addEventListener('click', przelacz);
    q('.lk-zamknij').addEventListener('click', () => zamknij(false));
    UI.predkosc.addEventListener('click', zmienPredkosc);
    UI.cc.addEventListener('click', () => {
        const wl = !UI.cc.classList.contains('lk-wl');
        UI.cc.classList.toggle('lk-wl', wl);
        UI.cc.setAttribute('aria-pressed', String(wl));
        p.classList.toggle('lk-bez-napisow', !wl);
    });
    UI.wroc.addEventListener('click', () => { const h = P.podsw[P.podsw.length - 1]; if (h) przewinDoCelu(h.cel, 'srodek', true, false); UI.wroc.hidden = true; });
    UI.postep.addEventListener('click', e => { const r = UI.postep.getBoundingClientRect(); skocz(ogranicz((e.clientX - r.left) / r.width, 0, 1) * czasy().T - czasTeraz()); });
    if (window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--lk-pasek-h', p.offsetHeight + 'px')).observe(p);
    Panel.init();
    Warstwa.init();
}

function wybierzGlos() {
    return new Promise(gotowe => {
        if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) { gotowe(null); return; }
        const wymuszony = new URLSearchParams(location.search).get('lektor-glos');
        if (wymuszony === 'brak') { gotowe(null); return; }          // test trybu napisów
        const wybierz = () => {
            const wszystkie = speechSynthesis.getVoices();
            if (wymuszony) { const v = wszystkie.find(x => x.name.toLowerCase().includes(wymuszony.toLowerCase())); if (v) return v; }
            const jez = String(G().jezyk || 'pl-PL').toLowerCase().replace('_', '-');
            const pasujace = wszystkie.filter(v => String(v.lang || '').toLowerCase().replace('_', '-').startsWith(jez.slice(0, 2)));
            for (const f of G().preferowane || []) { const v = pasujace.find(x => x.name.toLowerCase().includes(String(f).toLowerCase())); if (v) return v; }
            return pasujace.find(v => v.lang.toLowerCase().replace('_', '-') === jez) || pasujace[0] || null;
        };
        if (speechSynthesis.getVoices().length) { gotowe(wybierz()); return; }
        let zrobione = false;
        const t = setTimeout(() => { if (!zrobione) { zrobione = true; gotowe(wybierz()); } }, 1500);
        speechSynthesis.addEventListener('voiceschanged', () => { if (!zrobione) { zrobione = true; clearTimeout(t); gotowe(wybierz()); } }, { once: true });
    });
}
function odblokujMowe() {   // iOS: pierwsza wypowiedź musi paść w obsłudze kliknięcia
    try {
        if (P.odblokowane || !window.speechSynthesis) return;
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        speechSynthesis.speak(u);
        P.odblokowane = true;
    } catch (e) { /* bez znaczenia */ }
}
async function pobierzJson(url) {
    const r = await fetch(String(url), { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r.json();
}
async function start(wpis) {
    zbudujUI();
    odblokujMowe();
    zamknij(true);
    P.wpis = wpis;
    UI.pasek.hidden = false;
    document.body.classList.add('lk-aktywny');
    UI.kto.textContent = (P.manifest.nauczyciel || 'Nauczyciel AI') + ' · ' + (wpis.tytul || '');
    pokazNapis('Wczytuję lekcję…', true);
    let dane;
    try { dane = wpis.kroki ? wpis : await pobierzJson(new URL(wpis.plik, P.manifestUrl)); }
    catch (e) { ostrzez(e); pokazNapis('Nie udało się wczytać lekcji. Sprawdź połączenie i spróbuj jeszcze raz.', true); return; }
    if (P.wpis !== wpis) return;
    if (dane.format && dane.format !== WERSJA) ostrzez(`plik ma format ${dane.format}, odtwarzacz zna ${WERSJA}`);
    const glos = await wybierzGlos();
    if (P.wpis !== wpis) return;
    P.dane = dane;
    P.sekcja = document.getElementById(wpis.sekcja) || document.body;
    P.sl = utworzSlownik(P.manifest.wymowa, dane.wymowa);
    P.os = zbudujOs(dane, P.sl);
    P.sceny = {};
    for (const [id, def] of Object.entries(dane.sceny || {})) P.sceny[id] = new Scena(id, def);
    P.zmierzone = [];
    P.cache = null;
    P.cps = ZNAKI_NA_S;
    P.granice = false;
    P.nieudane = 0;
    P.glos = glos;
    UI.info.hidden = !!glos;
    P.i = 0;
    P.offset = 0;
    P.stan = 'pauza';
    odtworzStan(0, true);
    rysujZnaczniki();
    odswiezPasek();
    if (!glos) pokazNapis('Ta przeglądarka nie ma polskiego głosu — lekcja pokaże same napisy.', true);
    setTimeout(() => { if (P.wpis === wpis && P.stan === 'pauza' && P.i === 0) graj(); }, glos ? 400 : 2200);
}
function zamknij(zostawPasek) {
    ucisz();
    if (P.dane) { resetStrony(); Panel.ukryj(); }
    ukryjStop();
    P.dane = null;
    P.os = [];
    P.sceny = {};
    P.podsw = [];
    P.stan = 'brak';
    Warstwa.rysuj([], true);
    if (!zostawPasek) {
        P.wpis = null;
        if (UI.pasek) UI.pasek.hidden = true;
        document.body.classList.remove('lk-aktywny');
    }
}

/* ───────────────────────── przyciski w Mapie lekcji ───────────────────────── */
function dodajPrzyciski() {
    for (const wpis of P.manifest.lekcje || []) {
        if (!wpis || !wpis.sekcja) continue;
        const a = document.querySelector(`a.spis-pozycja[href="#${CSS.escape(wpis.sekcja)}"]`);
        if (!a || a.parentElement.classList.contains('lk-spis')) continue;
        const owijka = el('div', 'lk-spis');
        a.parentNode.insertBefore(owijka, a);
        owijka.appendChild(a);
        const b = el('button', 'lk-spis-btn lk-ui', `<span class="lk-spis-ikona" aria-hidden="true">▶</span><span>Lekcja z AI</span>${wpis.czas ? `<span class="lk-spis-czas">${esc(wpis.czas)}</span>` : ''}`);
        b.type = 'button';
        b.title = 'Nauczyciel AI przeprowadzi Cię przez tę część: mówi, pokazuje i symuluje';
        b.setAttribute('aria-label', `Lekcja z AI: ${wpis.tytul || wpis.sekcja}`);
        b.addEventListener('click', () => start(wpis));
        owijka.appendChild(b);
    }
}

/* ───────────────────────── tryb sprawdzania (?lektor=sprawdz) ───────────────────────── */
function sprawdzBudowe(dane, R) {
    for (const k of Object.keys(dane)) if (!['format', 'id', 'wymowa', 'sceny', 'kroki', '//'].includes(k)) R.blad(`nieznany klucz pliku lekcji "${k}"`);
    if (dane.format !== WERSJA) R.blad(`format "${dane.format}" — odtwarzacz zna ${WERSJA}`);
    if (!Array.isArray(dane.kroki)) R.blad('brak tablicy "kroki"');
    for (const [id, d] of Object.entries(dane.sceny || {})) {
        for (const k of Object.keys(d || {})) if (!['tytul', 'uklad', 'elementy', '//'].includes(k)) R.blad(`scena ${id}: nieznane pole "${k}"`);
        if (d && d.uklad !== undefined && !['pionowo', 'poziomo'].includes(d.uklad)) R.blad(`scena ${id}: zły uklad "${d.uklad}"`);
        const ids = new Set();
        for (const e of (d && d.elementy) || []) {
            if (!e || !/^[\w-]+$/.test(e.id || '')) { R.blad(`scena ${id}: złe id elementu "${e && e.id}"`); continue; }
            if (ids.has(e.id)) R.blad(`scena ${id}: powtórzone id "${e.id}"`);
            ids.add(e.id);
            const t = TYP_EL[e.typ];
            if (!t) { R.blad(`scena ${id}: nieznany typ elementu "${e.typ}"`); continue; }
            for (const k of Object.keys(e)) if (!['id', 'typ', 'tytul', 'ukryty', '//'].includes(k) && !t.pola.includes(k)) R.blad(`scena ${id}, element ${e.id}: nieznane pole "${k}"`);
        }
    }
    const mowa = (s, g) => {
        for (const z of znaczniki(s)) {
            if (!z.ok) R.blad(`${g}: niezamknięty znacznik w „${s.slice(z.a, z.a + 30)}…”`);
            else if (z.typ === 'para' && !s.slice(z.a, z.b).includes('|')) R.blad(`${g}: [[…]] bez |`);
        }
        if ((s.match(/\*\*/g) || []).length % 2) R.blad(`${g}: nieparzysta liczba **`);
    };
    const krok = (k, g, wZdaniu) => {
        if (typeof k === 'string') { if (wZdaniu) R.blad(`${g}: tekst w tablicy mow to nie akcja`); else mowa(k, g); return; }
        if (!k || typeof k !== 'object' || Array.isArray(k)) { R.blad(`${g}: krok musi być tekstem albo obiektem`); return; }
        const glowne = GLOWNE.filter(x => x in k);
        if (!glowne.length) { if (!('//' in k)) R.blad(`${g}: brak klucza głównego (${Object.keys(k).join(', ')})`); return; }
        if (glowne.length > 1) { R.blad(`${g}: kilka kluczy głównych: ${glowne.join(', ')}`); return; }
        const r = glowne[0];
        if (wZdaniu && !W_ZDANIU.includes(r)) R.blad(`${g}: w środku zdania nie wolno użyć "${r}"`);
        for (const x of Object.keys(k)) if (x !== r && x !== '//' && !OPCJE[r].includes(x)) R.blad(`${g}: krok ${r} nie ma opcji "${x}"`);
        if (r === 'mow') {
            if (typeof k.mow === 'string') mowa(k.mow, g);
            else if (Array.isArray(k.mow)) { k.mow.forEach((x, j) => { if (typeof x !== 'string') krok(x, `${g} [${j}]`, true); }); mowa(k.mow.filter(x => typeof x === 'string').join(''), g); }
            else R.blad(`${g}: mow musi być tekstem albo tablicą`);
            if (k.tempo !== undefined && !(k.tempo >= 0.5 && k.tempo <= 2)) R.blad(`${g}: tempo poza 0.5–2`);
        }
        if (r === 'czekaj' && !(typeof k.czekaj === 'number' && k.czekaj > 0)) R.blad(`${g}: czekaj — liczba sekund większa od 0`);
        if (r === 'podswietl') {
            if (k.styl !== undefined && !STYLE.includes(k.styl)) R.blad(`${g}: zły styl "${k.styl}"`);
            if (k.kolor !== undefined && !KOLORY.includes(k.kolor)) R.blad(`${g}: zły kolor "${k.kolor}"`);
            if (k.dymek !== undefined && String(k.dymek).length > 60) R.uwaga(`${g}: dymek dłuższy niż 60 znaków`);
            if (k.nazwa === 'wszystko') R.blad(`${g}: nazwa "wszystko" jest zarezerwowana`);
        }
        if (r === 'przewin' && k.gdzie !== undefined && !['srodek', 'gora'].includes(k.gdzie)) R.blad(`${g}: zły gdzie "${k.gdzie}"`);
        if (r === 'zatrzymaj' && typeof k.zatrzymaj !== 'string') R.blad(`${g}: zatrzymaj — tekst`);
        if (r === 'pytanie') {
            const o = k.odpowiedzi;
            if (!Array.isArray(o) || o.length < 2) R.blad(`${g}: odpowiedzi — co najmniej 2`);
            else if (!(Number.isInteger(k.dobra) && k.dobra >= 1 && k.dobra <= o.length)) R.blad(`${g}: dobra poza 1–${o.length}`);
            for (const x of ['dobrze', 'zle']) if (typeof k[x] !== 'string') R.blad(`${g}: brak tekstu "${x}"`);
            mowa(String(k.pytanie), g);
        }
    };
    (dane.kroki || []).forEach((k, i) => krok(k, `krok ${i + 1}`, false));
}
function sprawdzNaSucho(dane, sekcja, R) {
    const sceny = {};
    for (const [id, def] of Object.entries(dane.sceny || {})) sceny[id] = new Scena(id, def, { blad: m => R.blad(`scena ${id}: ${m}`), uwaga: m => R.uwaga(`scena ${id}: ${m}`) });
    let biezaca = null, stopy = 0, stopyPytan = 0;
    const nazwy = new Set(), otwarte = new Set();
    const akcja = (k, g) => {
        const r = rodzajKroku(k);
        if (!r) return;
        const RR = { blad: m => R.blad(`${g}: ${m}`), uwaga: m => R.uwaga(`${g}: ${m}`) };
        const ctx = { sekcja, raport: RR, bezPamieci: true };
        if (['podswietl', 'przewin', 'odkryj', 'zakryj'].includes(r)) {
            const cel = rozwiaz(k[r], ctx);
            if (cel && (r === 'odkryj' || r === 'zakryj')) {
                const d = cel.el.matches('details') ? cel.el : cel.el.querySelector('details');
                if (!d) RR.blad('w celu nie ma odpowiedzi do odkrycia');
                else if (r === 'odkryj') otwarte.add(d); else otwarte.delete(d);
            }
            const zwiniete = cel && cel.el && cel.el.closest('details:not([open])');
            if (r === 'podswietl' && zwiniete && !otwarte.has(zwiniete) && !cel.el.matches('details')) RR.uwaga('cel jest w zwiniętej odpowiedzi — najpierw "odkryj"');
            if (r === 'podswietl' && k.nazwa) nazwy.add(k.nazwa);
        } else if (r === 'odznacz') { if (k.odznacz !== 'wszystko' && !nazwy.has(k.odznacz)) RR.blad(`odznacz "${k.odznacz}" — nie było podświetlenia o tej nazwie`); }
        else if (r === 'scena') { if (k.scena !== null) { if (!sceny[k.scena]) RR.blad(`nie ma sceny "${k.scena}"`); else { if (k.odNowa) sceny[k.scena].reset(); biezaca = k.scena; } } }
        else if (r === 'sym') {
            const id = k.w !== undefined ? k.w : biezaca;
            if (!sceny[id]) RR.blad(`sym bez sceny (${id})`);
            else for (const [e, ops] of Object.entries(k.sym || {})) if (e !== '//') sceny[id].op(e, ops, false, RR);
        } else if (r === 'zatrzymaj') stopy++;
        else if (r === 'pytanie') stopyPytan++;
    };
    (dane.kroki || []).forEach((k, i) => {
        if (!k || typeof k !== 'object') return;
        if (Array.isArray(k.mow)) k.mow.forEach((x, j) => { if (x && typeof x === 'object') akcja(x, `krok ${i + 1} [${j}]`); });
        else akcja(k, `krok ${i + 1}`);
    });
    if (stopy + stopyPytan < 2) R.uwaga(`tylko ${stopy + stopyPytan} miejsc na myślenie (zatrzymaj / pytanie) — zalecane co najmniej 2`);
    return { sceny, stopy: stopy + stopyPytan };
}
async function trybSprawdzania() {
    const tylko = new URLSearchParams(location.search).get('lekcja');
    document.querySelectorAll('.reveal').forEach(e => e.classList.add('visible'));
    const box = el('div', 'lk-raport lk-ui', '<div class="lk-raport-gora"><b>Lektor — tryb sprawdzania</b><span class="lk-raport-suma"></span><button type="button" class="lk-raport-x" aria-label="Zamknij raport">✕</button></div><div class="lk-raport-tresc"></div>');
    document.body.appendChild(box);
    box.querySelector('.lk-raport-x').addEventListener('click', () => box.remove());
    const tresc = box.querySelector('.lk-raport-tresc'), suma = { b: 0, u: 0, t: 0, n: 0 };
    const glos = await wybierzGlos();
    const mg = [], R0 = { blad: m => mg.push(['b', m]), uwaga: m => mg.push(['u', m]) };
    for (const k of Object.keys(P.manifest)) if (!['format', 'strona', 'tytul', 'nauczyciel', 'glos', 'wymowa', 'lekcje', '//'].includes(k)) R0.blad(`manifest: nieznany klucz "${k}"`);
    if (P.manifest.format !== WERSJA) R0.blad(`manifest: format "${P.manifest.format}"`);
    const ids = new Set();
    for (const w of P.manifest.lekcje || []) {
        if (ids.has(w.id)) R0.blad(`manifest: powtórzone id "${w.id}"`);
        ids.add(w.id);
        if (!document.getElementById(w.sekcja)) R0.blad(`manifest: na stronie nie ma sekcji #${w.sekcja}`);
        else if (!document.querySelector(`a.spis-pozycja[href="#${CSS.escape(w.sekcja)}"]`)) R0.uwaga(`manifest: sekcji #${w.sekcja} nie ma w Mapie lekcji (nie będzie przycisku)`);
    }
    if (mg.length) tresc.appendChild(el('div', 'lk-raport-lekcja', `<div class="lk-raport-tytul">Manifest</div>${mg.map(([t, m]) => `<div class="lk-r-${t}">${t === 'b' ? '✗' : '!'} ${esc(m)}</div>`).join('')}`));
    suma.b += mg.filter(x => x[0] === 'b').length;
    suma.u += mg.filter(x => x[0] === 'u').length;
    for (const wpis of P.manifest.lekcje || []) {
        if (tylko && wpis.id !== tylko) continue;
        const lista = [], R = { blad: m => lista.push(['b', m]), uwaga: m => lista.push(['u', m]) };
        let dane = null;
        try { dane = wpis.kroki ? wpis : await pobierzJson(new URL(wpis.plik, P.manifestUrl)); } catch (e) { R.blad('nie udało się wczytać pliku: ' + e.message); }
        let os = [], T = 0, stopy = 0;
        const sekcja = document.getElementById(wpis.sekcja);
        if (dane) {
            if (dane.id !== undefined && dane.id !== wpis.id) R.blad(`id w pliku "${dane.id}" ≠ id w manifeście "${wpis.id}"`);
            sprawdzBudowe(dane, R);
            if (sekcja) stopy = sprawdzNaSucho(dane, sekcja, R).stopy;
            os = zbudujOs(dane, utworzSlownik(P.manifest.wymowa, dane.wymowa));
            const t0 = +G().tempo || 1;
            for (const u of os) { u.t = T; T += u.typ === 'zdanie' ? u.mowa.length / (ZNAKI_NA_S * t0 * u.tempo) + PRZERWA : u.typ === 'cisza' ? u.sek : 0; }
        }
        const zdania = os.filter(u => u.typ === 'zdanie');
        const b = lista.filter(x => x[0] === 'b').length, uw = lista.length - b;
        suma.b += b; suma.u += uw; suma.t += T; suma.n++;
        const najdl = zdania.slice().sort((x, y) => y.mowa.length - x.mowa.length).slice(0, 3);
        const blok = el('details', 'lk-raport-lekcja');
        if (b) blok.open = true;
        blok.innerHTML = `<summary><span class="lk-raport-tytul">${esc(wpis.id)} — ${esc(wpis.tytul || '')}</span><span class="${b ? 'lk-r-b' : uw ? 'lk-r-u' : 'lk-r-ok'}">${b ? `✗ ${b}` : uw ? `! ${uw}` : '✓'}</span></summary>
<div class="lk-raport-staty">${zdania.length} zdań · ≈ ${zegar(T)} · miejsca na myślenie: ${stopy} · kroków: ${dane && Array.isArray(dane.kroki) ? dane.kroki.length : 0}</div>
${lista.map(([t, m]) => `<div class="lk-r-${t}">${t === 'b' ? '✗' : '!'} ${esc(m)}</div>`).join('')}
${najdl.length ? `<div class="lk-raport-pod">Najdłuższe zdania</div>${najdl.map(u => `<div class="lk-r-zd">${u.mowa.length} zn.: ${esc(u.mowa)}</div>`).join('')}` : ''}
<div class="lk-raport-pod">Co powie lektor (po słowniku wymowy)</div>
<ol class="lk-raport-zdania">${os.map((u, i) => u.typ === 'zdanie' ? `<li><button type="button" class="lk-r-graj" data-i="${i}" title="Odsłuchaj" ${glos ? '' : 'disabled'}>🔊</button><span class="lk-r-czas">${zegar(u.t)}</span> ${esc(u.mowa)}</li>` : u.rozdzial !== undefined ? `<li class="lk-r-rozdz">— ${esc(u.rozdzial)} —</li>` : u.typ === 'stop' ? `<li class="lk-r-stop">${u.akcja.pytanie !== undefined ? '❓ ' + esc(przetworz(String(u.akcja.pytanie), BEZ_SLOWNIKA).html.replace(/<[^>]+>/g, '')) : '⏸ ' + esc(u.akcja.zatrzymaj)}</li>` : '').join('')}</ol>`;
        blok.querySelectorAll('.lk-r-graj').forEach(x => x.addEventListener('click', () => {
            if (!glos) return;
            speechSynthesis.cancel();
            const ut = new SpeechSynthesisUtterance(os[+x.dataset.i].mowa);
            ut.voice = glos;
            ut.lang = glos.lang;
            ut.rate = +G().tempo || 1;
            speechSynthesis.speak(ut);
        }));
        tresc.appendChild(blok);
    }
    box.querySelector('.lk-raport-suma').textContent = `${suma.n} lekcji · ≈ ${zegar(suma.t)} · błędy: ${suma.b} · ostrzeżenia: ${suma.u}${glos ? ' · głos: ' + glos.name : ' · brak polskiego głosu'}`;
    window.lektorRaport = { bledy: suma.b, ostrzezenia: suma.u, lekcje: suma.n, czas: suma.t };
}

/* ───────────────────────── start ───────────────────────── */
function klawisze(e) {
    if (!P.wpis || !UI.pasek || UI.pasek.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === ' ' || e.code === 'Space') {
        if (t && t.tagName === 'BUTTON' && t.closest('.lk-ui')) return;
        e.preventDefault();
        przelacz();
    } else if (e.key === 'ArrowLeft') { e.preventDefault(); skocz(-SKOK); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); skocz(SKOK); }
    else if (e.key === 'Escape') zamknij(false);
}
async function init() {
    if (!SKRYPT || !SKRYPT.dataset.skrypt) return;
    P.manifestUrl = new URL(SKRYPT.dataset.skrypt, document.baseURI);
    try { P.manifest = await pobierzJson(P.manifestUrl); }
    catch (e) { ostrzez('nie udało się wczytać manifestu', e); return; }
    if (P.manifest.format !== WERSJA) ostrzez(`manifest ma format ${P.manifest.format}, odtwarzacz zna ${WERSJA}`);
    dodajPrzyciski();
    let ramka = 0;
    window.addEventListener('scroll', () => { if (P.dane && !ramka) ramka = requestAnimationFrame(() => { ramka = 0; sprawdzWroc(); }); }, { passive: true });
    window.addEventListener('resize', () => { if (P.dane) rysuj(true); });
    // strona się rusza (animacje, rozwijane odpowiedzi, wczytane obrazki i czcionki) → podświetlenia idą za celem
    const ruchStrony = e => {
        if (!P.dane || !P.podsw.length) return;
        const t = e.target;
        if (t && t.closest && t.closest('.lk-ui')) return;
        sledz(e.type === 'transitionrun' || e.type === 'animationstart' ? 1 : 0.4);
    };
    ['transitionrun', 'transitionend', 'animationstart', 'animationend', 'toggle', 'load'].forEach(t => document.addEventListener(t, ruchStrony, true));
    if (window.ResizeObserver) new ResizeObserver(() => { if (P.dane) sledz(0.3); }).observe(document.body);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if (P.dane) rysuj(false); });
    document.addEventListener('keydown', klawisze);
    document.addEventListener('visibilitychange', () => { if (document.hidden && P.stan === 'gra') pauza(); });
    setInterval(() => { if (P.dane) { rysuj(false); if (P.stan === 'gra') odswiezPasek(); } }, 300);
    if (new URLSearchParams(location.search).get('lektor') === 'sprawdz') trybSprawdzania();
    // drobne API do testów i do uruchamiania z konsoli
    window.lektor = {
        start: id => { const w = (P.manifest.lekcje || []).find(x => x.id === id); if (w) start(w); },
        stan: () => ({ stan: P.stan, i: P.i, jednostek: P.os.length, czas: czasTeraz(), calosc: czasy().T, glos: P.glos && P.glos.name, rozdzial: P.rozdzial, podswietlenia: P.podsw.length, scena: P.widoczna }),
        graj, pauza, skocz, dalej: dalejZeStopu, zamknij: () => zamknij(false),
        os: () => P.os,
        // prostokaty — widoczna część celu (to obrysowuje warstwa), calosc — cały cel, także poza przewijaną ramką
        podswietlenia: () => P.podsw.map(h => {
            const calosc = h.cel.prostokaty().filter(r => r && r.width > 0 && r.height > 0), ob = obszarPrzewijany(h.cel);
            return { styl: h.styl, typ: h.cel.typ, dymek: h.dymek || '', prostokaty: calosc.map(r => przytnij(r, ob)).filter(Boolean), calosc };
        }),
        doZdania: tekst => { const k = P.os.findIndex(u => u.typ === 'zdanie' && u.html.includes(tekst)); if (k >= 0) przejdzDo(k, 0, false); return k; },
        doJednostki: k => przejdzDo(ogranicz(k | 0, 0, P.os.length), 0, false),
    };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
