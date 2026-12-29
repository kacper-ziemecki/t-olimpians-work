module.exports = {
    id: 'ikoi-drogi-zmiennokierunkowe',
    szkopul: '5dro',
    zrodlo: 'XXIII OI, etap II',
    title: 'Drogi zmiennokierunkowe',
    level: 'trudne',
    time_limit: '4 s',
    memory_limit: '512 MB',
    statement: [
        'W Bajtowie jest n skrzyżowań i m jednokierunkowych ulic. W dni nieparzyste na każdej ulicy jeździ się zgodnie z podanym kierunkiem, a w dni parzyste na wszystkich ulicach kierunek jest odwrócony.',
        'Skrzyżowanie nazywamy wygodnym, jeśli do każdego innego skrzyżowania da się z niego dojechać w ciągu jednego dnia. Dla jednych celów może to być dzień nieparzysty, dla innych parzysty, ale pojedynczej podróży nie wolno rozłożyć na dwa dni. Wyznacz wszystkie wygodne skrzyżowania.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i m: liczba skrzyżowań i liczba ulic.', 'W każdym z kolejnych m wierszy są dwie różne liczby a i b: ulica, którą w dni nieparzyste jeździ się ze skrzyżowania a do b. Każda para (a, b) jest podana najwyżej raz.'],
    output_format: ['W pierwszym wierszu wypisz liczbę wygodnych skrzyżowań.', 'W drugim wierszu wypisz ich numery w kolejności rosnącej. Jeśli nie ma żadnego, drugi wiersz ma być pusty.'],
    constraints: ['2 ≤ n ≤ 500 000', '1 ≤ m ≤ 1 000 000', '1 ≤ a, b ≤ n, a ≠ b'],
    examples: [
        { input: '4 3\n2 1\n2 3\n4 2', note: 'Ze skrzyżowania 4 w dzień nieparzysty dojedziemy wszędzie. Ze skrzyżowania 2 w dzień nieparzysty dojedziemy do 1 i 3, a w parzysty do 4. Ze skrzyżowania 1 do 3 (i odwrotnie) nie da się dojechać w ciągu jednego dnia.' },
        { input: '4 2\n1 2\n3 4', note: 'Ze skrzyżowań 1 i 2 nigdy nie dojedziemy do 3 i 4 ani na odwrót, więc żadne skrzyżowanie nie jest wygodne.' },
    ],
    hint: 'Zwiń silnie spójne składowe i usuwaj z powstałego grafu po kolei wierzchołki bez krawędzi wchodzących. Co wynika z tego, że w danej chwili jest tylko jeden taki wierzchołek?',
    ucinanie: true,
    testy: ['2 1\n2 1', '3 3\n1 2\n2 3\n3 1', '5 5\n1 2\n2 3\n2 4\n3 5\n4 5', ['los', 30, 45], ['poziomy', 200, 300, 3, 0], ['poziomy', 4000, 6000, 1, 0], ['poziomy', 4000, 5000, 4, 2], ['los', 200000, 300000], ['poziomy', 200000, 300000, 1, 0], ['poziomy', 200000, 300000, 6, 2], ['poziomy', 150000, 300000, 200, 1], ['sciezka', 100000]],
    stres: (r, i) => {
        const g = TolPlus.zadania['ikoi-drogi-zmiennokierunkowe'].gen, n = r.int(2, 9);
        if (i % 2) return g.los(r, n, r.int(1, Math.min(n * (n - 1), 2 * n)));
        const w = g.poziomy(r, n + 1, r.int(1, 14), r.int(1, 3), r.int(0, 2));
        return / 0\n/.test(w) ? '2 1\n1 2' : w;
    },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i === j));
        for (let i = 0; i < t[1]; i++) d[t[2 + 2 * i]][t[3 + 2 * i]] = true;
        for (let k = 1; k <= n; k++) for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) if (d[i][k] && d[k][j]) d[i][j] = true;
        const w = [];
        for (let i = 1; i <= n; i++) { let ok = true; for (let j = 1; j <= n; j++) if (!d[i][j] && !d[j][i]) ok = false; if (ok) w.push(i); }
        return w.length + '\n' + w.join(' ');
    },
};
