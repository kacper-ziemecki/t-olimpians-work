#!/usr/bin/env node
// Wpisuje materiały i zadania lekcji „DP na drzewach” do kompendium (network-data.json, temat „DP na drzewach”).
// Zagadnienie „DP na drzewach” i jego zadania zostają bez zmian (postęp uczniów jest zapisany pod tymi nazwami).
// Uruchom z dowolnego miejsca: node algorytmy/generator/dp-na-drzewach-kompendium.js
const fs = require('fs');
const path = require('path');
const { zadania, materialy } = require('./dp-na-drzewach-baza');
const PLIK = path.join(__dirname, '..', '..', 'network-data.json');
const LEKCJA = 'https://t-olimpians.com/algorytmy/dp-na-drzewach.html';
const GRUPY = [
    ['T-Olimpians · części 1–3: od drzewa do pierwszego DP', [1, 2, 3], 'Korzeń, dzieci, wynik liczony od liści, stan i decyzja.'],
    ['T-Olimpians · części 4–5: dwa stany i liczenie sposobów', [4, 5], 'Wziąć czy nie wziąć oraz na ile sposobów.'],
    ['T-Olimpians · części 6–7: średnica i wkład krawędzi', [6, 7], 'Najdłuższe ścieżki i sumy po wszystkich parach.'],
    ['T-Olimpians · części 8–9: przekorzenianie', [8, 9], 'Wynik dla każdego wierzchołka jako korzenia.'],
    ['T-Olimpians · części 10–14: poziom II etapu OI', [10, 11, 12, 13, 14], 'Więcej stanów, plecak, kolejność dzieci, zgadywanie wyniku, rozłączne ścieżki.'],
    ['T-Olimpians · części 15–18: finał OI', [15, 16, 17, 18], 'Mniejszy do większego, drzewo wirtualne, cykle i zmiany w drzewie.'],
];
const POZIOM = [null, 'latwe', 'latwe', 'srednie', 'trudne', 'trudne'];
const klucz = (u) => u.replace(/\?.*$/, '');

const raw = fs.readFileSync(PLIK, 'utf8');
const crlf = raw.includes('\r\n'), d = JSON.parse(raw);
const temat = d.flatMap((c) => c.topics).find((t) => t.name === 'DP na drzewach');
const stare = temat.sections.filter((s) => !s.name.startsWith('T-Olimpians · '));
stare[0].links = [{ label: 'Lekcja T-Olimpians: DP na drzewach od zera do finalisty OI', url: LEKCJA }];
const byly = new Set(stare.flatMap((s) => [...(s.videos || []), ...(s.tasks || [])]).map((x) => klucz(x.url).includes('youtube') ? x.url : klucz(x.url)));
temat.sections = stare.concat(GRUPY.map(([name, nry, note]) => {
    const m = nry.flatMap((n) => materialy[n]).filter((x) => !byly.has(x.url));
    const z = nry.flatMap((n) => zadania[n]).filter((x) => !byly.has(klucz(x.url))).sort((a, b) => a.poziom - b.poziom);
    return {
        name, note,
        videos: m.filter((x) => x.typ === 'film').map((x) => ({ title: x.tytul, url: x.url, author: `${x.autor} · ${x.jezyk}`, duration: x.czas })),
        links: [{ label: `Lekcja: część ${nry[0]}`, url: `${LEKCJA}#c${nry[0]}` }, ...m.filter((x) => x.typ === 'tekst').map((x) => ({ label: `${x.tytul} (${x.autor}, ${x.jezyk})`, url: x.url }))],
        tasks: z.map((x) => ({ name: `${x.nazwa} (${x.skad}${x.ocena ? ', ' + x.ocena : ''})`, url: x.url, level: POZIOM[x.poziom] })),
    };
}));
const s = JSON.stringify(d, null, 2) + (/\n$/.test(raw) ? '\n' : '');
fs.writeFileSync(PLIK, crlf ? s.replace(/\n/g, '\r\n') : s, 'utf8');
console.log(temat.sections.map((x) => `${x.name}: filmy ${(x.videos || []).length}, linki ${(x.links || []).length}, zadania ${x.tasks.length}`).join('\n'));
