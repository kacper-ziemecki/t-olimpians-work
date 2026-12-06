/*
 * Trie — część 6: zadanie Replace Words (LeetCode 648) — każde słowo zdania zamieniamy na najkrótszy rdzeń
 * ze słownika. Trie z rdzeni i spacer po słowie do pierwszego węzła z koniec = true.
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

function zamien(rdzenie, zdanie) {
    const set = new Set(rdzenie);
    return zdanie.split(' ').map((w) => {
        for (let i = 1; i <= w.length; i++) if (set.has(w.slice(0, i))) return w.slice(0, i);
        return w;
    });
}

module.exports = {
    nr: 6,
    plik: 'prezentacja-trie-06-replace-words',
    tytul: 'Zadanie: Replace Words',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, note, warn, good, steps, table, card, cards } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const RDZ = ['cat', 'bat', 'rat'];
        const ZD = 'the cattle was rattled by the battery';
        const WYN = zamien(RDZ, ZD);
        const RDZ2 = ['a', 'b', 'c'];
        const ZD2 = 'aadsfasf absbs bbab cadsfafs';
        const WYN2 = zamien(RDZ2, ZD2);
        if (WYN.join(' ') !== 'the cat was rat by the bat' || WYN2.join(' ') !== 'a a b c') throw new Error('przykłady Replace Words');
        const SECS = [
            ['01', 'Zadanie'],
            ['02', 'Obserwacja'],
            ['03', 'Pomysł'],
            ['04', 'Kod'],
            ['05', 'Podsumowanie'],
        ];
        const tabSlow = (zd, wyn) => R.tabela(['słowo', 'po zamianie'], zd.split(' ').map((w, i) => [w, wyn[i] === w ? `<span class="mu">${w}</span>` : `<b>${wyn[i]}</b>`]),
            { cls: 'mono mid', wiersz: (i) => (wyn[i] !== zd.split(' ')[i] ? 'hl' : '') });

        // ================================================================ 01
        sec('01');
        slide('Replace Words', cols([
            stack([
                P('Dostajemy <b>słownik rdzeni</b> i <b>zdanie</b>. Rdzeń to początek, od którego tworzy się dłuższe słowa: z rdzenia „help” powstaje „helpful”.'),
                P('Każde słowo zdania zamieniamy na <b>najkrótszy</b> rdzeń ze słownika, który jest jego prefiksem. Gdy takiego rdzenia nie ma, słowo zostaje bez zmian.'),
                note('LeetCode 648: <b>leetcode.com/problems/replace-words</b>'),
            ]),
            stack([
                q('rdzenie = [', RDZ.map((w) => `<span class="tl">"${w}"</span>`).join(', '), ']'),
                q('zdanie = ', [`"${ZD}"`, 'or']),
                q('wynik = ', [`"${WYN.join(' ')}"`, 'tl']),
            ], { gap: 10 }),
        ], { t: '1fr 1.05fr', align: 'center' }));

        slide('Przykłady', cols([
            stack([q('rdzenie = [', RDZ.map((w) => `"${w}"`).join(', '), ']'), tabSlow(ZD, WYN)], { gap: 10 }),
            stack([q('rdzenie = [', RDZ2.map((w) => `"${w}"`).join(', '), ']'), tabSlow(ZD2, WYN2),
                note('„absbs” zaczyna się od „a” — rdzeń jednoliterowy też się liczy.')], { gap: 10 }),
        ], { t: '1fr 1fr', gap: 40, align: 'start' }));

        // ================================================================ 02
        sec('02');
        slide('Rdzeń to prefiks', cols([
            stack([
                P(`Rdzeń zawsze jest <b>prefiksem</b> słowa, które z niego powstało. Potrzebujemy więc szybko sprawdzać prefiksy — a to robi <b>Trie</b>.`),
                P(`Budujemy Trie z <b>rdzeni</b> (nie ze słów zdania). Wystarczy węzeł z ${c('dzieci[26]')} i polem ${c('koniec')} — liczniki nie są tu potrzebne.`),
            ]),
            stack([
                R.trie(RDZ, { slot: 80, dy: 62, zoom: 1.3 }),
                R.legenda([['end', 'koniec rdzenia']]),
            ], { gap: 8 }),
        ], { t: '1.1fr 1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        const przyp = (o, w, wyn, opis) => stack([
            R.trie(RDZ, Object.assign({ slot: 56, dy: 56, zoom: 1.15, dim: true }, o)),
            q(`${w} <span class="mu">→</span> `, [wyn, wyn === w ? 'or' : 'tl']),
            `<div class="mini">${opis}</div>`,
        ], { gap: 10 });
        slide('Pomysł: idziemy po literach słowa', cols([
            przyp({ sciezka: 'cat', hit: 'cat' }, 'cattle', 'cat', 'c → a → t: w <b>t</b> kończy się rdzeń. Dalej nie idziemy.'),
            przyp({ sciezka: '', brak: 't' }, 'the', 'the', 'Korzeń nie ma dziecka <b>t</b> — żaden rdzeń nie pasuje.'),
            przyp({ sciezka: 'bat', hit: 'bat' }, 'battery', 'bat', 'b → a → t: rdzeń „bat”.'),
        ], { t: '1fr 1fr 1fr', gap: 26, align: 'start' }));

        const RDZ3 = ['ca', 'cat', 'bat'];
        slide('Pierwszy koniec = najkrótszy rdzeń', cols([
            stack([
                P('Idziemy od lewej, więc kolejne węzły to coraz dłuższe prefiksy słowa. <b>Pierwszy</b> napotkany koniec rdzenia to od razu najkrótszy rdzeń.'),
                steps([
                    'Zatrzymujemy się na pierwszym węźle z koniec = true → zwracamy prefiks.',
                    'Brak krawędzi albo koniec słowa → rdzenia nie ma, zwracamy całe słowo.',
                ], 'tight'),
            ]),
            stack([
                R.trie(RDZ3, { sciezka: 'ca', hit: 'ca', slot: 80, dy: 62, zoom: 1.25 }),
                q('cattle <span class="mu">→</span> ', ['ca', 'tl'], '<span class="mu"> (a nie „cat”)</span>'),
            ], { gap: 10 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        // ================================================================ 04
        sec('04');
        slide('Kod: Trie rdzeni', cols([
            code(K.REPLACE_DODAJ, { size: 'sm' }),
            stack([
                P('Zwykłe Trie z części 2 i 3 — tylko z polem koniec.'),
                P(`Funkcje dostają ${c('korzen')} jako parametr, a nie korzystają ze zmiennej globalnej. Za chwilę zobaczysz, dlaczego.`),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        slide('Kod: najkrótszy rdzeń', cols([
            code(K.REPLACE_RDZEN, { size: 'sm', hl: [6, 8] }),
            stack([
                P(`${c('rdzen')} zbiera litery, po których przeszliśmy.`),
                steps([
                    `${c('v == nullptr')} — ścieżka się urwała, zostawiamy słowo,`,
                    `${c('v->koniec')} — pierwszy rdzeń, czyli najkrótszy,`,
                    'koniec pętli — słowo krótsze niż każdy pasujący rdzeń.',
                ], 'tight'),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        slide('Kod: całe rozwiązanie', cols([
            code(K.REPLACE_SOL, { size: 'sm', hl: [5, 8, 12] }),
            stack([
                P(`${c('stringstream')} dzieli zdanie na słowa po spacjach: ${c('ss >> w')} czyta kolejne słowo.`),
                warn('Na LeetCode wszystkie testy idą w jednym programie. Globalne Trie pamiętałoby rdzenie z poprzednich testów — dlatego budujemy je w funkcji.'),
                P('Złożoność: <b>O(suma długości rdzeni + długość zdania)</b>.'),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Ten sam spacer w innych zadaniach', cards([
            card('Najdłuższe słowo w słowniku', 'Szukamy słowa, którego <b>każdy</b> prefiks też jest w słowniku. Idziemy po słowie i w każdym węźle sprawdzamy koniec — jak w Replace Words, tylko warunek jest odwrotny.', 'tlc'),
            card('Suma wartości z prefiksem', 'W każdym węźle trzymamy sumę wartości słów pod nim. Zapytanie to spacer do węzła prefiksu. Przy nadpisaniu klucza dodajemy tylko różnicę wartości.', 'puc'),
            card('Zablokowane strony', 'Filtr to najkrótszy prefiks zablokowanej strony, którym nie zaczyna się żadna dozwolona. Liczymy w węzłach dozwolone i zablokowane strony.', 'orc'),
        ], 3));

        slide('Ściąga: Replace Words', table(['Pojęcie', 'Co to znaczy'], [
            ['zadanie', 'zamień każde słowo na najkrótszy rdzeń ze słownika, który jest jego prefiksem'],
            ['Trie', 'budujemy z rdzeni; węzeł: dzieci[26] + koniec'],
            ['spacer', 'po literach słowa od korzenia; pierwszy koniec = najkrótszy rdzeń'],
            ['brak rdzenia', 'urwana ścieżka albo koniec słowa → słowo bez zmian'],
            [c('stringstream'), 'dzieli zdanie na słowa: ss >> w'],
            ['LeetCode', 'Trie lokalnie w funkcji, nie globalnie'],
            ['złożoność', 'O(suma długości rdzeni + długość zdania)'],
        ], { widths: ['26%', '74%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 6,
                temat: 'zadanie Replace Words',
                secs: SECS,
                cover: {
                    h1: 'Zadanie:<br>Replace Words',
                    sub: 'Każde słowo zdania zamieniamy na najkrótszy rdzeń ze słownika. Trie z rdzeni i jeden spacer po literach słowa wystarczą.',
                    deco: R.deco(['cat', 'bat', 'rat', 'ca']),
                },
                end: {
                    h1: 'Pierwszy koniec<br>= najkrótszy rdzeń',
                    sub: 'Rdzenie wstawiamy do Trie, a każde słowo zdania przechodzimy od lewej aż do pierwszego końca rdzenia. W części 7 sprawdzimy, czy napis da się skleić z dwóch słów — z pomocą Trie od tyłu.',
                    deco: R.deco(['cat', 'bat', 'rat', 'ca'], { sciezka: 'ca', hit: 'ca' }),
                },
            }),
        };
    },
};
