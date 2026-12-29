module.exports = {
    id: 'ikoi-pole-minowe',
    szkopul: '1pmi',
    zrodlo: 'IKOI 2026/2027',
    title: 'Pole minowe',
    level: 'srednie',
    time_limit: '3 s',
    memory_limit: '256 MB',
    statement: [
        'Łazik stoi w lewym górnym rogu kwadratowej planszy o boku n i ma dojechać do prawego dolnego rogu. W jednym ruchu przejeżdża o jedno pole w prawo albo o jedno pole w dół. Na m polach leżą miny i na te pola łazik nie może wjechać.',
        'Oblicz, iloma różnymi drogami łazik może dojechać do celu.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i m: bok planszy i liczba min.',
        'W każdym z kolejnych m wierszy są dwie liczby x i y: mina leży w kolumnie x (licząc od lewej) i w wierszu y (licząc od góry).',
    ],
    output_format: ['Wypisz resztę z dzielenia liczby dróg przez 1 000 000 007.'],
    constraints: ['1 ≤ n ≤ 1 000 000', '0 ≤ m ≤ 5000', '1 ≤ x, y ≤ n', 'miny leżą na różnych polach, żadna nie leży w lewym górnym ani w prawym dolnym rogu'],
    examples: [
        { input: '4 2\n3 1\n2 3', note: 'Jedna droga prowadzi cały czas w dół, a potem w prawo. Każda inna przechodzi przez pole w kolumnie 3 i wierszu 2: da się do niego dojechać na 2 sposoby, a z niego do celu na 3. Razem 1 + 2 · 3 = 7.' },
    ],
    hint: 'Bez min liczbę dróg między dwoma polami podaje symbol Newtona. Posortuj miny i dla każdej policz drogi, na których jest ona pierwszą napotkaną miną.',
    testy: ['1 0', '2 2\n1 2\n2 1', '5 0', ['los', 10, 20, 0], ['los', 60, 300, 0], ['los', 4000, 5000, 0], ['mur', 5001, 2300], ['los', 1000000, 0, 0], ['los', 1000000, 20, 5], ['los', 1000000, 5000, 0], ['los', 1000000, 5000, 3], ['los', 999999, 5000, 1000]],
    stres: (r) => {
        const n = r.int(1, 7), pola = [];
        for (let x = 1; x <= n; x++) for (let y = 1; y <= n; y++) if (x + y > 2 && x + y < 2 * n) pola.push(`${x} ${y}`);
        const m = r.int(0, Math.min(pola.length, 2 * n));
        return [`${n} ${m}`, ...r.tasuj(pola).slice(0, m)].join('\n');
    },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], miny = new Set();
        for (let i = 0; i < t[1]; i++) miny.add(t[2 + 2 * i] * 4096 + t[3 + 2 * i]);
        const d = new Array(n + 1).fill(0n);
        for (let y = 1; y <= n; y++) for (let x = 1; x <= n; x++) d[x] = miny.has(x * 4096 + y) ? 0n : x + y === 2 ? 1n : (d[x] + (x > 1 ? d[x - 1] : 0n)) % 1000000007n;
        return String(d[n]);
    },
    // brut przechodzi całą planszę, a „1000000 0” to też krótkie wejście
    brutMax: 9,
};
