module.exports = {
    id: 'ikoi-pajaki',
    szkopul: '3paj',
    zrodlo: 'IKOI 2026/2027 · Codeforces 1775D',
    title: 'Przyjazne pająki',
    level: 'srednie',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'W kolonii żyje n pająków; pająk o numerze i ma a_i nóg. Dwa pająki się przyjaźnią, jeśli liczby ich nóg mają wspólny dzielnik większy od 1.',
        'Pająk s chce przekazać wiadomość pająkowi t. Wiadomość wędruje od pająka do pająka, a każdy może ją podać tylko swojemu przyjacielowi. Znajdź trasę, w której bierze udział jak najmniej pająków, albo stwierdź, że wiadomość nie może dotrzeć do celu.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n: liczba pająków.', 'W drugim wierszu jest n liczb całkowitych a_1, …, a_n.', 'W trzecim wierszu są dwie liczby s i t: numery nadawcy i adresata. Może być s = t.'],
    output_format: ['Jeśli wiadomość nie może dotrzeć od s do t, wypisz −1 (zwykły minus i jedynka: -1).', 'W przeciwnym razie w pierwszym wierszu wypisz k — najmniejszą liczbę pająków na trasie razem z nadawcą i adresatem, a w drugim wierszu ich k numerów w kolejności podawania wiadomości, od s do t. Jeśli jest wiele najkrótszych tras, wypisz dowolną.'],
    constraints: ['2 ≤ n ≤ 300 000', '1 ≤ a_i ≤ 300 000', '1 ≤ s, t ≤ n'],
    examples: [
        { input: '6\n10 21 6 35 11 9\n1 6', note: 'Pająki 1 i 6 mają 10 i 9 nóg, więc się nie przyjaźnią. Pająk 3 ma 6 nóg i przyjaźni się z oboma: z pierwszym przez dzielnik 2, z szóstym przez dzielnik 3.' },
        { input: '3\n4 9 5\n1 3', note: 'Żadne dwie z liczb 4, 9 i 5 nie mają wspólnego dzielnika większego od 1, więc pająk 1 nie ma komu podać wiadomości.' },
        { input: '2\n7 1\n2 2', note: 'Nadawca i adresat to ten sam pająk, więc na trasie jest tylko on.' },
    ],
    hint: 'Par przyjaciół może być bardzo dużo. Dodaj do grafu liczby pierwsze jako osobne wierzchołki i połącz każdego pająka z dzielnikami pierwszymi jego liczby nóg.',
    testy: ['2\n6 9\n1 2', '2\n1 1\n1 2', '5\n6 35 22 33 5\n2 1', ['los', 50, 1, 60], ['los', 1000, 1, 300000], ['lancuch', 200, 20, 0, 2], ['lancuch', 300000, 0, 0, 1], ['lancuch', 300000, 0, 1, 1000], ['lancuch', 300000, 60, 0, 3000], ['los', 300000, 1, 300000], ['los', 300000, 299000, 300000]],
    stres: (r) => { const n = r.int(2, 10), g = r.z([12, 40, 200]); return `${n}\n${r.liczby(n, 1, g).join(' ')}\n${r.int(1, n)} ${r.int(1, n)}`; },
    // BFS po parach przyjaciół, podaje tylko długość trasy
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], s = t[n + 1], c = t[n + 2], nwd = (x, y) => (y ? nwd(y, x % y) : x), d = Array(n + 1).fill(0), q = [s];
        d[s] = 1;
        for (const v of q) for (let u = 1; u <= n; u++) if (!d[u] && nwd(t[v], t[u]) > 1) { d[u] = d[v] + 1; q.push(u); }
        return String(d[c] || -1);
    },
};
