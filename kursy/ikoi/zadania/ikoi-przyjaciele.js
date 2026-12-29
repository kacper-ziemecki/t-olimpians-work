module.exports = {
    id: 'ikoi-przyjaciele',
    szkopul: '4piw',
    zrodlo: 'XXXII OI, etap III',
    title: 'Przyjaciele i wrogowie',
    level: 'trudne',
    time_limit: '4 s',
    memory_limit: '256 MB',
    statement: [
        'W firmie pracuje n osób o numerach od 1 do n. Szef dzieli wszystkich na zespoły. Do zespołu należą zawsze osoby o kolejnych numerach, a każda osoba jest w dokładnie jednym zespole. Liczba i wielkość zespołów są dowolne.',
        'Pracownik i ma efektywność aᵢ. Pracownicy zgłosili m wymagań dwóch rodzajów: „pracownik x chce być w jednym zespole z pracownikiem y” albo „pracownik x nie chce być w jednym zespole z pracownikiem y”. Każde wymaganie dotyczy tylko zadowolenia pracownika x — y może mieć inne zdanie.',
        'Jeśli choć jedno wymaganie pracownika nie jest spełnione, jego efektywność spada do 0. Podziel firmę tak, żeby suma efektywności wszystkich pracowników była jak największa.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i m: liczba pracowników i liczba wymagań.',
        'W drugim wierszu jest n liczb a₁, a₂, …, aₙ — efektywności pracowników.',
        'W każdym z kolejnych m wierszy są trzy liczby t, x i y. Jeśli t = 1, pracownik x chce być w jednym zespole z pracownikiem y. Jeśli t = 2, pracownik x nie chce być w jednym zespole z pracownikiem y.',
    ],
    output_format: ['Wypisz jedną liczbę całkowitą: największą możliwą sumę efektywności.'],
    constraints: ['1 ≤ n ≤ 500 000', '0 ≤ m ≤ 1 000 000', '1 ≤ aᵢ ≤ 1 000 000 000', '1 ≤ t ≤ 2', '1 ≤ x, y ≤ n, x ≠ y'],
    examples: [
        { input: '5 5\n5 1 7 3 4\n1 1 2\n2 2 3\n1 3 4\n1 4 2\n2 5 3', note: 'Najlepszy podział to {1, 2, 3, 4} i {5}. Pracownik 2 nie chciał pracować z pracownikiem 3, więc jego efektywność spada do 0. Pozostali są zadowoleni: 5 + 7 + 3 + 4 = 19.' },
    ],
    hint: 'Dla każdego pracownika opisz, gdzie może się zaczynać, a gdzie kończyć jego zespół. Potem licz po kolei najlepszy wynik dla pracowników 1..e, próbując wszystkich początków ostatniego zespołu naraz.',
    testy: ['1 0\n1000000000', '3 2\n4 9 5\n1 1 3\n2 1 2', ['los', 9, 8, 10, 8], ['los', 80, 70, 100, 6], ['zespoly', 1000, 1500, 1000000000, 12], ['los', 150000, 150000, 1000000000, 40], ['zespoly', 300000, 190000, 99, 700], ['sasiedzi', 200000, 150000, 999999], ['los', 150000, 150000, 1000000000, 149999]],
    stres: (r) => {
        const n = r.int(1, 9), m = n > 1 ? r.int(0, 10) : 0;
        let s = `${n} ${m}\n${r.liczby(n, 1, 9).join(' ')}`;
        for (let i = 0; i < m; i++) { const x = r.int(1, n); let y; do y = r.int(1, n); while (y === x); s += `\n${r.int(1, 2)} ${x} ${y}`; }
        return s;
    },
    brutMax: 70,
    // wszystkie podziały
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1], a = t.slice(2, 2 + n);
        let naj = 0;
        for (let maska = 0; maska < 1 << (n - 1); maska++) {
            const z = [0];
            for (let i = 1; i < n; i++) z.push(z[i - 1] + ((maska >> (i - 1)) & 1));
            const ok = Array(n).fill(true);
            for (let i = 0; i < m; i++) { const [c, x, y] = t.slice(2 + n + 3 * i, 5 + n + 3 * i); if ((z[x - 1] === z[y - 1]) !== (c === 1)) ok[x - 1] = false; }
            naj = Math.max(naj, a.reduce((s, x, i) => s + (ok[i] ? x : 0), 0));
        }
        return String(naj);
    },
};
