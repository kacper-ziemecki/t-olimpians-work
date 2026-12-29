const brut = (we) => {
    const t = we.split(/\s+/).map(Number), n = t[0], k = t[1], p = [];
    for (let i = 0; i < n; i++) p.push([t[2 + 2 * i], t[3 + 2 * i], i + 1]);
    let naj = 0, kto = [];
    for (const [od] of p) {
        const w = p.filter((x) => x[0] <= od).sort((x, y) => y[1] - x[1]).slice(0, k);
        if (w.length === k && w[k - 1][1] - od > naj) { naj = w[k - 1][1] - od; kto = w.map((x) => x[2]); }
    }
    return naj + '\n' + kto.join(' ');
};
module.exports = {
    id: 'ikoi-prawnicy',
    szkopul: '0pra',
    zrodlo: 'XXV OI, etap I',
    title: 'Prawnicy',
    level: 'srednie',
    time_limit: '3 s',
    memory_limit: '128 MB',
    statement: [
        'W kancelarii pracuje n prawników. Prawnik numer i jest dziś wolny od chwili aᵢ do chwili bᵢ, a przez resztę dnia jest zajęty.',
        'Na spotkanie z klientem trzeba wysłać dokładnie k prawników. Spotkanie może trwać tylko wtedy, gdy wszyscy wybrani są wolni. Wybierz ich tak, żeby mogło trwać jak najdłużej.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i k: liczba prawników w kancelarii i liczba prawników potrzebnych na spotkaniu.',
        'W i-tym z kolejnych n wierszy są dwie liczby aᵢ i bᵢ — początek i koniec wolnego czasu prawnika numer i.',
    ],
    output_format: [
        'W pierwszym wierszu wypisz długość najdłuższego możliwego spotkania.',
        'W drugim wierszu wypisz numery k różnych prawników, którzy mogą odbyć takie spotkanie, oddzielone odstępami. Kolejność numerów jest dowolna. Jeśli jest wiele rozwiązań, wypisz dowolne.',
    ],
    constraints: ['1 ≤ k ≤ n ≤ 1 000 000', '1 ≤ aᵢ < bᵢ ≤ 1 000 000 000', 'Zawsze da się wybrać k prawników tak, żeby spotkanie trwało co najmniej 1.'],
    examples: [
        { input: '5 2\n1 6\n3 10\n8 14\n5 9\n2 4', note: 'Prawnicy 2 i 4 są razem wolni od chwili 5 do chwili 9, czyli przez 4. Inne pary mają mniej wspólnego czasu: na przykład 1 i 2 tylko od 3 do 6, a 2 i 3 od 8 do 10.' },
    ],
    hint: 'Spotkanie najlepiej zacząć w chwili, w której któryś z wybranych właśnie staje się wolny. Przeglądaj te chwile po kolei i pamiętaj k prawników, którzy są wolni najdłużej.',
    ucinanie: true,
    testy: ['1 1\n1 1000000000', '3 3\n1 5\n2 9\n4 7', '4 1\n1 2\n5 9\n3 8\n2 3', ['los', 12, 4, 30], ['los', 300, 40, 300], ['krotkie', 2000, 60, 1000000000, 1000000], ['los', 5000, 1500, 1000000000], ['wspolne', 180000, 4000, 1000000000], ['los', 280000, 70000, 1000000], ['los', 500000, 200000, 999], ['krotkie', 180000, 5000, 1000000000, 90000000]],
    stres: (r) => {
        for (;;) {
            const n = r.int(1, 7), k = r.int(1, n), m = r.int(3, 15);
            let s = `${n} ${k}`;
            for (let i = 0; i < n; i++) { const a = r.int(1, m - 1); s += `\n${a} ${r.int(a + 1, m)}`; }
            if (brut(s)[0] !== '0') return s;
        }
    },
    brut,
};
