module.exports = {
    id: 'ikoi-strajki',
    szkopul: '4str',
    zrodlo: 'IKOI 2026/2027 · XXIV OI, etap II',
    title: 'Strajki',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '128 MB',
    statement: [
        'W kraju jest n miast i n − 1 dwukierunkowych dróg. Z każdego miasta da się dojechać do każdego innego, i to tylko jednym sposobem.',
        'Czasem w mieście wybucha strajk. Dopóki trwa, do miasta nie można wjechać ani z niego wyjechać, ani przez nie przejechać. Miasta, w których nie ma strajku, dzielą się wtedy na części: dwa miasta są w tej samej części, gdy da się przejechać z jednego do drugiego.',
        'Na początku nigdzie nie ma strajku. Dostajemy kolejno m informacji o tym, że w pewnym mieście strajk się zaczął albo skończył. Po każdej z nich podaj liczbę części. Jeśli strajkują wszystkie miasta, wynosi ona 0.',
    ],
    input_format: [
        'W pierwszym wierszu jest liczba całkowita n.',
        'W każdym z kolejnych n − 1 wierszy są dwie liczby a i b — miasta połączone drogą.',
        'W następnym wierszu jest liczba całkowita m.',
        'W każdym z kolejnych m wierszy jest jedna liczba całkowita z. Jeśli z > 0, w mieście z zaczyna się strajk. Jeśli z < 0, w mieście −z strajk się kończy.',
        'Strajk zaczyna się tylko w mieście, w którym go nie ma, a kończy tylko tam, gdzie trwa.',
    ],
    output_format: ['Wypisz m wierszy: po każdej informacji aktualną liczbę części.'],
    constraints: ['2 ≤ n ≤ 500 000', '1 ≤ m ≤ 500 000', '1 ≤ a < b ≤ n', '1 ≤ |z| ≤ n'],
    examples: [
        { input: '6\n1 2\n1 3\n3 4\n3 5\n5 6\n4\n3\n1\n-3\n5', note: 'Strajk w mieście 3 zostawia części {1, 2}, {4} i {5, 6}. Gdy dołącza miasto 1, zostają {2}, {4} i {5, 6} — nadal trzy. Po zakończeniu strajku w mieście 3 są dwie części: {2} i {3, 4, 5, 6}. Strajk w mieście 5 daje {2}, {3, 4} i {6}.' },
    ],
    hint: 'Miasta bez strajku i drogi między nimi tworzą las. Jak liczba drzew w lesie zależy od liczby wierzchołków i krawędzi? Uważaj na miasta, z których wychodzi bardzo dużo dróg.',
    testy: ['2\n1 2\n6\n1\n2\n-1\n-2\n2\n-2', ['drzewo', 10, 'los', 40], ['wszystkie', 700, 'los'], ['wszystkie', 1500, 'sciezka'], ['drzewo', 300000, 'los', 4000], ['gwiazda', 500000, 5500], ['drzewo', 300000, 'sciezka', 4000], ['drzewo', 300000, 'miotla', 4000]],
    stres: (r) => TolPlus.zadania['ikoi-strajki'].gen.drzewo(r, r.int(2, 8), r.z(['los', 'sciezka', 'gwiazda', 'binarne', 'miotla']), r.int(1, 14)),
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], g = Array.from({ length: n + 1 }, () => []), s = new Array(n + 1).fill(false), out = [];
        for (let i = 1; i < n; i++) { const a = t[2 * i - 1], b = t[2 * i]; g[a].push(b); g[b].push(a); }
        for (const z of t.slice(2 * n)) {
            s[Math.abs(z)] = z > 0;
            const byl = s.slice(); let w = 0;
            for (let v = 1; v <= n; v++) if (!byl[v]) { w++; const st = [v]; byl[v] = true; while (st.length) for (const u of g[st.pop()]) if (!byl[u]) { byl[u] = true; st.push(u); } }
            out.push(w);
        }
        return out.join('\n');
    },
};
