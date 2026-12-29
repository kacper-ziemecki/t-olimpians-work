module.exports = {
    id: 'ikoi-gra',
    szkopul: '4gra',
    zrodlo: 'IKOI 2026/2027 · OI',
    title: 'Gra',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '32 MB',
    statement: [
        'Tor składa się z m pól o numerach od 1 do m. Na n różnych polach stoją pionki, a pole m jest puste.',
        'Dwoje graczy rusza się na przemian. Ruch polega na wybraniu jednego pionka i przestawieniu go w prawo na najbliższe wolne pole; po drodze pionek przeskakuje wszystkie zajęte pola. Wygrywa ten, kto pierwszy postawi pionek na polu m.',
        'Ruch jest wygrywający, jeśli gracz, który go wykona, może potem doprowadzić do swojej wygranej bez względu na odpowiedzi przeciwnika. Policz, ile różnych wygrywających ruchów ma gracz rozpoczynający grę.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite m i n: długość toru i liczba pionków.', 'W drugim wierszu jest n liczb całkowitych — numery pól z pionkami, w kolejności rosnącej.'],
    output_format: ['Wypisz jedną liczbę całkowitą: liczbę wygrywających pierwszych ruchów.'],
    constraints: ['2 ≤ m ≤ 1 000 000 000', '1 ≤ n ≤ 1 000 000', 'n < m'],
    examples: [
        { input: '6 3\n2 4 5', note: 'Pionek z pola 5 wchodzi na pole 6. Pionek z pola 4 przeskakuje nad piątką i też trafia na pole 6. Oba ruchy od razu kończą grę. Po ruchu z 2 na 3 wygrywa przeciwnik, więc wynik to 2.' },
        { input: '9 4\n2 3 5 6', note: 'Można ruszyć z 2 na 4, z 3 na 4, z 5 na 7 albo z 6 na 7. Wygrywa tylko ruch z pola 5 na pole 7.' },
        { input: '8 3\n2 3 6', note: 'Przeciwnik potrafi wygrać po każdym z trzech możliwych ruchów.' },
    ],
    hint: 'Podziel pionki na grupy rozdzielone pustymi polami. Ruch przenosi część jednej grupy do grupy po prawej stronie.',
    testy: ['2 1\n1', '1000000000 1\n1', '1000000000 2\n999999997 999999998', '10 9\n1 2 3 4 5 6 7 8 9', '12 5\n1 2 5 7 8', ['grupy', 30, 4, 3, 1], ['grupy', 200, 6, 2, 2], ['grupy', 250000, 3, 1, 1], ['grupy', 100000, 9, 2, 2], ['grupy', 60000, 16, 4, 0], ['grupy', 180000, 2, 9000, 5], ['grupy', 7, 110000, 2, 2]],
    stres: (r) => {
        const m = r.int(2, 13), p = [];
        for (let i = 1; i < m; i++) if (r.int(0, 1)) p.push(i);
        if (!p.length) p.push(r.int(1, m - 1));
        return `${m} ${p.length}\n${p.join(' ')}`;
    },
    brutMax: 1,
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), m = t[0], pam = new Map();
        const cel = (s, i) => { let x = s[i] + 1; while (s.includes(x)) x++; return x; };
        const po = (s, i) => { const b = s.slice(); b[i] = cel(s, i); return b.sort((x, y) => x - y); };
        const f = (s) => {
            const k = s.join();
            if (pam.has(k)) return pam.get(k);
            let w = false;
            for (let i = 0; i < s.length && !w; i++) if (cel(s, i) === m || !f(po(s, i))) w = true;
            pam.set(k, w);
            return w;
        };
        const s = t.slice(2);
        return String(s.filter((_, i) => cel(s, i) === m || !f(po(s, i))).length);
    },
};
