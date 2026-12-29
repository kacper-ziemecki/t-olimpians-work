module.exports = {
    id: 'ikoi-metro',
    szkopul: '5met',
    zrodlo: 'IKOI 2026/2027 · XIII OI',
    title: 'Metro',
    level: 'srednie',
    time_limit: '2 s',
    memory_limit: '128 MB',
    statement: [
        'Sieć metra ma n stacji i n − 1 dwukierunkowych tuneli. Między każdymi dwiema stacjami da się przejechać. Pociągów wystarczy na l tras.',
        'Trasa to przejazd bez zawracania i bez rozgałęzień: prowadzi tunelami od jednej stacji do innej i żadnej stacji nie odwiedza dwa razy. Różne trasy mogą korzystać z tych samych stacji i tuneli. Zaplanuj l tras tak, żeby jak najwięcej stacji leżało na co najmniej jednej z nich, i podaj liczbę tych stacji.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i l: liczba stacji i liczba tras.', 'W każdym z kolejnych n − 1 wierszy są dwie różne liczby a i b — numery stacji połączonych tunelem.'],
    output_format: ['Wypisz jedną liczbę całkowitą: największą liczbę stacji, które mogą leżeć na l trasach.'],
    constraints: ['2 ≤ n ≤ 1 000 000', '0 ≤ l ≤ n', '1 ≤ a, b ≤ n'],
    examples: [
        { input: '8 1\n1 2\n2 3\n3 4\n3 5\n5 6\n2 7\n4 8', note: 'Jedna trasa obejmie najwyżej 5 stacji, na przykład 1 – 2 – 3 – 4 – 8.' },
        { input: '6 2\n1 2\n1 3\n1 4\n1 5\n1 6', note: 'Trasy 2 – 1 – 3 i 4 – 1 – 5 obejmują 5 stacji. Do szóstej potrzebna byłaby trzecia trasa.' },
    ],
    hint: 'Trasy opłaca się prowadzić od końcówek sieci. Zdejmuj z drzewa kolejne warstwy liści i sprawdź, ile stacji z jednej warstwy może objąć l tras.',
    testy: ['2 0\n1 2', '2 1\n2 1', '3 2\n1 2\n2 3', ['drzewo', 12, 2, 'los'], ['drzewo', 2000, 40, 'los'], ['drzewo', 2000, 3, 'glebokie'], ['drzewo', 300000, 1, 'sciezka'], ['drzewo', 300000, 1500, 'glebokie'], ['drzewo', 300000, 20000, 'los'], ['drzewo', 300000, 100000, 'gwiazda'], ['drzewo', 300000, 500, 'miotla']],
    stres: (r) => {
        const TolPlus = require('../../../zadania-tematowe-app/plus.js'), n = r.int(2, 9);
        return `${n} ${r.int(0, r.z([2, 3, n]))}\n${TolPlus.drzewo(r, n, r.z(['los', 'los', 'glebokie', 'binarne', 'gasienica'])).map((e) => e.join(' ')).join('\n')}`;
    },
    brutMax: 60,
    // zbiory stacji osiągalne przez 0, 1, …, l tras
    brut: (we) => {
        const [n, l, ...e] = we.split(/\s+/).map(Number), g = Array.from({ length: n + 1 }, () => []);
        for (let i = 0; i < e.length; i += 2) { g[e[i]].push(e[i + 1]); g[e[i + 1]].push(e[i]); }
        const trasy = new Set();
        const dfs = (v, o, m) => { m |= 1 << v; trasy.add(m); for (const u of g[v]) if (u !== o) dfs(u, v, m); };
        for (let v = 1; v <= n; v++) dfs(v, 0, 0);
        let Z = new Set([0]);
        for (let i = 0; i < l; i++) { const Y = new Set(Z); for (const z of Z) for (const t of trasy) Y.add(z | t); if (Y.size === Z.size) break; Z = Y; }
        const bity = (x) => { let k = 0; while (x) { x &= x - 1; k++; } return k; };
        return String(Math.max(...[...Z].map(bity)));
    },
};
