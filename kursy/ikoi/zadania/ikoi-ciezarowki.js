module.exports = {
    id: 'ikoi-ciezarowki',
    szkopul: '3cie',
    zrodlo: 'XVI OIJ, etap III',
    title: 'Ciężarówki II',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'Sieć dróg łączy N miast. Każda droga jest dwukierunkowa i ma swoją opłatę. Ciężarówka, która jedzie z jednego miasta do drugiego, może użyć wielu dróg, ale płaci tylko raz: tyle, ile wynosi opłata za najdroższą drogę na jej trasie.',
        'K jednakowych ciężarówek stoi w K różnych miastach. Trzeba je przestawić do K innych, wskazanych miast, tak aby w każdym z nich stanęła jedna ciężarówka. Obojętne, która trafi gdzie. Oblicz najmniejszą łączną opłatę.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite N i M: liczba miast i liczba dróg.',
        'W każdym z kolejnych M wierszy są trzy liczby U, V i C: droga łączy miasta U i V, a opłata za nią wynosi C.',
        'W następnym wierszu jest liczba K — liczba ciężarówek.',
        'W kolejnym wierszu jest K różnych liczb: miasta, w których teraz stoją ciężarówki.',
        'W ostatnim wierszu jest K różnych liczb: miasta docelowe. Żadne z nich nie występuje w poprzednim wierszu.',
    ],
    output_format: ['Wypisz jedną liczbę całkowitą: najmniejszą łączną opłatę za przestawienie wszystkich ciężarówek.'],
    constraints: ['2 ≤ N ≤ 200 000', '1 ≤ M ≤ 500 000', '1 ≤ U, V ≤ N', '1 ≤ C ≤ 1 000 000 000', '1 ≤ K ≤ N/2', 'Z każdego miasta da się dojechać do każdego innego, a dwa miasta łączy bezpośrednio najwyżej jedna droga.'],
    examples: [
        { input: '5 5\n1 2 3\n2 3 8\n3 4 2\n4 5 5\n1 4 6\n2\n1 3\n2 5', note: 'Ciężarówka z miasta 1 jedzie drogą do miasta 2 i płaci 3. Ciężarówka z miasta 3 jedzie przez miasto 4 do miasta 5 i płaci max(2, 5) = 5. Razem 8. Gdyby pojechały odwrotnie, każda musiałaby zapłacić co najmniej 6.' },
    ],
    hint: 'Dodawaj drogi od najtańszej i patrz, które miasta są już połączone. Kiedy ciężarówka i wolne miejsce spotkają się po raz pierwszy w jednej grupie, warto je od razu dobrać w parę.',
    testy: ['2 1\n1 2 1000000000\n1\n2\n1', '4 3\n1 2 5\n2 3 1\n3 4 7\n2\n2 3\n1 4', ['graf', 8, 10, 3, 20, 'los'], ['graf', 200, 400, 60, 1000000000, 'los'], ['graf', 2000, 2500, 1000, 1000000000, 'sciezka'], ['graf', 200000, 200000, 20000, 9999, 'los'], ['graf', 40000, 160000, 20000, 1000000000, 'glebokie'], ['graf', 120000, 119999, 60000, 1000000000, 'sciezka']],
    stres: (r) => {
        const n = r.int(2, 8), pary = [], lin = [], mc = r.int(2, 12), num = r.perm(n);
        const byla = new Set();
        const dodaj = (a, b) => { byla.add(a * 10 + b); lin.push(`${num[a - 1]} ${num[b - 1]} ${r.int(1, mc)}`); };
        for (let i = 2; i <= n; i++) dodaj(r.int(1, i - 1), i);
        for (let a = 1; a <= n; a++) for (let b = a + 1; b <= n; b++) if (!byla.has(a * 10 + b)) pary.push([a, b]);
        r.tasuj(pary).slice(0, r.int(0, 5)).forEach(([a, b]) => dodaj(a, b));
        const k = r.int(1, n >> 1), p = r.perm(n);
        return `${n} ${lin.length}\n${r.tasuj(lin).join('\n')}\n${k}\n${p.slice(0, k).join(' ')}\n${p.slice(k, 2 * k).join(' ')}`;
    },
    brutMax: 90,
    // wszystkie przydziały ciężarówek do miast docelowych
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1];
        const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === j ? 0 : Infinity)));
        let p = 2;
        for (let i = 0; i < m; i++) { const u = t[p++], v = t[p++], c = t[p++]; d[u][v] = Math.min(d[u][v], c); d[v][u] = d[u][v]; }
        for (let k = 1; k <= n; k++) for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i][j], Math.max(d[i][k], d[k][j]));
        const k = t[p++], F = t.slice(p, p + k), T = t.slice(p + k, p + 2 * k);
        const idz = (i, wolne) => (i === k ? 0 : Math.min(...wolne.map((x, j) => d[F[i]][x] + idz(i + 1, wolne.filter((_, l) => l !== j)))));
        return String(idz(0, T));
    },
};
