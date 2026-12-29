module.exports = {
    id: 'ikoi-skracalne',
    szkopul: '2skr',
    zrodlo: 'Archiwum OI',
    title: 'Skracalne liczby pierwsze',
    level: 'latwe',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'Skreślamy z liczby po jednej cyfrze, zawsze ostatnią, dopóki nie zostanie jedna cyfra. Jeśli liczba na początku i wszystkie liczby otrzymane po drodze są pierwsze, to początkową liczbę nazywamy skracalną liczbą pierwszą.',
        'Na przykład 733 jest skracalną liczbą pierwszą, bo 733, 73 i 7 są pierwsze.',
        'Ile skracalnych liczb pierwszych należy do przedziału [a, b]?',
    ],
    input_format: ['W jedynym wierszu są dwie liczby całkowite a i b.'],
    output_format: ['Wypisz jedną liczbę: ile jest skracalnych liczb pierwszych nie mniejszych od a i nie większych od b.'],
    constraints: ['1 ≤ a ≤ b ≤ 1 000 000 000 000 000 000'],
    examples: [
        { input: '30 75', note: 'Są to 31, 37, 53, 59, 71 i 73. Liczba 43 też jest pierwsza, ale po skreśleniu ostatniej cyfry zostaje 4, więc się nie liczy.' },
        { input: '8 20', note: 'Liczby 11, 13, 17 i 19 są pierwsze, ale po skreśleniu ostatniej cyfry zostaje 1, a to nie jest liczba pierwsza.' },
    ],
    hint: 'Zbuduj skracalne liczby pierwsze, dopisując po jednej cyfrze do krótszych. Ile ich może być?',
    testy: ['1 1', '2 2', '1 10', '23 23', '24 28', '1 1000000', '7393913 73939133', '73939134 1000000000000000000', '1 1000000000000000000', '300 5999', '233 23333333', '999999999999999999 1000000000000000000'],
    stres: (r, i) => { const a = r.int(1, i % 2 ? 100 : 9000); return `${a} ${a + r.int(0, i % 2 ? 60 : 9000)}`; },
    brut: (we) => {
        const [a, b] = we.split(/\s+/).map(Number), pierwsza = (x) => { for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return x > 1; };
        let w = 0;
        if (b > 100000) {                  // za dużo liczb, więc dopisujemy kolejne cyfry
            (function dalej(x) { if (x > b || x && !pierwsza(x)) return; if (x >= a) w++; for (let c = x ? 0 : 1; c < 10; c++) dalej(x * 10 + c); })(0);
            return String(w);
        }
        for (let x = a; x <= b; x++) { let y = x; while (y && pierwsza(y)) y = Math.floor(y / 10); if (!y) w++; }
        return String(w);
    },
    brutMax: 10,
};
