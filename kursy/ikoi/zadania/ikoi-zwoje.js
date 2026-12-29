module.exports = {
    id: 'ikoi-zwoje',
    szkopul: '0zwo',
    zrodlo: 'IKOI 2026/2027',
    title: 'Zwoje Bajtazara',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '256 MB',
    statement: [
        'Dany jest napis długości n złożony ze znaków „(” i „)”. Napis nazywamy poprawnym, jeśli nawiasy da się w nim połączyć w pary tak, jak w zapisie działań: każdy otwierający ma swój zamykający, a pary się nie przeplatają.',
        'Wykonujemy q zmian. Zmiana numer i zamienia znak na wskazanej pozycji na przeciwny: „(” na „)” albo „)” na „(”. Zmiany się kumulują. Po każdej z nich sprawdź, czy cały napis jest w tej chwili poprawny.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: długość napisu i liczba zmian.',
        'W drugim wierszu jest napis złożony z n nawiasów.',
        'W każdym z kolejnych q wierszy jest jedna liczba i — pozycja zmienianego znaku (pozycje liczymy od 1).',
    ],
    output_format: ['Wypisz q wierszy. Po każdej zmianie wypisz TAK, jeśli napis jest poprawny, albo NIE w przeciwnym razie.'],
    constraints: ['1 ≤ n, q ≤ 200 000', '1 ≤ i ≤ n'],
    examples: [
        { input: '6 4\n()((()\n4\n2\n3\n5', note: 'Kolejne napisy to: ()()() — poprawny, ((()() — za dużo otwierających, (())() — znów poprawny, (()))) — za dużo zamykających.' },
    ],
    hint: 'Zamień „(” na 1, a „)” na −1. Napis jest poprawny, gdy suma całości wynosi 0, a najmniejsza suma prefiksowa jest nieujemna. Obie wartości da się trzymać w węźle drzewa przedziałowego.',
    testy: ['1 1\n(\n1', '2 3\n)(\n1\n2\n1', ['los', 10, 40], ['los', 300, 1000], ['blisko', 2000, 3000], ['blisko', 200000, 6000], ['los', 199999, 5000], ['gleboki', 200000, 6000]],
    stres: (r) => { const n = r.int(1, 8), q = r.int(1, 12); return `${n} ${q}\n${r.slowo(n, '()')}\n${r.liczby(q, 1, n).join('\n')}`; },
    brut: (we) => {
        const t = we.split(/\s+/), s = [...t[2]], out = [];
        for (const i of t.slice(3)) {
            s[i - 1] = s[i - 1] === '(' ? ')' : '(';
            let b = 0, ok = true;
            for (const c of s) { b += c === '(' ? 1 : -1; if (b < 0) ok = false; }
            out.push(ok && b === 0 ? 'TAK' : 'NIE');
        }
        return out.join('\n');
    },
};
