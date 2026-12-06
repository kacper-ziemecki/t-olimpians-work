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
const TEMPO_MOWY = 17;          // punkt wyjścia: „znaki mowy” na sekundę przy 1× (dalej tempo głosu jest mierzone)
const NARZUT_MOWY = 0.6;        // s — cisza na początku i na końcu wypowiedzi (też mierzona)
const LUZ_GRANIC = 0.6;         // s — przy wiarygodnych zdarzeniach o słowach zegar odpala akcję dopiero z takim zapasem
const PRZERWA = 0.3;            // s przerwy po zdaniu
const WYPRZEDZENIE_NAGRAN = 0.05; // s — przy nagraniach akcja rusza tuż przed swoim słowem
const BLISKO_NAGRANIA = 0.3;    // s — nagranie stoi tak blisko początku zdania, że gra stamtąd bez przewijania
const KONIEC_PRZED_GRANICA = 0.02;   // s — tyle przed granicą zdań w bloku odtwarzacz kończy zdanie (pauza w ciszy)
const FORMAT_NAGRAN = 'lektor-nagrania/2';
const CISZA_WAV = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
const MAX_ZDANIE = 180;         // dłuższe zdania tniemy (Chrome urywa długie wypowiedzi)
const SKOK = 10;                // s — przyciski −10 s / +10 s
const PREDKOSCI = [0.75, 1, 1.25, 1.5, 2];  // gotowe prędkości w okienku prędkości; suwak ma cały zakres niżej
const PREDKOSC_MIN = 0.5, PREDKOSC_MAX = 2, PREDKOSC_KROK = 0.05;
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

