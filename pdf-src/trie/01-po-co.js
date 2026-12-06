/*
 * Trie — część 1: po co nam Trie? Dwa pytania o zbiór słów (czy X jest? ile słów zaczyna się od X?)
 * i rozwiązania bez Trie: siłowo, set / unordered_set, sortowanie + lower_bound.
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

module.exports = {
    nr: 1,
    plik: 'prezentacja-trie-01-po-co',
    tytul: 'Po co nam Trie?',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, center, note, warn, good, steps, table, card, kv, big, arr } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const SLOWA = ['abcd', 'abce', 'abcef', 'abceh', 'bac', 'cda'];
        const X = 'abce';
        const ile = SLOWA.filter((w) => w.startsWith(X)).length;
        const posort = [...SLOWA].sort();
        const od = posort.findIndex((w) => w >= X);
        const poIdx = posort.findIndex((w) => w >= X + '{');
        const po = poIdx < 0 ? posort.length : poIdx;
        if (po - od !== ile) throw new Error('blok prefiksu się nie zgadza');
        const blok = posort.map((_, i) => i).filter((i) => i >= od && i < po);

        const SECS = [
            ['01', 'Problem'],
            ['02', 'Rozwiązanie siłowe'],
            ['03', 'Zbiór i haszowanie'],
            ['04', 'Sortowanie + wyszukiwanie binarne'],
            ['05', 'Porównanie i wniosek'],
        ];

        // ================================================================ 01
        sec('01');
        slide('Dwa pytania o zbiór słów', cols([
            stack([
                P(`Mamy ${c('N')} słów ${c('a1, a2, …, aN')}. Potem przychodzą zapytania — za każdym razem nowy napis ${c('X')}. Chcemy szybko odpowiadać:`),
                steps([
                    '<b>Część 1:</b> czy X jest jednym ze słów?',
                    '<b>Część 2:</b> ile słów zaczyna się od X? Mówimy wtedy, że X jest ich <b>prefiksem</b>.',
                ], 'big'),
            ]),
            stack([
                card('Wyszukiwarka', 'Wpisujesz „alg”, a podpowiedzi od razu pokazują hasła zaczynające się od „alg”.', 'tlc'),
                card('Ranking zawodników', 'Wpisujesz początek nicku — widzisz wszystkich, których nick tak się zaczyna.', 'puc'),
                card('Słownik w telefonie', 'Czy takie słowo istnieje? Jakie słowa pasują do liter, które już wpisano?', 'orc'),
            ], { gap: 12 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('Przykład', cols([
            R.tabela(['nr', 'słowo'], SLOWA.map((w, i) => [String(i + 1), w]), { cls: 'mono mid ctr', wiersz: (i) => (SLOWA[i].startsWith(X) ? 'hl' : '') }),
            stack([
                q('X = ', ['"pqr"', 'or'], ' <span class="mu">→</span> nie ma; słów z tym prefiksem: ', ['0', 'or']),
                q('X = ', [`"${X}"`, 'tl'], ' <span class="mu">→</span> jest; słów z tym prefiksem: ', [String(ile), 'tl']),
                P(`Słowa z prefiksem „${X}” to ${SLOWA.filter((w) => w.startsWith(X)).map((w) => `<b>${w}</b>`).join(', ')} (zaznaczone w tabeli). Samo „${X}” też się liczy — każde słowo jest swoim własnym prefiksem.`),
            ]),
        ], { t: '0.5fr 1.5fr', align: 'center' }));

        slide('Ile tego jest?', cols([
            kv([
                [c('N'), 'liczba słów — około 10³'],
                [c('L'), 'długość jednego słowa — około 10³'],
                [c('Q'), 'liczba zapytań — około 10³'],
                [c('|X|'), 'długość zapytania — około 10³'],
            ]),
            stack([
                P('Samo <b>wczytanie</b> danych kosztuje:'),
                big('O(N · L) + O(Q · |X|)'),
                P('Tego nie unikniemy — każdą literę trzeba przeczytać. Liczy się to, <b>ile dokładamy</b>, żeby odpowiedzieć na zapytania.'),
            ]),
        ], { t: '1fr 1fr', align: 'center' }));

        // ================================================================ 02
        sec('02');
        slide('Siłowo: porównaj z każdym słowem', cols([
            code(K.SILOWO, { size: 'sm' }),
            stack([
                P(`Przy każdym zapytaniu przeglądamy wszystkie ${c('N')} słów, a jedno porównanie napisów to do ${c('|X|')} kroków.`),
                big('O(Q · N · |X|)'),
                warn('Przy 10³ · 10³ · 10³ = <b>10⁹</b> operacji program nie zmieści się w limicie czasu (TLE).'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Część 1: zbiór', cols([
            code(K.ZBIOR, { size: 'sm' }),
            stack([
                P(`${c('set')} trzyma słowa posortowane: szukanie to ${c('log N')} porównań, każde do ${c('|X|')} liter.`),
                P(`${c('unordered_set')} liczy <b>hasz</b> napisu (to kosztuje O(|X|)) i średnio od razu trafia we właściwe miejsce.`),
                warn('Części 2 tak nie zrobimy: hasze „abce” i „abcef” nie mają ze sobą nic wspólnego. Zbiór odpowie tylko, czy jest <b>całe</b> słowo.'),
            ]),
        ], { t: '1.3fr 1fr', align: 'center' }));

        // ================================================================ 04
        sec('04');
        slide('Po sortowaniu prefiksy leżą obok siebie', stack([
            P(`Posortujmy słowa alfabetycznie. Wszystkie słowa zaczynające się od ${c(X)} tworzą wtedy <b>jeden spójny blok</b>:`),
            center(arr(posort, { name: 'słowa', hi: blok, size: 'wide', ptr: { [od]: 'od', [po]: 'po' }, ptrname: '' })),
            P(`Wystarczy znaleźć granice bloku wyszukiwaniem binarnym: ${c('od')} — pierwsze słowo ≥ X, ${c('po')} — pierwsze słowo za blokiem. Odpowiedź na część 2 to ${c('po − od')} = ${po - od}.`),
        ], { gap: 18 }));

        slide('lower_bound i znak „{”', cols([
            stack([
                P(`${c('lower_bound(b, e, X)')} zwraca pierwsze miejsce, w którym stoi napis ≥ X — czyli <b>początek bloku</b>.`),
                P(`Koniec bloku to pierwszy napis ≥ ${c('X + "{"')}. Znak ${c('{')} ma kod ASCII 123, zaraz po ${c('z')} (122). Każde słowo zaczynające się od X jest mniejsze niż ${c('X + "{"')}, a każde dalsze — już nie.`),
                note(`Część 1 to ${c('binary_search(b, e, X)')}: czy X jest w posortowanej tablicy?`),
            ]),
            stack([
                q('X = ', [`"${X}"`, 'tl']),
                q('od = lower_bound(', [`"${X}"`, 'tl'], ') <span class="mu">→</span> ', [String(od), 'tl']),
                q('po = lower_bound(', [`"${X}{"`, 'or'], ') <span class="mu">→</span> ', [String(po), 'or']),
                q('ile = po − od = ', [String(po - od), 'tl']),
            ], { gap: 10 }),
        ], { t: '1.25fr 1fr', align: 'center' }));

        slide('Kod: sortowanie + wyszukiwanie binarne', cols([
            code(K.SORT_BS, { size: 'sm' }),
            stack([
                kv([
                    ['sortowanie', 'O(N log N · L) — raz, na start'],
                    ['zapytanie', 'O(log N · |X|) — obie części'],
                ]),
                good('Dla 10³ zapytań to ok. 10³ · 10 · 10³ = 10⁷ operacji — mieści się w czasie.'),
                note('Porównanie dwóch napisów nie jest darmowe: kosztuje tyle, ile wspólnych liter trzeba sprawdzić. Dlatego w kosztach stoi „· |X|” albo „· L”.'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Porównanie', stack([
            R.tabela(['metoda', 'przygotowanie', 'część 1 (jest?)', 'część 2 (prefiks)'], [
                ['siłowo', '—', 'O(N · |X|)', 'O(N · |X|)'],
                [c('set'), 'O(N log N · L)', 'O(log N · |X|)', '<span class="wynik nie">✗</span>'],
                [c('unordered_set'), 'O(N · L)', 'średnio O(|X|)', '<span class="wynik nie">✗</span>'],
                ['sortowanie + ' + c('lower_bound'), 'O(N log N · L)', 'O(log N · |X|)', 'O(log N · |X|)'],
                ['<b>Trie</b> (części 2–3)', 'O(N · L)', '<b>O(|X|)</b>', '<b>O(|X|)</b>'],
            ], { cls: 'mid', widths: ['31%', '21%', '24%', '24%'], wiersz: (i) => (i === 4 ? 'hl' : '') }),
            note('Koszty części 1 i 2 są podane <b>na jedno zapytanie</b>, bez wczytywania danych.'),
        ]));

        slide('Pomyśl!', cols([
            stack([
                big('Czy da się odpowiadać na zapytania <em>bez zależności od N</em>?'),
                P('Każda z dotychczasowych metod przy zapytaniu przeszukuje słownik — stąd N albo log N w koszcie.'),
                good(`Da się: <b>drzewo Trie</b>. Zapytanie to spacer od korzenia po literach X — tylko <b>|X| kroków</b>. Licznik w węźle „${X}” od razu mówi: ${ile} słowa.`),
            ]),
            stack([
                R.trie(SLOWA, { sciezka: X, liczniki: true, dy: 56, slot: 66 }),
                R.legenda([['on', `ścieżka „${X}”`], ['p', 'ile słów przechodzi przez węzeł']]),
            ], { gap: 10 }),
        ], { t: '1.1fr 1fr', align: 'center' }));

        slide('Ściąga: po co nam Trie', table(['Pojęcie', 'Co to znaczy'], [
            ['prefiks X', 'początek słowa: słowo zaczyna się od X (każde słowo jest też swoim prefiksem)'],
            ['siłowo', 'porównanie X z każdym słowem — O(N · |X|) na zapytanie'],
            [`${c('set')} / ${c('unordered_set')}`, 'szybkie „czy jest?”, ale prefiksów nie policzą'],
            [`sortowanie + ${c('lower_bound')}`, 'słowa z prefiksem X to jeden blok — O(log N · |X|)'],
            [c('X + "{"'), `koniec bloku: ${c('{')} to znak zaraz po ${c('z')}`],
            ['Trie', 'zapytanie w O(|X|) — niezależnie od liczby słów N'],
        ], { widths: ['32%', '68%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 1,
                temat: 'po co nam Trie?',
                secs: SECS,
                cover: {
                    h1: 'Po co nam<br>drzewo Trie?',
                    sub: 'Dwa pytania o zbiór słów: czy X w nim jest i ile słów zaczyna się od X. Sprawdzamy rozwiązanie siłowe, zbiory i wyszukiwanie binarne — i szukamy czegoś lepszego.',
                    deco: R.deco(['abc', 'abd', 'bac', 'cda']),
                },
                end: {
                    h1: 'Szybciej<br>niż log N',
                    sub: 'Siłowo każde zapytanie kosztuje N porównań, po sortowaniu — log N. Trie odpowiada w O(|X|), bez względu na liczbę słów. W części 2 budujemy pierwsze drzewo Trie.',
                    deco: R.deco(['abc', 'abd', 'bac', 'cda'], { sciezka: 'abd' }),
                },
            }),
        };
    },
};
