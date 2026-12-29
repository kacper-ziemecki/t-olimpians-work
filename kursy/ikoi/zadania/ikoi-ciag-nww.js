module.exports = {
    id: 'ikoi-ciag-nww',
    szkopul: '4lcm',
    zrodlo: 'IKOI 2026/2027 · AtCoder ABC 412 E',
    title: 'Ciąg NWW',
    level: 'srednie',
    time_limit: '4 s',
    memory_limit: '256 MB',
    statement: [
        'Niech A_n oznacza najmniejszą dodatnią liczbę całkowitą, która dzieli się przez każdą z liczb 1, 2, …, n. Na przykład A_4 = 12.',
        'Dane są liczby L i R. Ile różnych liczb jest wśród A_L, A_(L+1), …, A_R?',
    ],
    input_format: ['W jedynym wierszu są dwie liczby całkowite L i R.'],
    output_format: ['Wypisz jedną liczbę: ile różnych wartości występuje w ciągu od A_L do A_R.'],
    constraints: ['1 ≤ L ≤ R ≤ 100 000 000 000 000', 'R − L ≤ 10 000 000'],
    examples: [
        { input: '2 9', note: 'Kolejne wartości to 2, 6, 12, 60, 60, 420, 840, 2520. Liczba 60 powtarza się, więc różnych jest siedem.' },
        { input: '13 15', note: 'Liczby od 1 do 13 mają już w sobie wszystkie dzielniki potrzebne dla 14 = 2 · 7 i 15 = 3 · 5, więc trzy wartości są takie same.' },
    ],
    hint: 'Kiedy A_n różni się od A_(n−1)? Sprawdź na małych n, dla których liczb wartość rośnie, i policz takie liczby w przedziale.',
    testy: ['1 1', '1 1000', '15 16', '16 16', '1 10000000', '99999820000080 99999820000081', '99999820000081 99999820000100', '999999000000 1000001000000', '49999990000000 50000000000000', '99999990000000 100000000000000'],
    stres: (r) => { const l = r.int(1, r.z([20, 130, 600])); return `${l} ${l + r.int(0, r.z([3, 40, 200]))}`; },
    brut: (we) => {
        const [l, r] = we.split(/\s+/).map(Number), nwd = (x, y) => (y ? nwd(y, x % y) : x), w = new Set();
        if (r > 2000) throw new Error('brut: za duże R');
        let a = 1n;
        for (let n = 1; n <= r; n++) { a = a / nwd(a, BigInt(n)) * BigInt(n); if (n >= l) w.add(a); }
        return String(w.size);
    },
    brutMax: 8,
};