// „Znaki mowy”: skala, na której liczymy, kiedy lektor dojdzie do danego miejsca zdania. Litera = 1,
// ale liczbę czyta się długo („17” → „siedemnaście”), a przecinek czy kropka to krótka pauza.
const L_JEDN = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście'];
const L_DZIES = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt', 'osiemdziesiąt', 'dziewięćdziesiąt'];
const L_SETKI = ['', 'sto', 'dwieście', 'trzysta', 'czterysta', 'pięćset', 'sześćset', 'siedemset', 'osiemset', 'dziewięćset'];
const L_RZEDY = ['', 'tysięcy', 'milionów', 'miliardów', 'bilionów', 'biliardów'];
const WAGA_ZNAKU = { ',': 3, ';': 4, ':': 4, '.': 5, '!': 5, '?': 5, '…': 6, '—': 3, '–': 3, '(': 1, ')': 2, '+': 4, '=': 8, '%': 7, '/': 5, '*': 7, '<': 8, '>': 8, '#': 4, '_': 6, '"': 0, '„': 0, '”': 0, "'": 0 };
// ile liter ma liczba naturalna przeczytana po polsku (w przybliżeniu — tyle trwa jej wymówienie)
function dlugoscSlownie(s) {
    s = s.replace(/^0+(?=\d)/, '');
    if (s.length > 18) return s.length * 7;
    if (s === '0') return 4;
    let n = 0, slowa = 0;
    for (let i = s.length, rzad = 0; i > 0; i -= 3, rzad++) {
        const g = +s.slice(Math.max(0, i - 3), i), r = g % 100;
        if (!g) continue;
        const cz = rzad && g === 1 ? [] : [L_SETKI[Math.floor(g / 100)], r >= 20 ? L_DZIES[Math.floor(r / 10)] : '', r >= 20 ? (r % 10 ? L_JEDN[r % 10] : '') : (r ? L_JEDN[r] : '')];
        cz.push(L_RZEDY[rzad] || '');
        for (const c of cz) if (c) { n += c.length; slowa++; }
    }
    return n + Math.max(0, slowa - 1);
}
// W[i] = „znaki mowy” do i-tego znaku tekstu (W[s.length] — całe zdanie)
function wagiMowy(s) {
    const W = [0], liczba = /-?\d+(?:[.,]\d+)?/y;
    let w = 0, i = 0;
    while (i < s.length) {
        liczba.lastIndex = i;
        const m = /[\d-]/.test(s[i]) && (s[i] !== '-' || i === 0 || /[\s(]/.test(s[i - 1])) ? liczba.exec(s) : null;
        if (m) {
            const [cala, ulamek] = m[0].replace('-', '').split(/[.,]/);
            const ile = (m[0][0] === '-' ? 6 : 0) + dlugoscSlownie(cala) + (ulamek ? 10 + dlugoscSlownie(ulamek) : 0);
            for (let j = 1; j <= m[0].length; j++) W.push(w + ile * j / m[0].length);
            w += ile;
            i += m[0].length;
            continue;
        }
        w += WAGA_ZNAKU[s[i]] !== undefined ? WAGA_ZNAKU[s[i]] : 1;
        W.push(w);
        i++;
    }
    return W;
}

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
        const W = wagiMowy(p.mowa);
        const moje = akcje.filter(x => doZdania(x) === idx);
        return {
            html: p.html,
            mowa: p.mowa,
            wagi: W,
            waga: W[W.length - 1],
            // offMowy — miejsce akcji w tekście mowy (porównujemy z charIndex syntezatora), waga — to samo w „znakach mowy”
            akcje: moje.map(x => {
                const off = ogranicz(x.poz - a, 0, b - a);
                const offMowy = off ? Math.min(p.mowa.length, przetworz(src.slice(a, a + off), sl).mowa.length) : 0;
                return { offMowy, waga: W[offMowy], akcja: x.akcja };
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
function parsujLinie(spec, ile, raport, co = 'linie') {
    if (typeof spec === 'number') spec = String(spec);
    if (typeof spec !== 'string' || !/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(spec.replace(/\s/g, ''))) { raport.blad(`${co} "${spec}" — zły zapis`); return null; }
    const out = [];
    for (const cz of spec.replace(/\s/g, '').split(',')) {
        const [a, b = a] = cz.split('-').map(Number);
        if (a < 1 || b > ile || a > b) raport.blad(`${co} ${cz} poza 1–${ile}`);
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
// sep — tylko przy "linia": znak, na którym kończy się wczytanie (jak trzeci argument getline); domyślnie koniec wiersza
function czytaj(st, rodzaj, R, sep) {
    if (st.blad) { R.blad('wejście jest w stanie błędu — kolejne wczytanie się nie uda'); return undefined; }
    const t = st.tekst, ws = c => c === ' ' || c === '\t' || c === '\n' || c === '\r';
    let p = st.poz;
    if (rodzaj === 'linia') {
        if (p >= t.length) { st.blad = 'koniec danych — zmienna bez zmian'; st.ostatni = null; return undefined; }
        const e = t.indexOf(sep || '\n', p), k = e < 0 ? t.length : e;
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
// polska odmiana: odm(3, ['grupa', 'grupy', 'grup']) → 'grupy'
function odm(n, [jeden, kilka, wiele]) {
    n = Math.abs(n);
    if (n === 1) return jeden;
    const d = n % 10, s = n % 100;
    return d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? kilka : wiele;
}
const MAX_KROPEK = 60;
// bity: zakres, zawijanie (jak w prawdziwym typie) i wzór zer i jedynek
const zakresBitow = st => (st.znak ? [-(1n << BigInt(st.n - 1)), (1n << BigInt(st.n - 1)) - 1n] : [0n, (1n << BigInt(st.n)) - 1n]);
function ustawBity(st, x) { const [min, max] = zakresBitow(st), m = max - min + 1n; const y = ((x - min) % m + m) % m + min; st.przep = y !== x; st.v = y; }
function wzorBitow(st) { const m = 1n << BigInt(st.n); return (((st.v % m) + m) % m).toString(2).padStart(st.n, '0'); }
// przemiana typów: jak animować zamianę wartości jednego typu na inny
const RODZAJE_PRZEMIANY = ['obetnij', 'dopisz', 'odwroc', 'cudzyslow', 'zwykla'];
function rodzajPrzemiany(a, b) {
    const ul = t => /^(double|float|long double)$/.test(t), cal = t => /^(int|long|long long|short|unsigned.*|size_t)$/.test(t);
    if (ul(a) && (cal(b) || b === 'char')) return 'obetnij';
    if ((cal(a) || a === 'char') && ul(b)) return 'dopisz';
    if ((a === 'char') !== (b === 'char') && (cal(a) || cal(b))) return 'odwroc';
    if (/string/.test(a) !== /string/.test(b)) return 'cudzyslow';
    return 'zwykla';
}
function ustawPrzemiane(st, d, R) {
    const strona = (o, gdzie) => {
        if (!o || typeof o !== 'object' || o.typ === undefined || o.wartosc === undefined) { R.blad(`przemiana: "${gdzie}" to {"typ": …, "wartosc": …}`); return { typ: '?', wartosc: '?' }; }
        return { typ: String(o.typ), wartosc: String(o.wartosc) };
    };
    st.z = strona(d.z, 'z');
    st.na = strona(d.na, 'na');
    st.rzut = d.rzut === undefined ? '' : String(d.rzut);
    if (d.rodzaj !== undefined && !RODZAJE_PRZEMIANY.includes(d.rodzaj)) R.blad(`przemiana: zły rodzaj "${d.rodzaj}" (${RODZAJE_PRZEMIANY.join(', ')})`);
    st.rodzaj = RODZAJE_PRZEMIANY.includes(d.rodzaj) ? d.rodzaj : rodzajPrzemiany(st.z.typ, st.na.typ);
}
// wartość w pudełku przemiany; części, które się animują (ułamek, dopisane .0, cudzysłowy), dostają własne span-y
function wartoscPrz(o, tryb) {
    const typ = o.typ, w = o.wartosc;
    const kl = /string/.test(typ) || typ === 'char' ? 'lk-w-str' : typ === 'bool' ? 'lk-w-bool' : 'lk-w-num';
    if (/string/.test(typ)) { const q = tryb === 'cudzyslow' ? '<span class="lk-prz-cudz">"</span>' : '"'; return `<span class="${kl}">${q}${esc(w)}${q}</span>`; }
    if (typ === 'char') return `<span class="${kl}">'${esc(w)}'</span>`;
    let m;
    if (tryb === 'obetnij' && (m = /^(-?\d+)(\.\d*)$/.exec(w))) return `<span class="${kl}"><span class="lk-prz-cala">${esc(m[1])}</span><span class="lk-prz-ulamek">${esc(m[2])}</span></span>`;
    if (tryb === 'dopisz' && (m = /^(-?\d+)(\.\d+)$/.exec(w))) return `<span class="${kl}"><span class="lk-prz-cala">${esc(m[1])}</span><span class="lk-prz-dopis">${esc(m[2])}</span></span>`;
    return `<span class="${kl}">${esc(w)}</span>`;
}

// Schemat blokowy: bloki stoją w siatce (kolumna x, wiersz y), strzałki biegną pod kątem prostym
// (albo prosto, jak gałęzie drzewa), a pionek przechodzi drogą, którą wybrał program.
const RODZAJE_BLOKU = ['blok', 'warunek', 'tak', 'nie'];
const SCH = { kol: 170, wiersz: 62, h: 34, znak: 7.9, margines: 22, pad: 10 };
const r1 = v => Math.round(v * 10) / 10;
function ukladSchematu(st) {
    const [kol, wie] = st.siatka, g = {};
    for (const b of st.bloki) {
        const w = Math.max(64, b.tekst.length * SCH.znak + SCH.margines + (b.rodzaj === 'warunek' ? 10 : 0));
        g[b.id] = { cx: (b.x + 0.5) * kol, cy: (b.y + 0.5) * wie, hw: w / 2, hh: SCH.h / 2, rodzaj: b.rodzaj };
    }
    // wyjście z bloku w stronę punktu: dół, góra albo bok — tam, gdzie punkt leży wyraźniej
    const port = (A, [x, y]) => {
        const dx = x - A.cx, dy = y - A.cy;
        if (Math.abs(dy) * A.hw >= Math.abs(dx) * A.hh) return [A.cx, A.cy + Math.sign(dy || 1) * A.hh];
        return [A.cx + Math.sign(dx) * A.hw, A.cy];
    };
    const trasa = s => {
        const A = g[s.z], B = g[s.do], dx = B.cx - A.cx, dy = B.cy - A.cy, kier = Math.sign(dy || 1);
        if (s.przez) {
            const P = s.przez.map(([x, y]) => [(x + 0.5) * kol, (y + 0.5) * wie]);
            return [port(A, P[0]), ...P, port(B, P[P.length - 1])];
        }
        if (s.prosto) return [[A.cx, A.cy + kier * A.hh], [B.cx, B.cy - kier * B.hh]];
        if (Math.abs(dx) < 1) return [[A.cx, A.cy + kier * A.hh], [B.cx, B.cy - kier * B.hh]];
        if (Math.abs(dy) < 1) return [[A.cx + Math.sign(dx) * A.hw, A.cy], [B.cx - Math.sign(dx) * B.hw, B.cy]];
        if (A.rodzaj === 'warunek' && Math.abs(dx) > A.hw + 4) return [[A.cx + Math.sign(dx) * A.hw, A.cy], [B.cx, A.cy], [B.cx, B.cy - kier * B.hh]];
        const ym = (A.cy + kier * A.hh + B.cy - kier * B.hh) / 2;
        return [[A.cx, A.cy + kier * A.hh], [A.cx, ym], [B.cx, ym], [B.cx, B.cy - kier * B.hh]];
    };
    const kraw = st.strzalki.map(trasa);
    // ocena nad blokiem („✗ false”) stoi po tej stronie środka, z której nie nadchodzi strzałka — kreska jej nie przetnie
    for (const [id, q] of Object.entries(g)) {
        let zLewej = 0, zPrawej = 0;
        st.strzalki.forEach((s, i) => {
            if (s.do !== id) return;
            const p = kraw[i], ex = p[p.length - 1][0];
            for (let k = p.length - 2; k >= 0; k--) if (Math.abs(p[k][0] - ex) > 1) { if (p[k][0] < ex) zLewej++; else zPrawej++; return; }
        });
        q.ocena = zLewej > zPrawej ? 1 : -1;
    }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const obejmij = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    for (const q of Object.values(g)) {
        obejmij(q.cx - q.hw, q.cy - q.hh); obejmij(q.cx + q.hw, q.cy + q.hh);
        if (q.rodzaj === 'warunek') obejmij(q.cx + q.ocena * 56, q.cy - q.hh - 15);
    }
    kraw.forEach(p => p.forEach(([x, y]) => obejmij(x, y)));
    // podpis strzałki (TAK / NIE): nad pierwszym poziomym odcinkiem, przy skosie — z boku, inaczej obok początku
    const podpisy = kraw.map((p, i) => {
        if (!st.strzalki[i].podpis) return null;
        const [a, b] = p;
        if (st.strzalki[i].prosto && Math.abs(b[0] - a[0]) > 1) {
            const s = Math.sign(b[0] - a[0]);
            return { x: a[0] + (b[0] - a[0]) * 0.4 + s * 12, y: a[1] + (b[1] - a[1]) * 0.4, kotw: s > 0 ? 'start' : 'end' };
        }
        for (let k = 0; k + 1 < p.length; k++) {
            const [u, v] = [p[k], p[k + 1]];
            if (Math.abs(u[1] - v[1]) < 0.5 && Math.abs(v[0] - u[0]) >= 30) return { x: (u[0] + v[0]) / 2, y: u[1] - 7, kotw: 'middle' };
        }
        // krótkie wyjście w bok: podpis nad kreską, tuż przy bloku, po stronie, w którą biegnie strzałka
        if (Math.abs(a[1] - b[1]) < 0.5) { const s = Math.sign(b[0] - a[0]) || 1; return { x: a[0] + s * 4, y: a[1] - 7, kotw: s > 0 ? 'start' : 'end' }; }
        return { x: a[0] + 7, y: a[1] + (b[1] >= a[1] ? 15 : -8), kotw: 'start' };
    });
    podpisy.forEach(q => { if (q) { obejmij(q.x + (q.kotw === 'end' ? -34 : q.kotw === 'middle' ? -17 : 0), q.y - 11); obejmij(q.x + (q.kotw === 'start' ? 34 : q.kotw === 'middle' ? 17 : 0), q.y + 3); } });
    const pad = SCH.pad;
    return { g, kraw, podpisy, box: [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].map(r1) };
}
function schematHtml(st) {
    const { g, kraw, podpisy, box } = ukladSchematu(st);
    const strz = st.strzalki.map((s, i) => {
        const p = kraw[i], d = 'M' + p.map(q => q.map(r1).join(',')).join(' L'), sl = st.slad.includes(i);
        const [ax, ay] = p[p.length - 2], [bx, by] = p[p.length - 1], dl = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / dl, uy = (by - ay) / dl;
        const grot = [[bx, by], [bx - ux * 8 - uy * 4.5, by - uy * 8 + ux * 4.5], [bx - ux * 8 + uy * 4.5, by - uy * 8 - ux * 4.5]].map(q => q.map(r1).join(',')).join(' ');
        const q = podpisy[i], tn = /^tak$/i.test(s.podpis) ? ' lk-sch-pod-tak' : /^nie$/i.test(s.podpis) ? ' lk-sch-pod-nie' : '';
        return `<g class="lk-sch-str${sl ? ' lk-sch-slad' : ''}" data-s="${i}"><path class="lk-sch-l" d="${d}"/>${sl ? `<path class="lk-sch-sl" d="${d}"/>` : ''}<polygon points="${grot}"/>${q ? `<text class="lk-sch-pod${tn}" x="${r1(q.x)}" y="${r1(q.y)}" text-anchor="${q.kotw}">${esc(s.podpis)}</text>` : ''}</g>`;
    }).join('');
    const bloki = st.bloki.map(b => {
        const q = g[b.id], oc = st.oceny[b.id];
        const kl = ['lk-sch-blok'];
        if (b.rodzaj !== 'blok') kl.push('lk-sch-' + b.rodzaj);
        if (st.pionek === b.id) kl.push('lk-sch-akt');
        if (oc === true) kl.push('lk-sch-prawda'); else if (oc === false) kl.push('lk-sch-falsz');
        if (st.zazn.includes(b.id)) kl.push('lk-zazn');
        const rx = b.rodzaj === 'warunek' ? q.hh : 8;
        return `<g class="${kl.join(' ')}" data-b="${esc(b.id)}"><rect x="${r1(q.cx - q.hw)}" y="${r1(q.cy - q.hh)}" width="${r1(2 * q.hw)}" height="${2 * q.hh}" rx="${rx}"/><text x="${r1(q.cx)}" y="${r1(q.cy)}" text-anchor="middle" dominant-baseline="central">${esc(b.tekst)}</text>${oc === undefined ? '' : `<text class="lk-sch-ocena" x="${r1(q.cx + q.ocena * 8)}" y="${r1(q.cy - q.hh - 5)}" text-anchor="${q.ocena > 0 ? 'start' : 'end'}">${oc ? '✓ true' : '✗ false'}</text>`}</g>`;
    }).join('');
    return `<div class="lk-schemat"><svg viewBox="${box.join(' ')}" role="img" aria-label="Schemat blokowy">${strz}${bloki}</svg></div>`;
}

// Kółko: n miejsc w kole (godziny na tarczy, dni tygodnia, dzieci w kółku). Pionek idzie o k kroków i za ostatnim
// miejscem wraca na pierwsze — tak działa (x + k) % n. Pod kołem może stać rachunek „suma = q · n + r”.
const KOL = { c: 130, R: 92 };
const modN = (a, n) => ((a % n) + n) % n;
function kolkoUklad(n) {
    const rw = n <= 8 ? 20 : n <= 12 ? 16 : 11.5;
    return { rw, ri: KOL.R - rw - 9, kat: i => -Math.PI / 2 + 2 * Math.PI * i / n, pt: (a, r) => [r1(KOL.c + r * Math.cos(a)), r1(KOL.c + r * Math.sin(a))] };
}
// łuk okręgu o promieniu r od kąta a0 do a1 (kierunek według znaku a1 − a0); od 2π w górę — całe koło
function lukKolka(r, a0, a1) {
    const d = a1 - a0, sw = d >= 0 ? 1 : 0, P = a => `${r1(KOL.c + r * Math.cos(a))},${r1(KOL.c + r * Math.sin(a))}`;
    if (Math.abs(d) < 1e-3) return '';
    if (Math.abs(d) >= 2 * Math.PI - 1e-3) { const s = Math.sign(d); return `M${P(a0)} A${r},${r} 0 0 ${sw} ${P(a0 + s * Math.PI)} A${r},${r} 0 0 ${sw} ${P(a0 + s * 2 * Math.PI)}`; }
    return `M${P(a0)} A${r},${r} 0 ${Math.abs(d) > Math.PI ? 1 : 0} ${sw} ${P(a1)}`;
}
function ustawSrodekKolka(st, v, R) {
    if (v === null) { st.srodek = ''; return; }
    if (typeof v !== 'string' && typeof v !== 'number') { R.blad('kolko: "srodek" to napis albo null'); return; }
    const t = String(v), l = t.split('\n'), max = st.n <= 8 ? 12 : st.n <= 12 ? 13 : 15;
    if (l.length > 3) R.blad('kolko: "srodek" — najwyżej 3 wiersze');
    if (l.some(x => [...x].length > max)) R.uwaga(`kolko: wiersz środka dłuższy niż ${max} znaków wejdzie na pionek`);
    st.srodek = t;
}
function kolkoHtml(st) {
    const n = st.n, { rw, ri, kat, pt } = kolkoUklad(n), c = KOL.c;
    let h = `<circle class="lk-kol-tor" cx="${c}" cy="${c}" r="${KOL.R}"/>`, nr = '';
    // ślad: blade całe koło za pełne okrążenia, a mocny łuk od miejsca startu przez ostatnie |k| % n kroków
    if (st.slad) {
        const a0 = kat(st.slad.z), a = Math.abs(st.slad.k);
        h += `<circle class="lk-kol-okr" cx="${c}" cy="${c}" r="${ri}"${a >= n ? '' : ' style="display:none"'}/><path class="lk-kol-slad" d="${lukKolka(ri, a0, a0 + Math.sign(st.slad.k) * 2 * Math.PI * (a % n) / n)}"/>`;
    }
    for (let i = 0; i < n; i++) {
        const [x, y] = pt(kat(i), KOL.R), et = st.et[i], fs = r1(Math.min(rw >= 20 ? 14 : rw >= 16 ? 12.5 : 10.5, (2 * rw - 5) / (0.62 * Math.max(1, [...et].length))));
        const kl = ['lk-kol-m'];
        if (i === st.wsk) kl.push('lk-kol-akt');
        if (st.zazn.includes(i)) kl.push('lk-zazn');
        h += `<g class="${kl.join(' ')}" data-i="${i}"><circle cx="${x}" cy="${y}" r="${rw}"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="font-size:${fs}px">${esc(et)}</text></g>`;
        if (st.numery) { const [nx, ny] = pt(kat(i), KOL.R + rw + 9); nr += `<text x="${nx}" y="${ny}" text-anchor="middle" dominant-baseline="central">${i}</text>`; }
    }
    if (nr) h += `<g class="lk-kol-nry">${nr}</g>`;
    if (st.wsk !== null) { const [x, y] = pt(kat(st.wsk), ri); h += `<circle class="lk-kol-pionek" cx="${x}" cy="${y}" r="6.5"/>`; }
    if (st.srodek) {
        const l = st.srodek.split('\n'), y0 = c - (l.length - 1) * 9;
        h += `<text class="lk-kol-srodek" text-anchor="middle" dominant-baseline="central">${l.map((t, i) => `<tspan x="${c}" y="${y0 + i * 18}">${esc(t)}</tspan>`).join('')}</text>`;
    }
    let wz = '';
    if (st.wzor && st.suma !== null) {
        const q = Math.floor(st.suma / n), r = modN(st.suma, n);
        wz = `<div class="lk-kol-wzor"><code>${st.suma} = ${q} · ${n} + <b>${r}</b></code>${st.et[r] !== String(r) ? ` → <b>${esc(st.et[r])}</b>` : ''}</div>`;
    }
    const m = st.numery ? 0 : KOL.c - KOL.R - rw - 6;
    return `<div class="lk-kolko"><svg viewBox="${m} ${m} ${260 - 2 * m} ${260 - 2 * m}" role="img" aria-label="Kółko z ${n} miejscami">${h}</svg>${wz}</div>`;
}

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
        pola: ['tekst', 'wiersze', 'spacje'], ops: ['wypisz', 'wpisz', 'wyczysc', 'ustaw', 'z'],
        init: d => ({ kawalki: d.tekst ? [{ t: String(d.tekst), u: false }] : [], wiersze: d.wiersze || 6, spacje: !!d.spacje }),
        op(st, n, v, ops, c) {
            if (n === 'z') {                                 // skąd tekst przylatuje: "kod" (linia kodu) albo "pam.wiek" (pudełko zmiennej)
                const [eid, nazwa] = String(v).split('.'), zr = c.scena.element(eid);
                if (ops.wypisz === undefined) c.R.blad('"z" bez "wypisz"');
                else if (!zr) c.R.blad(`"z": brak elementu "${eid}"`);
                else if (nazwa !== undefined && (zr.def.typ !== 'pamiec' || !zr.stan.zmienne.some(x => x.nazwa === nazwa))) c.R.blad(`"z": brak zmiennej "${nazwa}" w "${eid}"`);
                return;
            }
            if (n === 'wypisz' || n === 'wpisz') {
                if (typeof v !== 'string') { c.R.blad(`${n}: oczekiwany tekst`); return; }
                st.kawalki.push({ t: v, u: n === 'wpisz' });
                c.ef.push({ typ: 'pisz', ile: v.length, tekst: v, z: n === 'wypisz' && ops.z !== undefined ? String(ops.z) : null });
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
        pola: ['tekst'], ops: ['wczytaj', 'do', 'separator', 'ustaw', 'pozycja'],
        init: d => ({ tekst: String(d.tekst == null ? '' : d.tekst), poz: 0, blad: null, ostatni: null }),
        op(st, n, v, ops, c) {
            if (n === 'do') { if (ops.wczytaj === undefined) c.R.blad('"do" bez "wczytaj"'); return; }
            if (n === 'separator') {                         // getline(cin, s, ','): "linia" kończy się na tym znaku, nie na końcu wiersza
                if (ops.wczytaj !== 'linia') c.R.blad('"separator" działa tylko z "wczytaj": "linia"');
                if (typeof v !== 'string' || v.length !== 1) c.R.blad('"separator" to jeden znak, np. ","');
                return;
            }
            if (n === 'ustaw') { st.tekst = String(v); st.poz = 0; st.blad = null; st.ostatni = null; return; }
            if (n === 'pozycja') {
                if (!(Number.isInteger(v) && v >= 0 && v <= st.tekst.length)) c.R.blad(`pozycja ${v} poza 0–${st.tekst.length}`);
                st.poz = ogranicz(v | 0, 0, st.tekst.length);
                st.ostatni = null;
                return;
            }
            const w = czytaj(st, v, c.R, typeof ops.separator === 'string' && ops.separator.length === 1 ? ops.separator : '');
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
        pola: ['zmienne', 'kody'], ops: ['nowa', 'ustaw', 'usun', 'zaznacz', 'blad', 'kopiuj'],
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
            else if (n === 'kopiuj') {                       // b = a: wartość przelatuje z pudełka do pudełka
                if (!v || v.z === undefined || v.do === undefined) { c.R.blad('kopiuj: {"z": "a", "do": "b"}'); return; }
                const a = znajdz(v.z), b = znajdz(v.do);
                if (!a || !b) { c.R.blad(`kopiuj: brak zmiennej ${!a ? v.z : v.do}`); return; }
                b.wartosc = a.wartosc;
                c.ef.push({ typ: 'kopia', z: a.nazwa, na: b.nazwa });
            }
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
            else if (n === 'dopisz') { const od = st.tekst.length; st.tekst += String(v); c.ef.push({ typ: 'dopisz', od }); }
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
            return `<div class="lk-napis-el">${[...st.tekst].map((ch, i) => `<span class="lk-zn${st.zazn.includes(i) ? ' lk-zazn' : ''}"><b>${{ ' ': '␣', '\n': '↵', '\t': '⇥' }[ch] || esc(ch)}</b>${st.indeksy ? `<i>${i}</i>` : ''}</span>`).join('')}</div>`;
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
    // Kropki (cukierki, jabłka…): grupowanie po k — dzielenie całkowite to liczba pełnych grup, % to reszta.
    kropki: {
        pola: ['ile', 'grupa', 'ikona', 'wzor'], ops: ['ustaw', 'grupuj', 'zaznacz'],
        init(d, R) {
            const ile = d.ile === undefined ? 0 : d.ile;
            if (!(Number.isInteger(ile) && ile >= 0 && ile <= MAX_KROPEK)) R.blad(`kropki: ile ${ile} poza 0–${MAX_KROPEK}`);
            if (d.grupa !== undefined && !(Number.isInteger(d.grupa) && d.grupa >= 0)) R.blad(`kropki: zła grupa ${d.grupa}`);
            return { ile: ogranicz(ile | 0, 0, MAX_KROPEK), grupa: Math.max(0, d.grupa | 0), ikona: String(d.ikona || '●').slice(0, 4), wzor: d.wzor !== false, zazn: null };
        },
        op(st, n, v, ops, c) {
            if (n === 'ustaw') {
                if (!(Number.isInteger(v) && v >= 0 && v <= MAX_KROPEK)) { c.R.blad(`kropki: ustaw ${v} poza 0–${MAX_KROPEK}`); return; }
                st.ile = v;
            } else if (n === 'grupuj') {
                if (!(v === null || (Number.isInteger(v) && v >= 0))) { c.R.blad(`kropki: grupuj ${v} — liczba całkowita ≥ 0`); return; }
                st.grupa = v || 0;
            } else {
                if (![null, 'reszta', 'grupy'].includes(v)) { c.R.blad('kropki: zaznacz "reszta", "grupy" albo null'); return; }
                st.zazn = v;
                return;
            }
            c.ef.push({ typ: 'flip' });
        },
        html(st) {
            const kr = i => `<span class="lk-kr" data-k="k${i}">${esc(st.ikona)}</span>`;
            const od = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => kr(a + i)).join('');
            if (!st.grupa) return `<div class="lk-kropki"><div class="lk-kr-luz">${od(0, st.ile)}</div><div class="lk-kr-opis"><b>${st.ile}</b> ${odm(st.ile, ['sztuka', 'sztuki', 'sztuk'])}</div></div>`;
            const g = st.grupa, q = Math.floor(st.ile / g), r = st.ile % g;
            let h = '<div class="lk-kropki"><div class="lk-kr-grupy">';
            for (let i = 0; i < q; i++) h += `<div class="lk-kr-gr${st.zazn === 'grupy' ? ' lk-zazn' : ''}" data-k="g${i}"><span class="lk-kr-nr">${i + 1}</span>${od(i * g, i * g + g)}</div>`;
            if (r) h += `<div class="lk-kr-reszta${st.zazn === 'reszta' ? ' lk-zazn' : ''}" data-k="r"><span class="lk-kr-r-et">reszta</span>${od(q * g, st.ile)}</div>`;
            h += `</div><div class="lk-kr-opis"><b>${q}</b> ${odm(q, ['pełna grupa', 'pełne grupy', 'pełnych grup'])} po ${g} · reszta <b>${r}</b></div>`;
            if (st.wzor) h += `<div class="lk-kr-wzor"><code>${st.ile} / ${g} = ${q}</code><code>${st.ile} % ${g} = ${r}</code></div>`;
            return h + '</div>';
        },
        tytul: st => (st.grupa ? `${st.ile} po ${st.grupa}` : ''),
    },
    // Licznik z kółkami cyfr (jak w samochodzie): po 999 przychodzi 000 — tak „przekręca się” liczba w pudełku.
    licznik: {
        pola: ['cyfry', 'wartosc'], ops: ['ustaw', 'dodaj'],
        init(d, R) {
            const c = d.cyfry === undefined ? 3 : d.cyfry, w = d.wartosc === undefined ? 0 : d.wartosc;
            if (!(Number.isInteger(c) && c >= 1 && c <= 8)) R.blad(`licznik: cyfry ${c} poza 1–8`);
            if (!Number.isInteger(w)) R.blad(`licznik: zła wartość ${w}`);
            const st = { cyfry: ogranicz(c | 0, 1, 8), v: 0, przep: false }, M = 10 ** st.cyfry;
            st.v = (((w | 0) % M) + M) % M;
            return st;
        },
        op(st, n, v, ops, c) {
            if (!Number.isInteger(v)) { c.R.blad(`licznik: ${n} wymaga liczby całkowitej`); return; }
            const przed = st.v, surowa = n === 'ustaw' ? v : st.v + v, M = 10 ** st.cyfry;
            st.v = ((surowa % M) + M) % M;
            st.przep = surowa >= M || surowa < 0;
            c.ef.push({ typ: 'licznik', przed, kierunek: n === 'dodaj' ? Math.sign(v) : Math.sign(st.v - przed) });
        },
        html(st) {
            const pas = '01234567890123456789'.split('').map(x => `<span>${x}</span>`).join('');
            const cyfry = String(st.v).padStart(st.cyfry, '0').split('');
            return `<div class="lk-licz"><div class="lk-licz-okno">${cyfry.map((d, i) => `<span class="lk-cyf"><span class="lk-cyf-pas" data-i="${i}" style="--d:${d}">${pas}</span></span>`).join('')}</div><div class="lk-licz-opis">mieści liczby od ${'0'.repeat(st.cyfry)} do ${'9'.repeat(st.cyfry)}</div>${st.przep ? '<div class="lk-licz-przep">przekręcił się — zabrakło cyfr!</div>' : ''}</div>`;
        },
        tytul: st => `licznik na ${st.cyfry} ${odm(st.cyfry, ['cyfrę', 'cyfry', 'cyfr'])}`,
    },
    // Bity: liczba zapisana zerami i jedynkami; "znak": true — pierwszy bit ma wagę ujemną (jak w int).
    bity: {
        pola: ['bity', 'wartosc', 'znak', 'wagi'], ops: ['ustaw', 'dodaj', 'zaznacz'],
        init(d, R) {
            const n = d.bity === undefined ? 8 : d.bity;
            if (!(Number.isInteger(n) && n >= 1 && n <= 32)) R.blad(`bity: liczba bitów ${n} poza 1–32`);
            const st = { n: ogranicz(n | 0, 1, 32), znak: !!d.znak, zazn: [], v: 0n, przep: false };
            st.wagi = d.wagi !== undefined ? !!d.wagi : st.n <= 8;
            try { ustawBity(st, duza(d.wartosc === undefined ? 0 : d.wartosc)); } catch (e) { R.blad(`bity: zła wartość ${d.wartosc}`); }
            st.przep = false;
            return st;
        },
        op(st, n, v, ops, c) {
            if (n === 'zaznacz') { st.zazn = v === null ? [] : parsujLinie(v, st.n, c.R, 'bity') || []; return; }   // pozycje od lewej, od 1
            let x;
            try { x = duza(v); } catch (e) { c.R.blad(`bity: ${n} — zła liczba ${v}`); return; }
            const stare = wzorBitow(st);
            ustawBity(st, n === 'ustaw' ? x : st.v + x);
            const nowe = wzorBitow(st);
            c.ef.push({ typ: 'bity', zmienione: [...nowe].map((b, i) => (b !== stare[i] ? i + 1 : 0)).filter(Boolean) });
        },
        html(st) {
            const w = wzorBitow(st), naRzad = st.n > 8 ? 8 : st.n, rzedy = [];
            const waga = i => { const x = 1n << BigInt(st.n - 1 - i); return st.znak && i === 0 ? '−' + x : String(x); };
            for (let a = 0; a < st.n; a += naRzad) {
                let r = '';
                for (let i = a; i < Math.min(st.n, a + naRzad); i++) r += `<span class="lk-bit-kol">${st.wagi ? `<i>${waga(i)}</i>` : ''}<span class="lk-bit${w[i] === '1' ? ' lk-bit-1' : ''}${st.znak && i === 0 ? ' lk-bit-znak' : ''}${st.zazn.includes(i + 1) ? ' lk-zazn' : ''}" data-i="${i + 1}">${w[i]}</span></span>`;
                rzedy.push(`<div class="lk-bity-rzad">${r}</div>`);
            }
            return `<div class="lk-bity">${rzedy.join('')}<div class="lk-bity-wart">= <b>${esc(st.v.toString())}</b></div>${st.przep ? '<div class="lk-licz-przep">przepełnienie — liczba przekręciła się na drugi koniec</div>' : ''}</div>`;
        },
        tytul: st => `${st.n} ${odm(st.n, ['bit', 'bity', 'bitów'])}${st.znak ? ' ze znakiem' : ''}`,
    },
    // Lampki bool: zapalona = true (1), zgaszona = false (0), przerywana = jeszcze nie wiadomo.
    lampki: {
        pola: ['lampy'], ops: ['ustaw', 'dodaj', 'wyczysc'],
        init(d, R) {
            if (d.lampy !== undefined && !Array.isArray(d.lampy)) R.blad('lampki: "lampy" musi być listą');
            return { lampy: (Array.isArray(d.lampy) ? d.lampy : []).map(l => ({ podpis: String((l && l.podpis) || ''), wartosc: l && typeof l.wartosc === 'boolean' ? l.wartosc : null })) };
        },
        op(st, n, v, ops, c) {
            if (n === 'wyczysc') { st.lampy = []; return; }
            if (n === 'dodaj') {
                const od = st.lampy.length;
                for (const l of [].concat(v)) {
                    if (!l || typeof l !== 'object') { c.R.blad('lampki: dodaj {"podpis": …, "wartosc": true/false}'); continue; }
                    st.lampy.push({ podpis: String(l.podpis || ''), wartosc: typeof l.wartosc === 'boolean' ? l.wartosc : null });
                }
                c.ef.push({ typ: 'lampa', ktore: st.lampy.map((_, i) => i).slice(od), nowe: true });
                return;
            }
            const ktore = [];                                // ustaw: true/false (ostatnia lampka) albo {"podpis": true/false}
            if (typeof v === 'boolean' || v === null) {
                if (!st.lampy.length) { c.R.blad('lampki: nie ma żadnej lampki'); return; }
                st.lampy[st.lampy.length - 1].wartosc = v;
                ktore.push(st.lampy.length - 1);
            } else if (v && typeof v === 'object') {
                for (const [p, w] of Object.entries(v)) {
                    const i = st.lampy.findIndex(l => l.podpis === p);
                    if (i < 0) { c.R.blad(`lampki: nie ma lampki "${p}"`); continue; }
                    if (typeof w !== 'boolean' && w !== null) { c.R.blad(`lampki: "${p}" — true, false albo null`); continue; }
                    st.lampy[i].wartosc = w;
                    ktore.push(i);
                }
            } else c.R.blad('lampki: ustaw true/false albo {"podpis": true/false}');
            c.ef.push({ typ: 'lampa', ktore });
        },
        html(st) {
            if (!st.lampy.length) return '<div class="lk-lampki lk-pusto">jeszcze nie ma lampek</div>';
            return `<div class="lk-lampki">${st.lampy.map((l, i) => `<div class="lk-lampa ${l.wartosc === true ? 'lk-lampa-wl' : l.wartosc === false ? 'lk-lampa-wyl' : 'lk-lampa-nie'}" data-i="${i}"><span class="lk-lampa-kula" aria-hidden="true"></span><code class="lk-lampa-podpis">${esc(l.podpis)}</code><span class="lk-lampa-wart">${l.wartosc === true ? 'true <small>(1)</small>' : l.wartosc === false ? 'false <small>(0)</small>' : '?'}</span></div>`).join('')}</div>`;
        },
        tytul: () => 'bool',
    },
    // Oś liczbowa z punktami, które płynnie przesuwają się na nowe miejsce (np. 3.99 → 3 przy obcięciu).
    prosta: {
        pola: ['od', 'do', 'krok', 'punkty'], ops: ['punkt', 'usun', 'zaznacz'],
        init(d, R) {
            const od = +d.od, dO = +d.do, krok = d.krok === undefined ? 1 : +d.krok;
            if (!(isFinite(od) && isFinite(dO) && dO > od)) R.blad('prosta: podaj liczby "od" < "do"');
            if (!(krok > 0) || (dO - od) / krok > 40) R.blad('prosta: "krok" musi być > 0 i dawać najwyżej 40 kresek');
            const st = { od: isFinite(od) ? od : 0, krok: krok > 0 ? krok : 1, punkty: [], przedzial: null };
            st.do = isFinite(dO) && dO > st.od ? dO : st.od + 10;
            for (const p of [].concat(d.punkty || [])) {
                if (!p || p.nazwa === undefined || !isFinite(+p.wartosc)) { R.blad('prosta: punkt {"nazwa": …, "wartosc": liczba}'); continue; }
                st.punkty.push({ nazwa: String(p.nazwa), wartosc: +p.wartosc, kolor: KOLORY.includes(p.kolor) ? p.kolor : 'niebieski' });
            }
            return st;
        },
        op(st, n, v, ops, c) {
            if (n === 'punkt') {
                if (!v || v.nazwa === undefined || !isFinite(+v.wartosc)) { c.R.blad('prosta: punkt {"nazwa": …, "wartosc": liczba}'); return; }
                const p = st.punkty.find(x => x.nazwa === String(v.nazwa)), przed = p ? p.wartosc : null;
                if (p) { p.wartosc = +v.wartosc; if (KOLORY.includes(v.kolor)) p.kolor = v.kolor; }
                else st.punkty.push({ nazwa: String(v.nazwa), wartosc: +v.wartosc, kolor: KOLORY.includes(v.kolor) ? v.kolor : 'niebieski' });
                c.ef.push({ typ: 'prosta', nazwa: String(v.nazwa), przed });
            } else if (n === 'usun') {
                const i = st.punkty.findIndex(x => x.nazwa === String(v));
                if (i < 0) c.R.blad(`prosta: nie ma punktu "${v}"`); else st.punkty.splice(i, 1);
            } else {
                if (v === null) { st.przedzial = null; return; }
                if (!v || !isFinite(+v.od) || !isFinite(+v.do)) { c.R.blad('prosta: zaznacz {"od": …, "do": …} albo null'); return; }
                st.przedzial = { od: Math.min(+v.od, +v.do), do: Math.max(+v.od, +v.do) };
            }
        },
        html(st) {
            const f = x => ogranicz((x - st.od) / (st.do - st.od), 0, 1), liczba = x => String(Math.round(x * 1000) / 1000);
            let tiki = '';
            for (let i = 0, t = st.od; t <= st.do + 1e-9 && i <= 40; t = st.od + (++i) * st.krok) tiki += `<span class="lk-pr-tik" style="--f:${f(t)}"><b>${liczba(t)}</b></span>`;
            const prz = st.przedzial ? `<span class="lk-pr-przedz" style="--a:${f(st.przedzial.od)};--b:${f(st.przedzial.do)}"></span>` : '';
            const pkt = st.punkty.map((p, i) => `<span class="lk-pr-pkt lk-k-${p.kolor}${i % 2 ? ' lk-pr-wyzej' : ''}" data-n="${esc(p.nazwa)}" style="--f:${f(p.wartosc)}"><span class="lk-pr-et">${esc(p.nazwa)} = ${liczba(p.wartosc)}</span></span>`).join('');
            return `<div class="lk-prosta"><div class="lk-pr-os">${prz}${tiki}${pkt}</div></div>`;
        },
        tytul: () => 'oś liczbowa',
    },
    // Przemiana wartości jednego typu w inny: ułamek odpada (double → int), dopisuje się .0, znak ↔ kod, cudzysłowy.
    przemiana: {
        pola: ['z', 'na', 'rzut', 'rodzaj'], ops: ['ustaw', 'przemien', 'cofnij'],
        init(d, R) { const st = { zrobione: false }; ustawPrzemiane(st, d, R); return st; },
        op(st, n, v, ops, c) {
            if (n === 'ustaw') {
                if (!v || typeof v !== 'object') { c.R.blad('przemiana: ustaw {"z": …, "na": …}'); return; }
                ustawPrzemiane(st, v, c.R);
                st.zrobione = false;
                c.ef.push({ typ: 'mrugnij' });
            } else if (n === 'przemien') { st.zrobione = true; c.ef.push({ typ: 'przemiana' }); }
            else st.zrobione = false;
        },
        html(st) {
            const r = st.rodzaj;
            const zr = wartoscPrz(st.z, r === 'obetnij' || r === 'cudzyslow' ? r : '');
            const cel = st.zrobione ? wartoscPrz(st.na, r === 'dopisz' || r === 'cudzyslow' ? r : '') : '<span class="lk-smieci">?</span>';
            return `<div class="lk-prz lk-prz-${r}${st.zrobione ? ' lk-zrobione' : ''}"><div class="lk-prz-box lk-prz-z"><span class="lk-prz-typ">${esc(st.z.typ)}</span><span class="lk-prz-wart">${zr}</span></div><div class="lk-prz-strz">${st.rzut ? `<code class="lk-prz-rzut">${esc(st.rzut)}</code>` : ''}<span class="lk-prz-grot" aria-hidden="true">⟶</span></div><div class="lk-prz-box lk-prz-na"><span class="lk-prz-typ">${esc(st.na.typ)}</span><span class="lk-prz-wart">${cel}</span></div></div>`;
        },
        tytul: st => `${st.z.typ} → ${st.na.typ}`,
    },
    // Schemat blokowy: polecenia i pytania połączone strzałkami TAK/NIE. Pionek przechodzi drogą, którą wybrał
    // program (ślad zostaje), a pytanie świeci na zielono (true) albo na czerwono (false).
    schemat: {
        pola: ['bloki', 'strzalki', 'siatka'], ops: ['idz', 'ocen', 'ustaw', 'zaznacz', 'wyczysc'],
        init(d, R) {
            const st = { bloki: [], strzalki: [], siatka: [SCH.kol, SCH.wiersz], pionek: null, slad: [], oceny: {}, zazn: [] };
            if (d.siatka !== undefined) {
                if (Array.isArray(d.siatka) && d.siatka.length === 2 && d.siatka.every(v => typeof v === 'number' && v >= 40 && v <= 400)) st.siatka = d.siatka.slice();
                else R.blad('schemat: "siatka" to [szerokość kolumny, wysokość wiersza], np. [170, 62]');
            }
            if (!Array.isArray(d.bloki) || !d.bloki.length) R.blad('schemat: brak listy "bloki"');
            for (const b of Array.isArray(d.bloki) ? d.bloki : []) {
                if (!b || !/^[\w-]+$/.test(b.id || '')) { R.blad(`schemat: złe id bloku "${b && b.id}"`); continue; }
                if (st.bloki.some(x => x.id === b.id)) { R.blad(`schemat: powtórzone id bloku "${b.id}"`); continue; }
                for (const k of Object.keys(b)) if (!['id', 'tekst', 'rodzaj', 'x', 'y', '//'].includes(k)) R.blad(`schemat: blok "${b.id}" — nieznane pole "${k}"`);
                if (!(typeof b.x === 'number' && typeof b.y === 'number')) R.blad(`schemat: blok "${b.id}" — podaj liczby "x" (kolumna) i "y" (wiersz)`);
                if (b.rodzaj !== undefined && !RODZAJE_BLOKU.includes(b.rodzaj)) R.blad(`schemat: blok "${b.id}" — zły rodzaj "${b.rodzaj}" (${RODZAJE_BLOKU.join(', ')})`);
                st.bloki.push({ id: b.id, tekst: String(b.tekst == null ? '' : b.tekst), rodzaj: RODZAJE_BLOKU.includes(b.rodzaj) ? b.rodzaj : 'blok', x: +b.x || 0, y: +b.y || 0 });
            }
            for (const s of Array.isArray(d.strzalki) ? d.strzalki : []) {
                if (!s || !st.bloki.some(x => x.id === s.z) || !st.bloki.some(x => x.id === s.do)) { R.blad(`schemat: strzałka ${s && s.z} → ${s && s.do} — nie ma takiego bloku`); continue; }
                for (const k of Object.keys(s)) if (!['z', 'do', 'podpis', 'przez', 'prosto', '//'].includes(k)) R.blad(`schemat: strzałka ${s.z} → ${s.do} — nieznane pole "${k}"`);
                const przez = Array.isArray(s.przez) && s.przez.length && s.przez.every(p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number')) ? s.przez : null;
                if (s.przez !== undefined && !przez) R.blad(`schemat: strzałka ${s.z} → ${s.do} — "przez" to lista punktów [x, y]`);
                st.strzalki.push({ z: s.z, do: s.do, podpis: s.podpis == null ? '' : String(s.podpis), przez, prosto: !!s.prosto });
            }
            return st;
        },
        op(st, n, v, ops, c) {
            const jest = id => st.bloki.some(b => b.id === id);
            if (n === 'idz') {                               // pionek idzie do bloku: po strzałce z bieżącego bloku, a gdy jej nie ma — staje od razu
                if (!jest(v)) { c.R.blad(`schemat: nie ma bloku "${v}"`); return; }
                const k = st.pionek === null ? -1 : st.strzalki.findIndex(s => s.z === st.pionek && s.do === v);
                if (k >= 0 && !st.slad.includes(k)) st.slad.push(k);
                st.pionek = v;
                c.ef.push({ typ: 'schemat', do: v, krawedz: k >= 0 ? k : null });
            } else if (n === 'ocen') {                       // pytanie dostaje odpowiedź: true (zielone) albo false (czerwone)
                const wpisz = (id, w) => {
                    if (!jest(id)) { c.R.blad(`schemat: nie ma bloku "${id}"`); return; }
                    if (w === null) delete st.oceny[id];
                    else if (typeof w === 'boolean') { st.oceny[id] = w; c.ef.push({ typ: 'sch-blok', id }); }
                    else c.R.blad(`schemat: ocen "${id}" — true, false albo null`);
                };
                if (typeof v === 'boolean' || v === null) { if (st.pionek === null) c.R.blad('schemat: ocen bez pionka — najpierw "idz" albo podaj {"blok": true}'); else wpisz(st.pionek, v); }
                else if (v && typeof v === 'object') for (const [id, w] of Object.entries(v)) wpisz(id, w);
                else c.R.blad('schemat: ocen true/false albo {"blok": true/false}');
            } else if (n === 'ustaw') {
                if (!v || typeof v !== 'object') { c.R.blad('schemat: ustaw {"blok": "nowy tekst"}'); return; }
                for (const [id, t] of Object.entries(v)) {
                    const b = st.bloki.find(x => x.id === id);
                    if (!b) { c.R.blad(`schemat: nie ma bloku "${id}"`); continue; }
                    b.tekst = String(t);
                    c.ef.push({ typ: 'sch-blok', id });
                }
            } else if (n === 'zaznacz') {
                st.zazn = v === null ? [] : [].concat(v);
                for (const id of st.zazn) if (!jest(id)) c.R.blad(`schemat: nie ma bloku "${id}"`);
            } else { st.pionek = null; st.slad = []; st.oceny = {}; st.zazn = []; }   // wyczysc: nowe uruchomienie
        },
        html: st => schematHtml(st),
        tytul: () => 'Schemat',
    },
    // Kółko: n miejsc w kole; pionek idzie o k kroków (ujemne — w tył) i za ostatnim miejscem wraca na pierwsze.
    kolko: {
        pola: ['n', 'etykiety', 'numery', 'wskaznik', 'srodek', 'wzor'], ops: ['idz', 'ustaw', 'zaznacz', 'srodek'],
        init(d, R) {
            const okN = Number.isInteger(d.n) && d.n >= 2 && d.n <= 24;
            if (!okN) R.blad(`kolko: "n" (liczba miejsc) ${d.n} poza 2–24`);
            const st = { n: okN ? d.n : 12, wsk: null, suma: null, slad: null, zazn: [], srodek: '', wzor: d.wzor === true };
            st.et = Array.from({ length: st.n }, (_, i) => String(i));
            if (d.etykiety !== undefined) {
                if (Array.isArray(d.etykiety) && d.etykiety.length === st.n && d.etykiety.every(x => typeof x === 'string' || typeof x === 'number')) st.et = d.etykiety.map(String);
                else R.blad(`kolko: "etykiety" to lista ${st.n} krótkich napisów`);
                if (st.et.some(x => [...x].length > 4)) R.uwaga('kolko: etykiety dłuższe niż 4 znaki będą bardzo małe');
            }
            if (d.numery !== undefined && typeof d.numery !== 'boolean') R.blad('kolko: "numery" to true albo false');
            if (d.wzor !== undefined && typeof d.wzor !== 'boolean') R.blad('kolko: "wzor" to true albo false');
            st.numery = typeof d.numery === 'boolean' ? d.numery : d.etykiety !== undefined;
            if (d.wskaznik !== undefined && d.wskaznik !== null) {
                if (Number.isInteger(d.wskaznik)) { st.wsk = modN(d.wskaznik, st.n); st.suma = d.wskaznik; }
                else R.blad('kolko: "wskaznik" to numer miejsca (liczba całkowita)');
            }
            if (d.srodek !== undefined) ustawSrodekKolka(st, d.srodek, R);
            return st;
        },
        op(st, n, v, ops, c) {
            if (n === 'idz') {                               // pionek idzie o v kroków; suma kroków liczy się od zera
                if (!(Number.isInteger(v) && v !== 0)) { c.R.blad('kolko: idz o liczbę kroków (całkowitą, różną od 0; ujemna — w tył)'); return; }
                if (st.wsk === null) { c.R.blad('kolko: idz bez pionka — najpierw "ustaw" albo pole "wskaznik"'); return; }
                const z = st.wsk;
                st.wsk = modN(z + v, st.n);
                st.suma += v;
                st.slad = { z, k: v };
                c.ef.push({ typ: 'kolko', z, k: v });
            } else if (n === 'ustaw') {                      // pionek staje na miejscu v % n (bez jazdy); suma = v
                if (v === null) { st.wsk = st.suma = st.slad = null; return; }
                if (!Number.isInteger(v)) { c.R.blad('kolko: ustaw numer miejsca (liczba całkowita) albo null'); return; }
                st.wsk = modN(v, st.n);
                st.suma = v;
                st.slad = null;
                c.ef.push({ typ: 'kol-m', ktore: [st.wsk] });
            } else if (n === 'zaznacz') {
                const idx = v === null ? [] : [].concat(v);
                for (const i of idx) if (!(Number.isInteger(i) && i >= 0 && i < st.n)) { c.R.blad(`kolko: zaznacz ${i} poza 0–${st.n - 1}`); return; }
                st.zazn = idx;
                if (idx.length) c.ef.push({ typ: 'kol-m', ktore: idx });
            } else { ustawSrodekKolka(st, v, c.R); c.ef.push({ typ: 'kol-srodek' }); }
        },
        html: st => kolkoHtml(st),
        tytul: () => '',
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
        this.ostatni = null;   // element ostatnio zmieniony — po przeskoku panel pokazuje właśnie jego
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
        if (!e.stan.ukryty) this.ostatni = e;
        if (live) Panel.odswiez(this, e, ef);
    }
}
const RAPORT_CICHY = { blad: m => ostrzez(m), uwaga: () => {} };

/* ───────────────────────── panel symulacji ───────────────────────── */
function animuj(e, klasa) { if (!e || malyRuch()) return; e.classList.remove(klasa); void e.offsetWidth; e.classList.add(klasa); }
// Szeroki ekran: scena stoi na stałe przy prawej krawędzi (strona zwęża się obok niej, nic nie zasłania),
// a gdy lektor nic nie pokazuje — jest tam plan lekcji. Wąski ekran: scena wysuwa się nad paskiem tylko na czas pokazu.
const DOK = window.matchMedia ? window.matchMedia('(min-width: 1000px)') : null;
const dok = () => !!(DOK && DOK.matches);
const Panel = {
    el: null, tresc: null, tytulEl: null, scena: null, timery: new Set(),
    init() {
        if (this.el) return;
        this.el = el('div', 'lk-panel lk-ui');
        this.el.hidden = true;
        this.el.setAttribute('role', 'region');
        this.el.setAttribute('aria-label', 'Pokaz nauczyciela');
        this.el.innerHTML = '<div class="lk-panel-gora"><span class="lk-panel-ikona" aria-hidden="true">✦</span><span class="lk-panel-tytul"></span><button type="button" class="lk-panel-zwin" title="Zwiń / rozwiń pokaz" aria-label="Zwiń lub rozwiń pokaz">▾</button></div><div class="lk-panel-tresc"></div>';
        this.tytulEl = this.el.querySelector('.lk-panel-tytul');
        this.tresc = this.el.querySelector('.lk-panel-tresc');
        this.el.querySelector('.lk-panel-gora').addEventListener('click', () => { if (dok()) return; this.el.classList.toggle('lk-zwiniety'); rysuj(true); });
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
        this.tytulEl.textContent = sc.def.tytul || 'Pokaz';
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
        if (sc.ostatni) this.doWidoku(sc.ostatni);
        if (nowa) animuj(dok() ? this.tresc : this.el, 'lk-wjazd');
    },
    // brak pokazu: na szerokim ekranie plan lekcji, na wąskim panel znika
    ukryj() {
        if (!this.el) return;
        this.stop();
        const bylaScena = !!this.scena;
        this.scena = null;
        if (dok() && P.dane) { this.plan(); if (bylaScena) animuj(this.tresc, 'lk-wjazd'); }
        else this.el.hidden = true;
    },
    zamknij() { if (!this.el) return; this.stop(); this.scena = null; this.el.hidden = true; },
    plan() {
        this.el.hidden = false;
        this.el.classList.remove('lk-szeroki', 'lk-zwiniety');
        this.tytulEl.textContent = 'Plan lekcji';
        this.tresc.className = 'lk-panel-tresc lk-plan';
        const { s } = czasy();
        const rozdz = P.os.map((u, k) => (u.rozdzial !== undefined ? { k, t: u.rozdzial, s: s[k] } : null)).filter(Boolean);
        this.tresc.innerHTML = `<div class="lk-plan-info"><div class="lk-plan-lekcja">${esc((P.wpis && P.wpis.tytul) || '')}</div><div class="lk-plan-opis">Tutaj pojawiają się animacje: kod krok po kroku, pamięć komputera, obliczenia. Kliknij rozdział, żeby do niego przeskoczyć.</div></div><ol class="lk-plan-lista">${rozdz.map((r, i) => `<li><button type="button" class="lk-plan-poz${r.t === P.rozdzial ? ' lk-akt' : ''}" data-k="${r.k}"><span class="lk-plan-nr">${i + 1}</span><span class="lk-plan-t">${esc(r.t)}</span><span class="lk-plan-czas">${zegar(r.s)}</span></button></li>`).join('')}</ol>`;
        this.tresc.querySelectorAll('.lk-plan-poz').forEach(b => b.addEventListener('click', () => przejdzDo(+b.dataset.k, 0, P.stan === 'gra' || P.stan === 'czeka')));
    },
    odswiezPlan() {
        if (!this.el || this.el.hidden || this.scena) return;
        this.tresc.querySelectorAll('.lk-plan-poz').forEach(b => b.classList.toggle('lk-akt', b.querySelector('.lk-plan-t').textContent === P.rozdzial));
    },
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
    // Wąski ekran: panel ma najwyżej 42vh (na telefonie ok. 300 px treści), a scena kod + pamięć + ekran bywa wyższa.
    // Gdy zmieniona część elementu (kod: aktywna linia, ekran: ostatni wiersz, inne: cały element) jest poza panelem,
    // przewiń go do niej — razem z drugim końcem przelotu albo z aktywną linią kodu, jeśli obie się mieszczą.
    // Gdy wszystko widać (albo cała scena się mieści), panel stoi. Zwraca przesunięcie w px.
    doWidoku(e, inne) {
        const box = this.tresc, w = e && this.dom(e);
        if (!box || !w || w.hidden || box.scrollHeight <= box.clientHeight + 1) return 0;
        const g = box.getBoundingClientRect().top + 8, wys = box.clientHeight - 16;
        const cel = (e.def.typ === 'kod' && (w.querySelector('.lk-kl.lk-akt') || w.querySelector('.lk-kl.lk-zazn'))) || w;
        let { top, bottom } = cel.getBoundingClientRect();
        if (bottom - top > wys) { if (w.querySelector('.lk-konsola')) top = bottom - wys; else bottom = top + wys; }
        if (top >= g - 1 && bottom <= g + wys + 1) return 0;
        const dr = inne || box.querySelector('.lk-kl.lk-akt');
        if (dr && !w.contains(dr)) {
            const r = dr.getBoundingClientRect(), t = Math.min(top, r.top), d = Math.max(bottom, r.bottom);
            if (d - t <= wys) { top = t; bottom = d; }
        }
        const przed = box.scrollTop;
        if (top < g) box.scrollTop -= g - top;
        else if (bottom > g + wys) box.scrollTop += bottom - (g + wys);
        return box.scrollTop - przed;
    },
    odswiez(sc, e, ef) {
        if (this.scena !== sc || !this.el || this.el.hidden) return;
        const w = this.dom(e);
        if (!w) return;
        const przed = ef.some(x => x.typ === 'flip') ? this.pozycje(w) : null;
        const pisz = ef.find(x => x.typ === 'pisz');
        if (pisz && pisz.z && !malyRuch()) this.lotTekstu(w, e, pisz);
        else if (pisz && !malyRuch()) this.pisz(e, pisz.ile);
        else this.renderuj(e);
        // przewiń panel przed przelotami (liczą się od zmierzonych prostokątów); FLIP mierzył położenia przed przewinięciem
        const lot = ef.find(x => x.typ === 'lot');
        const d = this.doWidoku(e, lot ? this.tresc.querySelector(`.lk-el[data-id="${CSS.escape(lot.el)}"] .lk-zm[data-nazwa="${CSS.escape(lot.nazwa)}"]`) : null);
        if (przed && d) przed.forEach((r, k) => przed.set(k, { left: r.left, top: r.top - d }));
        if (przed) this.flip(w, przed);
        for (const x of ef) {
            if (x.typ === 'kopia') this.kopia(w, x);
            else if (x.typ === 'licznik') this.licznik(w, e, x);
            else if (x.typ === 'bity') { x.zmienione.forEach(i => animuj(w.querySelector(`.lk-bit[data-i="${i}"]`), 'lk-bit-flip')); animuj(w.querySelector('.lk-licz-przep'), 'lk-trzes'); }
            else if (x.typ === 'lampa') x.ktore.forEach(i => animuj(w.querySelector(`.lk-lampa[data-i="${i}"]`), x.nowe ? 'lk-pojaw' : 'lk-zapal'));
            else if (x.typ === 'prosta') this.prosta(w, e, x);
            else if (x.typ === 'przemiana') this.przemiana(w, e);
            else if (x.typ === 'dopisz') [...w.querySelectorAll('.lk-zn')].slice(x.od).forEach((z, j) => { z.style.animationDelay = (j * 70) + 'ms'; animuj(z, 'lk-pojaw'); });
            else if (x.typ === 'schemat') this.schemat(w, x);
            else if (x.typ === 'sch-blok') animuj(w.querySelector(`.lk-sch-blok[data-b="${CSS.escape(x.id)}"]`), 'lk-zapal');
            else if (x.typ === 'kolko') this.kolko(w, e, x);
            else if (x.typ === 'kol-m') x.ktore.forEach(i => animuj(w.querySelector(`.lk-kol-m[data-i="${i}"]`), 'lk-zapal'));
            else if (x.typ === 'kol-srodek') animuj(w.querySelector('.lk-kol-srodek'), 'lk-pojaw');
        }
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
    // FLIP: elementy z data-k zapamiętują położenie przed zmianą i płyną na nowe miejsce (np. kropki do grup)
    pozycje(w) { const m = new Map(); w.querySelectorAll('[data-k]').forEach(n => m.set(n.dataset.k, n.getBoundingClientRect())); return m; },
    flip(w, przed) {
        if (malyRuch()) return;
        let j = 0;
        w.querySelectorAll('[data-k]').forEach(n => {
            const p = przed.get(n.dataset.k), r = n.getBoundingClientRect();
            if (!p) { animuj(n, 'lk-pojaw'); return; }
            const dx = p.left - r.left, dy = p.top - r.top;
            if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
            n.style.transition = 'none';
            n.style.transform = `translate(${dx}px, ${dy}px)`;
            void n.offsetWidth;
            n.style.transition = `transform .65s cubic-bezier(.3,.7,.3,1) ${Math.min(j++, 30) * 22}ms`;
            n.style.transform = '';
        });
    },
    // żeton z tekstem przelatuje z jednego miejsca w drugie, potem „potem()”
    przelec(a, b, html, potem) {
        const lot = el('div', 'lk-lot lk-ui', html);
        lot.style.left = a.left + 'px';
        lot.style.top = a.top + 'px';
        document.body.appendChild(lot);
        const lw = lot.offsetWidth, lh = lot.offsetHeight;
        requestAnimationFrame(() => { lot.style.transform = `translate(${b.left + b.width / 2 - a.left - lw / 2}px, ${b.top + b.height / 2 - a.top - lh / 2}px)`; });
        this.timer(() => { lot.remove(); potem(); }, 650);
    },
    // cout: wypisywany tekst przylatuje z linii kodu na ekran, potem się pisze
    lotTekstu(w, e, x) {
        const [eid, nazwa] = x.z.split('.'), zr = this.tresc.querySelector(`.lk-el[data-id="${CSS.escape(eid)}"]`);
        this.renderuj(e, x.ile);
        const kursor = w.querySelector('.lk-kursor');
        const zrEl = zr && (nazwa !== undefined ? zr.querySelector(`.lk-zm[data-nazwa="${CSS.escape(nazwa)}"] .lk-zm-wart`)
            : zr.querySelector('.lk-m') || zr.querySelector('.lk-kl.lk-akt .lk-kt') || zr.querySelector('.lk-el-cialo'));
        if (!zrEl || !kursor) { this.pisz(e, x.ile); return; }
        this.doWidoku(e, zrEl);
        const t = x.tekst.length > 28 ? x.tekst.slice(0, 27) + '…' : x.tekst;
        this.przelec(zrEl.getBoundingClientRect(), kursor.getBoundingClientRect(), esc(t).replace(/\n/g, '↵'), () => this.pisz(e, x.ile));
    },
    kopia(w, x) {
        const zr = w.querySelector(`.lk-zm[data-nazwa="${CSS.escape(x.z)}"] .lk-zm-wart`), cel = w.querySelector(`.lk-zm[data-nazwa="${CSS.escape(x.na)}"]`);
        const celW = cel && cel.querySelector('.lk-zm-wart');
        if (!zr || !celW || malyRuch()) { animuj(cel, 'lk-blysk'); return; }
        celW.style.visibility = 'hidden';
        this.przelec(zr.getBoundingClientRect(), celW.getBoundingClientRect(), esc(zr.firstElementChild ? zr.firstElementChild.textContent : zr.textContent), () => { celW.style.visibility = ''; animuj(cel, 'lk-blysk'); });
    },
    // licznik: kółka cyfr toczą się od starej wartości do nowej (przez 9 → 0, gdy liczba rośnie)
    licznik(w, e, x) {
        if (malyRuch()) return;
        const st = e.stan, stare = String(x.przed).padStart(st.cyfry, '0'), nowe = String(st.v).padStart(st.cyfry, '0');
        w.querySelectorAll('.lk-cyf-pas').forEach(p => {
            const i = +p.dataset.i, a = +stare[i], b = +nowe[i];
            if (a === b) return;
            let od = a, doo = b;
            if (x.kierunek > 0 && b < a) doo = b + 10;
            if (x.kierunek < 0 && b > a) od = a + 10;
            p.style.transition = 'none';
            p.style.setProperty('--d', od);
            void p.offsetWidth;
            p.style.transition = `transform .9s cubic-bezier(.3,.7,.3,1) ${(st.cyfry - 1 - i) * 90}ms`;
            p.style.setProperty('--d', doo);
            if (doo !== b) this.timer(() => { p.style.transition = 'none'; p.style.setProperty('--d', b); void p.offsetWidth; p.style.transition = ''; }, 1300);
        });
        animuj(w.querySelector('.lk-licz-przep'), 'lk-trzes');
    },
    prosta(w, e, x) {
        const p = w.querySelector(`.lk-pr-pkt[data-n="${CSS.escape(x.nazwa)}"]`);
        if (!p || malyRuch()) return;
        if (x.przed === null) { animuj(p, 'lk-pojaw'); return; }
        const st = e.stan, f = v => ogranicz((v - st.od) / (st.do - st.od), 0, 1), cel = st.punkty.find(q => q.nazwa === x.nazwa);
        p.style.transition = 'none';
        p.style.setProperty('--f', f(x.przed));
        void p.offsetWidth;
        p.style.transition = '';
        p.style.setProperty('--f', f(cel.wartosc));
    },
    // przemiana: część, która znika, odpada; reszta przelatuje do nowego pudełka; tam pojawia się wynik
    przemiana(w, e) {
        const st = e.stan, prz = w.querySelector('.lk-prz');
        if (!prz || malyRuch()) return;
        const zWart = prz.querySelector('.lk-prz-z .lk-prz-wart'), naWart = prz.querySelector('.lk-prz-na .lk-prz-wart');
        prz.classList.remove('lk-zrobione');
        naWart.style.visibility = 'hidden';
        if (st.rodzaj === 'obetnij') prz.querySelectorAll('.lk-prz-z .lk-prz-ulamek').forEach(x => animuj(x, 'lk-odpada'));
        if (st.rodzaj === 'cudzyslow') prz.querySelectorAll('.lk-prz-z .lk-prz-cudz').forEach(x => animuj(x, 'lk-odpada'));
        const zr = (st.rodzaj === 'obetnij' && prz.querySelector('.lk-prz-z .lk-prz-cala')) || zWart;
        const tekst = st.rodzaj === 'cudzyslow' && /string/.test(st.z.typ) ? st.z.wartosc : zr.textContent;
        this.timer(() => this.przelec(zr.getBoundingClientRect(), naWart.getBoundingClientRect(), esc(tekst), () => {
            prz.classList.add('lk-zrobione');
            naWart.style.visibility = '';
            animuj(naWart, st.rodzaj === 'odwroc' ? 'lk-obrot' : 'lk-pojaw');
            naWart.querySelectorAll('.lk-prz-dopis, .lk-prz-cudz').forEach(x => animuj(x, 'lk-dopis'));
        }), st.rodzaj === 'obetnij' || st.rodzaj === 'cudzyslow' ? 450 : 50);
    },
    // schemat: pionek jedzie po strzałce do nowego bloku, a za nim rysuje się ślad; blok zapala się, gdy pionek dojedzie
    schemat(w, x) {
        const svg = w.querySelector('.lk-schemat svg'), cel = svg && svg.querySelector(`.lk-sch-blok[data-b="${CSS.escape(x.do)}"]`);
        if (!cel || malyRuch()) return;
        const grupa = x.krawedz === null ? null : svg.querySelector(`.lk-sch-str[data-s="${x.krawedz}"]`), sl = grupa && grupa.querySelector('.lk-sch-sl');
        if (!sl || typeof sl.getTotalLength !== 'function') { animuj(cel, 'lk-zapal'); return; }
        const L = sl.getTotalLength(), T = Math.min(900, 420 + L * 1.4), t0 = performance.now();
        cel.classList.remove('lk-sch-akt');
        grupa.classList.remove('lk-sch-slad');
        sl.style.strokeDasharray = `${L} ${L}`;
        sl.style.strokeDashoffset = L;
        const pion = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        pion.setAttribute('class', 'lk-sch-pionek');
        pion.setAttribute('r', '6.5');
        const p0 = sl.getPointAtLength(0);
        pion.setAttribute('cx', p0.x);
        pion.setAttribute('cy', p0.y);
        svg.appendChild(pion);
        const klatka = () => {
            if (!pion.isConnected) return;
            const f = Math.min(1, (performance.now() - t0) / T), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(2 - 2 * f, 2) / 2, p = sl.getPointAtLength(e * L);
            pion.setAttribute('cx', p.x);
            pion.setAttribute('cy', p.y);
            sl.style.strokeDashoffset = L * (1 - e);
            if (f < 1) requestAnimationFrame(klatka);
        };
        requestAnimationFrame(klatka);
        this.timer(() => {
            pion.remove();
            sl.style.strokeDasharray = sl.style.strokeDashoffset = '';
            grupa.classList.add('lk-sch-slad');
            cel.classList.add('lk-sch-akt');
            animuj(cel, 'lk-zapal');
        }, T + 20);
    },
    // kółko: pionek jedzie po wewnętrznym torze o k kroków (przy wielkim k — dwa okrążenia i reszta), mijane miejsca
    // błyskają, za pionkiem rośnie ślad; na końcu miejsce docelowe się zapala i pojawia się rachunek pod kołem
    kolko(w, e, x) {
        const svg = w.querySelector('.lk-kolko svg'), pion = svg && svg.querySelector('.lk-kol-pionek');
        if (!pion || malyRuch()) return;
        const st = e.stan, n = st.n, { ri, kat, pt } = kolkoUklad(n), kier = Math.sign(x.k), a = Math.abs(x.k);
        const kroki = a <= 2 * n ? a : 2 * n + a % n, T = Math.min(1600, 350 + 90 * kroki), t0 = performance.now(), a0 = kat(x.z);
        const cel = svg.querySelector(`.lk-kol-m[data-i="${st.wsk}"]`), slad = svg.querySelector('.lk-kol-slad'), okr = svg.querySelector('.lk-kol-okr'), wzor = w.querySelector('.lk-kol-wzor');
        if (cel) cel.classList.remove('lk-kol-akt');
        if (slad) slad.setAttribute('d', '');
        if (okr) okr.style.display = 'none';
        if (wzor) wzor.style.visibility = 'hidden';
        const [sx, sy] = pt(a0, ri);
        pion.setAttribute('cx', sx);
        pion.setAttribute('cy', sy);
        let mija = -1;
        const klatka = () => {
            if (!pion.isConnected) return;
            const f = Math.min(1, (performance.now() - t0) / T), g = f < 0.5 ? 2 * f * f : 1 - Math.pow(2 - 2 * f, 2) / 2, u = g * kroki;
            const [px, py] = pt(a0 + kier * 2 * Math.PI * u / n, ri);
            pion.setAttribute('cx', px);
            pion.setAttribute('cy', py);
            if (slad) slad.setAttribute('d', lukKolka(ri, a0, a0 + kier * 2 * Math.PI * (u % n) / n));   // bieżące okrążenie
            if (okr) okr.style.display = u >= n ? '' : 'none';                                          // pełne okrążenia — blade koło
            const krok = Math.round(u);
            if (krok !== mija) {
                mija = krok;
                svg.querySelectorAll('.lk-kol-mija').forEach(m => m.classList.remove('lk-kol-mija'));
                const m = krok > 0 && f < 1 && svg.querySelector(`.lk-kol-m[data-i="${modN(x.z + kier * krok, n)}"]`);
                if (m) m.classList.add('lk-kol-mija');
            }
            if (f < 1) requestAnimationFrame(klatka);
        };
        requestAnimationFrame(klatka);
        this.timer(() => {
            if (!pion.isConnected) return;               // w międzyczasie nowa operacja narysowała kółko od nowa
            this.renderuj(e);
            animuj(w.querySelector(`.lk-kol-m[data-i="${st.wsk}"]`), 'lk-zapal');
            animuj(w.querySelector('.lk-kol-wzor'), 'lk-pojaw');
        }, T + 20);
    },
    pisz(e, ile) {
        const czas = Math.min(1500, 45 * ile), co = 30, kroki = Math.max(1, Math.round(czas / co));
        let k = 0;
        this.renderuj(e, ile);
        const tik = () => { k++; this.renderuj(e, Math.round(ile * (1 - k / kroki))); this.doWidoku(e); if (k < kroki) this.timer(tik, co); };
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
    predkosc: 1, wps: TEMPO_MOWY, narzut: NARZUT_MOWY, kal: null, zmierzone: [], cache: null,
    // granice: zdarzenia głosu o kolejnych słowach — 0 nie wiadomo, 1 idą z dźwiękiem (im ufamy), −1 przychodzą paczkami / nie w porę
    glos: null, granice: 0, podejrzane: 0, ut: null, odblokowane: false,
    // nagrania lektora (lektor/nagraj.js): numer zdania na osi → { blok: {plik, d, url}, i — miejsce w bloku,
    // od, do — granice zdania w sekundach bloku, s: [[miejsce w tekście, sekunda bloku], …] — początki słów };
    // teksty: mowa pytania → { plik, d, url }; audioZrodlo: adres bloku, który siedzi w elemencie <audio>
    nagrania: null, teksty: null, nagraniaUrl: null, audio: null, audioZrodlo: null, audioOdblokowane: false, wstrzymane: null,
    // audioMaGrac: odtwarzacz chce, żeby nagranie grało — pauza, której sam nie zrobił, przyszła z zewnątrz (słuchawki,
    // klawisze multimediów, sterowanie przeglądarki albo systemu, telefon); ms: co ostatnio dostała Media Session
    audioMaGrac: false, ms: null,
    poZdaniu: -1,            // numer zdania, które już wybrzmiało (trwa przerwa przed następnym — głos przeglądarki)
    podsw: [], przew: null, otwarte: new Map(), przewiniete: new Map(), biezaca: null, widoczna: null, rozdzial: '',
    napisy: false,           // napisy mowy na pasku — domyślnie wyłączone
};
const UI = {};
const zapamietane = {
    czytaj(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    zapisz(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* tryb prywatny — trudno */ } },
};
const G = () => (P.manifest && P.manifest.glos) || {};
const ctxCelu = R => ({ sekcja: P.sekcja || document.body, raport: R || RAPORT_CICHY });
const tempoMowy = u => ogranicz((+G().tempo || 1) * ((u && u.tempo) || 1) * P.predkosc, 0.3, 3);
// nagranie zdania k osi czasu (głos z ElevenLabs) — albo null: wtedy mówi synteza przeglądarki
const nagranie = k => (P.nagrania && P.nagrania.get(k)) || null;
// blok nagrania gra jednym tempem — „tempo” kroku działa tylko na głos przeglądarki
const tempoNagrania = () => ogranicz(P.predkosc, 0.5, 2);
// sekunda bloku, w której lektor zaczyna słowo stojące w miejscu off zdania (albo koniec zdania)
function momentWNagraniu(n, off) {
    for (const [ci, t] of n.s || []) if (ci >= off) return t;
    return n.do;
}

function dlugosc(k) {
    const u = P.os[k];
    if (!u) return 0;
    if (u.typ === 'zdanie') {
        const n = nagranie(k);
        if (n) return (n.do - n.od) / tempoNagrania();
        const r = tempoMowy(u), m = P.zmierzone[k];
        return m ? m.d * m.r / r : (P.narzut + u.waga / P.wps) / r + PRZERWA;
    }
    return u.typ === 'cisza' ? u.sek / P.predkosc : 0;
}
// Tempo głosu: wypowiedź trwa ≈ a + W / v (W — „znaki mowy” zdania, v — ile ich lektor mówi na sekundę przy 1×,
// a — cisza na początku i na końcu). Prostą dopasowujemy do ostatnich zdań (nowsze ważą więcej) i pamiętamy
// osobno dla każdego głosu, więc kolejna lekcja startuje już z dobrym tempem.
const tempaGlosow = {
    wszystkie() { try { const m = JSON.parse(zapamietane.czytaj('lektor-tempo') || '{}'); return m && typeof m === 'object' ? m : {}; } catch (e) { return {}; } },
    czytaj(glos) { const x = glos ? this.wszystkie()[glos.name] : null; return x && x.v >= 6 && x.v <= 40 && x.a >= 0 && x.a <= 1.5 ? x : null; },
    zapisz(glos) { if (!glos) return; const m = this.wszystkie(); m[glos.name] = { v: Math.round(P.wps * 100) / 100, a: Math.round(P.narzut * 100) / 100 }; zapamietane.zapisz('lektor-tempo', JSON.stringify(m)); },
};
function ustawTempoGlosu(glos) {
    const zap = tempaGlosow.czytaj(glos);
    P.wps = zap ? zap.v : TEMPO_MOWY;
    P.narzut = zap ? zap.a : NARZUT_MOWY;
    // założenie = dwa punkty na prostej; zapamiętane tempo waży więcej niż domyślne, ale pomiary szybko je przeważają
    P.kal = { s0: 0, s1: 0, s2: 0, sd: 0, swd: 0, zal: { v: P.wps, a: P.narzut, w: zap ? 1 : 0.4 } };
}
// początek zegara zdania: tyle mija od „start” do pierwszego słowa (część narzutu)
const wyprzedzenie = u => Math.min(0.2, P.narzut * 0.25) / tempoMowy(u);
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
    const dn = d * r;                                        // czas przy 1×
    if (u.waga >= 8 && dn > 0.3 && u.waga / dn > 4 && u.waga / dn < 60) {
        if (!P.kal) ustawTempoGlosu(P.glos);
        const kal = P.kal, s = { s0: 0, s1: 0, s2: 0, sd: 0, swd: 0 };
        const dodaj = (o, W, t, w) => { o.s0 += w; o.s1 += w * W; o.s2 += w * W * W; o.sd += w * t; o.swd += w * W * t; };
        for (const x of Object.keys(s)) kal[x] *= 0.85;      // nowsze zdania ważą więcej
        dodaj(kal, u.waga, dn, 1);
        for (const x of Object.keys(s)) s[x] = kal[x];
        for (const W of [30, 90]) dodaj(s, W, kal.zal.a + W / kal.zal.v, kal.zal.w);
        const mian = s.s0 * s.s2 - s.s1 * s.s1;
        if (mian > 1e-6) {
            const b = ogranicz((s.s0 * s.swd - s.s1 * s.sd) / mian, 1 / 40, 1 / 6);
            P.wps = 1 / b;
            P.narzut = ogranicz((s.sd - b * s.s1) / s.s0, 0, 1.5);
            tempaGlosow.zapisz(P.glos);
        }
    }
    P.cache = null;
}
function timer(fn, ms) { const id = setTimeout(fn, Math.max(0, ms)); P.timery.push(id); return id; }
// unieważnij wszystko, co gra: mowę, timery i spóźnione zdarzenia
function ucisz() {
    P.gen++;
    P.utId++;
    P.timery.forEach(clearTimeout);
    P.timery = [];
    P.wstrzymane = null;
    P.poZdaniu = -1;
    zatrzymajAudio();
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
    P.poZdaniu = -1;
    wykonaj(g);
}
function mowZdanie(u, g) {
    const k = P.i, est = dlugosc(k);
    pokazNapis(u.html);
    const odpalone = new Set();
    const odpal = j => { if (g !== P.gen || odpalone.has(j)) return; odpalone.add(j); P.odpalone++; zastosuj(u.akcje[j].akcja, true); };
    u.akcje.forEach((a, j) => { if (a.offMowy <= 0) odpal(j); });
    pobierzNaprzod(k + 1);
    const glosem = () => mowGlosem(u, g, k, est, odpal, odpalone);
    const n = nagranie(k);
    if (n) mowNagraniem(u, g, n, odpal, odpalone, glosem);
    else glosem();
}
// Nagranie (lektor/nagraj.js): zdanie to odcinek [od, do] bloku, a blok gra jednym ciągiem — na granicy zdań
// odtwarzacz przesuwa tylko oś czasu, dźwięk biegnie dalej, więc między zdaniami nie ma przerw, szumu ani skoków
// barwy głosu. Nagranie staje dopiero przed ciszą, zatrzymaniem, pytaniem albo zdaniem z innego bloku — w połowie
// naturalnej przerwy między zdaniami, gdzie nic nie słychać — i potem gra dalej z tego miejsca. Zegarem jest samo
// nagranie, a moment każdej akcji znamy co do słowa. Gdy nagranie nie zagra, zdanie mówi głos przeglądarki.
function mowNagraniem(u, g, n, odpal, odpalone, zapasowo) {
    const k = P.i, id = ++P.utId, a = audio(), url = n.blok.url;
    const momenty = u.akcje.map(x => momentWNagraniu(n, x.offMowy));
    let r = tempoNagrania(), tyk = 0, dokladnie = 0, gotowe = false, ruszylo = false, skonczone = false, proby = 0;
    const zegarZDzwieku = () => { P.offset = 0; P.start = teraz() - Math.max(0, a.currentTime - n.od) / r; };
    const stopTimery = () => { clearInterval(tyk); clearTimeout(dokladnie); dokladnie = 0; };
    const koniec = () => {
        if (id !== P.utId || skonczone) return;
        skonczone = true;
        stopTimery();
        if (P.wstrzymane && P.wstrzymane.id === id) P.wstrzymane = null;
        u.akcje.forEach((_, j) => odpal(j));
        // dźwięk biegnie dalej tylko wtedy, gdy po akcjach przychodzi następne zdanie tego samego bloku
        let k2 = k + 1;
        while (k2 < P.os.length && P.os[k2].typ === 'akcja') k2++;
        const n2 = nagranie(k2);
        if (P.stan !== 'gra' || !n2 || n2.blok !== n.blok || n2.i !== n.i + 1 || a.ended) zatrzymajAudio();
        if (P.stan !== 'gra') {                      // zdanie skończyło się tuż po pauzie: po wznowieniu mówi już następne
            P.i = k + 1;
            P.offset = 0;
            P.start = 0;
            P.odpalone = 0;
            odswiezPasek();
            return;
        }
        nastepna(g);
    };
    const sprawdz = () => {
        if (id !== P.utId || skonczone) return;
        if (a.ended || a.currentTime >= n.do) { koniec(); return; }
        if (ruszylo && a.paused && P.audioMaGrac) { audioStanelo(); return; }   // dźwięk stanął bez zdarzenia „pause”
        if (ruszylo && !a.paused) {
            zegarZDzwieku();                         // pasek postępu idzie za dźwiękiem
            // granica tuż-tuż: koniec z osobnego timera, a nie z następnego sprawdzenia (do 30 ms później) — pauza na
            // stopie ma wypaść w ciszy między zdaniami, zanim ruszy następne słowo. Celujemy 20 ms przed granicą,
            // bo timer bywa spóźniony, gdy strona rysuje animacje; granica leży w środku ciszy, więc to wciąż cisza
            const zostalo = (n.do - a.currentTime) / r;
            if (!dokladnie && zostalo < 0.07) dokladnie = timer(koniec, (zostalo - KONIEC_PRZED_GRANICA) * 1000);
        }
        const t = a.currentTime + WYPRZEDZENIE_NAGRAN * r;
        momenty.forEach((m, j) => { if (!odpalone.has(j) && t >= m) odpal(j); });
    };
    const nieGra = e => {
        if (id !== P.utId || skonczone || (e && e.name === 'AbortError')) return;   // AbortError: play() przerwała pauza
        if (e && e.name === 'NotAllowedError') { pauza(); pokazNapis('Kliknij ▶, żeby lektor zaczął mówić.', true); return; }
        ostrzez('nagranie nie gra — to zdanie powie głos przeglądarki:', n.blok.plik, (e && e.message) || '');
        skonczone = true;
        stopTimery();
        P.wstrzymane = null;
        P.audioZrodlo = null;
        zatrzymajAudio();
        zapasowo();
    };
    const zagraj = () => {                           // gra od miejsca, w którym stoi nagranie
        r = tempoNagrania();                         // prędkość mogła się zmienić w czasie pauzy
        a.defaultPlaybackRate = r;
        if (a.playbackRate !== r) a.playbackRate = r;
        stopTimery();
        tyk = setInterval(sprawdz, 30);
        P.timery.push(tyk);                          // ucisz() czyści też interwały
        P.audioMaGrac = true;
        if (!a.paused) { ruszylo = true; zegarZDzwieku(); return; }   // blok gra dalej — nic nie trzeba ruszać
        ruszylo = false;
        const p = a.play();
        if (p && p.catch) p.catch(nieGra);
        const nr = ++proby;
        timer(() => { if (id === P.utId && !skonczone && nr === proby && !ruszylo && P.stan === 'gra') nieGra(new Error('nie ruszyło w 8 s')); }, 8000);
    };
    const naMiejscu = () => {                        // nagranie stoi na początku zdania (albo już w nim gra)
        gotowe = true;
        if (P.stan === 'gra') zagraj();
        else zatrzymajAudio();
    };
    a.onplaying = () => { if (id !== P.utId) return; ruszylo = true; zegarZDzwieku(); };
    a.onended = () => { if (id === P.utId) koniec(); };
    a.onerror = () => { if (id === P.utId) nieGra(new Error('błąd odtwarzania ' + (a.error ? a.error.code : ''))); };
    P.wstrzymane = {
        id, gen: g,
        wstrzymaj() {                                // pauza: nagranie staje w miejscu, strona zostaje taka, jaka jest
            if (id !== P.utId || skonczone) return false;
            stopTimery();
            zatrzymajAudio();
            P.offset = gotowe ? ogranicz((a.currentTime - n.od) / r, 0, dlugosc(k)) : 0;
            P.start = 0;
            return true;
        },
        wznow() {                                    // false: tego nagrania już nie wznowimy — zdanie trzeba zacząć od nowa
            if (id !== P.utId || skonczone) return false;
            if (!gotowe) return true;                // jeszcze się wczytuje — zagra zaraz po wczytaniu
            if (a.ended || a.currentTime >= n.do) koniec();       // pauza trafiła w sam koniec zdania
            else zagraj();
            return true;
        },
        tempo() {                                    // nowa prędkość od razu, bez zatrzymywania dźwięku
            if (id !== P.utId || skonczone) return false;
            if (!gotowe) return true;                // zagraj() i tak weźmie bieżącą prędkość
            if (P.stan !== 'gra') {                  // pauza: to samo miejsce na osi czasu przy nowej prędkości
                P.offset = ogranicz((a.currentTime - n.od) / tempoNagrania(), 0, dlugosc(k));
                return true;
            }
            r = tempoNagrania();
            a.defaultPlaybackRate = r;
            if (a.playbackRate !== r) a.playbackRate = r;
            clearTimeout(dokladnie);                 // koniec zdania policzy się od nowa przy nowej prędkości
            dokladnie = 0;
            if (ruszylo && !a.paused) zegarZDzwieku();
            return true;
        },
    };
    if (P.audioZrodlo === url && !a.paused && !a.ended && a.currentTime > n.od - 1) naMiejscu();   // blok gra dalej
    else if (P.audioZrodlo === url && a.readyState >= 1 && !a.error) {   // blok już jest w elemencie: najwyżej przewijamy
        if (a.ended || Math.abs(a.currentTime - n.od) > BLISKO_NAGRANIA) a.currentTime = n.od;
        naMiejscu();
    } else {
        P.audioZrodlo = null;
        plikNagrania(url).then(blob => {
            if (id !== P.utId || skonczone) return;
            a.onloadedmetadata = () => {
                if (id !== P.utId || skonczone) return;
                a.onloadedmetadata = null;
                a.currentTime = n.od;
                naMiejscu();
            };
            a.src = blob;
            P.audioZrodlo = url;
        }, nieGra);
        timer(() => { if (id === P.utId && !gotowe && !skonczone && P.stan === 'gra') nieGra(new Error('nie wczytało się w 30 s')); }, 30000);
    }
}
// Synteza mowy przeglądarki (a bez polskiego głosu — same napisy) z zegarem zdania.
function mowGlosem(u, g, k, est, odpal, odpalone) {
    // Zegar zdania: w którym miejscu zdania jest lektor (w „znakach mowy”). Rusza z mową i idzie zmierzonym tempem głosu;
    // zdarzenia o słowach — jeśli głos je wysyła i idą z dźwiękiem — przestawiają go na właściwe miejsce.
    // Akcja odpala się, gdy lektor dojdzie do jej miejsca: nie czeka na koniec zdania, nawet gdy zdarzeń brak.
    const kotwica = { w: 0, t: 0 };                  // zegar: w chwili t (s od startu mowy) lektor był w miejscu w
    const odStartu = () => { kotwica.w = 0; kotwica.t = wyprzedzenie(u); };
    let tyk = 0, skonczone = false;
    const tempoW = () => P.wps * tempoMowy(u);
    const sprawdz = () => {
        if (g !== P.gen || skonczone || !P.start) return;
        const poz = kotwica.w + (teraz() - P.start - kotwica.t) * tempoW();
        const luz = P.granice > 0 ? LUZ_GRANIC * tempoW() : 0;   // ufamy zdarzeniom — zegar jest tylko zabezpieczeniem
        u.akcje.forEach((a, j) => { if (!odpalone.has(j) && poz >= a.waga + luz) odpal(j); });
    };
    const ruszZegar = () => {
        P.start = teraz();
        odStartu();
        clearInterval(tyk);
        tyk = setInterval(sprawdz, 40);
        P.timery.push(tyk);                          // ucisz() czyści też interwały (clearTimeout działa i na nie)
    };
    const koniec = zmierzony => {
        if (g !== P.gen || skonczone) return;
        skonczone = true;
        clearInterval(tyk);
        P.poZdaniu = k;
        u.akcje.forEach((_, j) => odpal(j));
        if (zmierzony && P.start) zmierz(k, u, teraz() - P.start);
        timer(() => nastepna(g), zmierzony ? 150 / P.predkosc : 0);
    };
    if (!P.glos) {                                   // tryb napisów: sam zegar
        ruszZegar();
        timer(() => koniec(false), est * 1000);
        return;
    }
    const id = ++P.utId;
    let ruszyla = false, ostCi = -1, ostT = -1, szybkie = 0, dobre = 0;
    const nieufaj = () => {
        if (P.granice < 0) return;
        P.granice = -1;
        odStartu();                                  // dalej sam zegar, jakby zdarzeń nie było
        ostrzez('zdarzenia głosu o słowach nie idą z dźwiękiem — momenty akcji liczę z czasu');
    };
    const granica = e => {
        if (id !== P.utId || !ruszyla || skonczone || P.granice < 0 || typeof e.charIndex !== 'number') return;
        if (e.name && e.name !== 'word') return;     // „sentence” itp. nic nie mówią o tym, gdzie jest lektor
        const ci = e.charIndex, t = teraz() - P.start;
        if (ci <= ostCi) return;
        szybkie = ostT >= 0 && t - ostT < 0.015 ? szybkie + 1 : 0;
        ostCi = ci;
        ostT = t;
        if (szybkie >= 2) { nieufaj(); return; }    // kilka słów w jednej chwili: zdarzenia przychodzą paczkami
        const w = u.wagi[Math.min(ci, u.wagi.length - 1)];
        if (ci > u.mowa.length || t < (w / tempoW()) * 0.5 - 0.5) { if (++P.podejrzane >= 3) nieufaj(); return; }   // dużo przed czasem
        kotwica.w = w;
        kotwica.t = t;
        if (++dobre >= 3 && P.granice === 0) P.granice = 1;
        u.akcje.forEach((a, j) => { if (a.offMowy <= ci) odpal(j); });
    };
    const wypowiedz = () => {
        const ut = new SpeechSynthesisUtterance(u.mowa);
        ut.voice = P.glos;
        ut.lang = P.glos.lang;
        ut.rate = tempoMowy(u);
        ut.pitch = ogranicz(+G().wysokosc || 1, 0, 2);
        ut.onstart = () => { if (id !== P.utId || ruszyla) return; ruszyla = true; P.nieudane = 0; ruszZegar(); };
        ut.onboundary = granica;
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
        ruszZegar();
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
    if (!src) return;
    const p = przetworz(String(src), P.sl);
    if (!p.mowa) return;
    const n = P.teksty && P.teksty.get(p.mowa);
    if (n) {                                         // pytania i odpowiedzi też mają nagrania (każde osobno)
        const id = ++P.utId, a = audio();
        if (window.speechSynthesis) speechSynthesis.cancel();
        a.onplaying = a.onended = a.onerror = a.onloadedmetadata = null;
        zatrzymajAudio();
        P.audioZrodlo = null;                        // blok lekcji trzeba będzie wczytać od nowa
        plikNagrania(n.url).then(url => {
            if (id !== P.utId) return;
            a.src = url;
            a.defaultPlaybackRate = a.playbackRate = ogranicz(P.predkosc, 0.5, 2);
            const q = a.play();
            if (q && q.catch) q.catch(() => {});
        }, () => {});
        return;
    }
    if (!P.glos) return;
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
    const w = P.wstrzymane;
    if (w && w.gen === P.gen && w.wstrzymaj()) { P.stan = 'pauza'; odswiezPasek(); return; }   // nagranie stoi w miejscu
    const t = czasTeraz(), u = P.os[P.i], poZdaniu = P.poZdaniu === P.i && u && u.typ === 'zdanie';
    ucisz();
    if (poZdaniu) { P.i++; P.odpalone = 0; }        // pauza w przerwie po zdaniu: po wznowieniu mówi już następne, nie to samo
    P.offset = u && u.typ === 'cisza' ? ogranicz(t - czasy().s[P.i], 0, dlugosc(P.i)) : 0;
    P.start = 0;
    P.stan = 'pauza';
    odswiezPasek();
}
function graj() {
    if (!P.dane || P.stan === 'gra') return;
    if (P.stan === 'czeka') { dalejZeStopu(); return; }
    if (P.stan === 'koniec') { przejdzDo(0, 0, true); return; }
    const w = P.wstrzymane;
    if (w && w.gen === P.gen) {                     // nagranie gra dalej od miejsca pauzy
        P.stan = 'gra';
        if (w.wznow()) { odswiezPasek(); return; }
        P.stan = 'pauza';                           // nagranie przepadło: zdanie zaczyna się niżej od nowa, a nie stoi pod ❚❚
    }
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
    pobierzNaprzod(k);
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
    odswiezNapisy();
}
// Napisy mowy są domyślnie wyłączone (przycisk CC; wybór zostaje w przeglądarce). Komunikaty (np. „Wczytuję lekcję…”)
// widać zawsze, a bez głosu napisy to jedyny przekaz — wtedy są włączone na stałe.
function odswiezNapisy() {
    if (!UI.pasek) return;
    const wymuszone = !!P.dane && !P.glos && !P.nagrania, wl = P.napisy || wymuszone;
    UI.cc.classList.toggle('lk-wl', wl);
    UI.cc.setAttribute('aria-pressed', String(wl));
    UI.cc.disabled = wymuszone;
    UI.cc.title = wymuszone ? 'Bez głosu napisy są zawsze włączone' : wl ? 'Wyłącz napisy' : 'Włącz napisy';
    UI.gora.hidden = !UI.napis.innerHTML || !(wl || UI.napis.classList.contains('lk-cichy'));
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
    odswiezMediaSesje(gra, t, T);
    UI.rozdzial.textContent = P.rozdzial;
    UI.rozdzial.hidden = !P.rozdzial;
    if (UI.ostatniRozdzial !== P.rozdzial) { UI.ostatniRozdzial = P.rozdzial; Panel.odswiezPlan(); }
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
    if (UI.info) UI.info.hidden = !!P.nagrania;
    odswiezNapisy();
}
/* ── prędkość: przycisk na pasku otwiera okienko z suwakiem, −/+ i gotowymi prędkościami ── */
const tekstPredkosci = v => String(+v.toFixed(2)).replace('.', ',') + '×';
let restartTempa = 0;
function ustawPredkosc(v) {
    v = +(Math.round(ogranicz(+v || 1, PREDKOSC_MIN, PREDKOSC_MAX) / PREDKOSC_KROK) * PREDKOSC_KROK).toFixed(2);
    if (v !== P.predkosc) {
        P.predkosc = v;
        P.cache = null;
        const w = P.wstrzymane, u = P.os[P.i];
        if (w && w.gen === P.gen && w.tempo()) { /* nagranie gra dalej, od razu w nowym tempie */ }
        else if (P.stan === 'gra' && u && u.typ === 'zdanie') {
            // synteza nie zmienia tempa w trakcie wypowiedzi: zdanie zaczyna się od nowa, gdy suwak na chwilę stanie
            const k = P.i, g = P.gen;
            clearTimeout(restartTempa);
            restartTempa = setTimeout(() => { if (P.stan === 'gra' && P.i === k && P.gen === g) { pauza(); graj(); } }, 400);
        }
        odswiezPasek();
    }
    odswiezTempo();
}
function odswiezTempo() {
    if (!UI.predkosc) return;
    const v = P.predkosc, t = tekstPredkosci(v);
    UI.predkosc.textContent = t;
    UI.predkosc.setAttribute('aria-label', 'Prędkość mowy: ' + t);
    if (!UI.tempo) return;
    UI.tempoWart.textContent = t;
    if (+UI.tempoZakres.value !== v) UI.tempoZakres.value = String(v);
    UI.tempoZakres.setAttribute('aria-valuetext', t);
    UI.tempoZakres.style.setProperty('--lk-proc', (100 * (v - PREDKOSC_MIN) / (PREDKOSC_MAX - PREDKOSC_MIN)).toFixed(2) + '%');
    UI.tempo.querySelectorAll('.lk-tempo-gotowa').forEach(b => {
        const wl = Math.abs(+b.dataset.v - v) < 0.001;
        b.classList.toggle('lk-wl', wl);
        b.setAttribute('aria-pressed', String(wl));
    });
}
function otworzTempo() {
    UI.tempo.hidden = false;
    UI.predkosc.setAttribute('aria-expanded', 'true');
    odswiezTempo();
    ustawPozycjeTempa();
    UI.tempoZakres.focus({ preventScroll: true });   // strzałki od razu zmieniają prędkość
}
function zamknijTempo(wrocFokus) {
    if (!UI.tempo || UI.tempo.hidden) return;
    UI.tempo.hidden = true;
    UI.predkosc.setAttribute('aria-expanded', 'false');
    if (wrocFokus) UI.predkosc.focus({ preventScroll: true });
}
// okienko stoi nad przyciskiem prędkości, ale nie wychodzi poza ekran; strzałka pod nim wskazuje przycisk
function ustawPozycjeTempa() {
    if (!UI.tempo || UI.tempo.hidden) return;
    const p = UI.pasek.getBoundingClientRect(), b = UI.predkosc.getBoundingClientRect(), w = UI.tempo.offsetWidth;
    const srodek = b.left + b.width / 2, x = ogranicz(srodek - w / 2, 8, Math.max(8, document.documentElement.clientWidth - w - 8));
    UI.tempo.style.left = (x - p.left) + 'px';
    UI.tempo.style.bottom = (p.bottom - b.top + 10) + 'px';
    UI.tempo.style.setProperty('--lk-strzalka', ogranicz(srodek - x, 18, w - 18) + 'px');
}

function zbudujUI() {
    if (UI.pasek) return;
    const p = el('div', 'lk-pasek lk-ui');
    p.hidden = true;
    p.setAttribute('role', 'region');
    p.setAttribute('aria-label', 'Lekcja z AI');
    // oś czasu biegnie przez całą szerokość ekranu u góry paska; napisy (domyślnie wyłączone) nad przyciskami
    p.innerHTML = `
<button type="button" class="lk-wroc" hidden>↩ Wróć do lektora</button>
<div class="lk-postep" role="slider" aria-label="Postęp lekcji" aria-valuemin="0" tabindex="0"><div class="lk-postep-pelny"></div><div class="lk-znaczniki"></div></div>
<div class="lk-gora" hidden><div class="lk-napis" aria-live="polite"></div></div>
<div class="lk-stop" hidden></div>
<div class="lk-ster">
  <button type="button" class="lk-b lk-wstecz" title="Cofnij o 10 s (strzałka w lewo)" aria-label="Cofnij o 10 sekund">−10 s</button>
  <button type="button" class="lk-b lk-graj" title="Odtwórz / pauza (spacja)" aria-label="Odtwórz">▶</button>
  <button type="button" class="lk-b lk-naprzod" title="10 s do przodu (strzałka w prawo)" aria-label="10 sekund do przodu">+10 s</button>
  <div class="lk-meta"><span class="lk-kto"></span><span class="lk-rozdzial" hidden></span><span class="lk-info" hidden title="Ta przeglądarka nie ma polskiego głosu — lekcja pokazuje same napisy">tylko napisy</span></div>
  <span class="lk-czas">0:00 / 0:00</span>
  <button type="button" class="lk-b lk-predkosc" title="Prędkość mowy" aria-haspopup="dialog" aria-expanded="false" aria-controls="lk-tempo">1×</button>
  <button type="button" class="lk-b lk-cc" title="Włącz napisy" aria-pressed="false">CC</button>
  <button type="button" class="lk-b lk-zamknij" title="Zamknij lekcję (Esc)" aria-label="Zamknij lekcję">✕</button>
</div>
<div class="lk-tempo" id="lk-tempo" role="dialog" aria-label="Prędkość mowy" hidden>
  <div class="lk-tempo-tytul">Prędkość mowy</div>
  <div class="lk-tempo-wart" aria-hidden="true">1×</div>
  <div class="lk-tempo-suwak">
    <button type="button" class="lk-tempo-krok" data-krok="-1" aria-label="Wolniej">−</button>
    <input type="range" class="lk-tempo-zakres" min="${PREDKOSC_MIN}" max="${PREDKOSC_MAX}" step="${PREDKOSC_KROK}" value="1" aria-label="Prędkość mowy">
    <button type="button" class="lk-tempo-krok" data-krok="1" aria-label="Szybciej">+</button>
  </div>
  <div class="lk-tempo-gotowe">${PREDKOSCI.map(v => `<button type="button" class="lk-tempo-gotowa" data-v="${v}" aria-pressed="false">${tekstPredkosci(v)}</button>`).join('')}</div>
</div>`;
    document.body.appendChild(p);
    const q = s => p.querySelector(s);
    Object.assign(UI, { pasek: p, gora: q('.lk-gora'), napis: q('.lk-napis'), wroc: q('.lk-wroc'), stop: q('.lk-stop'), graj: q('.lk-graj'), czas: q('.lk-czas'), rozdzial: q('.lk-rozdzial'), postep: q('.lk-postep'), pelny: q('.lk-postep-pelny'), znaczniki: q('.lk-znaczniki'), predkosc: q('.lk-predkosc'), cc: q('.lk-cc'), info: q('.lk-info'), kto: q('.lk-kto'),
        tempo: q('.lk-tempo'), tempoWart: q('.lk-tempo-wart'), tempoZakres: q('.lk-tempo-zakres') });
    Uklad.pasek = p;
    q('.lk-wstecz').addEventListener('click', () => skocz(-SKOK));
    q('.lk-naprzod').addEventListener('click', () => skocz(SKOK));
    UI.graj.addEventListener('click', przelacz);
    q('.lk-zamknij').addEventListener('click', () => zamknij(false));
    UI.predkosc.addEventListener('click', () => (UI.tempo.hidden ? otworzTempo() : zamknijTempo(false)));
    UI.tempoZakres.addEventListener('input', () => ustawPredkosc(UI.tempoZakres.value));
    p.querySelectorAll('.lk-tempo-krok').forEach(b => b.addEventListener('click', () => ustawPredkosc(P.predkosc + (+b.dataset.krok) * PREDKOSC_KROK)));
    p.querySelectorAll('.lk-tempo-gotowa').forEach(b => b.addEventListener('click', () => ustawPredkosc(+b.dataset.v)));
    UI.tempo.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); zamknijTempo(true); } });
    UI.tempo.addEventListener('focusout', e => { const r = e.relatedTarget; if (r && !UI.tempo.contains(r) && r !== UI.predkosc) zamknijTempo(false); });
    // kliknięcie poza okienkiem je zamyka (i robi swoje — np. ▶ gra dalej)
    document.addEventListener('pointerdown', e => { if (!UI.tempo.hidden && !UI.tempo.contains(e.target) && !UI.predkosc.contains(e.target)) zamknijTempo(false); }, true);
    odswiezTempo();
    UI.cc.addEventListener('click', () => {
        P.napisy = !P.napisy;
        zapamietane.zapisz('lektor-napisy', P.napisy ? '1' : '0');
        odswiezNapisy();
    });
    odswiezNapisy();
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
/* ── nagrania lektora: jeden element <audio> na wszystko, pliki pobierane z wyprzedzeniem ── */
function audio() {
    if (!P.audio) {
        P.audio = new Audio();
        P.audio.preload = 'auto';
        P.audio.addEventListener('pause', audioStanelo);
        P.audio.addEventListener('play', audioRuszylo);
    }
    return P.audio;
}
// Odtwarzacz zatrzymuje nagranie zawsze tutaj. Dzięki temu pauzę z zewnątrz (przycisk na słuchawkach, klawisz multimediów,
// sterowanie przeglądarki albo systemu, telefon) poznajemy po tym, że nikt jej nie zamówił.
function zatrzymajAudio() {
    P.audioMaGrac = false;
    if (P.audio && !P.audio.paused) P.audio.pause();
}
// Dźwięk stanął, choć odtwarzacz chciał, żeby grał: lekcja staje razem z nim (przycisk pokazuje ▶, zegar stoi),
// a ▶ gra dalej od tego miejsca. Bez tego pasek pokazywał ❚❚ nad ciszą, a oś czasu biegła dalej.
function audioStanelo() {
    const a = P.audio;
    if (!P.audioMaGrac || !a || !a.paused || a.ended || P.stan !== 'gra') return;
    pauza();
}
// Nagranie lekcji ruszyło bez odtwarzacza (np. przeglądarka wznawia dźwięk po rozmowie telefonicznej): lekcja gra
// dalej razem z nim. Gdy w tej chwili grać nie może (stop, pytanie, koniec), dźwięk staje.
function audioRuszylo() {
    const a = P.audio;
    if (!a || a.paused || P.audioMaGrac || !P.dane || !P.audioZrodlo || P.stan === 'gra') return;
    if (P.stan === 'pauza') graj();
    else zatrzymajAudio();
}
// Przyciski multimediów (klawiatura, słuchawki, ekran blokady, sterowanie w przeglądarce) sterują całą lekcją, a nie
// samym elementem <audio>; system widzi tytuł lekcji i jej czas, a nie plik bloku.
function mediaSesja(wpis) {
    const ms = navigator.mediaSession;
    if (!ms) return;
    const akcja = (nazwa, fn) => { try { ms.setActionHandler(nazwa, fn); } catch (e) { /* tej akcji przeglądarka nie zna */ } };
    akcja('play', () => graj());
    akcja('pause', () => { if (P.stan === 'gra') pauza(); else zatrzymajAudio(); });
    akcja('seekbackward', d => skocz(-((d && d.seekOffset) || SKOK)));
    akcja('seekforward', d => skocz((d && d.seekOffset) || SKOK));
    akcja('seekto', d => { if (P.dane && d && isFinite(d.seekTime)) skocz(d.seekTime - czasTeraz()); });
    try { if (window.MediaMetadata) ms.metadata = new MediaMetadata({ title: wpis.tytul || document.title, artist: P.manifest.nauczyciel || 'Nauczyciel AI', album: document.title }); }
    catch (e) { /* bez znaczenia */ }
    P.ms = null;
}
function odswiezMediaSesje(gra, t, T) {
    const ms = navigator.mediaSession;
    if (!ms) return;
    const stan = gra ? 'playing' : 'paused', kiedy = teraz(), m = P.ms || (P.ms = { stan: '', t: 0, T: 0, kiedy: 0 });
    if (m.stan !== stan) ms.playbackState = stan;   // także w ciszy między zdaniami — wtedy <audio> stoi, a lekcja gra
    // pozycję w lekcji przeglądarka przesuwa sama, póki gra; poprawiamy ją po przeskoku, zmianie prędkości albo pauzie
    const przewidziana = m.t + (m.stan === 'playing' ? kiedy - m.kiedy : 0);
    if (ms.setPositionState && T > 0 && (m.stan !== stan || Math.abs(T - m.T) > 0.5 || Math.abs(t - przewidziana) > 1)) {
        try { ms.setPositionState({ duration: T, playbackRate: 1, position: ogranicz(t, 0, T) }); } catch (e) { /* bez znaczenia */ }
        Object.assign(m, { t, T, kiedy });
    }
    m.stan = stan;
}
function zamknijMediaSesje() {
    const ms = navigator.mediaSession;
    if (!ms) return;
    try { ms.metadata = null; ms.playbackState = 'none'; if (ms.setPositionState) ms.setPositionState(); } catch (e) { /* bez znaczenia */ }
    P.ms = null;
}
function odblokujAudio() {  // iOS: <audio> musi pierwszy raz zagrać w obsłudze kliknięcia — potem gra już sam
    if (P.audioOdblokowane) return;
    try {
        const a = audio();
        a.src = CISZA_WAV;
        P.audioZrodlo = null;
        const p = a.play();
        if (p && p.catch) p.catch(() => {});
        P.audioOdblokowane = true;
    } catch (e) { /* bez znaczenia */ }
}
const pamiecNagran = new Map();   // adres mp3 → obietnica adresu blob: (blok gra i przewija się od razu, bez czekania na sieć)
function plikNagrania(url) {
    let p = pamiecNagran.get(url);
    if (!p) {
        p = fetch(url).then(r => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then(b => URL.createObjectURL(b));
        pamiecNagran.set(url, p);
        p.catch(() => pamiecNagran.delete(url));
    }
    return p;
}
// pobiera z wyprzedzeniem bloki, od których zaczyna się reszta lekcji (bieżący i następny)
function pobierzNaprzod(k, ile = 2) {
    const juz = new Set();
    for (let j = k; j < P.os.length && juz.size < ile; j++) {
        const n = nagranie(j);
        if (n && !juz.has(n.blok.url)) { juz.add(n.blok.url); plikNagrania(n.blok.url).catch(() => {}); }
    }
}
function zwolnijNagrania() {
    for (const p of pamiecNagran.values()) p.then(u => URL.revokeObjectURL(u), () => {});
    pamiecNagran.clear();
    P.audioZrodlo = null;
}
// spis nagrań lekcji (glos.nagrania w manifeście + <id lekcji>.json); ?lektor-glos=… wymusza głos przeglądarki albo napisy
async function wczytajNagrania(wpis) {
    const kat = G().nagrania;
    if (!kat || !wpis || !wpis.id || wpis.kroki || new URLSearchParams(location.search).get('lektor-glos')) return null;
    const url = new URL(String(kat).replace(/\/?$/, '/') + encodeURIComponent(wpis.id) + '.json', P.manifestUrl);
    try {
        const d = await pobierzJson(url);
        if (d.format !== FORMAT_NAGRAN || !Array.isArray(d.bloki)) throw new Error(`spis nagrań ma format ${d.format}, odtwarzacz zna ${FORMAT_NAGRAN} — uruchom: node lektor/nagraj.js`);
        const teksty = new Map();
        for (const [m, t] of Object.entries(d.teksty || {})) if (t && t.plik) teksty.set(m, { plik: t.plik, d: +t.d || 0, url: new URL(t.plik, url).href });
        return { bloki: d.bloki, teksty, url, glos: d.glos };
    } catch (e) {
        ostrzez('brak nagrań lektora — mówi głos przeglądarki:', e.message || e);
        return null;
    }
}
// Bloki ze spisu → nagrania zdań osi czasu (Map: numer jednostki → { blok, i, od, do, s }). Blok pasuje tylko w całości:
// jego zdania muszą stać w lekcji kolejno, dokładnie tak, jak zostały nagrane. Zdania spoza pasujących bloków
// (skrypt zmieniony po nagraniu) mówi głos przeglądarki, a tryb sprawdzania pokazuje je jako błąd.
function przypiszNagrania(os, bloki, baza) {
    const mapa = new Map(), zd = [], gdzie = new Map();
    os.forEach((u, k) => { if (u.typ === 'zdanie') zd.push(k); });
    zd.forEach((k, j) => { const m = os[k].mowa; if (!gdzie.has(m)) gdzie.set(m, []); gdzie.get(m).push(j); });
    for (const b of bloki || []) {
        if (!b || !b.plik || !Array.isArray(b.zdania) || !b.zdania.length || !b.zdania.every(z => z && typeof z.m === 'string')) continue;
        const pasuje = j => b.zdania.every((z, i) => j + i < zd.length && os[zd[j + i]].mowa === z.m && !mapa.has(zd[j + i]));
        const j0 = (gdzie.get(b.zdania[0].m) || []).find(pasuje);
        if (j0 === undefined) continue;
        const blok = { plik: b.plik, d: +b.d || 0, url: new URL(b.plik, baza).href };
        b.zdania.forEach((z, i) => mapa.set(zd[j0 + i], { blok, i, od: +z.od || 0, do: Math.max(+z.od || 0, +z.do || 0), s: Array.isArray(z.s) ? z.s : [] }));
    }
    return mapa;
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
    odblokujAudio();
    P.wpis = wpis;
    UI.pasek.hidden = false;
    document.body.classList.add('lk-aktywny');
    UI.kto.textContent = (P.manifest.nauczyciel || 'Nauczyciel AI') + ' · ' + (wpis.tytul || '');
    mediaSesja(wpis);
    pokazNapis('Wczytuję lekcję…', true);
    let dane;
    try { dane = wpis.kroki ? wpis : await pobierzJson(new URL(wpis.plik, P.manifestUrl)); }
    catch (e) { ostrzez(e); pokazNapis('Nie udało się wczytać lekcji. Sprawdź połączenie i spróbuj jeszcze raz.', true); return; }
    if (P.wpis !== wpis) return;
    if (dane.format && dane.format !== WERSJA) ostrzez(`plik ma format ${dane.format}, odtwarzacz zna ${WERSJA}`);
    const [glos, nag] = await Promise.all([wybierzGlos(), wczytajNagrania(wpis)]);
    if (P.wpis !== wpis) return;
    P.dane = dane;
    P.sekcja = document.getElementById(wpis.sekcja) || document.body;
    P.sl = utworzSlownik(P.manifest.wymowa, dane.wymowa);
    P.os = zbudujOs(dane, P.sl);
    P.nagrania = nag ? przypiszNagrania(P.os, nag.bloki, nag.url) : null;
    if (P.nagrania && !P.nagrania.size) P.nagrania = null;
    P.teksty = nag ? nag.teksty : null;
    P.nagraniaUrl = nag ? nag.url : null;
    P.sceny = {};
    for (const [id, def] of Object.entries(dane.sceny || {})) P.sceny[id] = new Scena(id, def);
    P.zmierzone = [];
    P.cache = null;
    ustawTempoGlosu(glos);
    P.granice = 0;
    P.podejrzane = 0;
    P.nieudane = 0;
    P.glos = glos;
    UI.info.hidden = !!glos || !!P.nagrania;
    odswiezNapisy();
    P.i = 0;
    P.offset = 0;
    P.stan = 'pauza';
    odtworzStan(0, true);
    rysujZnaczniki();
    odswiezPasek();
    pobierzNaprzod(0);
    const mowi = !!glos || !!P.nagrania;
    if (!mowi) pokazNapis('Ta przeglądarka nie ma polskiego głosu — lekcja pokaże same napisy.', true);
    setTimeout(() => { if (P.wpis === wpis && P.stan === 'pauza' && P.i === 0) graj(); }, mowi ? 400 : 2200);
}
function zamknij(zostawPasek) {
    ucisz();
    if (P.dane) resetStrony();
    Panel.zamknij();
    ukryjStop();
    zamknijTempo(false);
    zamknijMediaSesje();
    P.dane = null;
    P.os = [];
    P.sceny = {};
    P.podsw = [];
    P.stan = 'brak';
    P.nagrania = null;
    P.teksty = null;
    Warstwa.rysuj([], true);
    if (!zostawPasek) {
        zwolnijNagrania();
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
    const tresc = box.querySelector('.lk-raport-tresc'), suma = { b: 0, u: 0, t: 0, n: 0, zd: 0, nz: 0, bl: 0, glosN: '' };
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
        let os = [], T = 0, stopy = 0, nag = null, mapa = new Map(), cisza = null;
        const sekcja = document.getElementById(wpis.sekcja);
        if (dane) {
            if (dane.id !== undefined && dane.id !== wpis.id) R.blad(`id w pliku "${dane.id}" ≠ id w manifeście "${wpis.id}"`);
            sprawdzBudowe(dane, R);
            if (sekcja) stopy = sprawdzNaSucho(dane, sekcja, R).stopy;
            const sl = utworzSlownik(P.manifest.wymowa, dane.wymowa);
            os = zbudujOs(dane, sl);
            nag = await wczytajNagrania(wpis);
            if (G().nagrania && !wpis.kroki && !nag) R.blad('nie ma spisu nagrań tej lekcji — uruchom: node lektor/nagraj.js');
            if (nag) mapa = przypiszNagrania(os, nag.bloki, nag.url);
            if (mapa.size) cisza = await sprawdzGraniceNagran(os, mapa, R);
            const t0 = +G().tempo || 1;
            os.forEach((u, k) => {
                u.t = T;
                const n = mapa.get(k);
                T += u.typ === 'zdanie' ? (n ? n.do - n.od : (NARZUT_MOWY + u.waga / TEMPO_MOWY) / (t0 * u.tempo) + PRZERWA) : u.typ === 'cisza' ? u.sek : 0;
            });
            if (nag) {   // zdanie bez nagrania powie inny głos (przeglądarki) — trzeba je dograć
                const brak = os.filter((u, k) => u.typ === 'zdanie' && !mapa.has(k)).map(u => u.mowa);
                for (const u of os) if (u.typ === 'stop' && u.akcja.pytanie !== undefined)
                    for (const x of [u.akcja.pytanie, u.akcja.dobrze, u.akcja.zle]) { const m = x ? przetworz(String(x), sl).mowa : ''; if (m && !nag.teksty.has(m)) brak.push(m); }
                brak.forEach(m => R.blad(`brak nagrania (uruchom: node lektor/nagraj.js): „${m.length > 70 ? m.slice(0, 70) + '…' : m}”`));
            }
        }
        const zdania = os.filter(u => u.typ === 'zdanie');
        const nagrane = mapa.size, bloki = new Set([...mapa.values()].map(n => n.blok.plik)).size;
        const b = lista.filter(x => x[0] === 'b').length, uw = lista.length - b;
        suma.b += b; suma.u += uw; suma.t += T; suma.n++;
        if (nag) { suma.zd += zdania.length; suma.nz += nagrane; suma.bl += bloki; suma.glosN = nag.glos || 'nagrania'; }
        const najdl = zdania.slice().sort((x, y) => y.mowa.length - x.mowa.length).slice(0, 3);
        const blok = el('details', 'lk-raport-lekcja');
        if (b) blok.open = true;
        blok.innerHTML = `<summary><span class="lk-raport-tytul">${esc(wpis.id)} — ${esc(wpis.tytul || '')}</span><span class="${b ? 'lk-r-b' : uw ? 'lk-r-u' : 'lk-r-ok'}">${b ? `✗ ${b}` : uw ? `! ${uw}` : '✓'}</span></summary>
<div class="lk-raport-staty">${zdania.length} zdań · ≈ ${zegar(T)}${nag ? ` · nagrania: ${nagrane}/${zdania.length} zdań w ${bloki} ${bloki === 1 ? 'bloku' : 'blokach'}${cisza ? ` · ruszają i stają w ciszy: ${cisza.dobre}/${cisza.wszystkie}` : ''}` : ''} · miejsca na myślenie: ${stopy} · kroków: ${dane && Array.isArray(dane.kroki) ? dane.kroki.length : 0}</div>
${lista.map(([t, m]) => `<div class="lk-r-${t}">${t === 'b' ? '✗' : '!'} ${esc(m)}</div>`).join('')}
${najdl.length ? `<div class="lk-raport-pod">Najdłuższe zdania</div>${najdl.map(u => `<div class="lk-r-zd">${u.mowa.length} zn.: ${esc(u.mowa)}</div>`).join('')}` : ''}
<div class="lk-raport-pod">Co powie lektor (po słowniku wymowy)</div>
<ol class="lk-raport-zdania">${os.map((u, i) => u.typ === 'zdanie' ? `<li><button type="button" class="lk-r-graj" data-i="${i}" title="Odsłuchaj" ${glos || mapa.has(i) ? '' : 'disabled'}>🔊</button><span class="lk-r-czas">${zegar(u.t)}</span> ${esc(u.mowa)}</li>` : u.rozdzial !== undefined ? `<li class="lk-r-rozdz">— ${esc(u.rozdzial)} —</li>` : u.typ === 'stop' ? `<li class="lk-r-stop">${u.akcja.pytanie !== undefined ? '❓ ' + esc(przetworz(String(u.akcja.pytanie), BEZ_SLOWNIKA).html.replace(/<[^>]+>/g, '')) : '⏸ ' + esc(u.akcja.zatrzymaj)}</li>` : '').join('')}</ol>`;
        blok.querySelectorAll('.lk-r-graj').forEach(x => x.addEventListener('click', () => {
            const k = +x.dataset.i, mowa = os[k].mowa, n = mapa.get(k);
            if (window.speechSynthesis) speechSynthesis.cancel();
            if (n) { zagrajFragment(n); return; }
            if (!glos) return;
            const ut = new SpeechSynthesisUtterance(mowa);
            ut.voice = glos;
            ut.lang = glos.lang;
            ut.rate = +G().tempo || 1;
            speechSynthesis.speak(ut);
        }));
        tresc.appendChild(blok);
    }
    box.querySelector('.lk-raport-suma').textContent = `${suma.n} lekcji · ≈ ${zegar(suma.t)} · błędy: ${suma.b} · ostrzeżenia: ${suma.u}${suma.glosN ? ` · nagrania (${suma.glosN}): ${suma.nz}/${suma.zd} zdań w ${suma.bl} blokach` : ''}${glos ? ' · głos przeglądarki: ' + glos.name : ' · brak polskiego głosu w przeglądarce'}`;
    window.lektorRaport = { bledy: suma.b, ostrzezenia: suma.u, lekcje: suma.n, czas: suma.t, zdan: suma.zd, nagran: suma.nz, blokow: suma.bl };
}
// Tryb sprawdzania: nagranie rusza i staje (start zdania, przed ciszą, zatrzymaniem, pytaniem i na końcu bloku) tylko
// w ciszy — inaczej słychać ucięte słowo albo trzask. Mierzymy to na zdekodowanym dźwięku bloków (±40 ms wokół granicy).
async function sprawdzGraniceNagran(os, mapa, R) {
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AC) return null;
    const punkty = new Map(), skrot = m => (m.length > 60 ? m.slice(0, 60) + '…' : m);
    const dodaj = (n, t, co, mowa) => { if (!punkty.has(n.blok.url)) punkty.set(n.blok.url, []); punkty.get(n.blok.url).push({ t, co, mowa }); };
    const dzwiek = (k, krok) => { while (k >= 0 && k < os.length && os[k].typ === 'akcja') k += krok; return mapa.get(k); };
    os.forEach((u, k) => {
        const n = mapa.get(k);
        if (!n) return;
        const p = dzwiek(k - 1, -1), q = dzwiek(k + 1, 1);
        if (!p || p.blok !== n.blok || p.i !== n.i - 1) dodaj(n, n.od, 'rusza', u.mowa);
        if (!q || q.blok !== n.blok || q.i !== n.i + 1) dodaj(n, n.do, 'staje', u.mowa);
    });
    const ctx = new AC(1, 1, 44100);
    let dobre = 0, wszystkie = 0;
    for (const [url, lista] of punkty) {
        let buf;
        try { buf = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()); }
        catch (e) { R.uwaga(`nie udało się zdekodować nagrania ${url.split('/').pop()} — granic nie sprawdzę`); continue; }
        const x = buf.getChannelData(0), sr = buf.sampleRate;
        for (const { t, co, mowa } of lista) {
            wszystkie++;
            if ((co === 'rusza' && t < 0.05) || (co === 'staje' && t > buf.duration - 0.05)) { dobre++; continue; }   // brzeg pliku: nic się nie urywa
            let suma = 0, ile = 0;
            for (let i = Math.max(0, Math.floor((t - 0.04) * sr)); i < Math.min(x.length, Math.ceil((t + 0.04) * sr)); i++) { suma += x[i] * x[i]; ile++; }
            const db = ile ? 10 * Math.log10(suma / ile + 1e-12) : -120;
            if (db <= -50) dobre++;
            else R.uwaga(`nagranie ${co} w dźwięku (${Math.round(db)} dB), a nie w ciszy — ${co === 'rusza' ? 'przed zdaniem' : 'po zdaniu'} „${skrot(mowa)}”`);
        }
    }
    return { dobre, wszystkie };
}
// tryb sprawdzania: odsłuch jednego zdania — jego odcinek bloku
function zagrajFragment(n) {
    const a = audio(), id = ++P.utId;
    a.onplaying = a.onended = a.onerror = a.onloadedmetadata = null;
    zatrzymajAudio();
    P.audioZrodlo = null;
    plikNagrania(n.blok.url).then(url => {
        if (id !== P.utId) return;
        a.onloadedmetadata = () => {
            if (id !== P.utId) return;
            a.onloadedmetadata = null;
            a.currentTime = n.od;
            a.defaultPlaybackRate = a.playbackRate = 1;
            const p = a.play();
            if (p && p.catch) p.catch(() => {});
            const tyk = setInterval(() => { if (id !== P.utId || a.paused || a.currentTime >= n.do) { clearInterval(tyk); if (id === P.utId) zatrzymajAudio(); } }, 30);
        };
        a.src = url;
    }, e => ostrzez(e));
}

/* ───────────────────────── start ───────────────────────── */
function klawisze(e) {
    if (!P.wpis || !UI.pasek || UI.pasek.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, suwak = !!t && t === UI.tempoZakres;   // suwak prędkości: strzałki zmieniają prędkość, spacja jak wszędzie
    if (t && !suwak && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === ' ' || e.code === 'Space') {
        if (t && t.tagName === 'BUTTON' && t.closest('.lk-ui')) return;
        e.preventDefault();
        przelacz();
    } else if (suwak) return;
    else if (e.key === 'ArrowLeft') { e.preventDefault(); skocz(-SKOK); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); skocz(SKOK); }
    else if (e.key === 'Escape') { if (UI.tempo && !UI.tempo.hidden) zamknijTempo(true); else zamknij(false); }   // Esc najpierw zamyka okienko prędkości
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
    window.addEventListener('resize', () => { if (P.dane) rysuj(true); ustawPozycjeTempa(); });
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
    P.napisy = zapamietane.czytaj('lektor-napisy') === '1';
    // zmiana szerokości okna przez próg: scena przechodzi między „przy prawej krawędzi” a „nad paskiem”
    const zmianaUkladu = () => { if (!P.dane) return; if (Panel.scena) Panel.pokaz(Panel.scena); else Panel.ukryj(); rysuj(true); };
    if (DOK && DOK.addEventListener) DOK.addEventListener('change', zmianaUkladu);
    else if (DOK && DOK.addListener) DOK.addListener(zmianaUkladu);
    document.addEventListener('keydown', klawisze);
    document.addEventListener('visibilitychange', () => { if (document.hidden && P.stan === 'gra') pauza(); });
    setInterval(() => { if (P.dane) { rysuj(false); if (P.stan === 'gra') odswiezPasek(); } }, 300);
    if (new URLSearchParams(location.search).get('lektor') === 'sprawdz') trybSprawdzania();
    // drobne API do testów i do uruchamiania z konsoli
    window.lektor = {
        // start('cout') — lekcja z manifestu; start({sekcja, tytul, sceny, kroki}) — lekcja próbna podana wprost
        start: id => { const w = id && typeof id === 'object' ? id : (P.manifest.lekcje || []).find(x => x.id === id); if (w) start(w); },
        stan: () => ({ stan: P.stan, i: P.i, jednostek: P.os.length, czas: czasTeraz(), calosc: czasy().T, glos: P.glos && P.glos.name, nagrania: P.nagrania ? P.nagrania.size : 0, nagranie: !!nagranie(P.i), blok: nagranie(P.i) ? nagranie(P.i).blok.plik : null, wNagraniu: P.audio ? P.audio.currentTime : null, rozdzial: P.rozdzial, podswietlenia: P.podsw.length, scena: P.widoczna }),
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
// lektor/nagraj.js (Node) dzieli lekcje na zdania tymi samymi funkcjami co odtwarzacz — dostaje je tutaj
if (typeof globalThis.__lektorNode === 'function') globalThis.__lektorNode({ WERSJA, zbudujOs, utworzSlownik, przetworz });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
