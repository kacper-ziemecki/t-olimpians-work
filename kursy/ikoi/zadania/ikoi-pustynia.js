module.exports = {
    id: 'ikoi-pustynia',
    szkopul: '6dpus',
    zrodlo: 'XXII OI, etap II',
    title: 'Pustynia',
    level: 'trudne',
    time_limit: '1.5 s',
    memory_limit: '128 MB',
    statement: [
        'Trasa przez pustynię ma n punktów o numerach od 1 do n. W każdym z nich pod ziemią jest woda; jej głębokość to liczba całkowita od 1 do 1 000 000 000. W s punktach stoją studnie i tam głębokość jest znana.',
        'O pozostałych punktach wiadomo tylko tyle, ile wynika z m pomiarów. Pomiar dotyczy odcinka trasy od punktu l do punktu r i wskazuje na nim k punktów: w każdym z nich woda jest ściśle głębiej niż w każdym niewskazanym punkcie tego odcinka.',
        'Podaj głębokości we wszystkich punktach zgodne ze studniami i z pomiarami albo stwierdź, że takich nie ma.',
    ],
    input_format: [
        'W pierwszym wierszu są trzy liczby całkowite n, s i m: liczba punktów, studni i pomiarów.',
        'W każdym z kolejnych s wierszy są dwie liczby p i d: w punkcie p stoi studnia i woda jest tam na głębokości d. Studnie są podane w kolejności rosnących p.',
        'W każdym z kolejnych m wierszy jest opis pomiaru: liczby l, r i k, a po nich k rosnących numerów wskazanych punktów (każdy od l do r).',
    ],
    output_format: ['W pierwszym wierszu wypisz TAK albo NIE.', 'Jeśli odpowiedź brzmi TAK, w drugim wierszu wypisz n liczb od 1 do 1 000 000 000: głębokości w punktach 1, 2, …, n. Jeśli jest wiele rozwiązań, wypisz dowolne.'],
    constraints: ['1 ≤ s ≤ n ≤ 100 000', '1 ≤ m ≤ 200 000', '1 ≤ d ≤ 1 000 000 000', '1 ≤ l < r ≤ n', '1 ≤ k ≤ r − l', 'suma wszystkich k nie przekracza 200 000'],
    examples: [
        { input: '4 1 2\n3 4\n1 3 1 2\n2 4 1 4', note: 'Punkt 3 to studnia o głębokości 4. Z pierwszego pomiaru punkt 2 leży głębiej niż punkty 1 i 3, a z drugiego punkt 4 głębiej niż punkty 2 i 3. Wypisane głębokości to spełniają.' },
        { input: '3 2 1\n1 6\n3 6\n1 3 2 1 2', note: 'Pomiar mówi, że punkt 1 leży głębiej niż punkt 3, a w obu stoją studnie o tej samej głębokości 6.' },
    ],
    hint: 'Każdy pomiar to zbiór nierówności „głębiej niż”. Potraktuj je jak krawędzie grafu skierowanego. Krawędzi jest za dużo, więc dodaj wierzchołek pomocniczy dla pomiaru i wierzchołki drzewa przedziałowego dla odcinków.',
    ucinanie: true,
    testy: ['2 1 1\n1 1000000000\n1 2 1 2', '2 1 1\n2 1\n1 2 1 1', '3 1 3\n1 5\n1 2 1 2\n2 3 1 3\n1 3 1 1', '5 1 2\n4 999999999\n1 5 2 2 4\n2 4 1 2', ['los', 40, 8, 30, 5, 1, 0], ['los', 3000, 300, 3000, 6, 1, 0], ['los', 2500, 1200, 2500, 10, 400000, 0], ['lancuch', 2000, 2000], ['lancuch', 100000, 99999], ['lancuch', 100000, 100000], ['los', 100000, 50000, 130000, 4, 1, 0], ['los', 100000, 10, 150000, 3, 10000, 1], ['parzyste', 100000]],
    stres: (r) => {
        const n = r.int(2, 6), s = r.int(1, Math.max(1, n >> 1)), m = r.int(1, 4), baza = r.int(0, 5) ? 1 : 999999996, t = [`${n} ${s} ${m}`];
        r.perm(n).slice(0, s).sort((a, b) => a - b).forEach((p) => t.push(`${p} ${baza + r.int(0, 4)}`));
        for (let i = 0; i < m; i++) {
            const l = r.int(1, n - 1), p = r.int(l + 1, n), w = [];
            for (let x = l; x <= p; x++) w.push(x);
            const x = r.tasuj(w).slice(0, r.int(1, p - l)).sort((a, b) => a - b);
            t.push(`${l} ${p} ${x.length} ${x.join(' ')}`);
        }
        return t.join('\n');
    },
    // podnosimy głębokości, aż wszystkie nierówności będą spełnione; po n rundach bez końca — sprzeczność
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), [n, s, m] = t, h = Array(n + 1).fill(1), st = {}, nier = [];
        let c = 3;
        for (let i = 0; i < s; i++, c += 2) { st[t[c]] = t[c + 1]; h[t[c]] = t[c + 1]; }
        for (let i = 0; i < m; i++) {
            const l = t[c], r = t[c + 1], x = t.slice(c + 3, c + 3 + t[c + 2]);
            c += 3 + x.length;
            for (let y = l; y <= r; y++) if (!x.includes(y)) for (const z of x) nier.push([z, y]);
        }
        for (let runda = 0; ; runda++) {
            let zmiana = false;
            for (const [a, b] of nier) if (h[a] <= h[b]) { if (st[a] || h[b] >= 1e9 || runda > n + 1) return 'NIE'; h[a] = h[b] + 1; zmiana = true; }
            if (!zmiana) return 'TAK\n' + h.slice(1).join(' ');
        }
    },
    brutMax: 700,
};
