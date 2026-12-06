/*
 * Trie — część 9: Trie binarne — liczby zapisane bitami od najstarszego, węzeł z dwójką dzieci,
 * wstawianie i szukanie liczby, ile bitów brać i dlaczego idziemy od najstarszego bitu.
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

module.exports = {
    nr: 9,
    plik: 'prezentacja-trie-09-trie-binarne',
    tytul: 'Trie binarne',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, center, note, warn, good, steps, table, kv, big } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const B = 4;
        const LICZBY = [5, 2, 7, 10];
        const bin = (x) => x.toString(2).padStart(B, '0');
        const SECS = [
            ['01', 'Liczby jako napisy z bitów'],
            ['02', 'Węzeł binarny'],
            ['03', 'Budujemy krok po kroku'],
            ['04', 'Ile bitów i w jakiej kolejności?'],
            ['05', 'Kod'],
            ['06', 'Podsumowanie'],
        ];
        const leg = R.legenda([['new', 'nowy węzeł'], ['on', 'ścieżka liczby'], ['end', 'koniec liczby']]);
        const krok = (ile, x, szer = 520) => stack([
            q(`dodaj(${x} = `, [bin(x), 'tl'], ')'),
            R.trieBin(LICZBY.slice(0, ile + 1), B, { przed: LICZBY.slice(0, ile), sciezka: x, szer }),
        ], { gap: 8 });

        // ================================================================ 01
        sec('01');
        slide('Trie binarne', cols([
            stack([
                P('Trie binarne przechowuje <b>liczby</b> zapisane w systemie dwójkowym. Zamiast liter mamy <b>bity</b>, więc każdy węzeł ma tylko dwoje dzieci.'),
                steps([
                    '<b>węzeł</b> — jeden bit liczby (a dokładniej: prefiks z bitów)',
                    '<b>dzieci</b> — 2 wskaźniki: następny bit to 0 albo 1',
                    '<b>koniec</b> — czy w tym węźle kończy się jakaś liczba?',
                    '<b>ileKonczy</b> — ile liczb kończy się właśnie tutaj?',
                    '<b>korzeń</b> — węzeł startowy, od niego zaczyna się każda liczba',
                ], 'tight'),
            ], { gap: 14 }),
            stack([
                R.trieBin(LICZBY, B, { szer: 470 }),
                `<div class="mini" style="text-align:center">liczby ${LICZBY.join(', ')} na ${B} bitach — lewe dziecko to bit 0, prawe to bit 1</div>`,
            ], { gap: 8 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('Liczba = napis z bitów', cols([
            stack(LICZBY.map((x) => R.bity(x, B, { name: `${x} =`, size: '' })), { gap: 14 }),
            stack([
                P(`Każdą liczbę zapisujemy na <b>tej samej liczbie bitów</b> — z zerami z przodu: 2 to ${c('0010')}, a nie ${c('10')}.`),
                P('Dzięki temu wszystkie ścieżki mają tę samą długość, a na poziomie i drzewa zawsze decydujemy o <b>tym samym</b> bicie.'),
                P(`Bity czytamy od <b>najstarszego</b> (z lewej). Bit numer ${c('i')} liczby ${c('x')} to ${c('(x >> i) & 1')}.`),
            ]),
        ], { t: '0.9fr 1.1fr', align: 'center' }));

        // ================================================================ 02
        sec('02');
        slide('Węzeł binarny', stack([
            P(`Węzeł z naszego drzewa, który odpowiada prefiksowi ${c('01')}. Ma oboje dzieci: ${c('010…')} (np. 5) i ${c('011…')} (np. 7).`),
            center(`<div style="width:520px">${R.wezelTab({ litery: ['0', '1'], on: '01', duze: true, pola: [['false', 'koniec · bool'], ['0', 'ileKonczy · int']] })}</div>`),
            note(`${c('dzieci[0]')} prowadzi do liczb, które mają dalej bit 0, a ${c('dzieci[1]')} — do tych z bitem 1. Numer dziecka to po prostu wartość bitu: ${c('(x >> i) & 1')}.`),
        ], { gap: 16 }));

        // ================================================================ 03
        sec('03');
        slide('Wstawiamy 5 i 2', cols([krok(0, 5), krok(1, 2)], { t: '1fr 1fr', gap: 30, align: 'start' }), leg);
        slide('Wstawiamy 7 i 10', cols([krok(2, 7), krok(3, 10)], { t: '1fr 1fr', gap: 30, align: 'start' }), leg);

        slide('Szukamy liczby', cols([
            stack([
                q('szukaj(7 = ', ['0111', 'tl'], ') <span class="mu">→</span> ', ['true', 'tl']),
                R.trieBin(LICZBY, B, { sciezka: 7, hit: 7, dim: true, szer: 520 }),
            ], { gap: 8 }),
            stack([
                q('szukaj(6 = ', ['0110', 'or'], ') <span class="mu">→</span> ', ['false', 'or']),
                R.trieBin(LICZBY, B, { sciezka: '011', brak: 6, brakNapis: false, dim: true, szer: 520 }),
            ], { gap: 8 }),
        ], { t: '1fr 1fr', gap: 30, align: 'start' }), note('Szukanie wygląda jak w Trie na napisach: schodzimy bit po bicie. Brak krawędzi → liczby nie ma.'));

        const pos = [...LICZBY].sort((a, b) => a - b);
        slide('Liście są posortowane!', cols([
            R.trieBin(LICZBY, B, { szer: 560 }),
            stack([
                P(`Odczytaj liście od lewej: ${pos.map((x) => `<b>${x}</b>`).join(', ')}. To liczby <b>rosnąco</b>!`),
                P('Lewe dziecko oznacza bit 0, czyli mniejszą liczbę na tym bicie. A starszy bit decyduje o porównaniu przed wszystkimi młodszymi.'),
                good('To ważna obserwacja: Trie binarne „wie”, które liczby są większe — przyda się przy szukaniu maksimum.'),
            ]),
        ], { t: '1.1fr 1fr', align: 'center' }));

        // ================================================================ 04
        sec('04');
        slide('Ile bitów brać?', cols([
            table(['liczby w zadaniu', 'BITY'], [
                ['do 10⁹ (mniej niż 2³⁰)', '30'],
                [c('int') + ' nieujemny (do 2³¹ − 1)', '31'],
                ['do 10¹⁸ (' + c('long long') + ')', '60'],
            ], { cls: 'mid', widths: ['70%', '30%'] }),
            stack([
                P(`Bierzemy tyle bitów, żeby zmieściła się <b>największa</b> możliwa liczba. W kodzie to stała ${c('BITY')}.`),
                kv([
                    ['operacja', 'O(BITY) — np. 30 kroków'],
                    ['węzły', 'najwyżej 1 + N · BITY'],
                ]),
                note('Przy N = 10⁵ liczb i 30 bitach to do 3 · 10⁶ węzłów — warto policzyć pamięć (część 4).'),
            ]),
        ], { t: '1fr 1.1fr', align: 'center' }));

        slide('Dlaczego od najstarszego bitu?', cols([
            stack([
                P('Najstarszy bit jest wart <b>więcej niż wszystkie młodsze razem</b>:'),
                big('2ⁱ > 2ⁱ⁻¹ + … + 2 + 1 = 2ⁱ − 1'),
                P('Kto ma 1 na starszym bicie, ten jest większy — bez względu na resztę. Dlatego w zadaniach na maksimum decydujemy najpierw o najstarszym bicie.'),
            ]),
            stack([
                q('8 = ', ['1', 'tl'], '000'),
                q('7 = ', ['0', 'or'], '111'),
                `<div class="mini">8 > 7, choć 7 ma więcej jedynek: o wyniku zdecydował bit numer 3.</div>`,
                note('Do samego wstawiania i szukania kolejność bitów nie ma znaczenia — ale w następnych częściach będziemy szukać największego XOR-a, a tam liczy się start od najstarszego bitu.'),
            ], { gap: 10 }),
        ], { t: '1.1fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Kod: węzeł binarny', cols([
            code(K.BIN_WEZEL, { size: 'sm', hl: [1, 4] }),
            stack([
                P(`To węzeł z części 2 — tylko ${c('dzieci[2]')} zamiast ${c('dzieci[26]')}.`),
                P(`${c('BITY')} mówi, na ilu bitach zapisujemy każdą liczbę.`),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        slide('Kod: dodaj i szukaj', cols([
            code(K.BIN_DODAJ, { size: 'xs', hl: [3, 4] }),
            code(K.BIN_SZUKAJ, { size: 'xs', hl: [3, 4] }),
        ], { t: '1fr 1fr', gap: 24, align: 'center' }), note(`Pętla idzie od bitu ${c('BITY − 1')} (najstarszego) do 0. ${c('(x >> i) & 1')} to i-ty bit liczby — i od razu numer dziecka.`));

        // ================================================================ 06
        sec('06');
        slide('Ściąga: Trie binarne', table(['Pojęcie', 'Co to znaczy'], [
            ['Trie binarne', 'Trie z liczb zapisanych bitami; każdy węzeł ma 2 dzieci'],
            [c('dzieci[0] / dzieci[1]'), 'następny bit liczby to 0 / 1'],
            [c('BITY'), 'na ilu bitach zapisujemy liczby (np. 30 dla liczb do 10⁹)'],
            [c('(x >> i) & 1'), 'i-ty bit liczby x — numer dziecka'],
            ['kolejność', 'od najstarszego bitu (BITY − 1) do 0'],
            ['liście od lewej', 'liczby rosnąco'],
            ['koszt', 'każda operacja O(BITY), węzłów ≤ 1 + N · BITY'],
        ], { widths: ['30%', '70%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 9,
                temat: 'Trie binarne',
                secs: SECS,
                cover: {
                    h1: 'Trie<br>binarne',
                    sub: 'Zamiast liter — bity. Liczby zapisujemy na stałej liczbie bitów od najstarszego, a każdy węzeł ma tylko dwoje dzieci: 0 i 1.',
                    deco: R.decoBin([2, 5, 7], 3),
                },
                end: {
                    h1: 'Bit po bicie,<br>od najstarszego',
                    sub: 'Trie binarne to zwykłe Trie z dwójką dzieci. Najstarszy bit decyduje o tym, która liczba jest większa — w części 10 wykorzystamy to, żeby znaleźć największy XOR dwóch liczb.',
                    deco: R.decoBin([2, 5, 7], 3, { sciezka: 5 }),
                },
            }),
        };
    },
};
