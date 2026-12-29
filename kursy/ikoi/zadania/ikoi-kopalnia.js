module.exports = {
    id: 'ikoi-kopalnia',
    szkopul: '2kop',
    zrodlo: 'IKOI 2026/2027',
    title: 'Kopalnia złota',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'Na mapie kopalni zaznaczono n samorodków złota. Bajtazar może wybrać dla siebie działkę: prostokąt o szerokości s i wysokości w, o bokach równoległych do osi. Działki nie wolno obracać, ale można ją położyć w dowolnym miejscu mapy.',
        'Do działki należą samorodki leżące w jej środku i na jej brzegu. Oblicz, ile najwięcej samorodków może się znaleźć na jednej działce.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite s i w: szerokość działki (wzdłuż osi x) i jej wysokość (wzdłuż osi y).',
        'W drugim wierszu jest liczba n — liczba samorodków.',
        'W każdym z kolejnych n wierszy są dwie liczby x i y — współrzędne samorodka.',
    ],
    output_format: ['Wypisz jedną liczbę: największą liczbę samorodków na jednej działce.'],
    constraints: ['1 ≤ s, w ≤ 10 000', '1 ≤ n ≤ 15 000', '−30 000 ≤ x, y ≤ 30 000'],
    examples: [
        { input: '3 2\n6\n0 0\n2 1\n3 2\n4 2\n1 5\n6 0', note: 'Działka o przeciwległych rogach (0, 0) i (3, 2) zawiera samorodki (0, 0), (2, 1) i (3, 2) — dwa z nich leżą w jej rogach. Czterech samorodków nie obejmie żadna działka.' },
    ],
    hint: 'Przesuwaj pionowy pas o szerokości s od lewej do prawej. Dla samorodków, które są w pasie, trzeba umieć szybko powiedzieć, na jakiej wysokości położyć działkę.',
    testy: ['1 1\n1\n-30000 30000', '10000 10000\n4\n-30000 -30000\n-20000 -20000\n30000 30000\n-20000 -30000', '2 1\n5\n0 0\n0 0\n2 1\n3 1\n-1 0', ['los', 5, 7, 60, 20], ['los', 100, 300, 1000, 1000], ['los', 10000, 10000, 15000, 30000], ['skupiska', 700, 900, 15000], ['los', 3000, 1, 15000, 30000], ['kolumna', 1, 10000, 15000]],
    stres: (r) => { const n = r.int(1, 9), m = r.int(1, 8); let s = `${r.int(1, 5)} ${r.int(1, 5)}\n${n}`; for (let i = 0; i < n; i++) s += `\n${r.int(-m, m)} ${r.int(-m, m)}`; return s; },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), [s, w, n] = t, p = [];
        for (let i = 0; i < n; i++) p.push([t[3 + 2 * i], t[4 + 2 * i]]);
        let naj = 0;
        for (const [x] of p) for (const [, y] of p) naj = Math.max(naj, p.filter((q) => q[0] >= x && q[0] <= x + s && q[1] >= y && q[1] <= y + w).length);
        return String(naj);
    },
};
