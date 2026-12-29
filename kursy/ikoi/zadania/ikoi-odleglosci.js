// odległości między wszystkimi parami w drzewie i najlepszy wierzchołek spotkania
const pary = (n, e) => {
    const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === j ? 0 : Infinity)));
    for (const [a, b, t] of e) d[a][b] = d[b][a] = t;
    for (let k = 1; k <= n; k++) for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    return d;
};
module.exports = {
    id: 'ikoi-odleglosci',
    szkopul: '1odl',
    zrodlo: 'IKOI 2026/2027',
    title: 'Odległości',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '64 MB',
    statement: [
        'W górach jest n schronisk ponumerowanych od 1 do n i n − 1 szlaków. Każdy szlak łączy dwa schroniska i ma podany czas przejścia, taki sam w obie strony. Z każdego schroniska da się dojść do każdego innego.',
        'Grupa turystów na początku składa się z jednej osoby, która mieszka w schronisku 1. Potem dołącza do niej kolejno q osób, i-ta mieszka w schronisku p_i (kilka osób może mieszkać w tym samym).',
        'Po dołączeniu każdej osoby cała dotychczasowa grupa chce się spotkać w jednym schronisku. Wszyscy wychodzą ze swoich schronisk w tej samej chwili i idą najkrótszą drogą. Schronisko na spotkanie wybierają tak, żeby ostatnia osoba dotarła jak najwcześniej. Podaj, po jakim czasie będą wszyscy. Spotkania są tylko planowane — nikt się nie przeprowadza.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: liczba schronisk i liczba dołączających osób.',
        'W każdym z kolejnych n − 1 wierszy są trzy liczby a, b i t: szlak łączy schroniska a i b, a jego przejście trwa t.',
        'W każdym z kolejnych q wierszy jest jedna liczba p_i — schronisko, w którym mieszka i-ta dołączająca osoba.',
    ],
    output_format: ['Wypisz q wierszy. W i-tym z nich wypisz najkrótszy czas, po którym cała grupa może być razem, gdy dołączyło już i osób.'],
    constraints: ['1 ≤ n, q ≤ 200 000', '1 ≤ a, b, p_i ≤ n', '1 ≤ t ≤ 1 000 000 000'],
    examples: [
        { input: '6 3\n1 2 4\n2 3 3\n3 4 5\n2 5 1\n3 6 9\n5\n4\n6', note: 'Osoby ze schronisk 1 i 5 spotykają się w schronisku 2 po czasie 4. Gdy dołącza osoba ze schroniska 4, najlepsze jest schronisko 3: czasy dojścia to 7, 4 i 5. Osoba ze schroniska 6 ma do niego 9 i żadne inne schronisko nie jest lepsze, więc wynik to 9.' },
    ],
    hint: 'Nie trzeba pamiętać całej grupy — o czasie decydują tylko dwie osoby, które mają do siebie najdalej. Jak zmienia się ta para, gdy ktoś dołącza? Spotkanie musi być w schronisku, a nie w połowie szlaku.',
    testy: ['1 2\n1\n1', '2 1\n2 1 1000000000\n2', ['drzewo', 12, 30, 'los', 10], ['drzewo', 2000, 3000, 'glebokie', 1000], ['drzewo', 200000, 2300, 'los', 1000000000], ['rosnaca', 180000, 1900, 1000000000], ['drzewo', 200000, 1900, 'glebokie', 1000000], ['drzewo', 200000, 1900, 'miotla', 100000]],
    stres: (r) => { const G = TolPlus.zadania['ikoi-odleglosci'].gen, n = r.int(1, 9), q = r.int(1, 8), t = r.int(1, 9); return r.int(0, 2) ? G.drzewo(r, n, q, r.z(['los', 'sciezka', 'gwiazda', 'miotla', 'gasienica']), t) : G.rosnaca(r, n, q, t); },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], e = [], g = [1], out = [];
        for (let i = 0; i < n - 1; i++) e.push(t.slice(2 + 3 * i, 5 + 3 * i));
        const d = pary(n, e);
        for (const p of t.slice(2 + 3 * (n - 1))) { g.push(p); let w = Infinity; for (let x = 1; x <= n; x++) w = Math.min(w, Math.max(...g.map((y) => d[x][y]))); out.push(w); }
        return out.join('\n');
    },
};
