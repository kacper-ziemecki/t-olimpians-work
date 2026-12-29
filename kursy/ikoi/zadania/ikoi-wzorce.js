module.exports = {
    id: 'ikoi-wzorce',
    szkopul: '5wzo',
    zrodlo: 'IKOI 2026/2027 · COCI 2015/2016',
    title: 'Wzorce',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '512 MB',
    statement: [
        'Wyszukiwarka słów przyjmuje wzorce z jedną gwiazdką. Wzorzec to napis z małych liter, w którym w jednym miejscu (także na początku albo na końcu) stoi znak *. Gwiazdka może oznaczać dowolny napis z małych liter, również pusty.',
        'Słowo pasuje do wzorca, jeśli da się wstawić coś w miejsce gwiazdki tak, żeby powstało dokładnie to słowo. Mając listę N słów, policz dla każdego z Q wzorców, ile pozycji z listy do niego pasuje. Słowo zapisane na liście kilka razy liczy się kilka razy.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite N i Q.', 'W każdym z kolejnych N wierszy jest jedno niepuste słowo z małych liter od a do z.', 'W każdym z kolejnych Q wierszy jest jeden wzorzec: małe litery i dokładnie jeden znak *.'],
    output_format: ['Wypisz Q wierszy. W i-tym z nich ma być liczba słów pasujących do i-tego wzorca.'],
    constraints: ['1 ≤ N, Q ≤ 100 000', 'łączna liczba znaków we wszystkich słowach i wzorcach (razem z gwiazdkami) jest mniejsza niż 3 000 000'],
    examples: [
        { input: '4 5\nlato\nlatarka\ntato\nlala\nla*a\n*to\nlal*la\n*\nkot*', note: 'Do la*a pasują latarka i lala, a do *to pasują lato i tato. Słowo lala zaczyna się od lal i kończy na la, ale ma tylko 4 litery, a we wzorcu lal*la jest ich 5, więc nic nie pasuje. Do samej gwiazdki pasuje każde słowo, a do kot* żadne.' },
    ],
    hint: 'Słowo musi mieć podany początek, podany koniec i odpowiednią długość. Początki można trzymać w trie, a końce w trie z odwróconych słów. Uważaj na słowa, w których początek nachodzi na koniec.',
    testy: ['1 2\na\n*\na*a', '3 4\naa\naa\naaa\na*a\naa*a\n*aaa\naa*aa', ['los', 60, 60, 5, 'ab'], ['los', 1000, 1000, 8, 'ab'], ['litery', 40, 300], ['los', 100000, 5000, 8, 'ab'], ['los', 100000, 10000, 28, 'abcdefghijklmnopqrstuvwxyz'], ['litery', 1000, 4000], ['dlugie', 4, 200000, 'ab'], ['dlugie', 40, 20000, 'aab']],
    stres: (r) => {
        const a = r.z(['a', 'ab', 'ab']), n = r.int(1, 8), q = r.int(1, 8), w = [], z = [];
        for (let i = 0; i < n; i++) w.push(r.slowo(r.int(1, 7), a));
        for (let i = 0; i < q; i++) {
            if (r.int(0, 2)) { const s = r.z(w); z.push(s.slice(0, r.int(0, s.length)) + '*' + s.slice(r.int(0, s.length))); }
            else z.push(r.slowo(r.int(0, 3), a) + '*' + r.slowo(r.int(0, 3), a));
        }
        return `${n} ${q}\n${w.join('\n')}\n${z.join('\n')}`;
    },
    brut: (we) => {
        const t = we.split(/\s+/), n = Number(t[0]), w = t.slice(2, 2 + n);
        return t.slice(2 + n).map((z) => { const [p, k] = z.split('*'); return w.filter((s) => s.length >= p.length + k.length && s.startsWith(p) && s.endsWith(k)).length; }).join('\n');
    },
};
