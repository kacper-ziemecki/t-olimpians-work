module.exports = {
    id: 'ikoi-piekne-podtablice',
    szkopul: '1pie',
    zrodlo: 'IKOI 2026/2027 · Codeforces 665E',
    title: 'Piękne podtablice',
    level: 'srednie',
    time_limit: '3 s',
    memory_limit: '512 MB',
    statement: [
        'Mamy ciąg n liczb całkowitych i liczbę k. Bierzemy pod uwagę wszystkie niepuste spójne fragmenty tego ciągu. Fragment jest piękny, jeśli XOR wszystkich jego liczb wynosi co najmniej k.',
        'XOR liczymy osobno dla każdej pozycji w zapisie dwójkowym: w wyniku jest 1 dokładnie wtedy, gdy jedynek na tej pozycji jest nieparzyście wiele.',
        'Ile jest pięknych fragmentów? Fragmenty położone w różnych miejscach liczymy osobno, nawet jeśli składają się z tych samych liczb.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i k.', 'W drugim wierszu jest n liczb całkowitych a_1, a_2, …, a_n.'],
    output_format: ['Wypisz jedną liczbę całkowitą: liczbę pięknych fragmentów.'],
    constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ k ≤ 1 000 000 000', '0 ≤ a_i ≤ 1 000 000 000'],
    examples: [
        { input: '4 4\n5 1 4 6', note: 'Piękne są fragmenty: 5 (XOR 5), 5 1 (XOR 4), 5 1 4 6 (XOR 6), 1 4 (XOR 5), 4 (XOR 4) i 6 (XOR 6). Pozostałe cztery mają XOR 0, 3, 1 i 2.' },
        { input: '3 1\n2 2 2', note: 'XOR dwóch dwójek to 0, a jednej albo trzech dwójek to 2. Piękne są trzy fragmenty jednoelementowe i cały ciąg.' },
    ],
    hint: 'XOR fragmentu to XOR dwóch prefiksów. Drzewo trie z zapisów dwójkowych pozwala szybko policzyć prefiksy, które z danym dają co najmniej k.',
    testy: ['1 1\n0', '1 1000000000\n1000000000', '5 3\n0 0 0 0 0', '6 7\n7 7 7 7 7 7', ['los', 50, 15, 9], ['los', 2000, 1000000000, 500000000], ['los', 400000, 1000000000, 536870912], ['los', 400000, 1000000000, 123456789], ['los', 1000000, 999, 700], ['los', 1000000, 1, 1], ['los', 400000, 1000000000, 1000000000]],
    stres: (r) => { const n = r.int(1, 12), m = r.z([1, 7, 30, 1000000000]); return `${n} ${r.int(1, m)}\n${r.liczby(n, 0, m).join(' ')}`; },
    brut: (we) => {
        const [n, k, ...a] = we.split(/\s+/).map(Number);
        let w = 0;
        for (let i = 0; i < n; i++) for (let j = i, x = 0; j < n; j++) { x ^= a[j]; if (x >= k) w++; }
        return String(w);
    },
};
