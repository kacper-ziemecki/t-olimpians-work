// Klocki i szablon stron z lekcjami algorytmów (algorytmy/*.html). Treść tematu: algorytmy/generator/<temat>.js.
// Klocki zwracają HTML i przy okazji zbierają programy (z danymi i wynikami) do sprawdzenia: buduj.js --sprawdz.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => esc(s).replace(/"/g, '&quot;');

// ------------------------------------------------------------------ kolorowanie C++
const SLOWA = new Set(['for', 'while', 'do', 'if', 'else', 'return', 'break', 'continue', 'using', 'namespace', 'true', 'false', 'switch', 'case', 'default', 'new', 'struct', 'public']);
const TYPY = new Set(['int', 'long', 'double', 'char', 'bool', 'void', 'string', 'vector', 'map', 'set', 'unordered_map', 'pair', 'auto', 'const', 'size_t']);
function koloruj(kod) {
    const span = (k, t) => `<span class="${k}">${esc(t)}</span>`;
    return kod.split('\n').map((w) => {
        if (/^\s*#/.test(w)) {
            const m = w.match(/^(\s*#\w+)(\s*)(.*)$/);
            return span('pp', m[1]) + m[2] + span('inc', m[3]);
        }
        let out = '', i = 0;
        while (i < w.length) {
            const r = w.slice(i);
            let m;
            if (r.startsWith('//')) { out += span('cm', r); break; }
            if ((m = r.match(/^\s+/))) out += m[0];
            else if ((m = r.match(/^"(?:\\.|[^"\\])*"|^'(?:\\.|[^'\\])'/))) out += span('str', m[0]);
            else if ((m = r.match(/^\d[\d.eELl]*/))) out += span('num', m[0]);
            else if ((m = r.match(/^[A-Za-z_]\w*/))) {
                const x = m[0];
                out += SLOWA.has(x) ? span('kw', x) : TYPY.has(x) ? span('tp', x) : /^\s*\(/.test(r.slice(x.length)) ? span('fn', x) : span('var', x);
            } else if ((m = r.match(/^(?:<<|>>|<=|>=|==|!=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|%=|[-+*/%=<>!?:;,.&|^~])/))) out += span('op', m[0]);
            else { m = [r[0]]; out += esc(r[0]); }
            i += m[0].length;
        }
        return out;
    }).join('\n');
}

// ------------------------------------------------------------------ zbieranie programów do sprawdzenia
const programy = [];
const GLOWA = '#include <bits/stdc++.h>\nusing namespace std;\n';
function zapamietaj(nazwa, kod, testy) {
    const caly = /int\s+main\s*\(/.test(kod) ? (/#include/.test(kod) ? kod : GLOWA + kod) : `${GLOWA}int main() {\n${kod}\n    return 0;\n}`;
    programy.push({ nazwa, kod: caly, testy });
}

// ------------------------------------------------------------------ klocki
const akapity = (a) => a.map((x) => (/^\s*<(div|ul|ol|table|p|pre)/.test(x) ? x : `<p>${x}</p>`)).join('\n');
const tekst = (...a) => `<div class="tekst reveal">\n${akapity(a)}\n</div>`;
const pod = (t) => `<h3 class="pod reveal">${t}</h3>`;
const ramka = (tytul, html, klasa = '') => `<div class="ramka ${klasa} reveal"><span class="ramka-tytul">${tytul}</span>${html}</div>`;
const uwaga = (t, h) => ramka(t, h, 'uwaga');
const zapamietajto = (t, h) => ramka(t, h, 'zapamietaj');
const wzorek = (t) => `<div class="wzorek">${t}</div>`;

function kodBlok(nazwa, kod) {
    return `<div class="code-block">
<div class="code-block-header"><div class="code-dots"><span></span><span></span><span></span></div><div class="code-block-title">${esc(nazwa)}</div></div>
<pre><code>${koloruj(kod)}</code></pre>
</div>`;
}
// io: [[wejście, wyjście], …]; wejście '' = program nic nie czyta. sprawdz: false — nie uruchamiaj (np. program ma być zły).
function kod(nazwa, zrodlo, io = [], opcje = {}) {
    zrodlo = zrodlo.replace(/^\n+|\s+$/g, '');
    if (io.length && opcje.sprawdz !== false) zapamietaj(nazwa, zrodlo, io);
    const wiele = io.length > 1;
    const wy = io.map(([we, w], i) => (we ? `<div class="output-label">▶ Wejście${wiele ? ' ' + (i + 1) : ''}</div>\n<div class="output-box wejscie-box">${esc(we)}</div>\n` : '') +
        `<div class="output-label">▶ Wyjście${wiele ? ' ' + (i + 1) : ''}</div>\n<div class="output-box${opcje.zle ? ' zle-box' : ''}">${esc(w)}</div>`).join('\n');
    return kodBlok(nazwa, zrodlo) + '\n' + wy;
}
// dwie kolumny; napisy bez znaczników opakowuje w akapity
const strona = (x) => (Array.isArray(x) ? `<div class="tekst">\n${akapity(x)}\n</div>` : x);
const obok = (l, p) => `<div class="two-col">\n<div class="reveal reveal-left">\n${strona(l)}\n</div>\n<div class="reveal reveal-right">\n${strona(p)}\n</div>\n</div>`;

// rząd pudełek: wartości, numer pierwszego, klasy pudełek { numer: 'hl' | 'zm' | 'ok' | 'szare' }
function tab(nazwa, wart, od = 1, klasy = {}) {
    const kom = wart.map((v, i) => `<div class="tab-kom${klasy[i + od] ? ' ' + klasy[i + od] : ''}"><span class="tab-w">${esc(v)}</span><span class="tab-i">${i + od}</span></div>`).join('');
    return `<div class="tab-rys tab-od${od}" role="img" aria-label="${escA(nazwa)}: ${wart.map((v, i) => `[${i + od}] = ${escA(v)}`).join(', ')}"><span class="tab-nazwa">${nazwa}</span><div class="tab-komorki">${kom}</div></div>`;
}
const zakres = (a, b, k) => Object.fromEntries(Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => [a + i, k]));
const opis = (t) => `<div class="schemat-opis">${t}</div>`;
// Gdy w rysunku są tablice od 0 i od 1 (a i P), wyrównujemy numery: a[i] stoi dokładnie nad P[i].
// Gdy wszystkie zaczynają się tak samo, ale mają nazwy różnej długości, wystarczy wyrównać nazwy (tab-nazwy).
function rysunek(...x) {
    const razem = x.join('\n');
    const grupa = razem.includes('tab-od0') && razem.includes('tab-od1');
    const nazwy = [...razem.matchAll(/tab-nazwa">([^<]*)</g)].map((m) => m[1].length);
    const naz = Math.max(1, ...nazwy);
    const klasa = grupa ? 'tab-grupa' : nazwy.some((x) => x !== naz) ? 'tab-nazwy' : '';
    return `<div class="reveal${klasa ? ' ' + klasa : ''}"${klasa ? ` style="--naz:${naz}ch"` : ''}>\n${razem}\n</div>`;
}

function tabela(glowa, wiersze, klasa = '') {
    return `<div class="metody-wrap reveal"><table class="metody ${klasa}"><thead><tr>${glowa.map((g) => `<th>${g}</th>`).join('')}</tr></thead><tbody>\n` +
        wiersze.map((w) => `<tr>${w.map((k) => `<td>${k}</td>`).join('')}</tr>`).join('\n') + '\n</tbody></table></div>';
}
// pytania: { p: treść, k: kod, we: wejście, o: odpowiedź, d: dlaczego }; pytanie z kodem jest sprawdzane kompilatorem
function quiz(wstep, pytania) {
    const q = pytania.map((x) => {
        if (x.k) zapamietaj('quiz: ' + x.k.slice(0, 40), x.k, [[x.we || '', x.o]]);
        return `<div class="quiz">
<div class="quiz-pyt">${x.p}</div>${x.k ? `\n<pre class="quiz-kod"><code>${koloruj(x.k)}</code></pre>` : ''}${x.we ? `\n<div class="quiz-wejscie">Wejście: <code>${esc(x.we)}</code></div>` : ''}
<details><summary>Pokaż odpowiedź</summary><div class="quiz-odp"><span class="wynik">${esc(x.o)}</span>${x.d}</div></details>
</div>`;
    }).join('\n');
    return `<div class="quiz-blok reveal">
<div class="quiz-blok-gora"><span class="quiz-etykieta">Sprawdź się w głowie</span><p>${wstep}</p></div>
<div class="quiz-lista">
${q}
</div>
</div>`;
}
// „spróbuj sam”: krótkie zadanie na kartkę z ukrytym rozwiązaniem
const kartka = (tytul, tresc, odp) => `<div class="kartka reveal"><span class="kartka-tytul">Na kartce</span><h4>${tytul}</h4><p>${tresc}</p><details><summary>Pokaż rozwiązanie</summary><div class="kartka-odp">${odp}</div></details></div>`;

const cwiczenia = (nr) => `<!-- cwiczenia:${nr} -->\n<!-- /cwiczenia:${nr} -->`;
const czesc = (id, nr, etykieta, tytul, ...tresc) => `<section class="syntax-section" id="${id}">
<span class="section-label reveal">${nr} — ${etykieta}</span>
<h2 class="reveal">${tytul}</h2>
${tresc.join('\n\n')}
</section>`;
const karty = (l) => `<div class="krok-plan reveal">\n${l.map(([nr, t, o]) => `<div class="krok-plan-karta"><span class="krok-plan-nr">${nr}</span><h4>${t}</h4><p>${o}</p></div>`).join('\n')}\n</div>`;
const sciaga = (l) => `<div class="wzor reveal">\n${l.map(([t, k, o]) => `<div class="wzor-karta"><h4>${t}</h4><pre>${esc(k)}</pre><p>${o}</p></div>`).join('\n')}\n</div>`;
const porady = (l) => `<div class="tips-grid">\n${l.map(([i, t, o]) => `<div class="tip-card reveal"><div class="tip-icon">${i}</div><div class="tip-title">${t}</div><div class="tip-text">${o}</div></div>`).join('\n')}\n</div>`;

// ------------------------------------------------------------------ szablon
function szablon(t) {
    const url = `https://t-olimpians.com/algorytmy/${t.plik}.html`;
    return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(t.tytul)} — T-Olimpians</title>
<meta name="description" content="${escA(t.opis)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="T-Olimpians Team Poland">
<meta property="og:locale" content="pl_PL">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${escA(t.tytul)} — T-Olimpians">
<meta property="og:description" content="${escA(t.opis)}">
<meta property="og:image" content="https://t-olimpians.com/img/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../img/favicon2.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${t.czcionki}
<!-- Plik powstaje z algorytmy/generator/${t.plik}.js: node algorytmy/generator/buduj.js ${t.plik} -->
<link rel="stylesheet" href="lekcja.css">
${(t.style || []).map((x) => `<link rel="stylesheet" href="${x}">\n`).join('')}<meta name="motyw" content="klawiatura">
<link rel="stylesheet" href="/motyw/klawiatura.css">
<!-- NAVBAR-HEAD:START -->
<!-- NAVBAR-HEAD:END -->
</head>
<body>
<canvas id="particles"></canvas>

<!-- NAVBAR:START -->
<!-- NAVBAR:END -->

<section class="hero">
<div class="hero-badge">${t.znaczek}</div>
<h1>${t.h1}</h1>
<p>${t.wstep}</p>
<div class="hero-actions">
<a class="btn-primary" href="#jak-sie-uczyc">Zacznij naukę</a>
<a class="btn-ghost" href="#baza">Baza zadań</a>
<a class="btn-ghost" href="${t.roadmapa}">← ${t.roadmapaNazwa || 'Roadmapa'}</a>
</div>
<div class="liczby">
<!-- liczby -->
<!-- /liczby -->
${(t.liczbyExtra || []).map(([n, o]) => `<span class="liczby-poz"><b>${n}</b> ${o}</span>\n`).join('')}</div>
</section>

<div class="divider"></div>

<main>
${t.czesci.join('\n\n')}
</main>

<footer>
<span>© 2026 T-Olimpians Team Poland</span>
<span class="stopka-linki"><a href="/">Home</a> · <a href="${t.roadmapa}">${t.roadmapaStopka || 'Roadmapa na finalistę OIJ'}</a> · ${esc(t.stopka)}</span>
</footer>

<script src="lekcja.js"></script>
<script src="ramki.js"></script>
<script src="${t.plik}.js"></script>
<script type="module" src="/track.js"></script>
</body>
</html>
`;
}

module.exports = { programy, esc, koloruj, tekst, pod, ramka, uwaga, zapamietajto, wzorek, kod, kodBlok, obok, tab, zakres, opis, rysunek, tabela, quiz, kartka, cwiczenia, czesc, karty, sciaga, porady, szablon };
