#!/usr/bin/env node
/*
 * Motyw „klawiatura” (ciemny grafit, zielony akcent, klawisze 3D) — przemalowuje strony T-Olimpians.
 *
 *   node motyw/przemaluj.js                  wszystkie strony z listy STRONY (i lektor/lektor.css)
 *   node motyw/przemaluj.js net.html         tylko wybrane pliki
 *   node motyw/przemaluj.js --sucho          nic nie zapisuje, tylko wypisuje, co by zmienił
 *
 * W każdym pliku:
 *   1. kolory: niebieski akcent → zielony, granatowe tła → grafit, chłodne szarości → ciepłe,
 *      neonowe barwy (cyjan, fiolet, róż, bursztyn…) → matowe odpowiedniki tej samej barwy
 *      (CSS, atrybuty style="", kolory w SVG, napisy w skryptach),
 *   2. gradienty → jednolity kolor (zostają tylko paski z ostrymi przejściami, np. postęp),
 *   3. poświaty → usunięte (text-shadow, box-shadow „0 0 Npx” w kolorze, drop-shadow, rozmyte aureole);
 *      kolorowe cienie stają się czarnymi,
 *   4. biały tekst na zielonym tle → ciemny (czytelność), karty na tłach --bg-card/--panel dostają cień obudowy,
 *   5. stare logo → nowy znak (img/logo/t-olimpians-znak.svg), czcionki z grubością 700,
 *      <link> do /motyw/klawiatura.css (wspólne klawisze, pasek nawigacji, przyciski).
 * Przemalowany plik dostaje <meta name="motyw" content="klawiatura"> i drugi raz nie jest ruszany
 * (kolory po zmianie nie są punktem stałym mapowania). Nowa strona: dopisz ją do STRONY i uruchom skrypt.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ZNACZNIK = '<meta name="motyw" content="klawiatura">';
const ARKUSZ = '<link rel="stylesheet" href="/motyw/klawiatura.css">';

// Strony serwisu. Celowo poza listą: index.html (przeniesiony ręcznie z projektu), materialy.html (przepisana
// ręcznie w stylu strony głównej: latające wyspy, klawisze 3D), kalendarz-app/panel.html i admin.html (własny
// arkusz w stylu kalendarza), pdf-src/ (źródła PDF-ów),
// animacja.html (źródło nagrania wideo z wynikami), prezentacja.html, email-instrukcja-pl.html, email-instrukcja-en.html,
// szukanie-nauczyciela-reklama.html (grafika reklamy), kacperos-test.html.
const STRONY = [
    '404.html', 'cennik.html', 'gp_hash_table.html', 'instrukcja.html', 'kachim2.html', 'kacperos.html',
    'konkursy.html', 'net.html', 'sciaga-struktury-cpp.html', 'wkuwanie.html', 'wskazniki.html',
    'zadania-oi-oij.html', 'zapisy.html', 'arkusz-oceny-nauczyciela.html',
    'arkusz-oceny-ucznia-pl.html', 'arkusz-oceny-ucznia-en.html',
    'code-share-app/wspolne-kodowanie.html', 'kalendarz-app/kalendarz.html',
    'mathematics-ai/fiszki-rachunek-zdan.html', 'planer-app/planer.html', 'progress-app/index.html',
    'progress-app/admin.html', 'zadania-tematowe-app/zadania.html',
    ...fs.readdirSync(path.join(ROOT, 'c++_logika')).filter((f) => f.endsWith('.html')).map((f) => 'c++_logika/' + f),
];
const ARKUSZE_CSS = ['lektor/lektor.css'];

// ------------------------------------------------------------------ kolory

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (mx + mn) / 2;
    if (mx !== mn) {
        const d = mx - mn;
        s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        h *= 60;
    }
    return [h, s, l];
}
function hsl2rgb(h, s, l) {
    h = (((h % 360) + 360) % 360) / 360;
    if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255));
}
const hex2 = (n) => n.toString(16).padStart(2, '0');

// Wartości z palety serwisu → paleta klawiatury (dokładnie te same co w projekcie strony głównej).
const DOKLADNE = {
    '0a0a0f': '1d1e20', '111118': '242528', '15151e': '2a2b2e', '1c1c28': '34363a',   // tła
    'f0f0f8': 'e9e5db', '9090aa': 'a6a298', '55556a': '8a867d', '5d5d74': '8f8b82',   // tekst
    '3b82f6': '5a9e6c', '60a5fa': '7db88c', '2563eb': '4b8a5c', '1d4ed8': '3d744d',   // akcent
    '93c5fd': 'a9cfb3', 'bfdbfe': 'cfe3d5', 'dbeafe': 'e0ece2', '1e40af': '335f40', '1e3a8a': '2c5237',
};

function mapRgb(r, g, b) {
    const k = hex2(r) + hex2(g) + hex2(b);
    if (DOKLADNE[k]) { const v = DOKLADNE[k]; return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16)); }
    const [h, s, l] = rgb2hsl(r, g, b);
    if (l <= 0.02) return [r, g, b];                                   // czerń (cienie) zostaje
    if (l >= 0.985 && s < 0.2) return [242, 239, 233];                 // biel → krem z logo
    if (s < 0.25 || (l < 0.12 && s < 0.6)) {                           // szarości i granatowe czernie
        if (l < 0.36) return hsl2rgb(220, 0.05, Math.min(l + 0.07, 0.42));
        if (l > 0.85) return hsl2rgb(42, 0.2, Math.min(l, 0.93));
        return hsl2rgb(40, Math.min(s, 0.06), l);
    }
    if (l < 0.22) {                                                    // ciemne barwne tła
        const zimne = h >= 200 && h <= 290;
        return hsl2rgb(zimne ? 220 : h, zimne ? 0.06 : Math.min(s * 0.25, 0.1), l + 0.06);
    }
    if (h >= 205 && h <= 232) return hsl2rgb(137 + (h - 217) * 0.5, Math.min(0.3, s * 0.32), clamp(l - 0.1, 0.25, 0.86)); // niebieski → zielony
    if (l > 0.85) return hsl2rgb(h, Math.min(s * 0.4, 0.35), l);
    return hsl2rgb(h, Math.min(s * 0.45, 0.45), 0.6 + (l - 0.6) * 0.85); // ta sama barwa, matowa
}

function parseHex(hx) {
    let h = hx.replace('#', '');
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a, aHex: h.length === 8 ? h.slice(6, 8) : '' };
}
function mapHex(hx) {
    const c = parseHex(hx);
    const [r, g, b] = mapRgb(c.r, c.g, c.b);
    const out = '#' + hex2(r) + hex2(g) + hex2(b) + c.aHex;
    return /[A-F]/.test(hx) ? out.toUpperCase() : out;
}

// Kolory w tekście (CSS, wartości atrybutów): #hex (nie w url(#…)) i trójki rgb()/rgba().
const RE_HEX = /(^|[^&\w#])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g;
const RE_RGB = /(rgba?\(\s*)(\d{1,3})(\s*,\s*|\s+)(\d{1,3})(\s*,\s*|\s+)(\d{1,3})(?=\s*[,)/]|\s*$)/g;
function mapColors(txt) {
    return txt
        .replace(RE_HEX, (m, pre, hx, off, all) => (/url\(\s*$/i.test(all.slice(Math.max(0, off - 6), off + pre.length)) ? m : pre + mapHex('#' + hx)))
        .replace(RE_RGB, (m, p, r, s1, g, s2, b) => {
            const [R, G, B] = mapRgb(+r, +g, +b);
            return p + R + s1 + G + s2 + B;
        });
}

// Nasycenie i przezroczystość koloru zapisanego w CSS (do rozpoznania poświat).
const BARWNE_ZMIENNE = /glow|accent|green|purple|violet|orange|cyan|amber|pink|danger|easy|medium|hard|blue|gold|teal|lime|red|c-[a-z]+/i;
function infoKoloru(t) {
    if (!t) return { chroma: 0, alpha: 1 };
    t = t.trim();
    let m;
    if ((m = t.match(/^#([0-9a-f]{3,8})$/i))) { const c = parseHex(t); return { chroma: rgb2hsl(c.r, c.g, c.b)[1] * (rgb2hsl(c.r, c.g, c.b)[2] > 0.08 ? 1 : 0), alpha: c.a }; }
    if ((m = t.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+%?))?/i))) {
        const [h, s, l] = rgb2hsl(+m[1], +m[2], +m[3]);
        const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
        return { chroma: l > 0.08 ? s : 0, alpha: a };
    }
    if (/^var\(/.test(t)) return { chroma: BARWNE_ZMIENNE.test(t) && !/border\)|bg|text|muted/.test(t) ? 1 : 0, alpha: /glow|dim|border/.test(t) ? 0.3 : 1 };
    if (/^(white|#fff)$/i.test(t)) return { chroma: 0, alpha: 1 };
    return { chroma: 0, alpha: 1 };
}

// ------------------------------------------------------------------ parsowanie CSS

// Dzieli tekst po separatorze na głębokości 0 (poza nawiasami i cudzysłowami).
function dziel(s, sep = ',') {
    const out = []; let d = 0, cur = '', q = null;
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (q) { cur += ch; if (ch === q && s[i - 1] !== '\\') q = null; continue; }
        if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
        if (ch === '(') d++; else if (ch === ')') d--;
        if (d === 0 && (sep === ' ' ? /\s/.test(ch) : ch === sep)) { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur);
    return out;
}

const KOLOR_NA_POCZATKU = /^(#|rgba?\(|hsla?\(|var\(|transparent\b|currentcolor\b|white\b|black\b|red\b|blue\b|green\b|gray\b|grey\b|silver\b|gold\b|orange\b|purple\b|yellow\b|cyan\b|magenta\b|pink\b|navy\b|teal\b|lime\b|maroon\b|olive\b|aqua\b|fuchsia\b|color-mix\()/i;

function przystanki(args) {
    const czesci = dziel(args).map((p) => p.trim()).filter(Boolean);
    if (czesci.length && !KOLOR_NA_POCZATKU.test(czesci[0])) czesci.shift();     // kierunek / kształt
    return czesci.filter((p) => KOLOR_NA_POCZATKU.test(p)).map((p) => {
        const tok = dziel(p, ' ').filter(Boolean);
        return { kolor: tok[0], poz: tok.slice(1) };
    });
}

// Gradient → jeden kolor; null = zostaw (ostre przejścia, czyli paski / postęp).
// tekst: gradient w tekście (background-clip: text) → pierwszy kryjący kolor;
// pseudo: ::before/::after (połyski, nakładki) → przezroczysty, gdy zaczyna się od przezroczystości.
function gradientNaKolor(nazwa, args, tekst, pseudo) {
    const st = przystanki(args);
    if (!st.length) return null;
    const norm = (k) => k.replace(/\s+/g, '').toLowerCase();
    if (new Set(st.map((s) => norm(s.kolor))).size === 1) return st[0].kolor;
    let ostre = true;
    for (let i = 0; i + 1 < st.length; i++) {
        if (norm(st[i].kolor) === norm(st[i + 1].kolor)) continue;
        const a = st[i].poz[st[i].poz.length - 1], b = st[i + 1].poz[0];
        if (!a || !b || norm(a) !== norm(b)) { ostre = false; break; }
    }
    if (ostre && st.every((s) => s.poz.length)) return null;
    const przezr = (s) => /^transparent$/i.test(s.kolor) || infoKoloru(s.kolor).alpha === 0;
    if (tekst) return (st.find((s) => infoKoloru(s.kolor).alpha >= 0.6 && !przezr(s)) || st[0]).kolor;
    if (/radial/i.test(nazwa)) return 'transparent';
    // linia „znikąd–kolor–donikąd” (np. separator) → jej kolor; połysk na ::before/::after → nic
    if (!pseudo && st.length >= 3 && przezr(st[0]) && przezr(st[st.length - 1])) {
        return st.slice(1, -1).reduce((a, b) => (infoKoloru(b.kolor).alpha > infoKoloru(a.kolor).alpha ? b : a)).kolor;
    }
    return st[0].kolor;
}

function znajdzGradienty(v) {
    const out = [];
    const re = /(repeating-)?(linear|radial|conic)-gradient\(/gi;
    let m;
    while ((m = re.exec(v))) {
        let d = 1, i = m.index + m[0].length;
        for (; i < v.length && d; i++) { if (v[i] === '(') d++; else if (v[i] === ')') d--; }
        out.push({ od: m.index, do: i, nazwa: m[0].slice(0, -1), args: v.slice(m.index + m[0].length, i - 1) });
        re.lastIndex = i;
    }
    return out;
}

const statystyka = { gradienty: 0, poswiaty: 0, cienieKolorowe: 0, tekstCienie: 0, aureole: 0, ciemnyTekst: 0, karty: 0 };

function poprawGradienty(prop, v, tekst, pseudo) {
    if (/^(-webkit-)?mask/i.test(prop)) return v;
    const gr = znajdzGradienty(v);
    if (!gr.length) return v;
    const jednaWarstwa = /^background$/i.test(prop) && dziel(v).length === 1;
    let out = '', last = 0;
    for (const g of gr) {
        const k = gradientNaKolor(g.nazwa, g.args, tekst, pseudo);
        out += v.slice(last, g.od);
        if (k === null) out += v.slice(g.od, g.do);
        else { out += jednaWarstwa ? k : `linear-gradient(${k},${k})`; statystyka.gradienty++; }
        last = g.do;
    }
    return out + v.slice(last);
}

function poprawCien(v) {
    if (/^\s*(none|inherit|initial|unset|var\([^)]*\))\s*$/i.test(v)) return v;
    const zero = (t) => /^-?0*\.?0*(px|em|rem)?$/.test(t);
    const czy = dziel(v).map((p) => p.trim()).filter(Boolean);
    const zostaw = [];
    for (let p of czy) {
        const tok = dziel(p, ' ').filter(Boolean);
        const inset = tok.some((t) => /^inset$/i.test(t));
        const dl = tok.filter((t) => /^-?[\d.]+(px|em|rem|%)?$/.test(t) || /^calc\(/i.test(t));
        const kolor = tok.find((t) => !dl.includes(t) && !/^inset$/i.test(t));
        const [x = '0', y = '0', blur = '0'] = dl;
        const ik = infoKoloru(kolor);
        if (!inset && !zero(blur) && ik.chroma > 0.25) {
            if (zero(x) && zero(y)) { statystyka.poswiaty++; continue; }
            p = p.replace(kolor, `rgba(0,0,0,${Math.min(0.5, Math.max(0.25, ik.alpha * 1.3)).toFixed(2)})`);
            statystyka.cienieKolorowe++;
        }
        zostaw.push(p);
    }
    return zostaw.length ? zostaw.join(', ') : 'none';
}

function poprawFiltr(v) {
    return v.replace(/drop-shadow\(([^()]*(?:\([^()]*\)[^()]*)*)\)/gi, (m, a) => {
        const tok = dziel(a.trim(), ' ').filter(Boolean);
        const kolor = tok.find((t) => !/^-?[\d.]+(px|em|rem)?$/.test(t));
        if (infoKoloru(kolor).chroma > 0.25) { statystyka.poswiaty++; return ''; }
        return m;
    }).replace(/^\s*$/, 'none');
}

const ZIELONE_TLO = /^(var\(--(accent|accent-bright|green)\)|#(5a9e6c|7db88c|4b8a5c|6dae7e)|rgb\(\s*90\s*,\s*158\s*,\s*108\s*\))$/i;
const BIALY = /^(white|#fff|#ffffff|#f2efe9|var\(--text-primary\)|var\(--text\))$/i;
const TLO_KARTY = /^(var\(--(bg-card|bg-surface|bg-elevated|panel|panel-2|panel-3)\)|#(2a2b2e|242528|34363a))$/i;
const NIE_KARTA = /:hover|:focus|:active|::|\b(input|textarea|select|option|button|body|html|nav|header|footer|section|main|pre|code|table|thead|tbody|th|td|tr|li|summary)\b|navbar|nav-|menu|dropdown|tooltip|modal|popup|overlay|toast|backdrop|-btn|btn|toggle|switch|tab\b|chip|tag|badge|pill|cell|kom\b/i;

// Jeden blok deklaracji (zawartość {...} albo style="").
function poprawBlok(sel, body) {
    const decl = dziel(body, ';');
    const tekst = /background-clip\s*:\s*text|text-fill-color\s*:\s*transparent/i.test(body);
    const out = [];
    const props = {};
    for (const d of decl) {
        const i = d.indexOf(':');
        if (i < 0) { out.push(d); continue; }
        const prop = d.slice(0, i).trim().toLowerCase();
        let v = d.slice(i + 1);
        if (!prop || /[{}]/.test(prop)) { out.push(d); continue; }
        if (/gradient\(/i.test(v)) v = poprawGradienty(prop, v, tekst, /::?(before|after)/.test(sel));
        if (prop === 'text-shadow' && !/^\s*none\s*(!important)?\s*$/i.test(v)) { v = ' none'; statystyka.tekstCienie++; }
        if (prop === 'box-shadow' || prop === '-webkit-box-shadow' || (/^--.*(shadow|glow)/.test(prop) && /\dpx/.test(v))) {
            const imp = /!important/i.test(v);
            v = ' ' + poprawCien(v.replace(/!important/i, '').trim()) + (imp ? ' !important' : '');
        }
        if (prop === 'filter' || prop === '-webkit-filter') v = ' ' + poprawFiltr(v.trim());
        v = mapColors(v);
        props[prop] = v.trim().replace(/\s*!important$/i, '');
        out.push(d.slice(0, i + 1) + v);
    }
    let res = out.join(';');
    const tlo = props['background'] || props['background-color'];
    if (tlo && ZIELONE_TLO.test(tlo) && props.color && BIALY.test(props.color)) {
        res = res.replace(/(^|;)(\s*color\s*:)[^;]*/i, '$1$2 #08170D');
        statystyka.ciemnyTekst++;
    }
    if (/::(before|after)/.test(sel) && /filter\s*:\s*blur\(\s*([4-9]|\d{2,})/i.test(body)) {
        res = res.replace(/\s*$/, '') + (res.trim().endsWith(';') || !res.trim() ? '' : ';') + ' display: none;';
        statystyka.aureole++;
    }
    const promien = props['border-radius'] || '';
    if (tlo && TLO_KARTY.test(tlo) && !props['box-shadow'] && sel && !NIE_KARTA.test(sel) && /var\(--(radius-(md|lg)|r-?(md|lg|xl))\)|\b(1[0-9]|[2-9][0-9])px/.test(promien)) {
        res = res.replace(/\s*$/, '') + (res.trim().endsWith(';') ? '' : ';') + ' box-shadow: var(--k-card-sh);';
        statystyka.karty++;
    }
    return res;
}

