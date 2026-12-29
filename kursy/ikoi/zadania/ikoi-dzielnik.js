// liczby pierwsze do stresu: takie, które brut umie znaleźć w iloczynach
const ZNANE = [999983n, 1000003n, 1000033n, 1000037n, 1000039n, 1000081n, 999999937n, 998244353n];

module.exports = {
    id: 'ikoi-dzielnik',
    szkopul: '5naj',
    zrodlo: 'Archiwum OI',
    title: 'Najdzielniejszy dzielnik',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '64 MB',
    statement: [
        'Krotnością dzielnika d > 1 liczby N nazywamy największe k, dla którego d^k dzieli N. Na przykład dla N = 72 dzielnik 2 ma krotność 3, bo 72 dzieli się przez 8, ale nie przez 16.',
        'Dzielniki, które mają największą krotność spośród wszystkich dzielników liczby N, nazywamy najdzielniejszymi. Wyznacz tę największą krotność i liczbę najdzielniejszych dzielników.',
        'Liczba N jest bardzo duża, dlatego zamiast niej dany jest ciąg liczb a_1, a_2, …, a_n, których iloczyn jest równy N.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W drugim wierszu jest n liczb całkowitych a_1, …, a_n. Liczba N to ich iloczyn.'],
    output_format: ['W pierwszym wierszu wypisz największą krotność dzielnika liczby N.', 'W drugim wierszu wypisz, ile dzielników liczby N ma tę krotność. Ta liczba może mieć bardzo wiele cyfr; wypisz ją w całości.'],
    constraints: ['1 ≤ n ≤ 600', '2 ≤ a_i ≤ 1 000 000 000 000 000 000'],
    examples: [
        { input: '2\n12 18', note: 'N = 216. Krotność 3 mają dzielniki 2, 3 i 6: 216 dzieli się przez 8, 27 i 216. Żaden dzielnik nie ma krotności 4.' },
        { input: '2\n8 5', note: 'N = 40. Dzielnik 2 ma krotność 3, a wszystkie inne (4, 5, 8, 10, 20 i 40) tylko 1.' },
    ],
    hint: 'Najpierw pomyśl, jak odpowiedź zależy od rozkładu N na czynniki pierwsze. Liczb a_i nie trzeba rozkładać do końca: po usunięciu czynników do 10^6 zostają najwyżej dwa duże, a wspólne wykrywa NWD.',
    testy: ['1\n2', '1\n999999999999999989', '1\n999999866000004473', '3\n6 35 1001', '4\n1000036000099 1000003 1000033 4', ['los', 20, '1000'], ['los', 600, '1000000000000000000'], ['pary', 600, 40, 900000000, 999999999], ['pary', 600, 500, 1000003, 1000000000], ['kopie', 600, 2], ['kopie', 600, 1], ['rozne', 600], ['los', 600, '100000']],
    stres: (r, i) => {
        const n = r.int(1, 5), t = [];
        for (let j = 0; j < n; j++) {
            if (i % 3 === 0) t.push(r.int(2, i % 2 ? 12 : 60));
            else if (i % 3 === 1) t.push(r.z(ZNANE.slice(0, r.z([3, 8]))) * r.z(ZNANE.slice(0, 4)));
            else { let a = r.z(ZNANE); while (a < 10n ** 14n && r.int(0, 3)) a *= BigInt(r.z([2, 3, 5, 7, 11, 101])); t.push(a); }
        }
        return `${n}\n${t.join(' ')}`;
    },
    brut: (we) => {
        const a = we.split(/\s+/).slice(1).map(BigInt), N = a.reduce((x, y) => x * y, 1n);
        if (N <= 20000n) {                 // wprost z definicji
            let k = 0, ile = 0;
            for (let d = 2n; d <= N; d++) { let x = N, c = 0; while (x % d === 0n) { x /= d; c++; } if (c > k) { k = c; ile = 0; } if (c === k && c) ile++; }
            return `${k}\n${ile}`;
        }
        const w = [];
        let x = N;
        const dziel = (p) => { let c = 0; while (x % p === 0n) { x /= p; c++; } if (c) w.push(c); };
        ZNANE.forEach(dziel);
        for (let p = 2n; p < 1000n && x > 1n; p++) dziel(p);
        if (x > 1n) throw new Error('brut: nieznany czynnik ' + x);
        const k = Math.max(...w);
        return `${k}\n${2n ** BigInt(w.filter((c) => c === k).length) - 1n}`;
    },
    brutMax: 5,
};
