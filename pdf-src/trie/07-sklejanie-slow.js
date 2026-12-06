/*
 * Trie — część 7: czy napis X jest słowem albo sklejeniem dwóch słów ze słownika?
 * Trie prefiksów (słowa normalnie) + Trie sufiksów (słowa od tyłu), tablice pref[] i suf[].
 */
const K = require('./kod');
const { meta, q } = require('./wspolne');

function prefSuf(slowa, X) {
    const s = new Set(slowa);
    const m = X.length;
    const pref = [...X].map((_, i) => s.has(X.slice(0, i + 1)));
    const suf = [...X].map((_, j) => s.has(X.slice(j)));
    let k = -2;
    if (pref[m - 1]) k = -1;
    else for (let i = 0; i + 1 < m; i++) if (pref[i] && suf[i + 1]) { k = i; break; }
    return { pref, suf, k, tak: k !== -2 };
}

module.exports = {
    nr: 7,
    plik: 'prezentacja-trie-07-sklejanie-slow',
    tytul: 'Sklejanie dwóch słów',
    zbuduj(L, R) {
        const { code, c, P, stack, cols, center, note, warn, good, steps, table, arr } = L;
        const D = L.deck();
        const { sec, slide } = D;
        const SLOWA = ['abac', 'aba', 'abacd', 'afgh', 'aafgh'];
        const ODWR = SLOWA.map((w) => [...w].reverse().join(''));
        const X = 'abacdaafgh';
        const PS = prefSuf(SLOWA, X);
        const ZAP = ['abac', X, 'ab', 'cba'];
        const ODP = ZAP.map((z) => prefSuf(SLOWA, z));
        if (PS.k !== 4 || !ODP[0].tak || !ODP[1].tak || ODP[2].tak || ODP[3].tak) throw new Error('przykład sklejania');
        const L1 = X.slice(0, PS.k + 1), L2 = X.slice(PS.k + 1);
        const SECS = [
            ['01', 'Zadanie'],
            ['02', 'Prefiks to nie wszystko'],
            ['03', 'Trie od tyłu'],
            ['04', 'Tablice pref i suf'],
            ['05', 'Kod'],
            ['06', 'Podsumowanie'],
        ];
        const slowaBox = q('słowa = [ ', SLOWA.map((w) => `<span class="tl">"${w}"</span>`).join(', '), ' ]');
        const TF = (b, ramka) => `<span class="wynik ${b ? 'tak' : 'nie'}${ramka ? ' ramka' : ''}">${b ? 'T' : 'F'}</span>`;

        // ================================================================ 01
        sec('01');
        slide('Czy X da się skleić ze słów?', stack([
            P(`Mamy ${c('N')} słów i ${c('Q')} zapytań. Każde zapytanie to napis ${c('X')}. Odpowiedz <b>TAK</b>, jeśli X jest jednym ze słów albo <b>sklejeniem dwóch słów</b> (to samo słowo może wystąpić dwa razy), a w przeciwnym razie <b>NIE</b>.`),
            slowaBox,
            R.tabela(['zapytanie X', 'odpowiedź', 'dlaczego'], [
                [ZAP[0], '<span class="wynik tak">TAK</span>', 'samo „abac” jest słowem'],
                [ZAP[1], '<span class="wynik tak">TAK</span>', `„${L1}” + „${L2}”`],
                [ZAP[2], '<span class="wynik nie">NIE</span>', 'ani „ab”, ani „a” + „b” — takich słów nie ma'],
                [ZAP[3], '<span class="wynik nie">NIE</span>', 'żadne słowo nie zaczyna się od „c”'],
            ], { cls: 'mid', widths: ['30%', '16%', '54%'] }),
        ], { gap: 14 }));

        // ================================================================ 02
        sec('02');
        slide('Prefiks sprawdzi Trie… a reszta?', cols([
            stack([
                P(`Trie ze słów w jednym spacerze po X mówi, które <b>prefiksy</b> X są słowami: idziemy ${c('a → b → a → c → d')} i notujemy węzły z końcem słowa.`),
                P('Ale po każdym takim prefiksie <b>reszta</b> X też musi być słowem. Sprawdzanie reszty osobno od każdego miejsca to O(|X|²) na zapytanie.'),
                warn('Potrzebujemy równie szybkiego sposobu na „reszty”.'),
            ]),
            stack([
                R.trie(SLOWA, { sciezka: L1, hit: ['aba', 'abac', 'abacd'], slot: 70, dy: 52, zoom: 1.15 }),
                R.legenda([['on', `ścieżka „${L1}”`], ['hit', 'prefiks X, który jest słowem']]),
            ], { gap: 8 }),
        ], { t: '1.1fr 1fr', align: 'center' }));

        // ================================================================ 03
        sec('03');
        slide('Reszta to sufiks', stack([
            P(`Kawałek X od pewnego miejsca do samego końca to <b>sufiks</b>. Dla ${c(X)} szukamy podziału na prefiks i sufiks:`),
            center(arr([...X], { name: 'X', hi: [...Array(PS.k + 1).keys()], size: '', spans: [[0, PS.k + 1, `prefiks „${L1}”`, ''], [PS.k + 1, X.length - PS.k - 1, `sufiks „${L2}”`, 'or']] })),
            P(`Sztuczka: sufiks czytany <b>od tyłu</b> to prefiks odwróconego napisu. „${L2}” od tyłu to „${[...L2].reverse().join('')}”. Wstawmy więc do drugiego Trie wszystkie słowa <b>odwrócone</b> — wtedy sufiksy X sprawdzimy spacerem od końca X.`),
        ], { gap: 16 }));

        slide('Dwa drzewa', cols([
            stack([
                `<div class="trie-cap">TRIE PREFIKSÓW — SŁOWA</div>`,
                R.trie(SLOWA, { slot: 64, dy: 50, zoom: 1.05 }),
                `<div class="mini" style="text-align:center">${SLOWA.join(', ')}</div>`,
            ], { gap: 8 }),
            stack([
                `<div class="trie-cap">TRIE SUFIKSÓW — SŁOWA OD TYŁU</div>`,
                R.trie(ODWR, { slot: 64, dy: 50, zoom: 1.05 }),
                `<div class="mini" style="text-align:center">${ODWR.join(', ')}</div>`,
            ], { gap: 8 }),
        ], { t: '1fr 1fr', gap: 30, align: 'start' }));

        // ================================================================ 04
        sec('04');
        const idx = [...X].map((_, i) => String(i));
        slide('Tablice pref i suf', stack([
            R.tabela(['i', ...idx], [
                ['X', ...[...X].map((ch) => `<b>${ch}</b>`)],
                ['pref', ...PS.pref.map((b, i) => TF(b, i === PS.k))],
                ['suf', ...PS.suf.map((b, j) => TF(b, j === PS.k + 1))],
            ], { cls: 'mono mid ctr' }),
            steps([
                `${c('pref[i]')} — czy ${c('X[0..i]')} jest słowem? Spacer po Trie prefiksów <b>od lewej</b>.`,
                `${c('suf[j]')} — czy ${c('X[j..m−1]')} jest słowem? Spacer po Trie sufiksów <b>od prawej</b>.`,
                `Szukamy ${c('k')}, dla którego ${c('pref[k]')} i ${c('suf[k + 1]')}. Tu k = ${PS.k}: „${L1}” + „${L2}”.`,
            ], 'tight'),
        ], { gap: 16 }));

        slide('Zapytanie krok po kroku', cols([
            steps([
                'Spacer po Trie prefiksów od X[0] w prawo: zapisujemy pref[i] = true w węzłach z końcem słowa. Brak krawędzi → przerywamy.',
                'Spacer po Trie sufiksów od X[m−1] w lewo: tak samo zapisujemy suf[j].',
                'pref[m−1] = true → X samo jest słowem → TAK.',
                'Jest k z pref[k] i suf[k+1] → TAK. W przeciwnym razie NIE.',
            ], 'tight'),
            stack([
                good('Dwa spacery i jedna pętla: <b>O(|X|)</b> na zapytanie.'),
                note('Budowa obu drzew: O(suma długości słów) — każde słowo wstawiamy dwa razy (normalnie i od tyłu).'),
            ]),
        ], { t: '1.25fr 1fr', align: 'center' }));

        // ================================================================ 05
        sec('05');
        slide('Kod: dwa drzewa', cols([
            code(K.SKLEJ_TRIE, { size: 'sm', hl: [8, 9] }),
            stack([
                P(`Dwa osobne korzenie: ${c('korzenPref')} dla słów i ${c('korzenSuf')} dla słów od tyłu.`),
                P(`Jedna funkcja ${c('dodaj')} obsługuje oba drzewa — dostaje korzeń jako parametr.`),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        slide('Kod: zapytanie', cols([
            code(K.SKLEJ_ZAPYTANIE, { size: 'xs', hl: [8, 14, 16, 18] }),
            stack([
                P(`Pierwsza pętla wypełnia ${c('pref')}, druga — idąc od końca — ${c('suf')}.`),
                P(`Na końcu sprawdzamy: samo słowo albo podział ${c('k')} | ${c('k + 1')}.`),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        slide('Kod: main', cols([
            code(K.SKLEJ_MAIN, { size: 'sm', hl: [8, 9] }),
            stack([
                P(`${c('reverse(s.begin(), s.end())')} odwraca napis w miejscu. To samo słowo trafia do obu drzew.`),
                note('Gdyby jedno słowo mogło być użyte tylko raz, trzeba by jeszcze sprawdzić przypadek „to samo słowo dwa razy” (np. licznikiem ileKonczy).'),
            ]),
        ], { t: '1.4fr 1fr', align: 'center' }));

        // ================================================================ 06
        sec('06');
        slide('Ściąga: sklejanie słów', table(['Pojęcie', 'Co to znaczy'], [
            ['sufiks', 'kawałek napisu od pewnego miejsca do końca'],
            ['Trie sufiksów', 'Trie ze słów odwróconych; sufiks X = prefiks odwróconego X'],
            [c('pref[i]'), 'czy X[0..i] jest słowem — spacer od lewej po Trie prefiksów'],
            [c('suf[j]'), 'czy X[j..m−1] jest słowem — spacer od prawej po Trie sufiksów'],
            ['odpowiedź', 'pref[m−1] albo pref[k] i suf[k+1] dla jakiegoś k'],
            ['złożoność', 'budowa O(suma długości), zapytanie O(|X|)'],
        ], { widths: ['26%', '74%'], cls: 'mid' }));

        return {
            D,
            meta: meta({
                nr: 7,
                temat: 'sklejanie dwóch słów',
                secs: SECS,
                cover: {
                    h1: 'Sklejanie<br>dwóch słów',
                    sub: 'Czy napis X jest słowem albo sklejeniem dwóch słów ze słownika? Prefiksy sprawdza zwykłe Trie, a sufiksy — Trie ze słów zapisanych od tyłu.',
                    deco: R.deco(['aba', 'abc', 'afg', 'ba']),
                },
                end: {
                    h1: 'Sufiks od tyłu<br>= prefiks',
                    sub: 'Dwa drzewa — ze słów i ze słów odwróconych — dają tablice pref i suf w O(|X|). W części 8 połączymy prefiks i sufiks w jednym zapytaniu i znajdziemy największy indeks słowa.',
                    deco: R.deco(['aba', 'abc', 'afg', 'ba'], { sciezka: 'aba', hit: 'aba' }),
                },
            }),
        };
    },
};
