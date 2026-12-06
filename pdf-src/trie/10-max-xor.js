/*
 * Trie — część 10: maksymalny XOR dwóch liczb (LeetCode 421) — Trie binarne i zachłanny wybór przeciwnego bitu
 * od najstarszego. Warianty: XOR podtablicy (prefiksowe XOR-y) i zapytania z ograniczeniem m (offline).
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

module.exports = {
    nr: 10,
    plik: 'prezentacja-trie-10-max-xor',
    tytul: 'Maksymalny XOR dwóch liczb',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, center, note, warn, good, steps, table, big, arr, card, cards } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const B = 5;
        const A = [3, 10, 5, 25, 2, 8];
        const bin = (x, n = B) => x.toString(2).padStart(n, '0');
        const zachlannie = (x) => {
            let v = R.zbuduj(A.map((y) => bin(y)));
            let path = '', wynik = 0;
            const kroki = [];
            for (let i = B - 1; i >= 0; i--) {
                const b = (x >> i) & 1, chce = b ^ 1, jest = v.ch.has(String(chce));
                const idzie = jest ? chce : b;
                v = v.ch.get(String(idzie));
                path += idzie;
                if (jest) wynik |= 1 << i;
                kroki.push({ i, b, chce, jest, idzie, w: jest ? 1 : 0 });
            }
            return { path, y: parseInt(path, 2), wynik, kroki };
        };
        const X = 5;
        const Z = zachlannie(X);
        const najlepszy = Math.max(...A.map((x) => zachlannie(x).wynik));
        const brute = Math.max(...A.flatMap((x) => A.map((y) => x ^ y)));
        if (Z.y !== 25 || Z.wynik !== 28 || najlepszy !== brute || brute !== 28) throw new Error('przykład max XOR');
        const SECS = [
            ['01', 'Zadanie'],
            ['02', 'Myślimy bitami'],
            ['03', 'Najlepsza para dla x'],
            ['04', 'Algorytm i kod'],
            ['05', 'Warianty'],
            ['06', 'Podsumowanie'],
        ];
        const drzewo = (o = {}) => R.trieBin(A, B, Object.assign({ zwarty: true, slot: 52, dy: 54 }, o));
        const bitRow = (x, o = {}) => R.bity(x, B, Object.assign({ name: `${x} =`, size: '' }, o));

        // ================================================================ 01
        sec('01');
        slide('Maksymalny XOR dwóch liczb', cols([
            stack([
                P(`Dana jest tablica ${c('N')} liczb nieujemnych. Znajdź największą wartość ${c('a[i] ^ a[j]')} (XOR dwóch liczb z tablicy).`),
                note('LeetCode 421: <b>leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array</b>. N do 2 · 10⁵, liczby mniejsze niż 2³¹.'),
            ]),
            stack([
                q('a = [ ', A.map((x) => `<span class="tl">${x}</span>`).join(', '), ' ]'),
                q('wynik = ', ['28', 'tl'], ' <span class="mu">(5 ^ 25)</span>'),
            ], { gap: 10 }),
        ], { t: '1.15fr 1fr', align: 'center' }));

        slide('XOR — przypomnienie', cols([
            table(['A', 'B', 'A ^ B'], [['0', '0', '0'], ['0', '1', '<b>1</b>'], ['1', '0', '<b>1</b>'], ['1', '1', '0']], { cls: 'mid ctr mono' }),
            stack([
                P('XOR daje <b>1 tam, gdzie bity są różne</b>, a 0 tam, gdzie są takie same.'),
                bitRow(5),
                bitRow(25),
                bitRow(5 ^ 25, { name: '5^25 =' }),
            ], { gap: 12 }),
        ], { t: '0.7fr 1.3fr', align: 'center' }));

        // ================================================================ 02
        sec('02');
        slide('Siłowo się nie da', cols([
            stack([
                P('Sprawdzenie wszystkich par to O(N²). Przy N = 2 · 10⁵ to około <b>2 · 10¹⁰</b> par — zdecydowanie za wolno.'),
                warn('Brute force odpada. Gdy w zadaniu jest XOR, myślimy <b>bitami</b>.'),
            ]),
            stack([
                P('Na 5 bitach najlepszy możliwy wynik to:'),
                big('11111₂ = 31'),
                P(`Dla ustalonego ${c('x')} idealny partner ma <b>wszystkie bity przeciwne</b>. Dla 5 = ${c('00101')} byłby to ${c('11010')} = 26 — ale takiej liczby w tablicy nie ma.`),
            ]),
        ], { t: '1fr 1fr', align: 'center' }));

        slide('Starszy bit wygrywa', stack([
            P(`Skoro idealnego partnera nie ma, szukamy <b>najlepszego możliwego</b>. Pamiętamy z części 9: 1 na bicie i jest warte więcej niż wszystkie młodsze bity razem.`),
            steps([
                'Najpierw chcemy 1 na <b>najstarszym</b> bicie XOR-a — czyli partnera z przeciwnym najstarszym bitem.',
                'Spośród takich partnerów chcemy 1 na następnym bicie — i tak dalej, aż do bitu 0.',
                'To dokładnie spacer po Trie binarnym od korzenia: na każdym poziomie wybieramy dziecko z <b>przeciwnym bitem</b>, jeśli istnieje.',
            ], 'big'),
        ], { gap: 16 }));

        // ================================================================ 03
        sec('03');
        slide(`Przykład: najlepszy partner dla ${X}`, cols([
            stack([
                drzewo({ sciezka: Z.y, hit: Z.y, zoom: 1.05 }),
                q(`${X} ^ ${Z.y} = `, [String(Z.wynik), 'tl']),
            ], { gap: 8 }),
            R.tabela(['bit', `bit ${X}`, 'chcemy', 'jest?', 'idziemy', 'XOR'], Z.kroki.map((k) => [
                String(k.i), String(k.b), String(k.chce), k.jest ? '<span class="wynik tak">tak</span>' : '<span class="wynik nie">nie</span>', String(k.idzie), `<b>${k.w}</b>`,
            ]), { cls: 'mono mid ctr', wiersz: (r) => (Z.kroki[r].jest ? 'hl' : '') }),
        ], { t: '0.85fr 1.15fr', gap: 34, align: 'center' }));

        slide('Dlaczego zachłannie działa?', cols([
            stack([
                P(`Gdy na bicie i możemy dostać 1, bierzemy je od razu. Każdy partner, który daje na tym bicie 0, jest gorszy — nawet gdyby na wszystkich młodszych bitach dał same jedynki:`),
                big('2ⁱ > 2ⁱ − 1'),
                P('A gdy przeciwnego bitu nie ma, nie mamy wyboru: idziemy w jedyne dziecko, które istnieje.'),
            ]),
            stack([
                good('Każda liczba ma pełną ścieżkę BITY bitów, więc z każdego węzła na tej drodze wychodzi co najmniej jedno dziecko — spacer zawsze dochodzi do liścia.'),
                note('Liść, w którym kończymy, to najlepszy partner y. Ale nawet go nie potrzebujemy — wynik x ^ y składamy bit po bicie w trakcie spaceru.'),
            ]),
        ], { t: '1.1fr 1fr', align: 'center' }));

        // ================================================================ 04
        sec('04');
        slide('Algorytm', cols([
            steps([
                '<b>Faza 1:</b> wstaw wszystkie liczby do Trie binarnego — O(N · 30).',
                '<b>Faza 2:</b> dla każdej liczby x znajdź zachłannie najlepszy XOR — O(30) na liczbę.',
                'Odpowiedź to największy z tych XOR-ów. Razem <b>O(N · 30)</b>.',
            ], 'big'),
            stack([
                note('x może trafić na samą siebie (x ^ x = 0) — to nie przeszkadza, bo szukamy maksimum, a 0 nigdy nie jest lepsze od prawdziwej pary.'),
                good('Zamiast 2 · 10¹⁰ par — około 6 · 10⁶ kroków.'),
            ]),
        ], { t: '1.2fr 1fr', align: 'center' }));

        slide('Kod: Trie bez pola koniec', cols([
            code(K.XOR_DODAJ, { size: 'sm', hl: [1, 4] }),
            stack([
                P(`${c('BITY = 31')}, bo liczby są mniejsze niż 2³¹.`),
                P(`Pole ${c('koniec')} nie jest potrzebne: każda liczba ma ścieżkę długości dokładnie BITY, więc koniec jest zawsze na dole.`),
                P(`Korzeń przekazujemy jako parametr — na LeetCode nie trzymamy drzewa w zmiennej globalnej.`),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        slide('Kod: najlepszyXor', cols([
            code(K.XOR_NAJLEPSZY, { size: 'sm', hl: [6, 7, 8, 9] }),
            stack([
                P(`${c('chce = b ^ 1')} to przeciwny bit. Jeśli takie dziecko istnieje, idziemy tam i zapalamy bit i wyniku: ${c('wynik |= (1 << i)')}.`),
                P(`W przeciwnym razie idziemy w dziecko ${c('b')} — bit wyniku zostaje 0.`),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        slide('Kod: rozwiązanie', cols([
            code(K.XOR_SOL, { size: 'sm', hl: [5, 6, 8, 9] }),
            stack([
                P('Dwie fazy: najpierw całe drzewo, potem zapytania o najlepszego partnera.'),
                note('Można też robić to w jednej pętli: najpierw zapytanie dla x, potem wstawienie x. Każda para i tak zostanie sprawdzona — przez późniejszą z dwóch liczb.'),
            ]),
        ], { t: '1.35fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        const AP = [1, 2, 3, 4];
        const PF = [0];
        AP.forEach((x) => PF.push(PF[PF.length - 1] ^ x));
        let bestSub = 0;
        for (let l = 0; l < AP.length; l++) { let s = 0; for (let r = l; r < AP.length; r++) { s ^= AP[r]; bestSub = Math.max(bestSub, s); } }
        slide('Wariant: największy XOR podtablicy', cols([
            stack([
                P(`XOR-y prefiksowe: ${c('P[0] = 0')}, ${c('P[i + 1] = P[i] ^ a[i]')}. Wtedy XOR podtablicy to:`),
                q('a[l] ^ … ^ a[r] = ', ['P[r + 1] ^ P[l]', 'tl']),
                P('Szukamy więc największego XOR-a <b>dwóch liczb z tablicy P</b> — to zadanie, które już umiemy!'),
                center(arr(AP.map(String), { name: 'a', size: 'sm' })),
                center(arr(PF.map(String), { name: 'P', size: 'sm' })),
                q('wynik = ', [String(bestSub), 'tl'], ` <span class="mu">(P[2] ^ P[4] = 3 ^ 4: podtablica [3, 4])</span>`),
            ], { gap: 10 }),
            code(K.XOR_PODTABLICA, { size: 'sm', hl: [3, 6, 7, 8] }),
        ], { t: '1fr 1.05fr', align: 'center' }));

        slide('Wariant: zapytania z ograniczeniem', cols([
            stack([
                P(`Zapytanie ${c('(x, m)')}: największy ${c('x ^ a[j]')} wśród liczb ${c('a[j] ≤ m')} (albo −1).`),
                P('Sztuczka <b>offline</b>: sortujemy liczby i zapytania rosnąco po m. Idąc po zapytaniach, dokładamy do Trie liczby ≤ m — każdą tylko raz.'),
                R.tabela(['x', 'm', 'liczby ≤ m', 'wynik'], [
                    ['3', '1', '0, 1', '3'],
                    ['1', '3', '0, 1, 2, 3', '3'],
                    ['5', '6', '0, 1, 2, 3, 4', '7'],
                ], { cls: 'mono mid ctr' }),
                `<div class="mini">a = [0, 1, 2, 3, 4] — przykład z LeetCode 1707.</div>`,
            ], { gap: 10 }),
            code(K.XOR_ZAPYTANIA, { size: 'xs', hl: [9, 10, 11] }),
        ], { t: '1fr 1.05fr', align: 'center' }));

        // ================================================================ 06
        sec('06');
        slide('Ściąga: maksymalny XOR', table(['Pojęcie', 'Co to znaczy'], [
            ['XOR', '1 tam, gdzie bity są różne'],
            ['idealny partner x', 'wszystkie bity przeciwne do x'],
            ['zachłannie', 'od najstarszego bitu: przeciwny bit, jeśli jest — wtedy bit wyniku = 1'],
            ['algorytm', 'wstaw wszystko, potem najlepszyXor dla każdej liczby — O(N · 30)'],
            ['XOR podtablicy', 'P[r + 1] ^ P[l] — max XOR dwóch prefiksów (P[0] = 0)'],
            ['ograniczenie a[j] ≤ m', 'offline: sortuj liczby i zapytania po m, dokładaj liczby do Trie'],
        ], { widths: ['28%', '72%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 10,
                temat: 'maksymalny XOR dwóch liczb',
                secs: SECS,
                cover: {
                    h1: 'Maksymalny XOR<br>dwóch liczb',
                    sub: 'Największy XOR pary liczb w O(N · 30) zamiast O(N²): Trie binarne i spacer, który na każdym bicie wybiera przeciwny bit.',
                    deco: R.decoBin([2, 5, 7], 3, { sciezka: 5 }),
                },
                end: {
                    h1: 'Przeciwny bit,<br>jeśli tylko jest',
                    sub: 'Zachłanny spacer od najstarszego bitu daje najlepszego partnera dla każdej liczby. W części 11 zobaczysz zadanie, które wygląda na Trie — a wcale nim nie jest.',
                    deco: R.decoBin([2, 5, 7], 3, { sciezka: 2, hit: 5 }),
                },
            }),
        };
    },
};
