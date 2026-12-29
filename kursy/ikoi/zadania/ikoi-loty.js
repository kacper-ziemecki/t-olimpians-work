module.exports = {
    id: 'ikoi-loty',
    szkopul: '1lot',
    zrodlo: 'IKOI 2026/2027 · CSES',
    title: 'Połączenia lotnicze',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '512 MB',
    statement: [
        'Między n miastami kursuje m jednokierunkowych lotów. Dołóż jak najmniej nowych jednokierunkowych lotów tak, żeby z każdego miasta dało się dolecieć do każdego innego (przesiadki są dozwolone).',
        'Wypisz, ile lotów trzeba dołożyć, i podaj przykładowy zestaw.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i m.', 'W każdym z kolejnych m wierszy są dwie liczby a i b: istnieje lot z miasta a do miasta b.'],
    output_format: ['W pierwszym wierszu wypisz k — najmniejszą liczbę nowych lotów.', 'W kolejnych k wierszach wypisz nowe loty, każdy jako dwie liczby a b (lot z a do b). Jeśli jest wiele rozwiązań, wypisz dowolne.'],
    constraints: ['1 ≤ n ≤ 100 000', '1 ≤ m ≤ 200 000', '1 ≤ a, b ≤ n'],
    examples: [
        { input: '5 4\n1 2\n2 1\n2 3\n4 5', note: 'Miasta 1 i 2 mają loty w obie strony. Z miast 3 i 5 nic nie wylatuje, a do pary 1, 2 i do miasta 4 z zewnątrz nic nie przylatuje. Dwa loty wystarczą, na przykład 3 → 4 i 5 → 1: powstaje trasa 1 → 2 → 3 → 4 → 5 → 1.' },
    ],
    hint: 'Zwiń silnie spójne składowe do jednego wierzchołka. Zostaje graf bez cykli: policz w nim źródła i ujścia. Potem trzeba jeszcze dobrać pary tak, żeby nowe krawędzie zamknęły wszystko w jeden cykl.',
    ucinanie: true,
    testy: ['1 1\n1 1', '3 3\n1 2\n2 3\n3 1', '4 2\n1 2\n3 4', ['los', 50, 40], ['los', 1000, 900], ['warstwy', 2500, 3000], ['los', 100000, 110000], ['warstwy', 100000, 200000], ['sciezka', 100000]],
    stres: (r) => { const n = r.int(1, 7), m = r.int(1, 9); let s = `${n} ${m}`; for (let i = 0; i < m; i++) s += `\n${r.int(1, n)} ${r.int(1, n)}`; return s; },
    // najmniejsza liczba krawędzi: max(źródła, ujścia) po zwinięciu składowych
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1];
        const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j));
        for (let i = 0; i < m; i++) d[t[2 + 2 * i] - 1][t[3 + 2 * i] - 1] = true;
        for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][k] && d[k][j]) d[i][j] = true;
        const rep = (i) => { for (let j = 0; j < n; j++) if (d[i][j] && d[j][i]) return j; };
        const R = [...new Set([...Array(n).keys()].map(rep))];
        if (R.length === 1) return '0';
        const zr = R.filter((x) => !R.some((y) => y !== x && d[y][x])).length, uj = R.filter((x) => !R.some((y) => y !== x && d[x][y])).length;
        return String(Math.max(zr, uj));
    },
};
