module.exports = {
    id: 'ikoi-spojna-suma',
    szkopul: '3spo',
    zrodlo: 'IKOI 2026/2027 · CSES',
    title: 'Spójna suma',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'Dany jest ciąg n liczb całkowitych. Obsłuż q operacji dwóch rodzajów:',
        '• wszystkie elementy na pozycjach od a do b dostają tę samą nową wartość v,',
        '• pytanie: jaka jest największa suma kolejnych elementów ciągu, jeśli wolno brać tylko elementy z pozycji od a do b? Wolno też nie wziąć żadnego elementu — wtedy suma wynosi 0.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: długość ciągu i liczba operacji.',
        'W drugim wierszu jest n liczb całkowitych x_1, x_2, …, x_n — początkowy ciąg.',
        'W każdym z kolejnych q wierszy jest jedna operacja: „1 a b v” — ustawienie wartości v, albo „2 a b” — pytanie.',
    ],
    output_format: ['Dla każdej operacji „2 a b” wypisz w osobnym wierszu największą sumę.'],
    constraints: ['1 ≤ n, q ≤ 200 000', '−1 000 000 000 ≤ x_i, v ≤ 1 000 000 000', '1 ≤ a ≤ b ≤ n'],
    examples: [
        { input: '6 6\n3 -4 2 5 -1 -6\n2 1 6\n1 2 2 -1\n2 1 6\n1 3 6 -2\n2 2 5\n2 1 4', note: 'Najpierw najlepiej wziąć 2 + 5 = 7. Po zmianie ciąg to 3 −1 2 5 −1 −6 i opłaca się wziąć 3 − 1 + 2 + 5 = 9. Po kolejnej zmianie ciąg to 3 −1 −2 −2 −2 −2. Na pozycjach od 2 do 5 są same liczby ujemne, więc nie bierzemy nic (0), a na pozycjach od 1 do 4 bierzemy samo 3.' },
    ],
    hint: 'Najlepszy fragment leży cały w lewej połowie, cały w prawej albo przechodzi przez środek. Co trzeba wiedzieć o każdej połowie, żeby policzyć ten trzeci przypadek? Dopiero potem dołóż ustawianie całego przedziału.',
    testy: ['1 3\n-7\n2 1 1\n1 1 1 4\n2 1 1', ['los', 10, 60, 30, 9, 5], ['los', 1000, 3000, 1500, 1000000000, 100], ['los', 200000, 60000, 1700, 1000000000, 300], ['los', 200000, 80000, 1700, 1000000000, 200000], ['dodatnie', 200000, 60000, 1700]],
    stres: (r) => { const n = r.int(1, 8); return TolPlus.zadania['ikoi-spojna-suma'].gen.los(r, n, 12, r.int(3, 6), 5, n); },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], x = t.slice(1, 2 + n), out = [];
        for (let i = 2 + n; i < t.length;) {
            const [c, a, b, v] = t.slice(i, i + 4);
            if (c === 1) { for (let j = a; j <= b; j++) x[j] = v; i += 4; continue; }
            let w = 0;
            for (let j = a; j <= b; j++) for (let k = j, s = 0; k <= b; k++) { s += x[k]; w = Math.max(w, s); }
            out.push(w);
            i += 3;
        }
        return out.join('\n');
    },
};
