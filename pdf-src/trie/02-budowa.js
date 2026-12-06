/*
 * Trie — część 2: budujemy drzewo Trie (węzeł, wstawianie słów krok po kroku, kod węzła i szkielet).
 */
const K = require('./kod');

module.exports = {
    nr: 2,
    plik: 'prezentacja-trie-02-budowa',
    tytul: 'Budujemy drzewo Trie',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, note, warn, good, steps, table } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const SLOWA = ['kot', 'kos', 'kosz', 'pies'];
        const ileWezlow = R.wszystkie(R.zbuduj(SLOWA)).length;
        const sumaDl = SLOWA.reduce((s, w) => s + w.length, 0);
        const SECS = [
            ['01', 'Czym jest Trie'],
            ['02', 'Węzeł Trie'],
            ['03', 'Budujemy krok po kroku'],
            ['04', 'Kod'],
            ['05', 'Podsumowanie'],
        ];
        const leg = R.legenda([['new', 'nowy węzeł'], ['on', 'ścieżka słowa'], ['end', 'koniec słowa']]);
        const slowaBox = `<div class="qbox">słowa = [ <span class="tl">"kot"</span>, <span class="tl">"kos"</span>, <span class="tl">"kosz"</span>, <span class="tl">"pies"</span> ]</div>`;

        // ================================================================ 01
        sec('01');
        slide('Trie — drzewo prefiksów', cols([
            stack([
                P('<b>Trie</b> to drzewo, które przechowuje <b>napisy</b>. Każde słowo to ścieżka od korzenia w dół — litera po literze.'),
                steps([
                    '<b>węzeł</b> — jedna litera słowa (a dokładniej: jeden prefiks)',
                    '<b>dzieci</b> — 26 wskaźników: po jednym na każdą możliwą następną literę',
                    '<b>koniec</b> — czy w tym węźle kończy się jakieś słowo? (bool)',
                    '<b>ileKonczy</b> — ile słów kończy się właśnie tutaj? (int)',
                    '<b>korzeń</b> — węzeł startowy, pusty napis: od niego zaczyna się każde słowo',
                ], 'tight'),
            ], { gap: 14 }),
            stack([
                R.trie(SLOWA, { slot: 74, dy: 66, zoom: 1.3 }),
                R.legenda([['end', 'tu kończy się słowo'], ['', 'zwykły węzeł']]),
            ], { gap: 10 }),
        ], { t: '1.2fr 1fr', align: 'center' }));

        slide('Każdy węzeł to prefiks', cols([
            R.trie(SLOWA, { prefiksy: true, slot: 86, dy: 70, zoom: 1.3 }),
            stack([
                P('Pod każdym węzłem widać napis, który powstaje na drodze od korzenia do niego — to <b>prefiks</b> (początek) jakiegoś słowa.'),
                P(`Słowa ${c('kot')}, ${c('kos')} i ${c('kosz')} zaczynają się od ${c('ko')} — w drzewie to <b>ta sama ścieżka</b>. Trie przechowuje wspólny początek tylko raz.`),
                note('Nazwa <b>trie</b> pochodzi od słowa re<b>trie</b>val — wyszukiwanie. Po polsku mówi się też <b>drzewo prefiksowe</b>.'),
            ]),
        ], { t: '1fr 1fr', align: 'center' }));

        // ================================================================ 02
        sec('02');
        slide('Węzeł Trie — co jest w środku?', stack([
            P(`Tak wygląda węzeł ${c('k')} z naszego drzewa. Ma jedno dziecko — literę ${c('o')}. Pozostałe 25 miejsc to ${c('nullptr')}, czyli „brak dziecka”.`),
            R.wezelTab({ on: 'o', pola: [['false', 'koniec · bool'], ['0', 'ileKonczy · int']] }),
            note(`W węźle ${c('kos')} jest inaczej: ${c('koniec = true')}, ${c('ileKonczy = 1')} — tam kończy się słowo „kos”. A jego dziecko ${c('z')} prowadzi dalej, do „kosz”.`),
        ], { gap: 16 }));

        slide('Litera → numer dziecka', cols([
            table(['litera', 'kod ASCII', "ch − 'a'"], [
                ["'a'", '97', '0'], ["'b'", '98', '1'], ["'c'", '99', '2'], ['…', '…', '…'], ["'k'", '107', '10'], ['…', '…', '…'], ["'z'", '122', '25'],
            ], { cls: 'mid ctr mono' }),
            stack([
                P('W tablicy <b>dzieci[26]</b> każda litera ma swoje stałe miejsce. Numer miejsca liczymy tak:'),
                code(`int c = ch - 'a';      // 'a' → 0, 'b' → 1, …, 'z' → 25`),
                P(`Litera to w C++ po prostu liczba (kod ASCII), więc można ją odjąć. Dziecko po literze ${c('ch')} to ${c("dzieci[ch - 'a']")}.`),
                note('Tu zakładamy, że słowa mają tylko małe litery a–z. Dla cyfr byłoby 10 dzieci i ' + c("ch - '0'") + '.'),
            ]),
        ], { t: '0.75fr 1.25fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Na start: sam korzeń', cols([
            R.trie([], { zoom: 1.6 }),
            stack([
                P('Będziemy wstawiać po kolei cztery słowa:'),
                slowaBox,
                P('Pusta Trie to sam <b>korzeń</b> — węzeł bez dzieci, w którym nie kończy się żadne słowo.'),
            ]),
        ], { t: '0.6fr 1.4fr', align: 'center' }));

        slide('Wstawiamy „kot”', cols([
            stack([R.trie(['kot'], { przed: [], sciezka: 'kot', slot: 110, dy: 74, zoom: 1.35 }), leg], { gap: 10 }),
            steps([
                'Z korzenia: czy jest dziecko <b>k</b>? Nie ma — tworzymy je i schodzimy.',
                'Z <b>k</b>: czy jest dziecko <b>o</b>? Nie ma — tworzymy.',
                'Z <b>o</b>: czy jest dziecko <b>t</b>? Nie ma — tworzymy.',
                'Słowo się skończyło: w <b>t</b> ustawiamy koniec = true, ileKonczy = 1.',
            ], 'tight'),
        ], { t: '1fr 1.2fr', align: 'center' }));

        slide('Wstawiamy „kos”', cols([
            stack([R.trie(['kot', 'kos'], { przed: ['kot'], sciezka: 'kos', slot: 96, dy: 74, zoom: 1.35 }), leg], { gap: 10 }),
            stack([
                steps([
                    '<b>k</b> już jest — schodzimy bez tworzenia.',
                    '<b>o</b> też jest — schodzimy dalej.',
                    'Dziecka <b>s</b> nie ma — tworzymy je i oznaczamy koniec słowa.',
                ], 'tight'),
                good('Wspólny prefiks <b>„ko”</b> Trie przechowuje <b>raz</b>. Nowy jest tylko jeden węzeł.'),
            ]),
        ], { t: '1fr 1.2fr', align: 'center' }));

        slide('Wstawiamy „kosz”', cols([
            stack([R.trie(['kot', 'kos', 'kosz'], { przed: ['kot', 'kos'], sciezka: 'kosz', slot: 96, dy: 64, zoom: 1.35 }), leg], { gap: 10 }),
            stack([
                P('Całe „kos” już jest w drzewie — schodzimy k → o → s i dokładamy tylko <b>z</b>.'),
                warn('Słowo „kos” kończy się w węźle, który ma dziecko. Słowa nie kończą się tylko w liściach — dlatego każdy węzeł ma pole <b>koniec</b>.'),
            ]),
        ], { t: '1fr 1.2fr', align: 'center' }));

        slide('Wstawiamy „pies”', cols([
            stack([R.trie(SLOWA, { przed: ['kot', 'kos', 'kosz'], sciezka: 'pies', slot: 82, dy: 64, zoom: 1.35 }), leg], { gap: 10 }),
            stack([
                P('Korzeń nie ma dziecka <b>p</b>, więc od razu powstaje nowa gałąź: p → i → e → s.'),
                note('„pies” nie ma żadnego wspólnego początku z resztą słów — nie dzieli z nimi ani jednego węzła poza korzeniem.'),
            ]),
        ], { t: '1.1fr 1fr', align: 'center' }));

        slide('Gotowe drzewo', cols([
            stack([R.trie(SLOWA, { konce: true, slot: 80, dy: 64, zoom: 1.35 }), R.legenda([['end', 'koniec słowa'], ['e', 'ileKonczy']])], { gap: 10 }),
            steps([
                'Każde słowo to <b>ścieżka od korzenia</b> do węzła z koniec = true.',
                'Słowa o wspólnym początku <b>dzielą ścieżkę</b>.',
                'Słowo może kończyć się w środku drzewa (kos), nie tylko w liściu.',
                `Węzłów jest najwyżej <b>1 + suma długości słów</b>. Tu: ${ileWezlow} zamiast 1 + ${sumaDl} = ${1 + sumaDl}.`,
            ], 'tight'),
        ], { t: '1fr 1.15fr', align: 'center' }));

        // ================================================================ 04
        sec('04');
        slide('Kod węzła', cols([
            code(K.WEZEL_PROSTY, { size: 'sm' }),
            stack([
                P(`Konstruktor ${c('Wezel()')} uruchamia się przy każdym ${c('new Wezel()')} i ustawia wszystko na „pusto”.`),
                P(`Brak dziecka zapisujemy jako ${c('nullptr')} — wskaźnik, który nigdzie nie pokazuje.`),
                note(`W filmach i na LeetCode zobaczysz angielskie nazwy: ${c('children')}, ${c('isEndOfString')}, ${c('stringsEndingHere')}. To te same pola.`),
            ]),
        ], { t: '1.3fr 1fr', align: 'center' }));

        slide('Szkielet Trie', cols([
            code(K.SZKIELET, { size: 'sm' }),
            stack([
                P(`Całe drzewo to jeden wskaźnik: ${c('korzen')}. Od niego zaczyna się każda operacja.`),
                steps([
                    '<b>dodaj</b> — wstawia słowo (to, co robiliśmy przed chwilą)',
                    '<b>szukaj</b> — czy słowo jest w drzewie?',
                    '<b>ileZPrefiksem</b> — ile słów zaczyna się od p?',
                    '<b>usun</b> — usuwa słowo',
                ], 'tight'),
                note('Te cztery operacje piszemy w części 3.'),
            ]),
        ], { t: '1.3fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Ściąga: budowa Trie', table(['Pojęcie', 'Co to znaczy'], [
            ['węzeł', 'jeden prefiks słowa — litera na końcu ścieżki od korzenia'],
            ['korzeń', 'pusty napis, początek każdej ścieżki'],
            [c('dzieci[26]'), `wskaźnik na węzeł dla każdej następnej litery albo ${c('nullptr')}`],
            [c("ch - 'a'"), 'numer dziecka dla litery ch (0…25)'],
            [`${c('koniec')} / ${c('ileKonczy')}`, 'czy / ile słów kończy się w tym węźle'],
            ['wspólny prefiks', 'jedna wspólna ścieżka — zapisany tylko raz'],
            ['liczba węzłów', 'najwyżej 1 + suma długości wszystkich słów'],
        ], { widths: ['30%', '70%'], cls: 'mid' }));

        return {
            D,
            meta: {
                title: 'Trie — część 2: budujemy drzewo Trie — T-Olimpians',
                brand: 'trie · część 2 z 12',
                foot: 'Trie, część 2 — budujemy drzewo Trie',
                secs: SECS,
                cover: {
                    kicker: '// T-OLIMPIANS — PREZENTACJA DO LEKCJI',
                    h1: 'Budujemy<br>drzewo Trie',
                    sub: 'Z czego składa się Trie: węzeł z tablicą 26 dzieci, korzeń i znacznik końca słowa. Wstawiamy słowa krok po kroku i piszemy kod węzła.',
                    meta: 'C++ · STRUKTURY DANYCH · TRIE · CZĘŚĆ 2 Z 12',
                    deco: R.deco(['kot', 'kos', 'koc', 'pas', 'pal']),
                },
                end: {
                    kicker: '// KONIEC CZĘŚCI 2',
                    h1: 'Słowo = ścieżka<br>od korzenia',
                    sub: 'Trie układa słowa w drzewo liter: wspólne początki są zapisane raz, a każde słowo to ścieżka w dół. W części 3 napiszemy operacje: wstawianie, szukanie, liczenie prefiksów i usuwanie.',
                    deco: R.deco(['kot', 'kos', 'koc', 'pas', 'pal'], { sciezka: 'kos' }),
                },
            },
        };
    },
};
