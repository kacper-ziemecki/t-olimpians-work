/*
 * Trie — część 3: operacje na Trie — dodawanie, szukanie, liczenie słów z prefiksem i usuwanie (z licznikami).
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

module.exports = {
    nr: 3,
    plik: 'prezentacja-trie-03-operacje',
    tytul: 'Operacje na Trie',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, note, warn, good, steps, table, big } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const S4 = ['kot', 'kos', 'kosz', 'pies'];
        const S5 = [...S4, 'kosa'];
        const BEZ = S5.filter((w) => w !== 'kosz');
        const ileKos = S5.filter((w) => w.startsWith('kos')).length;
        const SECS = [
            ['01', 'Cztery operacje'],
            ['02', 'Węzeł z licznikami'],
            ['03', 'Dodawanie'],
            ['04', 'Szukanie'],
            ['05', 'Liczenie prefiksów'],
            ['06', 'Usuwanie'],
            ['07', 'Podsumowanie'],
        ];
        const legLicz = R.legenda([['on', 'ścieżka słowa'], ['end', 'koniec słowa'], ['p', 'ilePrzechodzi']]);

        // ================================================================ 01
        sec('01');
        slide('Zadanie z części 1 — plus usuwanie', stack([
            P(`Wracamy do słownika ${c('a1, …, aN')} i zapytań ${c('X')}. Dochodzi trzecia część: słowa mogą też <b>znikać</b>.`),
            table(['operacja', 'co robi', 'zadanie', 'koszt'], [
                [c('dodaj(X)'), 'wstawia słowo X', 'budowa słownika', 'O(|X|)'],
                [c('szukaj(X)'), 'czy X jest w słowniku?', 'część 1', 'O(|X|)'],
                [c('ileZPrefiksem(X)'), 'ile słów zaczyna się od X?', 'część 2', 'O(|X|)'],
                [c('usun(X)'), 'usuwa jedno wystąpienie X', 'część 3', 'O(|X|)'],
            ], { cls: 'mid', widths: ['28%', '36%', '20%', '16%'] }),
            good('Każda operacja to <b>jeden spacer</b> od korzenia po literach X. Koszt nie zależy od liczby słów N.'),
        ]));

        // ================================================================ 02
        sec('02');
        slide('Nowe pole: ilePrzechodzi', stack([
            P(`Węzeł ${c('ko')} z drzewa słów ${S4.map((w) => `„${w}”`).join(', ')}. Ma dzieci ${c('s')} i ${c('t')}, nie kończy się w nim żadne słowo — ale <b>przechodzą przez niego 3 słowa</b>.`),
            R.wezelTab({ on: 'st', pola: [['false', 'koniec · bool'], ['0', 'ileKonczy · int'], ['3', 'ilePrzechodzi · int', 'or']] }),
            note(`${c('ilePrzechodzi')} = ile słów ma prefiks prowadzący do tego węzła. To gotowa odpowiedź na część 2!`),
        ], { gap: 16 }));

        slide('Liczniki w całym drzewie', cols([
            code(K.WEZEL, { size: 'sm', hl: [5, 13] }),
            stack([
                R.trie(S4, { liczniki: true, slot: 74, dy: 62, zoom: 1.15 }),
                R.legenda([['end', 'koniec słowa'], ['p', 'ilePrzechodzi']]),
            ], { gap: 10 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('koniec czy ileKonczy?', cols([
            stack([
                R.trie(['kot', 'pies', 'pies'], { konce: true, slot: 90, dy: 62, zoom: 1.2 }),
                R.legenda([['end', 'koniec słowa'], ['e', 'ileKonczy']]),
            ], { gap: 10 }),
            stack([
                P('Słowo może być w słowniku <b>kilka razy</b>. Tu „pies” dodano dwa razy:'),
                steps([
                    `${c('koniec = true')} — „pies” jest w słowniku (część 1),`,
                    `${c('ileKonczy = 2')} — ile kopii „pies” mamy.`,
                ], 'tight'),
                note('Po usunięciu jednej kopii „pies” dalej jest w słowniku. Dopiero gdy ileKonczy spadnie do 0, ustawiamy koniec = false.'),
            ]),
        ], { t: '1fr 1.15fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Dodajemy „kosa”', cols([
            stack([
                R.trie(S5, { przed: S4, sciezka: 'kosa', prawy: R.zmianaLicznikow(S4, S5), slot: 74, dy: 60, zoom: 1.15 }),
                R.legenda([['new', 'nowy węzeł'], ['on', 'ścieżka słowa'], ['p', 'ilePrzechodzi: przed→po']]),
            ], { gap: 10 }),
            steps([
                '<b>k</b>, <b>o</b>, <b>s</b> już są — schodzimy i w każdym zwiększamy ilePrzechodzi.',
                'Dziecka <b>a</b> nie ma — tworzymy węzeł (licznik 0) i od razu robimy ++.',
                'Koniec słowa: w <b>a</b> ustawiamy koniec = true i ileKonczy++.',
            ], 'tight'),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('Kod: dodaj', cols([
            code(K.DODAJ, { size: 'sm', hl: [8] }),
            stack([
                P(`Tak samo jak w części 2, tylko w każdym węźle na ścieżce robimy ${c('ilePrzechodzi++')} (zaznaczona linia).`),
                P(`Licznik zwiększamy <b>po zejściu</b> do dziecka — korzenia nie liczymy, bo odpowiada pustemu prefiksowi.`),
                big('O(|X|)'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 04
        sec('04');
        const przypadek = (o, zap, wyn, opis) => stack([
            R.trie(S5, Object.assign({ slot: 50, dy: 52, zoom: 1.15, dim: true }, o)),
            q(`szukaj("${zap}") <span class="mu">→</span> `, [wyn ? 'true' : 'false', wyn ? 'tl' : 'or']),
            `<div class="mini">${opis}</div>`,
        ], { gap: 10 });
        slide('Szukamy słowa — trzy przypadki', cols([
            przypadek({ sciezka: 'kos', hit: 'kos' }, 'kos', true, 'Ścieżka istnieje, a w <b>s</b> jest koniec = true.'),
            przypadek({ sciezka: 'ko' }, 'ko', false, 'Ścieżka istnieje, ale <b>o</b> ma koniec = false — „ko” to tylko prefiks.'),
            przypadek({ sciezka: 'k', brak: 'kr' }, 'kr', false, 'Z <b>k</b> nie ma krawędzi <b>r</b> — ścieżka się urywa.'),
        ], { t: '1fr 1fr 1fr', gap: 26, align: 'start' }));

        slide('Kod: szukaj', cols([
            code(K.SZUKAJ, { size: 'sm', hl: [6, 9] }),
            stack([
                P('Idziemy po literach od korzenia. Są dwa sposoby na „nie ma”:'),
                steps([
                    `brakuje krawędzi — ${c('return false')} w pętli,`,
                    `doszliśmy do końca, ale ${c('koniec')} jest false — X to tylko początek dłuższego słowa.`,
                ], 'tight'),
                big('O(|X|)'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Ile słów zaczyna się od „kos”?', cols([
            code(K.PREFIKS, { size: 'sm', hl: [9] }),
            stack([
                R.trie(S5, { sciezka: 'kos', hit: 'kos', liczniki: true, slot: 66, dy: 56, zoom: 1.1 }),
                q('ileZPrefiksem("kos") <span class="mu">→</span> ', [String(ileKos), 'tl']),
            ], { gap: 12 }),
        ], { t: '1.25fr 1fr', align: 'center' }));

        slide('Licznik zamiast przeszukiwania', cols([
            stack([
                P(`Bez licznika trzeba by przejść <b>całe poddrzewo</b> pod „kos” i policzyć węzły z ${c('koniec = true')} — to może być ogromna część drzewa.`),
                P(`Z licznikiem wystarczy dojść do węzła prefiksu i odczytać ${c('ilePrzechodzi')}. Słowa „kos”, „kosz”, „kosa” — wszystkie przeszły przez <b>s</b>, więc każde zwiększyło jego licznik.`),
                good('Odpowiedź na część 2 w O(|X|) — nieważne, ile słów leży pod spodem.'),
            ]),
            stack([
                R.trie(S5, { sciezka: 'kos', hit: R.wszystkie(R.zbuduj(S5)).map((v) => v.pref).filter((p) => p.startsWith('kos')), dim: true, slot: 62, dy: 56, zoom: 1.1 }),
                R.legenda([['hit', 'poddrzewo prefiksu „kos”']]),
            ], { gap: 10 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        // ================================================================ 06
        sec('06');
        slide('Usuwamy „kosz”', cols([
            stack([
                R.trie(S5, { usun: BEZ, sciezka: 'kosz', prawy: R.zmianaLicznikow(S5, BEZ), slot: 74, dy: 58, zoom: 1.15 }),
                R.legenda([['on', 'ścieżka słowa'], ['cut', 'zwolniony węzeł'], ['p', 'ilePrzechodzi: przed→po']]),
            ], { gap: 10 }),
            steps([
                'Najpierw sprawdzamy, czy „kosz” w ogóle jest (szukaj).',
                'Schodzimy po literach i w każdym węźle robimy ilePrzechodzi−−.',
                'Licznik <b>z</b> spadł do 0 — nikt już tędy nie chodzi. Zwalniamy węzeł (i wszystko pod nim) i ustawiamy wskaźnik na nullptr.',
                'Gdy żaden licznik nie spadnie do 0, na końcu robimy ileKonczy−− (i ewentualnie koniec = false).',
            ], 'tight'),
        ], { t: '1fr 1.15fr', align: 'center' }));

        slide('Po co delete?', cols([
            stack([
                P(`Gdyby tylko ustawić ${c('dzieci[c] = nullptr')}, węzły dalej zajmowałyby pamięć — ale nikt nie miałby już do nich wskaźnika. To <b>wyciek pamięci</b>.`),
                P(`Dlatego ${c('zwolnij')} rekurencyjnie oddaje pamięć całego poddrzewa: najpierw dzieci, potem sam węzeł.`),
                note('W zadaniach często wystarczy samo zmniejszanie liczników: węzeł z ilePrzechodzi = 0 jest jak usunięty, a kolejne dodawanie może go użyć ponownie.'),
            ]),
            code(K.ZWOLNIJ, { size: 'sm' }),
        ], { t: '1fr 1.1fr', align: 'center' }));

        slide('Kod: usun', cols([
            code(K.USUN, { size: 'sm', hl: [7, 8, 9, 10, 15, 16] }),
            stack([
                steps([
                    `${c('szukaj')} na starcie — nie usuwamy słowa, którego nie ma (liczniki by się popsuły).`,
                    `licznik dziecka spadł do 0 → ${c('zwolnij')} + ${c('nullptr')} i koniec.`,
                    `doszliśmy do końca → ${c('ileKonczy--')}, a przy 0 także ${c('koniec = false')}.`,
                ], 'tight'),
                big('O(|X|)'),
                note('Zwalniane poddrzewo to tylko reszta ścieżki usuwanego słowa (licznik 1 = chodziło tam tylko ono), więc ma najwyżej |X| węzłów.'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 07
        sec('07');
        slide('Wszystko w O(|X|)', stack([
            table(['operacja', 'sortowanie + lower_bound', 'Trie'], [
                ['wstawienie słowa', 'O(log N · |X| + N) — trzeba przesunąć resztę tablicy', '<b>O(|X|)</b>'],
                ['czy X jest?', 'O(log N · |X|)', '<b>O(|X|)</b>'],
                ['ile słów z prefiksem X?', 'O(log N · |X|)', '<b>O(|X|)</b>'],
                ['usunięcie X', 'O(log N · |X| + N)', '<b>O(|X|)</b>'],
            ], { cls: 'mid', widths: ['28%', '50%', '22%'] }),
            good('Trie odpowiada na każde zapytanie w czasie zależnym tylko od długości X. Wszystkie zapytania razem: <b>O(Q · |X|)</b> — tyle, ile samo ich wczytanie.'),
        ]));

        slide('Ściąga: operacje na Trie', table(['Pojęcie', 'Co to znaczy'], [
            [c('ilePrzechodzi'), 'ile słów przechodzi przez węzeł = ile słów ma ten prefiks'],
            [c('ileKonczy'), 'ile kopii słowa kończy się w węźle (duplikaty)'],
            [c('dodaj'), 'schodzimy, tworzymy brakujące węzły, ++ liczników, na końcu ++ileKonczy'],
            [c('szukaj'), 'brak krawędzi → false; na końcu odpowiedź to koniec'],
            [c('ileZPrefiksem'), 'dochodzimy do węzła prefiksu i zwracamy ilePrzechodzi (albo 0)'],
            [c('usun'), '−− liczników; licznik 0 → zwolnij poddrzewo; na końcu −−ileKonczy'],
            ['koszt', 'każda operacja O(|X|) — bez zależności od N'],
        ], { widths: ['26%', '74%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 3,
                temat: 'operacje na Trie',
                secs: SECS,
                cover: {
                    h1: 'Operacje<br>na Trie',
                    sub: 'Dodawanie, szukanie, liczenie słów z prefiksem i usuwanie. Każda operacja to jeden spacer od korzenia po literach słowa — czyli O(|X|).',
                    deco: R.deco(['kot', 'kos', 'koc', 'pas', 'pal'], { liczniki: true, bfs: 11 }),
                },
                end: {
                    h1: 'Każda operacja<br>w O(|X|)',
                    sub: 'Licznik ilePrzechodzi zamienia liczenie prefiksów w jeden spacer, a usuwanie zwalnia gałęzie, których nikt już nie używa. W części 4 policzymy, ile pamięci zajmuje Trie.',
                    deco: R.deco(['kot', 'kos', 'koc', 'pas', 'pal'], { sciezka: 'kos', hit: 'kos' }),
                },
            }),
        };
    },
};