// Cały arkusz CSS: komentarze na bok, potem każdy najgłębszy blok {…} osobno (selektory zostają nietknięte).
function poprawCss(css) {
    const kom = [];
    css = css.replace(/\/\*[\s\S]*?\*\//g, (m) => `/*@@${kom.push(m) - 1}@@*/`);
    css = css.replace(/([^{}]*)\{([^{}]*)\}/g, (m, sel, body) => `${sel}{${poprawBlok(sel, body)}}`);
    return css.replace(/\/\*@@(\d+)@@\*\//g, (m, i) => kom[+i]);
}

// ------------------------------------------------------------------ skrypty

const zmianyJs = [];
function poprawJs(js, plik) {
    // kolory w napisach: trójki rgb zawsze, #hex 6/8 cyfr, #hex 3/4 cyfr tylko jako cały napis albo po dwukropku
    js = js.replace(RE_RGB, (m, p, r, s1, g, s2, b) => { const [R, G, B] = mapRgb(+r, +g, +b); return p + R + s1 + G + s2 + B; });
    js = js.replace(/(['"`:(,\s])#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-zA-Z_-])/g, (m, pre, hx) => pre + mapHex('#' + hx));
    js = js.replace(/(['"`]|:\s?)#([0-9a-fA-F]{3,4})(?=['"`;\s,)])/g, (m, pre, hx) => { zmianyJs.push(`${plik}: #${hx}`); return pre + mapHex('#' + hx); });
    const gr = (js.match(/(linear|radial|conic)-gradient\(/g) || []).length;
    if (gr) zmianyJs.push(`${plik}: ${gr}× gradient w skrypcie — sprawdź ręcznie`);
    return js;
}

// ------------------------------------------------------------------ HTML

const ATR_KOLOR = /(\s(?:fill|stroke|stop-color|flood-color|lighting-color|color|bgcolor)=")([^"]*)(")/gi;
function poprawHtmlFragment(h) {
    h = h.replace(/(\sstyle=")([^"]*)(")/gi, (m, a, v, b) => a + poprawBlok('', v.replace(/&quot;/g, '"')).replace(/"/g, '&quot;') + b);
    h = h.replace(/(\sstyle=')([^']*)(')/gi, (m, a, v, b) => a + poprawBlok('', v) + b);
    h = h.replace(ATR_KOLOR, (m, a, v, b) => a + mapColors(v) + b);
    h = h.replace(/(<meta\s+name="theme-color"\s+content=")[^"]*"/i, '$1#1D1E20"');
    return h;
}

const FONTY = 'https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,300;1,9..40,400&family=JetBrains+Mono:wght@400;500;600;700&display=swap';

function przemalujHtml(html, plik) {
    const nl = html.includes('\r\n') ? '\r\n' : '\n';
    // podział: komentarze HTML (bez zmian — bywa w nich słowo <script>), <style>, <script> (bez JSON-LD), reszta HTML
    const re = /<!--[\s\S]*?-->|(<style\b[^>]*>)([\s\S]*?)(<\/style>)|(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi;
    let out = '', last = 0, m;
    while ((m = re.exec(html))) {
        out += poprawHtmlFragment(html.slice(last, m.index));
        if (m[0].startsWith('<!--')) out += m[0];
        else if (m[1]) out += m[1] + poprawCss(m[2]) + m[3];
        else if (/application\/(ld\+)?json/i.test(m[4]) || /type="(text\/template|x-shader)/i.test(m[4])) out += m[0];
        else out += m[4] + poprawJs(m[5], plik) + m[6];
        last = re.lastIndex;
    }
    out += poprawHtmlFragment(html.slice(last));

    // logo w pasku nawigacji: nowy znak
    out = out.replace(/(<img\b[^>]*?\bsrc=")((?:\.\.\/|\.\/|\/)?)img\/t-olimpians-logo\.jpg(")/g, '$1$2img/logo/t-olimpians-znak.svg$3');
    // czcionki z grubościami używanymi przez klawisze
    out = out.replace(/https:\/\/fonts\.googleapis\.com\/css2\?family=(?=[^"]*Syne)(?=[^"]*DM\+Sans)[^"]*/g, FONTY);
    // znacznik + wspólny arkusz na końcu <head>
    out = out.replace(/(\s*)<\/head>/i, `$1    ${ZNACZNIK}${nl}    ${ARKUSZ}$1</head>`);
    return out;
}

// ------------------------------------------------------------------ uruchomienie

const args = process.argv.slice(2);
const SUCHO = args.includes('--sucho');
const wybrane = args.filter((a) => !a.startsWith('--'));
const pliki = wybrane.length ? wybrane : [...STRONY, ...ARKUSZE_CSS];

let zmienione = 0;
for (const rel of pliki) {
    const plik = path.join(ROOT, rel);
    const stary = fs.readFileSync(plik, 'utf8');
    if (stary.includes(ZNACZNIK) || stary.includes('/* motyw: klawiatura */')) { console.log('pomijam (już przemalowany):', rel); continue; }
    for (const k of Object.keys(statystyka)) statystyka[k] = 0;
    const nowy = rel.endsWith('.css') ? '/* motyw: klawiatura */\n' + poprawCss(stary) : przemalujHtml(stary, rel);
    const s = Object.entries(statystyka).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ');
    console.log(`${rel}: ${s || 'tylko kolory'}`);
    if (!SUCHO && nowy !== stary) { fs.writeFileSync(plik, nowy, 'utf8'); zmienione++; }
}
if (zmianyJs.length) console.log('\nDo przejrzenia w skryptach:\n  ' + zmianyJs.join('\n  '));
console.log(`\n${SUCHO ? 'Na sucho — nic nie zapisano' : `Zapisano ${zmienione} plików`}.`);
