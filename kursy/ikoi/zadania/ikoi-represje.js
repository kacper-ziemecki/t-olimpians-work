const { drzewo } = require('../../../zadania-tematowe-app/plus.js');
module.exports = {
    id: 'ikoi-represje',
    szkopul: '1rep',
    zrodlo: 'IKOI 2026/2027',
    title: 'Represje',
    level: 'srednie',
    time_limit: '3 s',
    memory_limit: '128 MB',
    statement: [
        'Podziemna organizacja ma kryjówki w n miastach. Miasta łączy n − 1 dwukierunkowych dróg i z każdego miasta da się dojechać do każdego innego. Każda kryjówka należy do jednej z trzech siatek, oznaczonych numerami 1, 2 i 3.',
        'Odległość dwóch miast to liczba dróg na trasie między nimi. Dla każdej siatki oblicz sumę odległości po wszystkich nieuporządkowanych parach różnych miast należących do tej siatki.',
    ],
    input_format: [
        'W pierwszym wierszu jest liczba całkowita n.',
        'W drugim wierszu jest n liczb: i-ta z nich to numer siatki miasta i.',
        'W każdym z kolejnych n − 1 wierszy są dwie liczby a i b: numery miast połączonych drogą.',
    ],
    output_format: ['Wypisz trzy wiersze. W i-tym wierszu wypisz sumę odległości dla siatki i.'],
    constraints: ['1 ≤ n ≤ 1 000 000', 'numery siatek należą do zbioru {1, 2, 3}', '1 ≤ a, b ≤ n, a ≠ b'],
    examples: [
        { input: '6\n1 2 1 1 3 3\n1 2\n2 3\n3 4\n2 5\n5 6', note: 'Do siatki 1 należą miasta 1, 3 i 4. Odległości: z 1 do 3 — 2, z 1 do 4 — 3, z 3 do 4 — 1, razem 6. W siatce 2 jest tylko jedno miasto, więc nie ma żadnej pary. W siatce 3 są miasta 5 i 6 w odległości 1.' },
    ],
    hint: 'Zamiast sumować po parach, sumuj po drogach: ile par danej siatki przejeżdża przez ustaloną drogę?',
    testy: ['1\n2', '2\n3 3\n2 1', '3\n1 2 1\n1 2\n2 3', ['drzewo', 10, 'los', '123'], ['drzewo', 100, 'glebokie', '123'], ['drzewo', 1500, 'los', '1123'], ['drzewo', 270000, 'sciezka', '1'], ['drzewo', 270000, 'los', '123'], ['drzewo', 270000, 'miotla', '1223'], ['drzewo', 270000, 'gwiazda', '122222']],
    stres: (r) => { const n = r.int(1, 9); return `${n}\n${r.liczby(n, 1, 3).join(' ')}\n${drzewo(r, n, r.z(['los', 'glebokie', 'sciezka', 'gwiazda'])).map((k) => k.join(' ')).join('\n')}`; },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], k = t.slice(1, n + 1), out = [0, 0, 0];
        const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : 1e9)));
        for (let i = 0; i < n - 1; i++) { const a = t[n + 1 + 2 * i] - 1, b = t[n + 2 + 2 * i] - 1; d[a][b] = d[b][a] = 1; }
        for (let x = 0; x < n; x++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][x] + d[x][j]);
        for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (k[i] === k[j]) out[k[i] - 1] += d[i][j];
        return out.join('\n');
    },
};
