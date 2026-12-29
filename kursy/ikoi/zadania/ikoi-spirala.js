module.exports = {
    id: 'ikoi-spirala',
    szkopul: '1spi',
    zrodlo: 'XIX OIJ, etap III',
    title: 'Spirala',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'Rysujemy linię łamaną po kratkach: pierwszy odcinek w górę, drugi w prawo, trzeci w dół, czwarty w lewo, piąty znowu w górę i tak dalej. Każdy odcinek zaczyna się tam, gdzie skończył się poprzedni. Znamy długości kolejnych odcinków.',
        'Dwa sąsiednie odcinki stykają się końcami i to jest w porządku. Rysunek jest zepsuty, jeśli gdziekolwiek indziej linia przecina samą siebie albo jej dotyka — choćby w jednym punkcie.',
        'Dla każdej z Q takich linii sprawdź, czy rysunek jest zepsuty.',
    ],
    input_format: [
        'W pierwszym wierszu jest liczba całkowita Q — liczba linii do sprawdzenia. Dalej następuje Q opisów, każdy w dwóch wierszach.',
        'W pierwszym wierszu opisu jest liczba N — liczba odcinków.',
        'W drugim wierszu opisu jest N liczb całkowitych L₁, L₂, …, L_N — długości kolejnych odcinków.',
    ],
    output_format: ['Wypisz Q wierszy. W i-tym z nich wypisz TAK, jeśli i-ta linia przecina się lub styka sama ze sobą, albo NIE w przeciwnym razie.'],
    constraints: ['1 ≤ Q ≤ 15', '4 ≤ N ≤ 100 000', '1 ≤ Lᵢ ≤ 1 000 000 000'],
    examples: [
        { input: '4\n5\n2 3 4 5 6\n4\n3 3 3 3\n6\n6 6 5 4 3 2\n4\n4 3 2 5', note: 'Pierwsza linia cały czas się rozwija. Druga jest kwadratem: koniec czwartego odcinka dotyka początku pierwszego. Trzecia zwija się do środka i nigdzie siebie nie dotyka. W czwartej ostatni odcinek przecina pierwszy.' },
    ],
    hint: 'Linia najpierw się rozwija, a potem zwija. Sprawdź na rysunkach, w które z poprzednich odcinków może w ogóle trafić nowy odcinek — jest ich tylko kilka.',
    testy: ['3\n4\n1 1 2 1\n4\n1 1 2 2\n5\n5 1 1 1 1', ['los', 15, 6, 4], ['los', 15, 12, 6], ['mieszane', 15, 40, 9], ['mieszane', 15, 300, 1000], ['mieszane', 15, 5000, 20000], ['mieszane', 4, 100000, 9000], ['mieszane', 4, 100000, 9000], ['rosnace', 5, 100000, 9000], ['mieszane', 15, 40000, 3000]],
    stres: (r, i) => {
        const q = r.int(1, 6), t = [q], m = r.int(2, 9);
        for (let j = 0; j < q; j++) { const n = r.int(4, 10); t.push(n, i % 2 ? r.liczby(n, 1, m).join(' ') : r.liczby(n, 1, m).map((x, k) => x + (k < n / 2 ? k : n - k)).join(' ')); }
        return t.join('\n');
    },
    // każda para niesąsiednich odcinków
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), out = [];
        let p = 1;
        for (let j = 0; j < t[0]; j++) {
            const n = t[p++];
            let x = 0, y = 0;
            const o = [];
            for (let i = 0; i < n; i++) {
                const d = t[p++], x2 = x + [0, d, 0, -d][i % 4], y2 = y + [d, 0, -d, 0][i % 4];
                o.push([Math.min(x, x2), Math.max(x, x2), Math.min(y, y2), Math.max(y, y2)]);
                x = x2; y = y2;
            }
            let zla = false;
            for (let a = 0; a < n; a++) for (let b = a + 2; b < n; b++) if (o[a][0] <= o[b][1] && o[b][0] <= o[a][1] && o[a][2] <= o[b][3] && o[b][2] <= o[a][3]) zla = true;
            out.push(zla ? 'TAK' : 'NIE');
        }
        return out.join('\n');
    },
};
