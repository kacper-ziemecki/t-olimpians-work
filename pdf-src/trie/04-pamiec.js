/*
 * Trie — część 4: ile pamięci zajmuje Trie? Szacowanie N · L · 26, dokładne liczenie poziomami (min(26^d, N)),
 * bajty i limity pamięci, Trie na tablicach (numery węzłów zamiast wskaźników).
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

module.exports = {
    nr: 4,
    plik: 'prezentacja-trie-04-pamiec',
    tytul: 'Ile pamięci zajmuje Trie?',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, note, warn, good, steps, table, kv, big, esc } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const fmt = (n) => n.toLocaleString('pl-PL').replace(/\s/g, '&nbsp;');
        const N = 1e6, LEN = 40, A = 26;
        const poziomy = [];
        for (let d = 1; d <= LEN; d++) poziomy.push({ d, max: A ** d, ile: Math.min(A ** d, N) });
        const suma = poziomy.reduce((s, p) => s + p.ile, 0);
        const zgruba = N * LEN;
        const pierwszyCap = poziomy.find((p) => p.max >= N).d;
        const procent = ((1 - suma / zgruba) * 100).toFixed(1).replace('.', ',');
        const B_WSK = 224, B_TAB = 26 * 4 + 2 * 4;
        const gb = (b) => (b / 1e9).toFixed(1).replace('.', ',');
        const SECS = [
            ['01', 'Ile może być węzłów?'],
            ['02', 'Szacowanie z góry'],
            ['03', 'Liczymy dokładniej'],
            ['04', 'Bajty i limity'],
            ['05', 'Trie na tablicach'],
            ['06', 'Podsumowanie'],
        ];

        // słupki poziomów
        const wiersz = (p) => `<div class="lv">poziom ${p.d}</div><div class="tr"><div class="br${p.max >= N ? ' cap' : ''}" style="width:${(p.ile / N) * 100}%"></div></div>`
            + `<div class="vl${p.max >= N ? ' cap' : ''}">${fmt(p.ile)}</div>`;
        const slupki = `<div class="lvb">${poziomy.slice(0, 6).map(wiersz).join('')}<div class="dots">⋮</div>${wiersz(poziomy[LEN - 1])}</div>`;

        // ================================================================ 01
        sec('01');
        slide('Ile węzłów może mieć Trie?', cols([
            kv([
                [c('N'), `liczba słów — ${fmt(N)} (10⁶)`],
                [c('L'), `długość każdego słowa — ${LEN} liter`],
                [c('c'), `liczba różnych liter — ${A} (a–z)`],
                [c('BF'), `rozmiar tablicy dzieci — ${A} (ang. branching factor)`],
            ]),
            stack([
                big('Spróbuj sam!'),
                steps([
                    'Ile <b>najwięcej</b> węzłów może mieć takie Trie?',
                    'Ile pamięci to zajmie?',
                ], 'big'),
            ]),
        ], { t: '1.15fr 1fr', align: 'center' }));

        // ================================================================ 02
        sec('02');
        slide('Szacowanie z góry: N · L', cols([
            stack([
                R.trie(['kot', 'pies', 'ryba'], { slot: 80, dy: 56, zoom: 1.2 }),
                `<div class="mini" style="text-align:center">słowa bez wspólnych początków: każda litera to nowy węzeł</div>`,
            ], { gap: 10 }),
            stack([
                P('Najgorzej, gdy słowa nie mają wspólnych prefiksów. Wtedy każde słowo dokłada L nowych węzłów:'),
                big(`N · L = ${fmt(zgruba)}`),
                P(`Każdy węzeł trzyma tablicę ${A} dzieci, więc pamięć to:`),
                big('O(N · L · 26)'),
            ]),
        ], { t: '1fr 1.1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Ale liter jest tylko 26', cols([
            stack([
                P('Na poziomie 1 (pierwsza litera) może być <b>najwyżej 26</b> różnych węzłów — po jednym na literę. Na poziomie 2 — 26² par liter, na poziomie d — 26<sup>d</sup>.'),
                P(`Z drugiej strony każde słowo daje na każdym poziomie najwyżej jeden węzeł, więc na poziomie jest też <b>najwyżej N</b> węzłów.`),
                big('na poziomie d: min(26<sup>d</sup>, N)'),
            ]),
            R.tabela(['d', '26ᵈ', 'min(26ᵈ, N)'], poziomy.slice(0, 6).map((p) => [String(p.d), fmt(p.max), fmt(p.ile)]), { cls: 'mono mid ctr', wiersz: (i) => (poziomy[i].max >= N ? 'ho' : '') }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('Liczymy poziom po poziomie', cols([
            slupki,
            stack([
                P(`Poziomy 1–${pierwszyCap - 1} są małe. Od poziomu ${pierwszyCap} (26⁵ = ${fmt(A ** 5)} > N) każdy poziom ma już najwyżej N węzłów:`),
                q(`26 + 26² + 26³ + 26⁴ + ${LEN - pierwszyCap + 1} · 10⁶`),
                q('= ', [fmt(suma), 'tl'], ' węzłów'),
                P(`To o <b>${procent}%</b> mniej niż ${fmt(zgruba)} z szacowania N · L.`),
            ], { gap: 12 }),
        ], { t: '1fr 1fr', align: 'center' }));

        slide('Morał', stack([
            good('<b>N · L · 26</b> to dobre i bezpieczne ograniczenie z góry — w najgorszym przypadku pamięć jest tego rzędu.'),
            P('Ale gdy rozumiesz, skąd biorą się węzły, umiesz policzyć dokładniej: na poziomie d jest najwyżej min(26<sup>d</sup>, N) węzłów. Wspólne prefiksy zawsze oszczędzają pamięć.'),
            note('W zadaniach zwykle podana jest <b>suma długości</b> wszystkich słów, np. ≤ 10⁶. Wtedy węzłów jest najwyżej 1 + suma długości — to najprostsze i najczęściej używane oszacowanie.'),
        ], { gap: 18 }));

        // ================================================================ 04
        sec('04');
        slide('Ile to bajtów?', cols([
            stack([
                kv([
                    ['wskaźnik', '8 B (na komputerze 64-bitowym)'],
                    ['węzeł', `26 · 8 B + pola ≈ ${B_WSK} B`],
                    ['węzły', `${fmt(suma)}`],
                    ['razem', `≈ ${gb(suma * B_WSK)} GB`],
                ]),
            ]),
            stack([
                warn(`Typowy limit pamięci w zadaniu to <b>256 MB</b>. Trie z ${fmt(suma)} węzłów nie ma szans się zmieścić.`),
                P('Dlatego w zadaniach suma długości słów jest ograniczona, zwykle do ok. 10⁶. Wtedy:'),
                R.tabela(['węzeł', 'bajtów', '10⁶ węzłów'], [
                    ['ze wskaźnikami', `≈ ${B_WSK}`, `≈ ${B_WSK} MB`],
                    ['na tablicach (int)', String(B_TAB), `≈ ${B_TAB} MB`],
                ], { cls: 'mid', wiersz: (i) => (i === 1 ? 'hl' : '') }),
            ]),
        ], { t: '1fr 1.2fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        const SL = ['kot', 'kos', 'pas'];
        const numer = new Map([['', 0]]);
        let nxt = 1;
        for (const w of SL) {
            let p = '';
            for (const ch of w) { p += ch; if (!numer.has(p)) numer.set(p, nxt++); }
        }
        const krawedzie = [...numer.keys()].filter((p) => p).map((p) => [numer.get(p.slice(0, -1)), p.slice(-1), numer.get(p)]);
        slide('Węzły jako numery', cols([
            stack([
                R.trie(SL, { pod: (v) => (v.d ? [`#${numer.get(v.pref)}`, 'ix'] : null), korzen: 'korzeń #0', rootW: 104, slot: 84, dy: 64, zoom: 1.15 }),
                `<div class="mini" style="text-align:center">pod węzłem: jego numer w tablicy</div>`,
            ], { gap: 8 }),
            stack([
                P(`Zamiast ${c('new Wezel()')} dajemy każdemu węzłowi <b>numer</b>: korzeń to 0, kolejne węzły dostają 1, 2, 3, … w kolejności tworzenia.`),
                R.tabela(['dziecko', 'wartość'], krawedzie.map(([a, ch, b]) => [c(`dzieci[${a}]['${ch}' - 'a']`), `<b>${b}</b>`]), { cls: 'mid' }),
                note(`${c('0')} znaczy „brak dziecka” — korzeń nie jest niczyim dzieckiem, więc numer 0 się nie pomyli.`),
            ], { gap: 12 }),
        ], { t: '1fr 1.1fr', align: 'center' }));

        slide('Kod: dodaj na tablicach', cols([
            code(K.TABLICE, { size: 'sm', hl: [10, 11] }),
            stack([
                P(`Cała pamięć jest zarezerwowana z góry: ${c('MAXW')} = 1 + suma długości słów.`),
                P(`Nowy węzeł to po prostu ${c('wezly++')} — kolejny wolny numer. Bez ${c('new')} i bez ${c('delete')}.`),
                note(`${c('dzieci')} zajmuje ${c('MAXW · 26 · 4 B')} ≈ 104 MB. Tablice globalne są wyzerowane na starcie, więc „brak dziecka” mamy za darmo.`),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        slide('Kod: szukaj i prefiksy', cols([
            code(K.TABLICE_SZUKAJ, { size: 'sm' }),
            stack([
                P('Spacer po drzewie wygląda tak samo — tylko zamiast wskaźnika trzymamy numer węzła:'),
                q('v = dzieci[v][c];'),
                P(`Numer ${c('0')} po zejściu oznacza, że krawędzi nie ma.`),
                good('Tablice są zwykle <b>szybsze</b> od wskaźników: jeden spójny blok pamięci i żadnych wywołań new.'),
            ], { gap: 12 }),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 06
        sec('06');
        slide('Wskaźniki czy tablice?', table(['', 'wskaźniki (new Wezel)', 'tablice (numery węzłów)'], [
            ['pamięć', 'tylko na istniejące węzły, ale 8 B na każde dziecko', 'z góry na MAXW węzłów, 4 B na dziecko'],
            ['szybkość', 'new przy każdym węźle — wolniej', 'jeden blok pamięci — szybciej'],
            ['usuwanie', 'delete całych gałęzi', 'tylko liczniki (węzły zostają)'],
            ['kiedy', 'rozmiar nieznany z góry, dużo usuwania', 'typowe zadania: znana suma długości'],
        ], { widths: ['16%', '42%', '42%'], cls: 'mid' }));

        slide('Ściąga: pamięć Trie', table(['Pojęcie', 'Co to znaczy'], [
            ['szacowanie z góry', 'N · L węzłów, pamięć O(N · L · 26)'],
            ['poziom d', 'najwyżej min(26ᵈ, N) węzłów'],
            ['suma długości', 'węzłów jest najwyżej 1 + suma długości wszystkich słów'],
            ['węzeł ze wskaźnikami', `26 · 8 B + pola ≈ ${B_WSK} B`],
            ['węzeł na tablicach', `26 · 4 B + liczniki = ${B_TAB} B`],
            [c('dzieci[v][c]'), 'numer dziecka węzła v po literze c; 0 = brak'],
            ['limit pamięci', 'zwykle 256 MB — policz węzły · bajty, zanim wyślesz'],
        ], { widths: ['30%', '70%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 4,
                temat: 'ile pamięci zajmuje Trie?',
                secs: SECS,
                cover: {
                    h1: 'Ile pamięci<br>zajmuje Trie?',
                    sub: 'Liczymy węzły: najpierw szybkie szacowanie N · L, potem dokładnie — poziom po poziomie. Zamieniamy węzły na bajty i piszemy Trie na tablicach.',
                    deco: R.deco(['kot', 'kos', 'pas'], { pod: (v) => (v.d ? [`#${numer.get(v.pref)}`, 'ix'] : null), pfs: 11, dol: 16 }),
                },
                end: {
                    h1: 'Policz węzły,<br>zanim wyślesz',
                    sub: 'Węzłów jest najwyżej 1 + suma długości słów, a na poziomie d — najwyżej min(26ᵈ, N). Trie na tablicach jest mniejsze i szybsze. W części 5 rozwiązujemy pierwsze zadanie: Phone List.',
                    deco: R.deco(['kot', 'kos', 'pas'], { sciezka: 'kos' }),
                },
            }),
        };
    },
};
