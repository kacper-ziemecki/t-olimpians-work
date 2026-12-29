module.exports = {
    id: 'ikoi-wirusy',
    szkopul: '3wir',
    zrodlo: 'IKOI 2026/2027 · OI',
    title: 'Wirusy',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'Program antywirusowy ma listę n podejrzanych kodów złożonych z zer i jedynek. Ciąg zer i jedynek uznaje za bezpieczny, jeśli żaden kod z listy nie występuje w nim jako kolejne znaki.',
        'Sprawdź, czy istnieje nieskończenie długi bezpieczny ciąg.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n — liczba kodów.', 'W każdym z kolejnych n wierszy jest jeden kod: niepusty napis ze znaków 0 i 1.'],
    output_format: ['Wypisz TAK, jeśli istnieje nieskończony bezpieczny ciąg, albo NIE w przeciwnym razie.'],
    constraints: ['n ≥ 1', 'łączna długość kodów nie przekracza 30 000'],
    examples: [
        { input: '3\n00\n111\n1010', note: 'Bezpieczny jest na przykład ciąg 110110110… powtarzany bez końca: nie ma w nim dwóch zer obok siebie, trzech jedynek obok siebie ani fragmentu 1010.' },
        { input: '3\n00\n11\n0101', note: 'Bez 00 i 11 zera i jedynki muszą iść na przemian, ale wtedy po kilku znakach pojawia się 0101.' },
    ],
    hint: 'Zbuduj automat Aho-Corasick i potraktuj go jak graf. Jak wygląda w nim nieskończony spacer, który nigdy nie trafia na kod z listy?',
    testy: ['1\n0', '2\n0\n1', '2\n01\n10', '4\n0\n0\n11\n111', '3\n10\n010\n0000', ['bez', 5, '', 0], ['bez', 6, '001', 0], ['bez', 11, '', 0], ['bez', 11, '', 1], ['bez', 11, '00101', 0], ['bez', 11, '0010111', 0], ['blok', 29999], ['przemian', 29990], ['los', 2500, 9, 13], ['los', 100, 250, 300]],
    stres: (r) => { const n = r.int(1, 9), t = []; for (let i = 0; i < n; i++) t.push(r.slowo(r.int(r.int(1, 2), 4), '01')); return `${n}\n${t.join('\n')}`; },
    // przedłużamy wszystkie bezpieczne ciągi, pamiętając ostatnie znaki; dłużej niż liczba stanów znaczy: w nieskończoność
    brutMax: 60,
    brut: (we) => {
        const k = we.split(/\s+/).slice(1), M = Math.max(...k.map((x) => x.length));
        let s = new Set(['']);
        for (let i = 0; i < 2 ** M + M + 2 && s.size; i++) {
            const t = new Set();
            for (const x of s) for (const c of '01') if (!k.some((y) => (x + c).endsWith(y))) t.add((x + c).slice(-M));
            s = t;
        }
        return s.size ? 'TAK' : 'NIE';
    },
};
