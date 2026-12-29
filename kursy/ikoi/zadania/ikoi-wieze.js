module.exports = {
    id: 'ikoi-wieze',
    szkopul: '2wie',
    zrodlo: 'IKOI 2026/2027',
    title: 'Wieże',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '256 MB',
    statement: [
        'Wzdłuż brzegu stoi w rzędzie n wież, i-ta ma wysokość h_i. Trzy kolejne wieże o numerach i, i+1, i+2 nazywamy schodkiem, jeśli środkowa jest niższa od pierwszej, a ostatnia jest od pierwszej wyższa, czyli h_{i+1} < h_i < h_{i+2}.',
        'Obsłuż q operacji dwóch rodzajów: przebudowę jednej wieży (dostaje nową wysokość, która zostaje na później) oraz pytanie, ile schodków tworzą wieże o numerach od l do r. Schodek liczymy tylko wtedy, gdy wszystkie trzy jego wieże mają numery z tego przedziału.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: liczba wież i liczba operacji.',
        'W drugim wierszu jest n liczb h_1, h_2, …, h_n — początkowe wysokości wież.',
        'W każdym z kolejnych q wierszy jest jedna operacja: „1 i x” — wieża numer i dostaje wysokość x, albo „2 l r” — pytanie o wieże od l do r.',
    ],
    output_format: ['Dla każdej operacji „2 l r” wypisz w osobnym wierszu liczbę schodków w podanym przedziale.'],
    constraints: ['1 ≤ n ≤ 200 000', '1 ≤ q ≤ 100 000', '1 ≤ h_i, x ≤ 1 000 000 000', '1 ≤ i ≤ n', '1 ≤ l ≤ r ≤ n'],
    examples: [
        { input: '6 5\n4 2 7 5 9 6\n2 1 6\n2 2 5\n1 4 8\n2 1 6\n2 4 5', note: 'Na początku schodki to 4 2 7 (wieże 1–3) i 7 5 9 (wieże 3–5). W przedziale od 2 do 5 mieści się tylko drugi z nich. Po przebudowie wysokości to 4 2 7 8 9 6 i zostaje jeden schodek: 4 2 7. Przedział od 4 do 5 ma tylko dwie wieże, więc wynik to 0.' },
    ],
    hint: 'Dla każdego i zapamiętaj 1, jeśli od wieży i zaczyna się schodek, i 0 w przeciwnym razie. Ile z tych liczb może się zmienić po przebudowie jednej wieży?',
    testy: ['1 2\n5\n2 1 1\n1 1 7', '3 4\n2 1 3\n2 1 3\n1 2 2\n2 1 3\n2 2 3', ['los', 12, 60, 30, 4], ['los', 1000, 3000, 1000, 50], ['los', 200000, 100000, 4300, 1000000000], ['rosnace', 200000, 100000, 14000], ['los', 199999, 100000, 4300, 5]],
    stres: (r) => {
        const n = r.int(1, 8), q = r.int(1, 10), H = r.int(2, 6), o = [];
        for (let i = 0; i < q; i++) { const a = r.int(1, n), b = r.int(1, n); o.push(r.int(0, 1) ? `1 ${a} ${r.int(1, H)}` : `2 ${Math.min(a, b)} ${Math.max(a, b)}`); }
        o.push(`2 1 ${n}`);
        return `${n} ${q + 1}\n${r.liczby(n, 1, H).join(' ')}\n${o.join('\n')}`;
    },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], h = t.slice(1, 2 + n), out = [];
        for (let i = 2 + n; i < t.length; i += 3) {
            if (t[i] === 1) { h[t[i + 1]] = t[i + 2]; continue; }
            let s = 0;
            for (let j = t[i + 1]; j + 2 <= t[i + 2]; j++) if (h[j + 1] < h[j] && h[j] < h[j + 2]) s++;
            out.push(s);
        }
        return out.join('\n');
    },
};
