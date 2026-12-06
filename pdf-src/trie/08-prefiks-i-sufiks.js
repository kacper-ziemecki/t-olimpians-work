/*
 * Trie — część 8: Prefix and Suffix Search (LeetCode 745) — największy indeks słowa o danym prefiksie i sufiksie.
 * Trie prefiksów i Trie sufiksów z listami indeksów w węzłach + dwa wskaźniki od końca list.
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

function f(slowa, p, s) {
    for (let i = slowa.length - 1; i >= 0; i--) if (slowa[i].startsWith(p) && slowa[i].endsWith(s)) return i;
    return -1;
}

module.exports = {
    nr: 8,
    plik: 'prezentacja-trie-08-prefiks-i-sufiks',
    tytul: 'Prefiks i sufiks naraz',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, center, note, warn, good, steps, table, arr } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const SLOWA = ['abad', 'acde', 'bcdeg', 'bcdfg', 'ccdhg'];
        const ODWR = SLOWA.map((w) => [...w].reverse().join(''));
        const ZAP = [['ab', 'd'], ['bcd', 'g'], ['bc', 'h'], ['ca', 'hg']];
        const ODP = ZAP.map(([p, s]) => f(SLOWA, p, s));
        if (ODP.join(',') !== '0,3,-1,-1') throw new Error('przykład prefiks+sufiks');
        const lista = (slowa, napis) => {
            const v = R.znajdz(R.zbuduj(slowa), napis);
            return v ? v.idx : [];
        };
        const Pb = lista(SLOWA, 'bcd'), Sg = lista(ODWR, 'g'), Sh = lista(ODWR, 'h');
        const SECS = [
            ['01', 'Zadanie'],
            ['02', 'Obserwacja'],
            ['03', 'Listy indeksów'],
            ['04', 'Dwa wskaźniki'],
            ['05', 'Kod'],
            ['06', 'Podsumowanie'],
        ];
        const zbior = (a) => `{${a.join(', ')}}`;

        // ================================================================ 01
        sec('01');
        slide('Prefix and Suffix Search', cols([
            stack([
                P(`Mamy listę słów ${c('words[0], …, words[N−1]')}. Zapytanie ${c('f(pref, suf)')} pyta o <b>największy indeks</b> słowa, które zaczyna się od ${c('pref')} i kończy na ${c('suf')}. Gdy takiego słowa nie ma, zwracamy ${c('-1')}.`),
                note('LeetCode 745: <b>leetcode.com/problems/prefix-and-suffix-search</b>. Do 10⁴ słów (każde do 7 liter) i do 10⁴ zapytań.'),
            ]),
            stack([
                R.tabela(['indeks', 'słowo'], SLOWA.map((w, i) => [String(i), w]), { cls: 'mono mid ctr' }),
            ]),
        ], { t: '1.3fr 1fr', align: 'center' }));

        slide('Przykład', cols([
            R.tabela(['indeks', 'słowo'], SLOWA.map((w, i) => [String(i), w]), { cls: 'mono mid ctr', wiersz: (i) => (i === 2 || i === 3 ? 'hl' : '') }),
            stack([
                R.tabela(['pref', 'suf', 'wynik'], ZAP.map(([p, s], k) => [`"${p}"`, `"${s}"`, `<span class="wynik ${ODP[k] >= 0 ? 'tak' : 'nie'}">${ODP[k]}</span>`]), { cls: 'mono mid ctr' }),
                P(`Dla ${c('f("bcd", "g")')} pasują słowa 2 i 3 (zaznaczone) — zwracamy <b>większy</b> indeks, czyli 3.`),
            ]),
        ], { t: '0.8fr 1.2fr', gap: 40, align: 'center' }));

        // ================================================================ 02
        sec('02');
        slide('Co już umiemy, a czego brakuje?', cols([
            stack([
                P('Z części 7 wiemy, że prefiksy sprawdza <b>Trie prefiksów</b>, a sufiksy — <b>Trie sufiksów</b> (słowa od tyłu).'),
                P('Tym razem nie wystarczy „tak/nie”. Potrzebujemy wiedzieć, <b>które</b> słowa mają dany prefiks, a które — dany sufiks.'),
            ]),
            stack([
                warn('Słowa są różne, ale ich prefiksy i sufiksy już nie: „bcdeg” i „bcdfg” mają wspólny prefiks „bcd”, a „g” kończy aż trzy słowa.'),
                good('Pomysł: w każdym węźle trzymamy <b>listę indeksów</b> słów, które przez niego przechodzą.'),
            ]),
        ], { t: '1fr 1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Dwa drzewa z listami indeksów', cols([
            stack([
                `<div class="trie-cap">TRIE PREFIKSÓW</div>`,
                R.trie(SLOWA, { indeksy: true, sciezka: 'bcd', r: 16, fs: 16, slot: 72, dy: 64 }),
            ], { gap: 8 }),
            stack([
                `<div class="trie-cap">TRIE SUFIKSÓW (SŁOWA OD TYŁU)</div>`,
                R.trie(ODWR, { indeksy: true, sciezka: 'g', r: 16, fs: 16, slot: 72, dy: 64 }),
            ], { gap: 8 }),
        ], { t: '1fr 1fr', gap: 30, align: 'start' }), R.legenda([['on', 'ścieżka zapytania f("bcd", "g")'], ['', 'pod węzłem: indeksy słów, które przez niego przechodzą']]));

        slide('Zapytanie = dwie listy', cols([
            stack([
                q('f("bcd", "g"):'),
                q('prefiks „bcd” <span class="mu">→</span> ', [zbior(Pb), 'pu']),
                q('sufiks „g” <span class="mu">→</span> ', [zbior(Sg), 'pu']),
                q('największy wspólny <span class="mu">→</span> ', [String(ODP[1]), 'tl']),
            ], { gap: 10 }),
            stack([
                q('f("bc", "h"):'),
                q('prefiks „bc” <span class="mu">→</span> ', [zbior(lista(SLOWA, 'bc')), 'pu']),
                q('sufiks „h” <span class="mu">→</span> ', [zbior(Sh), 'pu'], ' <span class="mu">(brak krawędzi h)</span>'),
                q('wspólnego nie ma <span class="mu">→</span> ', ['-1', 'or']),
            ], { gap: 10 }),
        ], { t: '1fr 1fr', gap: 30, align: 'start' }));

        // ================================================================ 04
        sec('04');
        const PP = [0, 2, 5, 7, 9], SS = [1, 2, 5, 8];
        const kroki = [];
        {
            let i = PP.length - 1, j = SS.length - 1;
            while (i >= 0 && j >= 0) {
                if (PP[i] === SS[j]) { kroki.push([PP[i], SS[j], `równe → wynik <b>${PP[i]}</b>`, i, j]); break; }
                if (PP[i] > SS[j]) { kroki.push([PP[i], SS[j], `${PP[i]} > ${SS[j]} → i−−`, i, j]); i--; } else { kroki.push([PP[i], SS[j], `${PP[i]} < ${SS[j]} → j−−`, i, j]); j--; }
            }
        }
        slide('Największy wspólny element', cols([
            stack([
                P(`Słowa wstawiamy w kolejności indeksów, więc każda lista jest <b>posortowana rosnąco</b>. Idziemy dwoma wskaźnikami od końca:`),
                steps([
                    `${c('P[i] == S[j]')} — znaleźliśmy największy wspólny indeks,`,
                    `${c('P[i] > S[j]')} — P[i] jest większe od wszystkiego, co zostało w S, więc nie ma pary: ${c('i--')},`,
                    `w przeciwnym razie tak samo z S[j]: ${c('j--')}.`,
                ], 'tight'),
            ]),
            stack([
                center(arr(PP.map(String), { name: 'P', size: 'sm', hi: [kroki[kroki.length - 1][3]] })),
                center(arr(SS.map(String), { name: 'S', size: 'sm', hi: [kroki[kroki.length - 1][4]] })),
                R.tabela(['P[i]', 'S[j]', 'ruch'], kroki.map(([a, b, t]) => [String(a), String(b), t]), { cls: 'mono mid ctr', wiersz: (k) => (k === kroki.length - 1 ? 'hl' : '') }),
            ], { gap: 12 }),
        ], { t: '1.1fr 1fr', align: 'center' }));

        slide('Ile to kosztuje?', cols([
            stack([
                P('<b>Budowa:</b> każde słowo zostawia swój indeks w |w| + 1 węzłach każdego drzewa — czas i pamięć O(suma długości słów).'),
                P('<b>Zapytanie:</b> spacer po prefiksie i po sufiksie, potem dwa wskaźniki: O(|pref| + |suf| + długości obu list).'),
            ]),
            stack([
                note('Listy mogą mieć nawet N elementów, więc zapytanie to w najgorszym razie O(N). Przy 10⁴ słów i 10⁴ zapytań to ok. 10⁸ prostych kroków — mieści się w czasie.'),
                good(`Listy zwracamy przez <b>referencję</b> (${c('const vector<int>&')}) — kopiowanie za każdym razem byłoby wolne.`),
            ]),
        ], { t: '1fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Kod: węzeł z listą indeksów', cols([
            code(K.PS_DODAJ, { size: 'sm', hl: [3, 11, 16] }),
            stack([
                P(`Zamiast ${c('koniec')} węzeł ma ${c('vector<int> indeksy')}.`),
                P(`Indeks słowa dopisujemy w <b>każdym</b> węźle na ścieżce — także w korzeniu, bo pusty prefiks pasuje do wszystkiego.`),
            ]),
        ], { t: '1.45fr 1fr', align: 'center' }));

        slide('Kod: zejście do węzła', cols([
            code(K.PS_ZEJDZ, { size: 'sm', hl: [2, 6] }),
            stack([
                P(`${c('zejdz')} zwraca listę węzła, do którego prowadzi napis, albo pustą listę, gdy ścieżka się urywa.`),
                note(`${c('static')} sprawia, że pusta lista istnieje przez cały program — można bezpiecznie zwrócić do niej referencję.`),
            ]),
        ], { t: '1.45fr 1fr', align: 'center' }));

        slide('Kod: klasa WordFilter', cols([
            code(K.PS_FILTER, { size: 'sm', hl: [7, 8, 9] }),
            stack([
                P('Konstruktor dostaje listę słów i buduje oba drzewa: słowo normalnie do pref, a odwrócone do suf.'),
                P(`${c('string r(w.rbegin(), w.rend())')} tworzy napis odwrócony bez zmieniania oryginału.`),
            ]),
        ], { t: '1.45fr 1fr', align: 'center' }));

        slide('Kod: f(pref, suf)', cols([
            code(K.PS_F, { size: 'sm', hl: [6, 7, 8, 9] }),
            stack([
                P(`Sufiks odwracamy, schodzimy po obu drzewach i szukamy największego wspólnego indeksu dwoma wskaźnikami.`),
                P(`Pętla kończy się, gdy jedna z list się wyczerpie — wtedy wspólnego indeksu nie ma i zwracamy ${c('-1')}.`),
            ]),
        ], { t: '1.45fr 1fr', align: 'center' }));

        // ================================================================ 06
        sec('06');
        slide('Ściąga: prefiks i sufiks', table(['Pojęcie', 'Co to znaczy'], [
            ['zadanie', 'największy indeks słowa z prefiksem pref i sufiksem suf (albo −1)'],
            ['dwa drzewa', 'Trie prefiksów (słowa) i Trie sufiksów (słowa od tyłu)'],
            [c('indeksy'), 'lista numerów słów przechodzących przez węzeł — rosnąco'],
            ['zapytanie', 'zejdź po pref i po odwróconym suf → dwie listy'],
            ['dwa wskaźniki', 'od końca list: równe → wynik, większy wskaźnik w dół'],
            ['złożoność', 'budowa O(suma długości), zapytanie O(|pref| + |suf| + długości list)'],
        ], { widths: ['24%', '76%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 8,
                temat: 'prefiks i sufiks naraz',
                secs: SECS,
                cover: {
                    h1: 'Prefiks i sufiks<br>naraz',
                    sub: 'Największy indeks słowa, które zaczyna się od pref i kończy na suf. Dwa drzewa Trie z listami indeksów w węzłach i dwa wskaźniki.',
                    deco: R.deco(['ab', 'ac', 'bc', 'cc'], { indeksy: true, pfs: 11, dol: 16, dy: 46 }),
                },
                end: {
                    h1: 'Dwie listy,<br>dwa wskaźniki',
                    sub: 'Węzły pamiętają, które słowa przez nie przechodzą, a posortowane listy łączymy od końca. W części 9 zaczynamy Trie binarne — zamiast liter będą bity liczb.',
                    deco: R.deco(['ab', 'ac', 'bc', 'cc'], { indeksy: true, pfs: 11, dol: 16, dy: 46, sciezka: 'bc' }),
                },
            }),
        };
    },
};
