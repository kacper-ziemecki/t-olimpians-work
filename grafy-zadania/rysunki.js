// Jaki rysunek pokazać przy pierwszym przykładzie (tytuł zadania → rodzaj). Dane rysunku czyta z wejścia przykładu funkcja zRysunku.
//   g graf, d graf skierowany, t drzewo podane krawędziami, p drzewo podane rodzicami (0 = korzeń), p2 rodzice wierzchołków 2…n,
//   f strzałka z każdego wierzchołka, b plansza ze znaków, h plansza z liczb; w na końcu = z wagami, 1 = jeden dodatkowy wiersz przed krawędziami
const K = {
  g: ['Czy się znają?', 'Samotne miasta', 'Najpopularniejszy uczeń', 'Adjacency List', 'Zamknięte miasto', 'Wspólni znajomi', 'Znajomy znajomego', 'The Great Revegetation',
    'Czy to ścieżka?', 'Czy to cykl?', 'Paczka przyjaciół', 'Triangle (Easier)', 'Network Topology', 'Milion pytań', 'Dwa zapisy, jeden graf', 'Brakujące drogi', 'Ile połączeń z jedną przesiadką?',
    'Ilu was tam jest?', 'Count Connected Components', 'Największa grupa', 'Numery składowych', 'Czy jest cykl?', 'Wejście i wyjście', 'Building Roads', 'Building Teams', 'Cthulhu',
    'Ile autokarów?', 'Odcięte miasta', 'Zerwany most', 'Czy to drzewo?'],
  g1: ['Drogi między regionami', 'Peaks', 'Kolorowa mapa', 'Latarnie'],
  gw: ['Najdłuższa droga', 'Kilometry przy mieście', 'Najbliższy sąsiad', 'Koszt trasy', 'Drogi od najkrótszej', 'Ciężarówka'],
  d: ['Ulice jednokierunkowe', 'Odwróć strzałki', 'Czy da się zawrócić?', 'Dobra kolejność nauki', 'Kto usłyszy plotkę?', 'Lajki'],
  t: ['Liście drzewa', 'Star or Not', 'Simple path', 'Jedyna droga', 'Rozcięte drzewo', 'Ki', 'Takahashi Tour', 'Erase Leaves', 'Stolica'],
  t1: ['Kefa and Park'],
  tw: ['Even Relation', 'Najdalsze wioski'],
  p: ['Korzeń i liście', 'Foldery', 'Rodzeństwo', 'Mrówka schodzi z drzewa', 'Spływ kajakowy', 'Wspólny szef', 'Najlepszy dział', 'Czy to mój przełożony?'],
  p2: ['Christmas Spruce', 'Drzewo genealogiczne', 'Coloring a Tree'],
  f: ['Badge', 'Love Triangle', 'Macka i głowa meduzy', 'Find it!', 'Podaj dalej'],
  b: ['Ruchy skoczka', 'Ile krawędzi ma plansza?', 'Plansza na listę sąsiedztwa', 'Minesweeper', 'Kałuże po skosie', 'Sąsiedzi w ławkach', 'Labirynt', 'Kret i skarby', 'Największe jezioro',
    'Robot sprzątający', 'Bezpieczne pola', 'Statki', 'Miejsce na biwak', 'Grid Repainting 2', 'Kolorowa mozaika', 'Zamknięte jeziora', 'Wędrówka skoczka', 'Owce i wilki', 'Klucz i drzwi',
    'Counting Rooms', 'Getting Gold', 'Jedna ściana', 'Portale', 'Takie same wyspy', 'Fox And Two Dots'],
  h: ['Kulka', 'Szczyty', 'Powódź'],
};
const RODZAJ = {}; for (const k in K) for (const t of K[k]) RODZAJ[t] = k;

function zRysunku(k, we) {
  const w = we.split('\n'), l = (x) => x.trim().split(/\s+/).map(Number), n = l(w[0])[0];
  if (k === 'b') { const p = w.slice(1).filter((x) => x.length === w[1].length && !/^[GDLP]+$/.test(x)); return { b: p }; }
  if (k === 'h') return { h: w.slice(1).map(l) };
  if (k === 'f') return { n, d: 1, e: l(w[1]).map((x, i) => [i + 1, x]) };
  if (k === 'p' || k === 'p2') { const p = k === 'p' ? l(w[1]) : [0, ...l(w.slice(1, w[1].includes(' ') ? 2 : n).join(' '))]; return { n, k: p.indexOf(0) + 1, e: p.map((x, i) => [x, i + 1]).filter((x) => x[0]) }; }
  const od = k.includes('1') ? 2 : 1, ile = k[0] === 't' ? n - 1 : l(w[0])[1];
  const o = { n, e: w.slice(od, od + ile).map((x) => l(x).slice(0, k.includes('w') ? 3 : 2)) };
  if (k[0] === 'd') o.d = 1;
  if (k.includes('w')) o.w = 1;
  if (k[0] === 't') o.k = 1;
  return o;
}
module.exports = { RODZAJ, zRysunku };
