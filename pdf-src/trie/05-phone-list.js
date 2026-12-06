/*
 * Trie — część 5: zadanie Phone List (SPOJ PHONELST) — czy któryś numer jest prefiksem innego?
 * Trie cyfr z licznikiem ilePrzechodzi: najpierw wstawiamy wszystko, potem sprawdzamy węzły końcowe.
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

function spojna(nr) {
    return !nr.some((a, i) => nr.some((b, j) => i !== j && b.startsWith(a)));
}

module.exports = {
    nr: 5,
    plik: 'prezentacja-trie-05-phone-list',
    tytul: 'Zadanie: Phone List',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, note, warn, good, steps, table, card, cards } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const T1 = ['911', '97625999', '91125426'];
        const T2 = ['113', '12340', '123440', '12345', '98346'];
        if (spojna(T1) || !spojna(T2)) throw new Error('przykłady Phone List się nie zgadzają');
        const SECS = [
            ['01', 'Zadanie'],
            ['02', 'Obserwacja'],
            ['03', 'Pomysł z licznikiem'],
            ['04', 'Kod'],
            ['05', 'Podsumowanie'],
        ];
        const cyfry = { r: 15, fs: 15, bfs: 12, dy: 40, slot: 58, rootW: 76 };
        const lista = (nr, hl) => R.tabela(['numer'], nr.map((x) => [x]), { cls: 'mono mid ctr', wiersz: (i) => (hl.includes(i) ? 'ho' : '') });

        // ================================================================ 01
        sec('01');
        slide('Phone List', cols([
            stack([
                P(`Mamy ${c('t')} testów. W każdym jest ${c('n')} numerów telefonów (do 10 cyfr).`),
                P('Lista jest <b>spójna</b>, jeśli żaden numer nie jest <b>prefiksem</b> innego numeru. Wypisz <b>YES</b>, gdy lista jest spójna, a <b>NO</b> w przeciwnym razie.'),
                note('Zadanie PHONELST z SPOJ: <b>spoj.com/problems/PHONELST</b>. Ograniczenia: t ≤ 40, n ≤ 10 000.'),
            ]),
            stack([
                card('Dlaczego to ważne?', 'Telefon łączy, gdy tylko wybrane cyfry tworzą pełny numer. Jeśli numer alarmowy to 911, a Bob ma 91125426, to po wybraniu „911” telefon od razu dzwoni na alarmowy — do Boba nie da się dodzwonić.', 'orc'),
            ]),
        ], { t: '1.1fr 1fr', align: 'center' }));

        slide('Przykłady', cols([
            stack([
                lista(T1, [0, 2]),
                q('wynik: ', ['NO', 'or']),
                `<div class="mini">„911” jest prefiksem „91125426”.</div>`,
            ], { gap: 10 }),
            stack([
                lista(T2, []),
                q('wynik: ', ['YES', 'tl']),
                `<div class="mini">Żaden numer nie jest początkiem innego. „1234” jest wspólnym początkiem trzech numerów, ale samo nie jest numerem.</div>`,
            ], { gap: 10 }),
        ], { t: '1fr 1fr', gap: 48, align: 'start' }));

        // ================================================================ 02
        sec('02');
        slide('Prefiks? Myślimy: Trie', cols([
            stack([
                P('Słowo „prefiks” w treści to mocna podpowiedź. Wstawiamy numery do Trie — tym razem z <b>10 dziećmi</b> (cyfry 0–9).'),
                P(`Numer A jest prefiksem numeru B wtedy, gdy <b>ścieżka B przechodzi przez węzeł, w którym kończy się A</b>.`),
                P('Tylko jak szybko to sprawdzić dla każdego numeru?'),
            ]),
            stack([
                R.trie(T1, Object.assign({ hit: '911', sciezka: '91125426', zoom: 1.1 }, cyfry)),
                R.legenda([['on', 'ścieżka 91125426'], ['hit', 'koniec 911']]),
            ], { gap: 8 }),
        ], { t: '1.2fr 1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Pomysł: licznik ilePrzechodzi', cols([
            stack([
                steps([
                    'Wstawiamy <b>wszystkie</b> numery, w każdym węźle na ścieżce robiąc ilePrzechodzi++.',
                    'Dla każdego numeru schodzimy do jego węzła końcowego i patrzymy na licznik.',
                    'Licznik > 1 → przez ten węzeł idzie jeszcze inny numer, więc nasz numer jest jego prefiksem → <b>NO</b>.',
                    'Wszystkie liczniki końcowe równe 1 → <b>YES</b>.',
                ], 'tight'),
            ]),
            stack([
                R.trie(T1, Object.assign({ liczniki: true, hit: '911', zoom: 1.05 }, cyfry)),
                q('licznik w „911” = ', ['2', 'or'], ' → NO'),
            ], { gap: 8 }),
        ], { t: '1.2fr 1fr', align: 'center' }));

        slide('Drugi przykład: YES', cols([
            stack([
                R.trie(T2, Object.assign({ liczniki: true, hit: T2 }, cyfry, { slot: 62, zoom: 1.35 })),
                R.legenda([['hit', 'koniec numeru'], ['p', 'ilePrzechodzi']]),
            ], { gap: 8 }),
            stack([
                P('Każdy numer kończy się w węźle z licznikiem <b>1</b> — nikt inny tamtędy nie przechodzi.'),
                P(`Węzeł „1234” ma licznik 3, ale żaden numer się w nim nie kończy, więc nikomu to nie przeszkadza.`),
                q('wynik: ', ['YES', 'tl']),
            ]),
        ], { t: '1.1fr 1fr', align: 'center' }));

        slide('Dlaczego najpierw wszystko wstawiamy?', cols([
            stack([
                P('Można by sprawdzać numery w trakcie wstawiania, ale wtedy liczy się <b>kolejność</b>:'),
                steps([
                    'najpierw 91125426, potem 911 — 911 kończy się w węźle, przez który już ktoś przeszedł,',
                    'najpierw 911, potem 91125426 — dłuższy numer przechodzi przez węzeł, w którym ktoś się kończy.',
                ], 'tight'),
                P('To dwa różne warunki do pilnowania. Dwie fazy (najpierw wstaw wszystko, potem sprawdź) załatwiają oba naraz.'),
            ]),
            stack([
                good('Faza 1: wstaw wszystko. Faza 2: sprawdź liczniki końcowe. Prosto i bez wyjątków.'),
                note('Ten sam numer dwa razy? Licznik jego końca to 2 → NO. Zgadza się: numer jest prefiksem samego siebie.'),
            ]),
        ], { t: '1.2fr 1fr', align: 'center' }));

        // ================================================================ 04
        sec('04');
        slide('Kod: Trie cyfr', cols([
            code(K.PHONE_DODAJ, { size: 'sm', hl: [2, 12] }),
            stack([
                P(`Jedyna różnica względem liter: tablica ${c('dzieci[10]')} i numer dziecka ${c("ch - '0'")}.`),
                P(`Pole ${c('koniec')} nie jest tu potrzebne — wystarczy licznik ${c('ilePrzechodzi')}.`),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        slide('Kod: licznik i sprzątanie', cols([
            code(K.PHONE_PREFIKS, { size: 'sm' }),
            stack([
                P(`${c('ileZPrefiksem')} to dokładnie funkcja z części 3, tylko dla cyfr.`),
                P(`${c('zwolnij')} oddaje pamięć całego drzewa po teście — testów jest do 40, a w każdym do 10 000 numerów.`),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        slide('Kod: main', cols([
            code(K.PHONE_MAIN, { size: 'sm', hl: [6, 8, 13, 17] }),
            stack([
                warn('Każdy test to <b>nowe</b> Trie. Numery z poprzedniego testu nie mogą zostać w drzewie.'),
                P('Złożoność jednego testu: <b>O(suma cyfr)</b> czasu i najwyżej 1 + suma cyfr węzłów.'),
            ]),
        ], { t: '1.45fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Ten sam licznik w innych zadaniach', cards([
            card('Najkrótszy unikalny prefiks', 'Dla każdego słowa znajdź najkrótszy prefiks, którego nie ma żadne inne słowo. Schodzimy po słowie, aż ilePrzechodzi = 1 — tam zaczyna się „tylko moja” część.', 'tlc'),
            card('Książka telefoniczna', 'Dla każdego początku wpisywanego napisu wypisz pasujące kontakty. Schodzimy po prefiksie, a potem przechodzimy poddrzewo w kolejności alfabetycznej.', 'puc'),
            card('Suma wyników prefiksów', 'Dla każdego słowa zsumuj, ile słów ma każdy z jego prefiksów. To suma liczników na ścieżce słowa.', 'orc'),
        ], 3));

        slide('Ściąga: Phone List', table(['Pojęcie', 'Co to znaczy'], [
            ['zadanie', 'czy żaden numer nie jest prefiksem innego? (YES / NO)'],
            ['Trie cyfr', `${c('dzieci[10]')}, numer dziecka ${c("ch - '0'")}`],
            ['faza 1', 'wstaw wszystkie numery, ilePrzechodzi++ na ścieżce'],
            ['faza 2', 'licznik w węźle końcowym > 1 → ktoś idzie dalej → NO'],
            ['każdy test', 'nowe Trie; po teście zwolnij pamięć'],
            ['złożoność', 'O(suma długości numerów) na test'],
        ], { widths: ['26%', '74%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 5,
                temat: 'zadanie Phone List',
                secs: SECS,
                cover: {
                    h1: 'Zadanie:<br>Phone List',
                    sub: 'Czy któryś numer telefonu jest początkiem innego? Budujemy Trie z cyfr i jednym licznikiem sprawdzamy całą listę.',
                    deco: R.deco(['911', '912', '97'], { liczniki: true, bfs: 11 }),
                },
                end: {
                    h1: 'Licznik > 1<br>= ktoś idzie dalej',
                    sub: 'Najpierw wstawiamy wszystkie numery, potem sprawdzamy liczniki w ich węzłach końcowych. W części 6 Trie pomoże zamieniać słowa na ich najkrótsze rdzenie.',
                    deco: R.deco(['911', '912', '97'], { hit: '91', sciezka: '912' }),
                },
            }),
        };
    },
};
