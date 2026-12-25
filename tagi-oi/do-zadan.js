/* Przenosi tagi i ścieżki rozwiązań do list zadań na stronie zadania-oi-oij.html.
 *   OI:  tagi-oi/tagi.json              → zadania-oi.json   (tags = tagi szczegółowe, tematy = tematy-rodzice)
 *   OIJ: zadania-oij/tagi-algorytmy.json → zadania-oij.json (tags)
 *   rozw = plik w zadania-oi/ albo zadania-oij/ (brak pola = nie ma rozwiązania, karta nie ma przycisku)
 *   opisy tagów OI → tagi-oi/opisy.json (dymki)
 * Uruchomienie z głównego folderu: node tagi-oi/do-zadan.js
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

const tagi = czytaj('tagi-oi/tagi.json');
const pliki = new Set(fs.readdirSync(path.join(R, 'zadania-oi')));
const plikOi = z => {
    if (z.zrodlo === 'tresc') return null;   // otagowane z samej treści: rozwiązania nie ma
    const s = slug(z.nazwa);
    return [WYJATKI[z.id], `${s}_${rzym(z.edycja)}_oi`, s].filter(Boolean).map(x => x + '.cpp').find(x => pliki.has(x)) || null;
};

function przenies(plik, zrodlo) {
    const zadania = czytaj(plik);
    let bez = 0, zRozw = 0;
    for (const t of zadania) {
        const z = zrodlo.get(klucz(t.url));
        delete t.tags; delete t.tematy; delete t.rozw; delete t.tagiSpolecznosc;
        if (!z) { bez++; continue; }
        if (z.tags.length) t.tags = z.tags;
        if (z.tematy) t.tematy = z.tematy;
        if (z.rozw) { t.rozw = z.rozw; zRozw++; }
    }
    fs.writeFileSync(path.join(R, plik), JSON.stringify(zadania, null, 2) + '\n');
    console.log(`${plik}: ${zadania.length} zadań, bez tagów w źródle ${bez}, z rozwiązaniem ${zRozw}`);
}

przenies('zadania-oi.json', new Map(tagi.zadania.map(z => [klucz(z.url),
    { tags: z.szczegoly, tematy: [...z.tagi, ...z.brak], rozw: plikOi(z) }])));
przenies('zadania-oij.json', new Map(czytaj('zadania-oij/tagi-algorytmy.json').zadania.map(z => [klucz(z.szkopul),
    { tags: z.tagi, rozw: z.plik && fs.existsSync(path.join(R, 'zadania-oij', z.plik)) ? z.plik : null }])));
fs.writeFileSync(path.join(R, 'tagi-oi/opisy.json'),
    JSON.stringify(Object.fromEntries(Object.entries(tagi.slownik).map(([k, v]) => [k, v.opis]))) + '\n');
