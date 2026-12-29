module.exports = {
    id: 'ikoi-halucynacje',
    szkopul: '2hal',
    zrodlo: 'IKOI 2026/2027',
    title: 'Halucynacje',
    level: 'srednie',
    time_limit: '3 s',
    memory_limit: '256 MB',
    statement: [
        'Bajtek pamięta listę n liczb i przez cały dzień wykonuje na niej czynności dwóch rodzajów: zwiększa wszystkie liczby na wybranym fragmencie listy o tę samą wartość albo podaje sumę liczb na wybranym fragmencie.',
        'Znasz początkową listę i wszystkie czynności po kolei. Podaj wszystkie sumy, które powinien powiedzieć Bajtek. Zwiększeń może być bardzo dużo, natomiast pytań o sumę jest znacznie mniej.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: długość listy i liczba czynności.',
        'W drugim wierszu jest n liczb a₁, a₂, …, aₙ — początkowa lista.',
        'W każdym z kolejnych q wierszy są trzy liczby v, a i b. Jeśli v = −1, jest to pytanie o sumę liczb na pozycjach od a do b włącznie. W przeciwnym razie każdą liczbę na pozycjach od a do b włącznie trzeba zwiększyć o v.',
    ],
    output_format: ['Dla każdego pytania, w kolejności z wejścia, wypisz w osobnym wierszu jedną liczbę: sumę na podanym fragmencie w tej chwili.'],
    constraints: ['1 ≤ n ≤ 200 000', '1 ≤ q ≤ 3 000 000', '0 ≤ aᵢ ≤ 100 000', '−1 ≤ v ≤ 100 000', '1 ≤ a ≤ b ≤ n', 'Czynności z v = −1 jest najwyżej 100 000.'],
    examples: [
        { input: '4 5\n3 0 2 5\n-1 1 3\n4 2 4\n-1 2 3\n1 1 2\n-1 1 4', note: 'Na początku suma liczb na pozycjach 1–3 to 3 + 0 + 2 = 5. Po pierwszym zwiększeniu lista to 3, 4, 6, 9, więc suma na pozycjach 2–3 wynosi 10. Po drugim lista to 4, 5, 6, 9 i suma całości wynosi 24.' },
    ],
    hint: 'Skoro zwiększeń jest dużo więcej niż pytań, zwiększenie powinno kosztować bardzo mało, a pytanie może być wolniejsze. Co się zmienia w różnicach sąsiednich liczb, gdy zwiększasz cały fragment?',
    testy: ['1 3\n7\n-1 1 1\n0 1 1\n-1 1 1', ['los', 10, 40, 15, 9, 1], ['los', 500, 3000, 1000, 100000, 1], ['los', 200000, 5000, 1700, 100000, 1], ['los', 200000, 250000, 1900, 9, 100000], ['los', 199999, 130000, 1700, 100000, 120000], ['los', 1000, 280000, 1500, 99, 1]],
    stres: (r) => { const n = r.int(1, 9), q = r.int(1, 12); let s = `${n} ${q}\n${r.liczby(n, 0, 9).join(' ')}`; for (let i = 0; i < q; i++) { const a = r.int(1, n); s += `\n${r.int(0, 1) ? -1 : r.int(0, 9)} ${a} ${r.int(a, n)}`; } return s; },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], x = t.slice(2, 2 + n), out = [];
        for (let i = 0; i < t[1]; i++) {
            const [v, a, b] = t.slice(2 + n + 3 * i, 5 + n + 3 * i);
            if (v === -1) out.push(x.slice(a - 1, b).reduce((p, q) => p + q, 0));
            else for (let j = a - 1; j < b; j++) x[j] += v;
        }
        return out.join('\n');
    },
};
