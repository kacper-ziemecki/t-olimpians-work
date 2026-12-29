const { drzewo } = require('../../../zadania-tematowe-app/plus.js');
module.exports = {
    id: 'ikoi-parada',
    szkopul: '0par',
    zrodlo: 'IKOI 2026/2027 · XXIII OI, etap III',
    title: 'Parada',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '64 MB',
    statement: [
        'W mieście jest n skrzyżowań połączonych n − 1 dwukierunkowymi ulicami. Z każdego skrzyżowania da się dojść do każdego innego.',
        'Parada wyruszy z pewnego skrzyżowania i zakończy się na innym, a każdą ulicą przejdzie najwyżej raz. Przy każdym skrzyżowaniu na jej trasie (także przy pierwszym i ostatnim) trzeba ustawić po jednej bramce na wlocie każdej ulicy, którą parada nie idzie.',
        'Trasy jeszcze nie wybrano. Oblicz, ile bramek będzie potrzebnych w najgorszym przypadku.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W każdym z kolejnych n − 1 wierszy są dwie liczby a i b: numery skrzyżowań połączonych ulicą.'],
    output_format: ['Wypisz jedną liczbę — największą liczbę bramek, jaka może być potrzebna.'],
    constraints: ['2 ≤ n ≤ 200 000', '1 ≤ a, b ≤ n, a ≠ b'],
    examples: [
        { input: '7\n1 2\n1 3\n1 4\n4 5\n5 6\n5 7', note: 'Parada idzie trasą 1 → 4 → 5. Bramki stają przy skrzyżowaniu 1 na ulicach do 2 i 3 oraz przy skrzyżowaniu 5 na ulicach do 6 i 7. Żadna inna trasa nie wymaga więcej niż 4 bramek; na przykład trasa 2 → 1 → 4 → 5 → 6 wymaga tylko dwóch.' },
    ],
    hint: 'Policz, ile bramek dokłada jedno skrzyżowanie trasy, jeśli znasz jego stopień. Zostaje znalezienie w drzewie ścieżki o największej sumie wag wierzchołków.',
    testy: ['2\n1 2', '3\n1 2\n2 3', '5\n3 1\n3 2\n3 4\n3 5', ['drzewo', 20, 'sciezka'], ['drzewo', 300, 'los'], ['drzewo', 3000, 'glebokie'], ['drzewo', 200000, 'los'], ['drzewo', 200000, 'sciezka'], ['drzewo', 200000, 'gasienica'], ['drzewo', 199999, 'gwiazda'], ['kregoslup', 200000, 60000]],
    stres: (r) => { const n = r.int(2, 9); return `${n}\n${drzewo(r, n, r.z(['los', 'glebokie', 'sciezka', 'binarne', 'miotla'])).map((k) => k.join(' ')).join('\n')}`; },
    // każda para końców, bramki liczone wprost
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], g = Array.from({ length: n + 1 }, () => []);
        for (let i = 0; i < n - 1; i++) { const a = t[1 + 2 * i], b = t[2 + 2 * i]; g[a].push(b); g[b].push(a); }
        let best = 0;
        const idz = (v, trasa) => {
            if (trasa.length > 1) {
                let ile = 0;
                trasa.forEach((x, i) => g[x].forEach((y) => { if (y !== trasa[i - 1] && y !== trasa[i + 1]) ile++; }));
                best = Math.max(best, ile);
            }
            for (const u of g[v]) if (!trasa.includes(u)) idz(u, [...trasa, u]);
        };
        for (let s = 1; s <= n; s++) idz(s, [s]);
        return String(best);
    },
};
