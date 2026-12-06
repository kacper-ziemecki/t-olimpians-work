/*
 * Trie — część 11: maksymalny AND pary — zadanie, które wygląda na Trie, ale rozwiązuje się zachłannie po bitach:
 * od najstarszego bitu dokładamy bit do wyniku, jeśli co najmniej dwie liczby zawierają wynik z tym bitem.
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

module.exports = {
    nr: 11,
    plik: 'prezentacja-trie-11-max-and',
    tytul: 'Maksymalny AND pary',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, note, warn, good, steps, table, big } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const B = 4;
        const A = [4, 11, 13, 14];
        const bin = (x, n = B) => x.toString(2).padStart(n, '0');
        const brute = Math.max(...A.flatMap((x, i) => A.filter((_, j) => j !== i).map((y) => x & y)));
        const kroki = [];
        let res = 0;
        for (let bit = B - 1; bit >= 0; bit--) {
            const proba = res | (1 << bit);
            const kto = A.filter((x) => (x & proba) === proba);
            const ok = kto.length >= 2;
            kroki.push({ bit, proba, kto, ok });
            if (ok) res = proba;
        }
        if (res !== brute || res !== 12) throw new Error('przykład max AND');
        const SECS = [
            ['01', 'Zadanie'],
            ['02', 'Czy znowu Trie?'],
            ['03', 'Pomysł bitowy'],
            ['04', 'Algorytm i kod'],
            ['05', 'Podsumowanie'],
        ];
        const bitRow = (x, o = {}) => R.bity(x, B, Object.assign({ name: `${x} =`, size: '', namew: 7 }, o));

        // ================================================================ 01
        sec('01');
        slide('Maksymalny AND pary', cols([
            stack([
                P(`Dana jest tablica ${c('N')} liczb dodatnich. Znajdź największą wartość ${c('a[i] & a[j]')} dla dwóch <b>różnych</b> pozycji i ≠ j.`),
                note('GeeksforGeeks: <b>Maximum AND Value</b>. N do 10⁵.'),
            ]),
            stack([
                q('a = [ ', A.map((x) => `<span class="tl">${x}</span>`).join(', '), ' ]'),
                q('wynik = ', [String(res), 'tl'], ' <span class="mu">(13 & 14)</span>'),
            ], { gap: 10 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('AND — przypomnienie', cols([
            table(['A', 'B', 'A & B'], [['0', '0', '0'], ['0', '1', '0'], ['1', '0', '0'], ['1', '1', '<b>1</b>']], { cls: 'mid ctr mono' }),
            stack([
                P('AND daje <b>1 tylko tam, gdzie oba bity to 1</b>.'),
                bitRow(13),
                bitRow(14),
                bitRow(13 & 14, { name: '13&14 =' }),
            ], { gap: 12 }),
        ], { t: '0.7fr 1.3fr', align: 'center' }));

        // ================================================================ 02
        sec('02');
        slide('Pokusa: zrobić to jak XOR', cols([
            stack([
                P(`Siłowo O(N²) — za wolno. Myślimy bitami i próbujemy jak w części 10: dla ustalonego ${c('x')} schodzimy po Trie od najstarszego bitu.`),
                steps([
                    'x ma bit 1 → chcemy partnera z bitem 1 (wtedy AND ma 1).',
                    'x ma bit 0 → AND i tak da 0, więc <b>oba</b> dzieci są tak samo dobre…',
                ], 'tight'),
                warn('…i nie wiadomo, w którą stronę iść. Trzeba by sprawdzać obie gałęzie, a to może oznaczać przejście całego drzewa.'),
            ]),
            stack([
                R.trieBin(A, B, { sciezka: '11', hit: ['110', '111'], szer: 500 }),
                q('x = 13 = ', ['1101', 'tl'], ': na bicie 1 x ma 0 — iść w lewo czy w prawo?'),
            ], { gap: 8 }),
        ], { t: '1.1fr 1fr', align: 'center' }));

        slide('Uwaga, pułapka!', cols([
            stack([
                good('Przy <b>XOR</b> na każdym bicie był jeden najlepszy kierunek: przeciwny bit. Ścieżka w Trie była <b>jednoznaczna</b>.'),
                warn('Przy <b>AND</b> takiej ścieżki nie ma: gdy x ma 0, oba kierunki są równie dobre. Trie nie pomaga.'),
            ], { gap: 14 }),
            stack([
                big('To zadanie <em>wygląda</em> na Trie, ale jest zwykłą <strong>manipulacją bitami</strong>.'),
            ]),
        ], { t: '1.1fr 1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Pomysł: wynik budujemy bit po bicie', stack([
            steps([
                'Chcemy jak największy AND, więc najbardziej zależy nam na <b>starszych</b> bitach (2ⁱ > 2ⁱ − 1).',
                'Bit i może być 1 w wyniku tylko wtedy, gdy <b>co najmniej dwie</b> liczby mają ten bit.',
                'Ale nie dowolne dwie: muszą też mieć wszystkie bity, które już wcześniej zapaliliśmy w wyniku.',
                'Idziemy więc od najstarszego bitu i pytamy: czy co najmniej dwie liczby zawierają <b>wynik + ten bit</b>? Tak → zapalamy bit.',
            ], 'big'),
        ]));

        slide('Przykład krok po kroku', cols([
            R.tabela(['bit', 'próba', 'liczby, które ją zawierają', 'ile', 'decyzja'], kroki.map((k) => [
                String(k.bit), c(bin(k.proba)), k.kto.length ? k.kto.map((x) => `${x} (${bin(x)})`).join(', ') : '—', String(k.kto.length),
                k.ok ? '<span class="wynik tak">zapal</span>' : '<span class="wynik nie">pomiń</span>',
            ]), { cls: 'mid ctr', widths: ['9%', '17%', '46%', '10%', '18%'], wiersz: (r) => (kroki[r].ok ? 'hl' : '') }),
        ], { t: '1fr' }), stack([
            P(`Liczba x „zawiera” próbę, gdy ma wszystkie jej bity: ${c('(x & proba) == proba')}.`),
            q('wynik = ', [bin(res), 'tl'], ' = ', [String(res), 'tl']),
        ], { gap: 10 }));

        // ================================================================ 04
        sec('04');
        slide('Algorytm', cols([
            steps([
                'wynik = 0',
                'dla bitu od 30 do 0: próba = wynik | (1 << bit)',
                'policz liczby x z (x & próba) == próba',
                'jeśli są co najmniej 2 → wynik = próba',
            ], 'tight'),
            stack([
                big('O(31 · N)'),
                note('Na końcu co najmniej dwie liczby zawierają wszystkie bity wyniku, więc ich AND jest ≥ wynik. A większego AND-a być nie może: miałby 1 na bicie, który pominęliśmy, bo zabrakło par.'),
            ]),
        ], { t: '1fr 1fr', align: 'center' }));

        slide('Kod', cols([
            code(K.AND_SOL, { size: 'sm', hl: [4, 11, 12, 13] }),
            stack([
                P(`${c('ileZawiera')} liczy liczby, które mają wszystkie bity wzoru.`),
                P(`${c('maxAnd')} buduje wynik od bitu 30 w dół (liczby do 10⁹ < 2³⁰ mieszczą się w bitach 0–29, a bit 30 nic nie psuje).`),
                good('Bez Trie, bez dodatkowej pamięci — dwie pętle.'),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Morał', cols([
            stack([
                P('Trie binarne pomaga, gdy na każdym bicie istnieje <b>jeden najlepszy kierunek</b> — jak przeciwny bit przy XOR.'),
                P('Gdy kierunków jest kilka równie dobrych (AND, OR), szukaj rozwiązania zachłannego po bitach i <b>liczenia</b> liczb, które pasują do wzoru.'),
            ]),
            table(['operacja', 'najlepszy kierunek na bicie', 'narzędzie'], [
                ['XOR', 'zawsze jeden: przeciwny bit', 'Trie binarne'],
                ['AND', 'gdy x ma 0 — dowolny', 'zachłannie + liczenie'],
            ], { cls: 'mid', widths: ['22%', '46%', '32%'] }),
        ], { t: '1fr 1.1fr', align: 'center' }));

        slide('Ściąga: maksymalny AND', table(['Pojęcie', 'Co to znaczy'], [
            ['AND', '1 tylko tam, gdzie oba bity to 1'],
            ['dlaczego nie Trie', 'gdy x ma 0, oba dzieci są równie dobre — brak jednej ścieżki'],
            ['próba', 'wynik | (1 << bit) — dotychczasowy wynik plus nowy bit'],
            ['x zawiera próbę', '(x & próba) == próba'],
            ['decyzja', 'co najmniej 2 liczby zawierają próbę → wynik = próba'],
            ['złożoność', 'O(31 · N), pamięć O(1)'],
        ], { widths: ['28%', '72%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 11,
                temat: 'maksymalny AND pary',
                secs: SECS,
                cover: {
                    h1: 'Maksymalny AND<br>pary',
                    sub: 'Zadanie, które wygląda na Trie binarne — a wcale nim nie jest. Budujemy wynik zachłannie, bit po bicie, licząc pasujące liczby.',
                    deco: q('13 & 14 = ', ['1101', 'mu'], ' & ', ['1110', 'mu'], ' = ', ['1100', 'tl']),
                },
                end: {
                    h1: 'Nie każde zadanie<br>na bity to Trie',
                    sub: 'Trie działa, gdy na każdym bicie jest jeden najlepszy kierunek. Przy AND wystarczy zachłanność i liczenie. W części 12 policzymy pary, których XOR jest mniejszy od K — tu Trie znów wraca.',
                    deco: q('wynik = ', ['1100', 'tl'], ' <span class="mu">→ 12</span>'),
                },
            }),
        };
    },
};
