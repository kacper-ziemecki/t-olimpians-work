module.exports = {
    id: 'ikoi-liczniki',
    szkopul: '3lic',
    zrodlo: 'IKOI 2026/2027 · XXXI OI',
    title: 'Liczniki',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'W bloku jest n liczników wody. Znamy stan początkowy każdego z nich: licznik i pokazywał s_i. Cena jednostki wody zależy od licznika i wynosi c_i.',
        'Przez m kolejnych miesięcy ktoś spisywał wskazania wszystkich liczników, ale zapomniał zanotować, które wskazanie jest z którego licznika. W każdym miesiącu trzeba więc przypisać n spisanych liczb do n liczników, każdą do innego. Licznik nigdy się nie cofa: liczba przypisana mu w danym miesiącu nie może być mniejsza niż ta z poprzedniego miesiąca, a w pierwszym miesiącu — niż jego stan początkowy.',
        'Do zapłaty jest suma opłat za wszystkie liczniki. Opłata za licznik i to c_i razy różnica między liczbą przypisaną mu w ostatnim miesiącu a s_i. Podaj najmniejszą możliwą kwotę albo stwierdź, że żadne przypisanie nie jest poprawne.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i m: liczba liczników i liczba miesięcy.',
        'W drugim wierszu jest n liczb c_1, …, c_n — ceny.',
        'W trzecim wierszu jest n liczb s_1, …, s_n — stany początkowe.',
        'W każdym z kolejnych m wierszy jest n liczb: wskazania spisane w kolejnym miesiącu, w dowolnej kolejności.',
    ],
    output_format: ['Wypisz jedną liczbę całkowitą — najmniejszą kwotę do zapłaty — albo słowo NIE, jeśli wskazań nie da się poprawnie przypisać.'],
    constraints: ['1 ≤ n, m', 'n · m ≤ 300 000', '1 ≤ c_i ≤ 1 000 000', '0 ≤ s_i ≤ 1 000 000', 'Spisane wskazania są od 0 do 1 000 000.'],
    examples: [
        { input: '3 2\n5 1 2\n4 1 6\n7 2 6\n9 3 8', note: 'Liczbę 3 z drugiego miesiąca może dostać tylko licznik 2 (stany 1, 2, 3). Pozostałe dwie liczby lepiej rozdzielić tak: licznik 1 ma stany 4, 6, 8, a licznik 3 stany 6, 7, 9. Kwota to 5·(8−4) + 1·(3−1) + 2·(9−6) = 28.' },
        { input: '2 1\n1 1\n5 3\n4 2', note: 'Liczby 2 nie może dostać żaden licznik, bo oba zaczynały od większego stanu.' },
    ],
    hint: 'Zacznij od m = 1: przeglądaj wskazania od najmniejszego i oddawaj każde najdroższemu licznikowi, który może je dostać. Przy wielu miesiącach sprawdź, z jakich wskazań poprzedniego miesiąca może pochodzić dane wskazanie i które z nich są już zajęte.',
    testy: ['1 1\n1000000\n0\n1000000', '2 2\n1 2\n0 0\n0 0\n0 0', ['los', 6, 5, 2, 20], ['los', 40, 30, 5, 300], ['los', 3, 900, 1, 1000], ['los', 547, 547, 900, 1000000], ['los', 150000, 2, 100000, 1000000], ['los', 30000, 10, 60000, 1000000], ['los', 300000, 1, 300000, 1000000], ['los', 10, 30000, 20, 1000000], ['los', 1, 300000, 6, 1000000], ['nie', 100000, 3, 300000, 1000000]],
    stres: (r, i) => {
        const n = r.int(1, 5), m = r.int(1, 4), M = r.z([3, 8, 15]);
        let a = r.liczby(n, 0, M);
        const w = [`${n} ${m}`, r.liczby(n, 1, 9).join(' '), a.join(' ')];
        for (let j = 0; j < m; j++) { a = r.tasuj(a.map((x) => x + r.int(0, 1) * r.int(0, i % 3 ? 4 : 9))); if (r.int(0, 25) === 0) a[0] = Math.max(0, a[0] - 3); w.push(a.join(' ')); }
        return w.join('\n');
    },
    brutMax: 60,
    // wszystkie osiągalne przypisania po kolei, miesiąc po miesiącu
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1], c = t.slice(2, 2 + n), s = t.slice(2 + n, 2 + 2 * n);
        let stany = new Map([[s.join(' '), s]]);
        for (let j = 0; j < m; j++) {
            const a = t.slice(2 + (2 + j) * n, 2 + (3 + j) * n).sort((x, y) => x - y), nowe = new Map();
            const wszystkie = new Map();
            (function perm(p, uz) { if (p.length === n) { wszystkie.set(p.join(' '), p.slice()); return; } for (let i = 0; i < n; i++) if (!uz[i] && !(i && a[i] === a[i - 1] && !uz[i - 1])) { uz[i] = 1; p.push(a[i]); perm(p, uz); p.pop(); uz[i] = 0; } })([], []);
            for (const [k, p] of wszystkie) for (const q of stany.values()) if (p.every((x, i) => x >= q[i])) { nowe.set(k, p); break; }
            stany = nowe;
        }
        if (!stany.size) return 'NIE';
        return String(Math.min(...[...stany.values()].map((p) => p.reduce((w, x, i) => w + c[i] * (x - s[i]), 0))));
    },
};
