// odległości między wszystkimi parami w drzewie
const pary = (n, e) => {
    const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === j ? 0 : Infinity)));
    for (const [a, b, t] of e) d[a][b] = d[b][a] = t;
    for (let k = 1; k <= n; k++) for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    return d;
};
module.exports = {
    id: 'ikoi-znajomi',
    szkopul: '2zna',
    zrodlo: 'IKOI 2026/2027',
    title: 'Znajomi',
    level: 'trudne',
    time_limit: '1.5 s',
    memory_limit: '128 MB',
    statement: [
        'Osiedle ma n placów i n − 1 dwukierunkowych alejek. Alejka łączy dwa place i ma podany czas przejścia. Z każdego placu da się dojść do każdego innego.',
        'Ania ma m znajomych, spisanych w zeszycie w kolejności poznania. Znajomy numer i mieszka przy placu p_i; przy jednym placu może mieszkać kilka osób.',
        'Ania planuje q spotkań. Na każde zaprasza znajomych o numerach od l do r i tylko ich (sama się nie liczy). Miejscem spotkania musi być któryś plac, może to być też plac, przy którym nikt nie mieszka. Wszyscy zaproszeni wychodzą z domu równocześnie i idą najkrótszą drogą. Dla każdego spotkania podaj najkrótszy czas, po którym mogą być na miejscu wszyscy zaproszeni.',
    ],
    input_format: [
        'W pierwszym wierszu są trzy liczby całkowite n, m i q: liczba placów, liczba znajomych i liczba spotkań.',
        'W każdym z kolejnych n − 1 wierszy są trzy liczby a, b i t: alejka łączy place a i b, a jej przejście trwa t.',
        'W następnym wierszu jest m liczb p_1, p_2, …, p_m — place, przy których mieszkają kolejni znajomi.',
        'W każdym z kolejnych q wierszy są dwie liczby l i r: numery pierwszego i ostatniego zaproszonego znajomego.',
    ],
    output_format: ['Wypisz q wierszy. W i-tym z nich wypisz najkrótszy czas dla i-tego spotkania.'],
    constraints: ['1 ≤ n, m, q ≤ 100 000', '1 ≤ a, b, p_i ≤ n', '1 ≤ t ≤ 1 000 000 000', '1 ≤ l ≤ r ≤ m'],
    examples: [
        { input: '5 5 4\n1 2 6\n2 3 4\n2 4 3\n4 5 8\n3 1 5 3 4\n1 2\n2 4\n4 4\n3 5', note: 'Spotkanie 1: osoby z placów 3 i 1 idą na plac 2 — czasy 4 i 6. Spotkanie 2: osoby z placów 1, 5 i 3 najlepiej umówić na placu 4 — czasy 9, 8 i 7. Spotkanie 3: jedna osoba nie musi nigdzie iść. Spotkanie 4: osoby z placów 5, 3 i 4 spotykają się na placu 4 po czasie 8.' },
    ],
    hint: 'W każdej grupie liczą się tylko dwie osoby, które mają do siebie najdalej. Mając takie pary dla dwóch grup, jak znaleźć parę dla obu razem? Potem zostaje jeszcze znaleźć plac najbliżej środka drogi między nimi.',
    testy: ['1 1 1\n1\n1 1', '2 3 3\n1 2 7\n1 2 2\n1 3\n2 3\n1 1', ['drzewo', 12, 15, 40, 'los', 10, 15], ['drzewo', 2000, 2000, 2500, 'los', 1000, 300], ['drzewo', 100000, 100000, 2300, 'los', 1000000000, 100000], ['spacer', 100000, 100000, 1900, 1000000000, 100000], ['drzewo', 100000, 100000, 1900, 'glebokie', 1000000000, 30], ['drzewo', 100000, 100000, 2300, 'binarne', 1000000000, 1000]],
    stres: (r) => { const G = TolPlus.zadania['ikoi-znajomi'].gen, n = r.int(1, 9), m = r.int(1, 8), q = r.int(1, 8), t = r.int(1, 9); return r.int(0, 3) ? G.drzewo(r, n, m, q, r.z(['los', 'sciezka', 'gwiazda', 'miotla', 'gasienica']), t, m) : G.spacer(r, n, m, q, t, m); },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1], e = [], out = [], s = 3 + 3 * (n - 1);
        for (let i = 0; i < n - 1; i++) e.push(t.slice(3 + 3 * i, 6 + 3 * i));
        const d = pary(n, e), p = t.slice(s, s + m);
        for (let i = s + m; i < t.length; i += 2) { const g = p.slice(t[i] - 1, t[i + 1]); let w = Infinity; for (let x = 1; x <= n; x++) w = Math.min(w, Math.max(...g.map((y) => d[x][y]))); out.push(w); }
        return out.join('\n');
    },
};
