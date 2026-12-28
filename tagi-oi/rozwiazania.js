/* Dopisuje do list zadań na stronie zadania-oi-oij.html pliki z rozwiązaniami (pole "rozw").
 *   OI:  zadania-oi/*.cpp  → zadania-oi.json
 *   OIJ: zadania-oij/*.cpp → zadania-oij.json
 * Brak pola = nie ma rozwiązania, więc karta zadania nie ma przycisku. Tagów nie rusza.
 * Uruchomienie z głównego folderu: node tagi-oi/rozwiazania.js
 * Potem podbij DATA_VERSION i wersje w <link rel="preload"> w zadania-oi-oij.html.
 */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const czytaj = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const klucz = u => (/\/problem\/([\w=-]+)/.exec(u || '') || [])[1];
const rzym = n => { let r = ''; for (const [v, s] of [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]) while (n >= v) { r += s; n -= v; } return r; };
const slug = n => n.normalize('NFC').toLowerCase().replace(/^zadanie /, '').replace(/[?:"*<>|/\\]/g, '').trim().replace(/\s+/g, '_');

// Zadania, których nazwa w archiwum Szkopuła różni się od nazwy pliku.
const WYJATKI = { 'oi5-2-okn': 'okno', 'oi27-3-pow': 'powtórzenia_xxvii_oi', 'oi30-3-sie': 'sieć_społecznościowa' };

const pliki = new Set(fs.readdirSync(path.join(R, 'zadania-oi')));
const plikOi = z => {
    if (z.zrodlo === 'tresc') return null;   // otagowane z samej treści: rozwiązania nie ma
    const s = slug(z.nazwa);
    return [WYJATKI[z.id], `${s}_${rzym(z.edycja)}_oi`, s].filter(Boolean).map(x => x + '.cpp').find(x => pliki.has(x)) || null;
};

function dopisz(plik, rozwiazania) {
    const zadania = czytaj(plik);
    const bez = [];
    for (const t of zadania) {
        delete t.rozw;
        const r = rozwiazania.get(klucz(t.url));
        if (r) t.rozw = r; else bez.push(`${t.year}/${t.stage} ${t.code}`);
    }
    fs.writeFileSync(path.join(R, plik), JSON.stringify(zadania, null, 2) + '\n');
    console.log(`${plik}: ${zadania.length} zadań, bez rozwiązania ${bez.length}: ${bez.join(', ')}`);
}

dopisz('zadania-oi.json', new Map(czytaj('tagi-oi/tagi.json').zadania.map(z => [klucz(z.url), plikOi(z)])));
dopisz('zadania-oij.json', new Map(czytaj('zadania-oij/tagi-algorytmy.json').zadania.map(z =>
    [klucz(z.szkopul), z.plik && fs.existsSync(path.join(R, 'zadania-oij', z.plik)) ? z.plik : null])));
