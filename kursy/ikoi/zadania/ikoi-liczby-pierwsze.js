// kwadraty dużych liczb pierwszych, liczby silnie pseudopierwsze i końce zakresu
const TRUDNE = [1000006000009n, 341550071728321n, 3474749660383n, 999999998000000001n, 999966000289n, 999962000357n, 1000000000000n, 999999999999999989n];

module.exports = {
    id: 'ikoi-liczby-pierwsze',
    szkopul: '0pie',
    zrodlo: 'IKOI 2026/2027',
    title: 'Liczby pierwsze',
    level: 'srednie',
    time_limit: '3 s',
    memory_limit: '256 MB',
    statement: [
        'Liczba pierwsza to liczba całkowita większa od 1, która dzieli się tylko przez 1 i przez samą siebie.',
        'Dany jest przedział [L, R]. Wypisz wszystkie liczby pierwsze, które do niego należą. Końce przedziału mogą być bardzo duże, ale sam przedział jest krótki.',
    ],
    input_format: ['W jedynym wierszu są dwie liczby całkowite L i R.'],
    output_format: ['W jednym wierszu wypisz rosnąco wszystkie liczby pierwsze p takie, że L ≤ p ≤ R, oddzielone pojedynczymi odstępami. Jeśli nie ma żadnej, wypisz pusty wiersz.'],
    constraints: ['1 ≤ L ≤ R ≤ 1 000 000 000 000 000 000', 'R − L ≤ 1 000 000'],
    examples: [
        { input: '20 40', note: 'Pozostałe liczby od 20 do 40 mają jeszcze inne dzielniki, na przykład 35 = 5 · 7. Liczby 41 już nie wypisujemy.' },
        { input: '1 7', note: 'Liczba 1 nie jest pierwsza. Prawy koniec przedziału, 7, jest pierwszy, więc też go wypisujemy.' },
    ],
    hint: 'Sito działa także na samym przedziale [L, R], ale dzielniki do 10^9 to za dużo. Wykreśl wielokrotności małych liczb pierwszych, a to, co zostanie, sprawdź testem Millera-Rabina.',
    ucinanie: true,
    testy: ['1 1', '2 2', '24 28', '1 30', '999000 1000100', '1000005900000 1000006100000', '341550071728000 341550071729000', '999999999999999900 1000000000000000000', '999999998000000001 999999998000000001', '99999999960000 100000000000000', '999999999999940000 1000000000000000000', '1 1000000', '99999999000000 100000000000000', '999999999999000000 1000000000000000000'],
    stres: (r, i) => {
        if (i < 24) { const x = TRUDNE[i % 8]; return `${x - BigInt(r.int(0, 11))} ${x + BigInt(r.int(0, 11))}`; }
        if (i % 3 === 0) { const l = r.int(1, 60); return `${l} ${l + r.int(0, 60)}`; }
        const l = i % 3 === 1 ? BigInt(r.int(1, 3000000)) : r.big(1, 10n ** BigInt(r.int(9, 18)) - 500n);
        return `${l} ${l + BigInt(r.int(0, 100))}`;
    },
    brut: (we) => {
        const [l, r] = we.split(/\s+/).map(BigInt), w = [];
        const pot = (a, k, m) => { let x = 1n; for (; k; k >>= 1n, a = a * a % m) if (k & 1n) x = x * a % m; return x; };
        const pierwsza = (n) => {
            if (n < 10000000n) { const x = Number(n); for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return x > 1; }
            for (let d = 2n; d < 100n; d++) if (n % d === 0n) return false;
            let d = n - 1n, s = 0;
            while (!(d & 1n)) { d >>= 1n; s++; }
            return [2n, 325n, 9375n, 28178n, 450775n, 9780504n, 1795265022n].every((a) => {
                let x = pot(a % n, d, n);
                if (a % n === 0n || x === 1n || x === n - 1n) return true;
                for (let i = 1; i < s; i++) { x = x * x % n; if (x === n - 1n) return true; }
                return false;
            });
        };
        for (let x = l; x <= r; x++) if (pierwsza(x)) w.push(x);
        return w.join(' ');
    },
    brutMax: 1,
};
