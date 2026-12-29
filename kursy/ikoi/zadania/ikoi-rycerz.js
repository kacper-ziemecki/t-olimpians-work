module.exports = {
    id: 'ikoi-rycerz',
    szkopul: '6cza',
    zrodlo: 'IKOI 2026/2027',
    title: 'Czarno-czerwony Rycerz',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '512 MB',
    statement: [
        'Kraina ma n miast połączonych n − 1 drogami tak, że z każdego miasta da się dojechać do każdego innego. Miasto d jest stolicą i należy do króla. Pozostałe C = n − 1 miast rycerz ma zdobyć, jedno po drugim.',
        'Rycerz jeździ tylko przez stolicę i miasta już zdobyte, więc następne zdobywane miasto musi być połączone drogą z którymś z nich. Za miasto zdobyte jako i-te z kolei król płaci p · (C − i) monet, gdzie p to liczba mieszkańców tego miasta: im wcześniej, tym więcej, a za ostatnie nie płaci nic.',
        'Oblicz, ile najwięcej monet może zarobić rycerz.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i d: liczba miast i numer stolicy.',
        'W drugim wierszu jest n liczb p_1, …, p_n — liczby mieszkańców miast. Za stolicę rycerz nic nie dostaje.',
        'W każdym z kolejnych n − 1 wierszy są dwie różne liczby a i b: droga między miastami a i b.',
    ],
    output_format: ['Wypisz jedną liczbę całkowitą — największy możliwy zarobek rycerza.'],
    constraints: ['1 ≤ n ≤ 500 000', '1 ≤ d ≤ n', '1 ≤ p_i ≤ 1 000 000'],
    examples: [
        { input: '6 2\n5 9 2 7 4 1\n2 1\n2 3\n3 4\n3 5\n1 6', note: 'Najlepsza kolejność to 1, 3, 4, 5, 6. Rycerz dostaje 5·4 + 2·3 + 7·2 + 4·1 + 1·0 = 44 monety. Miasto 3 ma mało mieszkańców, ale otwiera drogę do miast 4 i 5.' },
        { input: '3 1\n1 4 6\n1 2\n1 3', note: 'Najpierw miasto 3, potem miasto 2: 6·1 + 4·0 = 6.' },
    ],
    hint: 'Weź miasto o największej liczbie mieszkańców. Kiedy opłaca się je zdobyć w stosunku do miasta, przez które prowadzi do niego droga? Takie dwa miasta można potem traktować jak jedno i porównywać średnie.',
    testy: ['1 1\n7', '2 2\n5 6\n1 2', ['drzewo', 10, 'los', 20], ['drzewo', 1500, 'los', 1000000], ['drzewo', 1500, 'glebokie', 1000], ['drzewo', 190000, 'los', 1000000], ['drzewo', 190000, 'sciezka', 1000000], ['drzewo', 190000, 'gwiazda', 1000000], ['drzewo', 190000, 'glebokie', 1000000], ['rosnace', 190000], ['drzewo', 300000, 'binarne', 9]],
    stres: (r) => {
        const TolPlus = require('../../../zadania-tematowe-app/plus.js'), n = r.int(1, 9);
        return [`${n} ${r.int(1, n)}`, r.liczby(n, 1, r.z([3, 10, 50])).join(' '), ...TolPlus.drzewo(r, n, r.z(['los', 'los', 'glebokie', 'binarne', 'sciezka'])).map((e) => e.join(' '))].join('\n');
    },
    brutMax: 60,
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], d = t[1] - 1, p = t.slice(2, 2 + n), g = Array(n).fill(0);
        for (let i = 2 + n; i < t.length; i += 2) { g[t[i] - 1] |= 1 << (t[i + 1] - 1); g[t[i + 1] - 1] |= 1 << (t[i] - 1); }
        const naj = Array(1 << n).fill(-1);
        naj[1 << d] = 0;
        for (let m = 0; m < 1 << n; m++) if (naj[m] >= 0) {
            let i = 0;
            for (let v = 0; v < n; v++) i += m >> v & 1;       // tyle miast już mamy (ze stolicą), więc następne jest i-te
            for (let v = 0; v < n; v++) if (!(m >> v & 1) && g[v] & m) naj[m | 1 << v] = Math.max(naj[m | 1 << v], naj[m] + p[v] * (n - 1 - i));
        }
        return String(naj[(1 << n) - 1]);
    },
};
