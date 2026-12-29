module.exports = {
    id: 'ikoi-tetris',
    szkopul: '1tet',
    zrodlo: 'IKOI 2026/2027',
    title: 'Tetris 2D',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'Na płaską półkę o szerokości d spada po kolei n klocków. Każdy klocek jest prostokątem o wysokości 1 i leci pionowo w dół, bez obracania się i przesuwania na boki.',
        'Klocek zatrzymuje się, gdy pod nim znajdzie się półka albo któryś z klocków leżących wcześniej, i zostaje w tym miejscu do końca — nawet jeśli podparty jest tylko z jednej strony. Następny klocek zaczyna spadać dopiero wtedy, gdy poprzedni już leży. Klocki, które stykają się tylko bokami, nie zatrzymują się nawzajem.',
        'Na jakiej wysokości nad półką jest najwyższy punkt całej budowli?',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite d i n: szerokość półki i liczba klocków.',
        'W każdym z kolejnych n wierszy są dwie liczby l i x: szerokość klocka i położenie jego lewego brzegu. Klocek zajmuje miejsce od x do x + l, a półka od 0 do d. Klocki są podane w kolejności spadania.',
    ],
    output_format: ['Wypisz jedną liczbę całkowitą: wysokość najwyższego punktu po upadku wszystkich klocków.'],
    constraints: ['1 ≤ d ≤ 1 000 000', '1 ≤ n ≤ 20 000', '1 ≤ l ≤ d', '0 ≤ x', 'x + l ≤ d'],
    examples: [
        { input: '7 5\n4 0\n2 5\n3 3\n2 1\n3 2', note: 'Klocki 1 i 2 leżą na półce. Klocek 3 zajmuje miejsce od 3 do 6 i opiera się na obu, więc jego góra jest na wysokości 2. Klocek 4 (od 1 do 3) styka się z klockiem 3 tylko bokiem i też kładzie się na klocku 1. Klocek 5 (od 2 do 5) trafia na klocki 3 i 4, jego góra jest na wysokości 3.' },
    ],
    hint: 'Dla każdego miejsca półki pamiętaj, jak wysoko sięga tam budowla. Nowy klocek pyta o największą taką wysokość pod sobą, a potem ustawia nową na całej swojej szerokości.',
    testy: ['1 3\n1 0\n1 0\n1 0', '6 3\n2 0\n2 2\n2 4', ['los', 20, 30, 1, 6], ['los', 5000, 2000, 1, 200], ['los', 1000000, 20000, 400000, 1000000], ['schody', 1000000, 20000, 60000], ['los', 1000000, 20000, 1, 3000], ['los', 999999, 20000, 1, 999999]],
    stres: (r) => { const d = r.int(1, 10); return TolPlus.zadania['ikoi-tetris'].gen.los(r, d, r.int(1, 12), 1, r.int(1, d)); },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), h = new Array(t[0]).fill(0);
        for (let i = 2; i < t.length; i += 2) {
            const l = t[i], x = t[i + 1]; let m = 0;
            for (let j = x; j < x + l; j++) m = Math.max(m, h[j]);
            for (let j = x; j < x + l; j++) h[j] = m + 1;
        }
        return String(Math.max(...h));
    },
};
