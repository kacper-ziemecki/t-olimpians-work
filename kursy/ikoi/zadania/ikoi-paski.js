module.exports = {
    id: 'ikoi-paski',
    szkopul: '1pas',
    zrodlo: 'IKOI 2026/2027 · OI',
    title: 'Paski',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'Plansza to p pól ustawionych w jednym rzędzie. Dwoje graczy na przemian kładzie na niej paski: czerwone mają długość c, zielone z, a niebieskie n pól. Pasków każdego koloru jest pod dostatkiem, a gracz sam wybiera kolor.',
        'Położony pasek musi zajmować całe pola, w całości mieścić się na planszy i nie może zachodzić na paski, które już na niej leżą. Kto nie może położyć żadnego paska, przegrywa.',
        'Dla podanych długości planszy ustal, który z graczy wygra, jeśli oboje grają bezbłędnie.',
    ],
    input_format: ['W pierwszym wierszu są trzy liczby całkowite c, z i n: długości pasków.', 'W drugim wierszu jest liczba całkowita m — liczba plansz.', 'W każdym z kolejnych m wierszy jest jedna liczba całkowita p: długość planszy.'],
    output_format: ['Wypisz m wierszy. Dla każdej planszy wypisz 1, jeśli wygra gracz rozpoczynający, albo 2, jeśli wygra jego przeciwnik.'],
    constraints: ['1 ≤ c, z, n ≤ 1000', '1 ≤ m ≤ 1000', '1 ≤ p ≤ 1000'],
    examples: [
        { input: '2 2 6\n3\n1\n4\n5', note: 'Na planszy z jednym polem nie zmieści się żaden pasek, więc pierwszy gracz od razu przegrywa. Na czterech polach kładzie on pasek długości 2 na środku i nic więcej się nie mieści. Na pięciu polach zawsze da się położyć dokładnie dwa paski, więc ostatni ruch ma drugi gracz.' },
    ],
    hint: 'Pasek dzieli planszę na dwie osobne gry. Do łączenia niezależnych gier służą liczby Grundy’ego.',
    testy: ['1 1 1\n4\n1\n2\n3\n1000', '5 7 9\n3\n4\n5\n25', '1000 1000 1000\n3\n999\n1000\n1', ['plansze', 2, 2, 2], ['plansze', 1, 2, 3], ['plansze', 2, 3, 7], ['plansze', 13, 40, 5], ['plansze', 300, 41, 520], ['plansze', 9, 10, 11]],
    stres: (r) => { const k = r.int(1, 10), t = r.liczby(k, 1, 12); return `${r.int(1, 6)} ${r.int(1, 6)} ${r.int(1, 13)}\n${k}\n${t.join('\n')}`; },
    // gra na masce zajętych pól
    brutMax: 1,
    brut: (we) => {
        const t = we.split(/\s+/).map(Number);
        const paski = t.slice(0, 3);
        const plansza = (p) => {
            const pam = new Map();
            const f = (m) => {
                if (pam.has(m)) return pam.get(m);
                let w = false;
                for (const d of paski) for (let i = 0; i + d <= p && !w; i++) { const x = ((1 << d) - 1) << i; if (!(m & x) && !f(m | x)) w = true; }
                pam.set(m, w);
                return w;
            };
            return f(0) ? 1 : 2;
        };
        return t.slice(4).map((p) => (p > 14 ? 0 : plansza(p))).join('\n');
    },
};
