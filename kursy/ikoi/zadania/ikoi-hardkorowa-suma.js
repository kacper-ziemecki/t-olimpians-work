module.exports = {
    id: 'ikoi-hardkorowa-suma',
    szkopul: '0hsu',
    zrodlo: 'IKOI 2026/2027',
    title: 'Hardkorowa suma',
    level: 'srednie',
    time_limit: '2 s',
    memory_limit: '512 MB',
    statement: [
        'W sadzie w jednym rzędzie rośnie n drzew ponumerowanych od 1 do n. Dla każdego znamy jego początkowy stan zapisany liczbą całkowitą (może być ujemna).',
        'Obsłuż m operacji dwóch rodzajów: zwiększenie o a stanu każdego drzewa o numerze od l do r (dla ujemnego a stan się zmniejsza) oraz pytanie o sumę stanów drzew o numerach od l do r.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i m: liczba drzew i liczba operacji.',
        'W drugim wierszu jest n liczb całkowitych h_1, h_2, …, h_n — początkowe stany drzew.',
        'W każdym z kolejnych m wierszy jest jedna operacja: „1 l r” — pytanie o sumę, albo „2 l r a” — zwiększenie o a.',
    ],
    output_format: ['Dla każdej operacji „1 l r” wypisz w osobnym wierszu sumę stanów drzew od l do r.'],
    constraints: ['1 ≤ n, m ≤ 1 000 000', '−1 000 000 ≤ h_i, a ≤ 1 000 000', '1 ≤ l ≤ r ≤ n'],
    examples: [
        { input: '5 5\n4 -1 3 0 2\n1 2 4\n2 1 3 5\n1 1 5\n2 3 4 -6\n1 3 5', note: 'Pierwsza suma to −1 + 3 + 0 = 2. Po dodaniu 5 stany to 9 4 8 0 2 i cała suma wynosi 23. Po odjęciu 6 od drzew 3 i 4 stany to 9 4 2 −6 2, a suma od 3 do 5 wynosi −2.' },
    ],
    hint: 'Nie zmieniaj każdego drzewa osobno. W drzewie przedziałowym zapamiętaj przy całym fragmencie, ile trzeba dodać do każdego jego elementu. Sprawdź też, jak duża może być suma.',
    testy: ['1 3\n-5\n1 1 1\n2 1 1 5\n1 1 1', ['los', 10, 60, 30, 10, 10], ['los', 1000, 3000, 1300, 1000000, 1000000], ['los', 1000000, 80000, 1400, 9, 1000000], ['duze', 200000, 100000, 1200], ['los', 150000, 100000, 1300, 1000000, 1000000]],
    stres: (r) => TolPlus.zadania['ikoi-hardkorowa-suma'].gen.los(r, r.int(1, 9), 12, r.int(3, 6), 9, 9),
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], h = t.slice(1, 2 + n), out = [];
        for (let i = 2 + n; i < t.length;) {
            const [c, l, r, a] = t.slice(i, i + 4);
            let s = 0;
            for (let j = l; j <= r; j++) if (c === 1) s += h[j]; else h[j] += a;
            if (c === 1) out.push(s);
            i += c === 1 ? 3 : 4;
        }
        return out.join('\n');
    },
};
