module.exports = {
    id: 'ikoi-kolejnosc-kursow',
    szkopul: '0kol',
    zrodlo: 'IKOI 2026/2027 · CSES',
    title: 'Kolejność kursów',
    level: 'srednie',
    time_limit: '1.5 s',
    memory_limit: '512 MB',
    statement: [
        'Do zrobienia jest n kursów o numerach od 1 do n, zawsze po jednym naraz. Niektóre z nich są ze sobą powiązane: wymaganie „a b” oznacza, że kurs a trzeba skończyć, zanim zacznie się kurs b.',
        'Spośród wszystkich kolejności zgodnych z wymaganiami wybieramy te, w których kurs 1 stoi na najwcześniejszej możliwej pozycji. Spośród nich te, w których na najwcześniejszej możliwej pozycji stoi kurs 2, potem tak samo patrzymy na kurs 3, 4 i tak dalej aż do n. Na końcu zostaje dokładnie jedna kolejność. Wypisz ją.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i m: liczba kursów i liczba wymagań.', 'W każdym z kolejnych m wierszy są dwie liczby a i b: kurs a musi być skończony przed kursem b.', 'Wymagania nie są sprzeczne: co najmniej jedna poprawna kolejność istnieje.'],
    output_format: ['W jednym wierszu wypisz n liczb: numery kursów w szukanej kolejności.'],
    constraints: ['1 ≤ n ≤ 100 000', '1 ≤ m ≤ 200 000', '1 ≤ a, b ≤ n'],
    examples: [
        { input: '4 1\n3 1', note: 'Przed kursem 1 trzeba zrobić tylko kurs 3, więc kurs 1 może być drugi. Kurs 2 jest wtedy najwcześniej trzeci. Kolejność 2, 3, 1, 4 też spełnia wymaganie, ale kurs 1 jest w niej dopiero trzeci.' },
        { input: '6 4\n5 2\n4 3\n3 1\n6 5', note: 'Kurs 1 wymaga kursu 3, a ten kursu 4, dlatego kurs 1 może być najwcześniej trzeci. Kurs 2 wymaga kursów 6 i 5, więc przy takim początku kończy się jako szósty.' },
    ],
    hint: 'Zacznij od końca: który kurs może stać na ostatnim miejscu i który z takich kursów najbardziej opłaca się tam odłożyć?',
    ucinanie: true,
    testy: ['2 1\n2 1', '5 1\n4 5', '7 6\n7 1\n6 1\n5 2\n7 2\n3 4\n6 3', ['los', 60, 70, 0], ['los', 1000, 1500, 0], ['malejace', 4000, 7], ['los', 5000, 9000, 40], ['los', 100000, 200000, 0], ['los', 100000, 70000, 300], ['los', 100000, 200000, 20], ['malejace', 100000, 1000000]],
    stres: (r) => {
        const n = r.int(2, 7), m = r.int(1, 8), p = r.perm(n);
        let s = `${n} ${m}`;
        for (let i = 0; i < m; i++) { const a = r.int(0, n - 2), b = r.int(a + 1, n - 1); s += `\n${p[a]} ${p[b]}`; }
        return s;
    },
    // wszystkie dobre kolejności; najlepsza ma najmniejszy ciąg pozycji (kursu 1, kursu 2, …)
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1], poz = Array(n + 1).fill(0);
        let naj = null, wyn = '';
        (function dalej(i, kol) {
            if (i > n) {
                for (let j = 0; j < m; j++) if (poz[t[2 + 2 * j]] >= poz[t[3 + 2 * j]]) return;
                const k = poz.slice(1).join('');
                if (naj === null || k < naj) { naj = k; wyn = kol.join(' '); }
                return;
            }
            for (let v = 1; v <= n; v++) if (!poz[v]) { poz[v] = i; dalej(i + 1, [...kol, v]); poz[v] = 0; }
        })(1, []);
        return wyn;
    },
    brutMax: 40,
};
