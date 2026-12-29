module.exports = {
    id: 'ikoi-uciekinier',
    szkopul: '3uci',
    zrodlo: 'IKOI 2026/2027',
    title: 'Uciekinier',
    level: 'trudne',
    time_limit: '4 s',
    memory_limit: '512 MB',
    statement: [
        'W szeregu stoi n osób ponumerowanych od 1 do n. Osoba numer i ma buty w kolorze aᵢ. Kolory są liczbami całkowitymi i mogą się zmieniać.',
        'Po kolei dzieje się q zdarzeń. Albo wszystkie osoby na pozycjach od a do b zwiększają numer koloru swoich butów o tę samą wartość v, albo mama Bajtka idzie od pozycji a w stronę końca szeregu i szuka k-tej napotkanej osoby w butach koloru v. Osoba stojąca na pozycji a też się liczy.',
        'Dla każdego takiego poszukiwania podaj pozycję znalezionej osoby.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: liczba osób i liczba zdarzeń.',
        'W drugim wierszu jest n liczb a₁, a₂, …, aₙ — początkowe kolory butów.',
        'W każdym z kolejnych q wierszy są cztery liczby. Wiersz „0 a b v” oznacza, że kolory na pozycjach od a do b włącznie rosną o v. Wiersz „1 a v k” oznacza szukanie k-tej osoby w butach koloru v wśród osób na pozycjach a, a + 1, …, n.',
    ],
    output_format: ['Dla każdego zdarzenia drugiego rodzaju, w kolejności z wejścia, wypisz w osobnym wierszu pozycję szukanej osoby.'],
    constraints: ['1 ≤ n, q ≤ 50 000', '1 ≤ aᵢ ≤ n', 'w zdarzeniach pierwszego rodzaju: 1 ≤ a ≤ b ≤ n, 0 ≤ v ≤ 100 000', 'w zdarzeniach drugiego rodzaju: 1 ≤ a, k ≤ n, 1 ≤ v ≤ 10 000 000 000, a szukana osoba zawsze istnieje'],
    examples: [
        { input: '6 4\n2 1 2 3 2 1\n1 2 2 2\n0 2 4 1\n1 1 2 2\n1 3 4 1', note: 'Od pozycji 2 buty koloru 2 mają osoby 3 i 5, więc druga z nich stoi na pozycji 5. Po zmianie kolory to 2, 2, 3, 4, 2, 1. Teraz od początku szeregu druga osoba w kolorze 2 stoi na pozycji 2, a pierwsza osoba w kolorze 4 od pozycji 3 — na pozycji 4.' },
    ],
    hint: 'Podziel szereg na kawałki po około √n osób. Pomyśl, co pamiętać o kawałku, żeby zwiększyć cały naraz i szybko policzyć w nim osoby w danym kolorze.',
    testy: ['1 2\n1\n0 1 1 100000\n1 1 100001 1', ['los', 12, 30, 15, 3, 2], ['los', 600, 3000, 1500, 4, 1], ['los', 50000, 9000, 4500, 50000, 3], ['los', 50000, 50000, 4500, 5, 1], ['duze', 50000, 50000, 4500], ['los', 49999, 50000, 4500, 200, 0]],
    stres: (r) => {
        const n = r.int(1, 9), q = r.int(1, 10), x = r.liczby(n, 1, Math.min(n, 3)), t = [`${n} ${q}`, x.join(' ')];
        for (let i = 0; i < q; i++) {
            const a = r.int(1, n);
            if (r.int(0, 1)) { const b = r.int(a, n), v = r.int(0, 2); for (let j = a - 1; j < b; j++) x[j] += v; t.push(`0 ${a} ${b} ${v}`); }
            else { const p = r.int(a, n), v = x[p - 1]; t.push(`1 ${a} ${v} ${x.slice(a - 1, p).filter((c) => c === v).length}`); }
        }
        return t.join('\n');
    },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], x = t.slice(2, 2 + n), out = [];
        for (let i = 0; i < t[1]; i++) {
            const [c, a, y, z] = t.slice(2 + n + 4 * i, 6 + n + 4 * i);
            if (c === 0) for (let j = a - 1; j < y; j++) x[j] += z;
            else { let k = z, j = a - 1; for (; ; j++) if (x[j] === y && --k === 0) break; out.push(j + 1); }
        }
        return out.join('\n');
    },
};
