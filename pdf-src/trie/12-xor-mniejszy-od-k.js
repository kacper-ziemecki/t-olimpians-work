/*
 * Trie — część 12: ile par ma XOR mniejszy od K? Trie binarne z licznikami ilePrzechodzi: dla ustalonego x
 * porównujemy x ^ y z K od najstarszego bitu i dodajemy całe poddrzewa, w których wynik jest już rozstrzygnięty.
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

module.exports = {
    nr: 12,
    plik: 'prezentacja-trie-12-xor-mniejszy-od-k',
    tytul: 'Pary z XOR mniejszym od K',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, note, warn, good, steps, table, big, card, cards } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const B = 3;
        const A = [1, 2, 3, 5], KK = 5;
        const A2 = [3, 5, 6, 8], KK2 = 7;
        const bin = (x, n = B) => x.toString(2).padStart(n, '0');
        const pary = (a, k) => a.flatMap((x, i) => a.slice(i + 1).map((y) => [x, y, x ^ y, (x ^ y) < k]));
        const ileMn = (x, k) => {
            let v = R.zbuduj(A.map((y) => bin(y)));
            let ile = 0, path = '';
            const liczone = [], kroki = [];
            for (let i = B - 1; i >= 0; i--) {
                const xb = (x >> i) & 1, kb = (k >> i) & 1;
                const ten = v.ch.get(String(xb)), inny = v.ch.get(String(xb ^ 1));
                let akcja, dod = 0;
                if (kb === 1) {
                    dod = ten ? ten.pass : 0;
                    if (ten) liczone.push(ten.pref);
                    ile += dod;
                    akcja = `+${dod} z gałęzi ${xb}, dalej w ${xb ^ 1}`;
                    v = inny;
                    if (v) path += String(xb ^ 1);
                } else {
                    akcja = `dalej w ${xb}, gałąź ${xb ^ 1} odpada`;
                    v = ten;
                    if (v) path += String(xb);
                }
                kroki.push({ i, xb, kb, akcja, ile });
                if (!v) { kroki[kroki.length - 1].akcja += ' — jej brak, koniec'; break; }
            }
            return { ile, path, liczone, kroki };
        };
        const PA = pary(A, KK), PA2 = pary(A2, KK2);
        const wynik1 = PA.filter((p) => p[3]).length, wynik2 = PA2.filter((p) => p[3]).length;
        const X = 1;
        const Z = ileMn(X, KK);
        const naX = A.map((x) => [x, A.filter((y) => (x ^ y) < KK).length]);
        const suma = naX.reduce((s, [, n]) => s + n, 0);
        if (wynik1 !== 4 || wynik2 !== 3 || Z.ile !== naX[0][1] || suma !== 12 || (suma - A.length) / 2 !== wynik1) throw new Error('przykład XOR < K');
        const wszystkiePref = R.wszystkie(R.zbuduj(A.map((y) => bin(y)))).map((v) => v.pref);
        const hitLicz = wszystkiePref.filter((p) => p && Z.liczone.some((l) => p.startsWith(l)));
        const SECS = [
            ['01', 'Zadanie'],
            ['02', 'Pomysł: ustal x'],
            ['03', 'Bit po bicie: x ^ y kontra K'],
            ['04', 'Liczymy wszystkie pary'],
            ['05', 'Kod'],
            ['06', 'Podsumowanie'],
        ];
        const tabPar = (pp) => R.tabela(['para', 'XOR', '< K?'], pp.map(([x, y, v, ok]) => [`${x}, ${y}`, String(v), ok ? '<span class="wynik tak">tak</span>' : '<span class="wynik nie">nie</span>']),
            { cls: 'mono mid ctr', wiersz: (i) => (pp[i][3] ? 'hl' : '') });

        // ================================================================ 01
        sec('01');
        slide('Pary z XOR mniejszym od K', cols([
            stack([
                P(`Dana jest tablica ${c('N')} liczb i liczba ${c('K')}. Policz pary ${c('i < j')}, dla których ${c('a[i] ^ a[j] < K')}.`),
                note('GeeksforGeeks: <b>Count Pairs having Bitwise XOR less than K</b>. N do 10⁵.'),
            ]),
            stack([
                q('a = [ ', A.map((x) => `<span class="tl">${x}</span>`).join(', '), ' ], K = ', [String(KK), 'or']),
                q('wynik = ', [String(wynik1), 'tl']),
            ], { gap: 10 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('Przykłady', cols([
            stack([q(`a = [${A.join(', ')}], K = ${KK}`), tabPar(PA), q('wynik = ', [String(wynik1), 'tl'])], { gap: 10 }),
            stack([q(`a = [${A2.join(', ')}], K = ${KK2}`), tabPar(PA2), q('wynik = ', [String(wynik2), 'tl'])], { gap: 10 }),
        ], { t: '1fr 1fr', gap: 40, align: 'start' }));

        // ================================================================ 02
        sec('02');
        slide('Ustalmy jedną liczbę', cols([
            stack([
                P('Siłowo sprawdzamy wszystkie pary: O(N²) — za wolno. Jest XOR, więc myślimy <b>bitami</b>.'),
                P(`Dwie zmienne naraz to za dużo. <b>Ustalmy x</b> i zadajmy prostsze pytanie:`),
                big('ile jest y, że x ^ y < K?'),
                P('Odpowiedzi dla wszystkich x zsumujemy na końcu.'),
            ]),
            stack([
                R.trieBin(A, B, { liczniki: true, szer: 460 }),
                `<div class="mini" style="text-align:center">Trie binarne z licznikiem <b>ilePrzechodzi</b> — ile liczb jest w poddrzewie</div>`,
            ], { gap: 8 }),
        ], { t: '1.1fr 1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Porównujemy x ^ y z K od najstarszego bitu', stack([
            P(`Liczby porównujemy od najstarszego bitu: pierwszy bit, na którym się różnią, rozstrzyga wynik. Idziemy po Trie tak, żeby ${c('x ^ y')} był na razie <b>równy</b> K, i na każdym bicie patrzymy na obie gałęzie:`),
            cols([
                stack([
                    `<div class="trie-cap">BIT K = 1</div>`,
                    table(['gałąź y', 'bit x ^ y', 'co robimy'], [
                        [c('xb'), '0 < 1', '<b>dodaj</b> wszystkie liczby z tej gałęzi'],
                        [c('xb ^ 1'), '1 = 1', 'remis → <b>schodzimy</b> tą gałęzią'],
                    ], { cls: 'mid', widths: ['24%', '24%', '52%'] }),
                ], { gap: 8 }),
                stack([
                    `<div class="trie-cap">BIT K = 0</div>`,
                    table(['gałąź y', 'bit x ^ y', 'co robimy'], [
                        [c('xb'), '0 = 0', 'remis → <b>schodzimy</b> tą gałęzią'],
                        [c('xb ^ 1'), '1 > 0', 'x ^ y > K — <b>pomijamy</b>'],
                    ], { cls: 'mid', widths: ['24%', '24%', '52%'] }),
                ], { gap: 8 }),
            ], { t: '1fr 1fr', gap: 26 }),
            note(`${c('xb')} to bit x. Gdy gałęzi do zejścia nie ma — przerywamy. Gdy remis trwa do samego końca, to ${c('x ^ y == K')} — takich y <b>nie liczymy</b>.`),
        ], { gap: 14 }));

        slide(`Przykład: x = ${X}, K = ${KK}`, cols([
            stack([
                R.trieBin(A, B, { liczniki: true, sciezka: Z.path, hit: hitLicz, szer: 460 }),
                R.legenda([['on', 'ścieżka remisu'], ['hit', 'dodane w całości'], ['p', 'ilePrzechodzi']]),
            ], { gap: 8 }),
            stack([
                q('x = ', [bin(X), 'tl'], ', K = ', [bin(KK), 'or']),
                R.tabela(['bit', 'x', 'K', 'co robimy', 'ile'], Z.kroki.map((k) => [String(k.i), String(k.xb), String(k.kb), k.akcja, `<b>${k.ile}</b>`]),
                    { cls: 'mid ctr', widths: ['10%', '9%', '9%', '58%', '14%'] }),
                P(`Dla x = ${X} jest <b>${Z.ile}</b> takich y: ${A.filter((y) => (X ^ y) < KK).join(', ')} (razem z samym ${X}, bo ${X} ^ ${X} = 0).`),
            ], { gap: 10 }),
        ], { t: '0.9fr 1.1fr', gap: 30, align: 'center' }));

        // ================================================================ 04
        sec('04');
        slide('Suma po wszystkich x', cols([
            stack([
                R.tabela(['x', 'ile y: x ^ y < K'], naX.map(([x, n]) => [String(x), String(n)]), { cls: 'mono mid ctr' }),
                q('suma = ', [String(suma), 'or'], ', a odpowiedź to ', [String(wynik1), 'tl']),
            ], { gap: 10 }),
            stack([
                P('Dlaczego za dużo? Policzyliśmy:'),
                steps([
                    `pary <b>(x, x)</b>: x ^ x = 0 < K — jest ich N = ${A.length},`,
                    'każdą prawdziwą parę <b>dwa razy</b>: jako (x, y) i jako (y, x).',
                ], 'tight'),
                q('(', [String(suma), 'or'], ` − ${A.length}) / 2 = `, [String(wynik1), 'tl']),
                note('Poprawka „− N” działa, gdy K > 0. Dla K = 0 żadna para nie spełnia warunku.'),
            ], { gap: 12 }),
        ], { t: '0.8fr 1.2fr', align: 'center' }));

        slide('Albo licz na bieżąco', cols([
            stack([
                P('Prościej: idziemy po tablicy i dla każdej liczby x <b>najpierw</b> liczymy pasujące y wśród liczb <b>wcześniejszych</b>, a <b>dopiero potem</b> wstawiamy x do Trie.'),
                steps([
                    'para (x, x) nie powstaje — x nie ma jeszcze w drzewie,',
                    'każdą parę liczy tylko późniejsza z dwóch liczb.',
                ], 'tight'),
                good('Bez poprawek na końcu — od razu prawdziwy wynik.'),
            ]),
            code(K.XK_NA_BIEZACO, { size: 'sm', hl: [5, 6] }),
        ], { t: '1fr 1.15fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Kod: Trie z licznikami', cols([
            code(K.XK_DODAJ, { size: 'sm', hl: [5, 14] }),
            stack([
                P(`Węzeł pamięta ${c('ilePrzechodzi')} — ile liczb przeszło przez niego przy wstawianiu, czyli ile jest w jego poddrzewie.`),
                P('Dzięki temu całe poddrzewo dodajemy jedną operacją, bez przechodzenia po nim.'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        slide('Kod: ileMniejszych', cols([
            code(K.XK_ILE, { size: 'sm', hl: [9, 10, 12, 14] }),
            stack([
                P(`${c('ten')} — gałąź z tym samym bitem co x (bit XOR = 0), ${c('inny')} — z przeciwnym (bit XOR = 1).`),
                steps([
                    `${c('kb == 1')}: dodaj gałąź ${c('ten')}, zejdź w ${c('inny')},`,
                    `${c('kb == 0')}: zejdź w ${c('ten')}, ${c('inny')} pomiń.`,
                ], 'tight'),
                note('Po pętli zostają tylko y z x ^ y == K — ich nie liczymy.'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        slide('Kod: liczenie par', cols([
            code(K.XK_PARY, { size: 'sm', hl: [7, 8] }),
            stack([
                P('Wersja „dwie fazy”: najpierw całe drzewo, potem suma dla każdego x i poprawka na końcu.'),
                big('O(N · BITY)'),
                P(`Wynik może przekroczyć zakres ${c('int')} (par jest nawet ~5 · 10⁹), więc liczymy w ${c('long long')}.`),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 06
        sec('06');
        slide('Ten sam pomysł w innych zadaniach', cards([
            card('XOR w przedziale [L, R]', 'Ile par ma L ≤ x ^ y ≤ R? To ile(< R + 1) − ile(< L) — dwa razy ta sama funkcja.', 'tlc'),
            card('Silna para (LeetCode 2935)', 'Para jest silna, gdy |x − y| ≤ min(x, y). Po posortowaniu: okno liczb od y/2 do y. Liczby wchodzą do Trie i z niego wychodzą (licznik −−), a największy XOR szukamy tylko po węzłach z licznikiem > 0.', 'puc'),
            card('Liczniki = usuwanie', 'Licznik ilePrzechodzi pozwala „usuwać” liczby z Trie binarnego bez zwalniania pamięci: węzeł z licznikiem 0 traktujemy jak nieistniejący.', 'orc'),
        ], 3));

        slide('Ściąga: XOR mniejszy od K', table(['Pojęcie', 'Co to znaczy'], [
            ['ustal x', 'policz y z x ^ y < K, zsumuj po wszystkich x'],
            [c('ilePrzechodzi'), 'ile liczb w poddrzewie — całe gałęzie dodajemy w O(1)'],
            ['bit K = 1', 'gałąź z bitem x: dodaj całą; gałąź przeciwna: schodzimy (remis)'],
            ['bit K = 0', 'gałąź z bitem x: schodzimy (remis); przeciwna: pomijamy'],
            ['remis do końca', 'x ^ y == K — nie liczymy'],
            ['dwie fazy', '(suma − N) / 2 — bez par (x, x) i bez podwójnego liczenia'],
            ['na bieżąco', 'najpierw licz z wcześniejszymi, potem wstaw x'],
        ], { widths: ['26%', '74%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 12,
                temat: 'pary z XOR mniejszym od K',
                secs: SECS,
                cover: {
                    h1: 'Pary z XOR<br>mniejszym od K',
                    sub: 'Ile par ma XOR mniejszy od K? Trie binarne z licznikami: ustalamy jedną liczbę i bit po bicie porównujemy jej XOR z K.',
                    deco: R.decoBin([1, 2, 3, 5], 3, { liczniki: true, bfs: 11 }),
                },
                end: {
                    h1: 'Koniec serii<br>o Trie',
                    sub: 'Trie na napisach i Trie binarne, liczniki, listy indeksów i drzewa od tyłu. Teraz czas na zadania z kompendium T-Olimpians — wszystkie są ułożone po kolei w temacie Trie.',
                    deco: R.decoBin([1, 2, 3, 5], 3, { liczniki: true, bfs: 11, sciezka: Z.path, hit: hitLicz }),
                },
            }),
        };
    },
};
