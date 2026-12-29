const { drzewo } = require('../../../zadania-tematowe-app/plus.js');
module.exports = {
    id: 'ikoi-hard-driver',
    szkopul: '2har',
    zrodlo: 'IKOI 2026/2027',
    title: 'Hard Driver',
    level: 'latwe',
    time_limit: '5 s',
    memory_limit: '512 MB',
    statement: [
        'Motocyklista planuje podróż po kraju, w którym jest n miast i n − 1 dwukierunkowych dróg. Z każdego miasta da się dojechać do każdego innego.',
        'W niektórych miastach chce zorganizować zlot. Żeby zloty sobie nie przeszkadzały, żadne dwa miasta połączone bezpośrednio drogą nie mogą zostać wybrane jednocześnie. Oblicz, w ilu miastach najwięcej mogą się odbyć zloty.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W każdym z kolejnych n − 1 wierszy są dwie liczby u i v: numery miast połączonych drogą.'],
    output_format: ['Wypisz jedną liczbę — największą możliwą liczbę zlotów.'],
    constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ u < v ≤ n'],
    examples: [
        { input: '7\n1 2\n2 3\n3 4\n3 5\n5 6\n1 7', note: 'Można wybrać miasta 2, 4, 6 i 7 — żadne dwa z nich nie są połączone drogą. Pięciu miast wybrać się nie da: w każdej z par 1–7, 3–4 i 5–6 wolno wziąć najwyżej jedno miasto, a poza nimi zostaje tylko miasto 2.' },
    ],
    hint: 'Pomyśl o mieście, z którego wychodzi tylko jedna droga. Czy może się opłacać go nie wybrać?',
    testy: ['1', '2\n1 2', '4\n1 2\n1 3\n1 4', ['drzewo', 20, 'los'], ['drzewo', 21, 'sciezka'], ['drzewo', 1000, 'glebokie'], ['drzewo', 290000, 'sciezka'], ['drzewo', 290000, 'los'], ['drzewo', 290000, 'gasienica'], ['drzewo', 262143, 'binarne']],
    stres: (r) => { const n = r.int(1, 11); return `${n}\n${drzewo(r, n, r.z(['los', 'glebokie', 'sciezka', 'binarne', 'miotla'])).map((k) => k.sort((a, b) => a - b).join(' ')).join('\n')}`; },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], g = new Array(n).fill(0);
        for (let i = 0; i < n - 1; i++) { const a = t[1 + 2 * i] - 1, b = t[2 + 2 * i] - 1; g[a] |= 1 << b; g[b] |= 1 << a; }
        let best = 0;
        for (let s = 0; s < 1 << n; s++) {
            let ile = 0, ok = true;
            for (let i = 0; i < n; i++) if (s >> i & 1) { ile++; if (g[i] & s) ok = false; }
            if (ok) best = Math.max(best, ile);
        }
        return String(best);
    },
    brutMax: 60,
};
