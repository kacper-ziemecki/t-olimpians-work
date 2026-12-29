module.exports = {
    id: 'ikoi-death-note',
    szkopul: '0dea',
    zrodlo: 'IKOI 2026/2027',
    title: 'Death Note',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '256 MB',
    statement: [
        'Dwa notatniki zawierają po jednym długim napisie: A i B. Trzeba odpowiedzieć na q pytań. Każde wskazuje fragment napisu A od pozycji l1 do r1 oraz fragment napisu B od pozycji l2 do r2.',
        'Jeśli oba fragmenty są takie same, odpowiedzią jest słowo Hai. W przeciwnym razie odpowiedzią jest miejsce pierwszej różnicy, liczone wewnątrz fragmentów od 0: ile początkowych znaków obu fragmentów się zgadza, zanim pojawi się różnica. Gdy krótszy fragment jest początkiem dłuższego, różnica jest zaraz za jego końcem, więc odpowiedzią jest jego długość.',
    ],
    input_format: [
        'W pierwszym wierszu jest napis A, a w drugim napis B. Oba składają się z małych liter alfabetu angielskiego.',
        'W trzecim wierszu jest liczba q — liczba pytań.',
        'W każdym z kolejnych q wierszy są cztery liczby l1, r1, l2, r2. Pozycje w napisach liczymy od 1, a fragmenty zawierają oba końce.',
    ],
    output_format: ['Wypisz q wierszy z odpowiedziami na kolejne pytania: słowo Hai albo liczbę.'],
    constraints: ['1 ≤ |A|, |B| ≤ 100 000', '0 ≤ q < 200 000', '1 ≤ l1 ≤ r1 ≤ |A|', '1 ≤ l2 ≤ r2 ≤ |B|'],
    examples: [
        { input: 'programista\ngramofon\n4\n4 7 1 4\n4 8 1 5\n1 3 5 7\n4 7 1 6', note: 'Porównujemy kolejno: gram i gram — takie same; grami i gramo — zgadzają się 4 znaki; pro i ofo — różnią się już na początku; gram i gramof — pierwszy fragment jest początkiem drugiego i ma długość 4.' },
    ],
    hint: 'Hasze prefiksów pozwalają porównać dwa fragmenty równej długości w czasie stałym. Długość wspólnego początku znajdziesz wyszukiwaniem binarnym.',
    testy: ['a\na\n2\n1 1 1 1\n1 1 1 1', 'ab\nba\n4\n1 2 1 2\n1 1 2 2\n2 2 1 1\n1 1 1 1', ['los', 30, 30, 60, 'ab'], ['los', 2000, 1500, 1000, 'ab'], ['podobne', 3000, 1500, 20], ['podobne', 100000, 4000, 12], ['litera', 100000, 4000], ['okres', 100000, 4000, 37], ['los', 100000, 90000, 4000, 'abc']],
    stres: (r) => {
        const n = r.int(1, 9), m = r.int(1, 9), alf = r.z(['a', 'ab', 'ab', 'abc']), q = r.int(1, 8), w = [r.slowo(n, alf), r.slowo(m, alf), q];
        for (let i = 0; i < q; i++) { const a = r.int(1, n), b = r.int(1, m); w.push([a, r.int(a, n), b, r.int(b, m)].join(' ')); }
        return w.join('\n');
    },
    brut: (we) => {
        const t = we.split(/\s+/), out = [];
        for (let i = 3; i + 3 < t.length; i += 4) {
            const x = t[0].slice(t[i] - 1, +t[i + 1]), y = t[1].slice(t[i + 2] - 1, +t[i + 3]);
            let k = 0;
            while (k < x.length && k < y.length && x[k] === y[k]) k++;
            out.push(x === y ? 'Hai' : k);
        }
        return out.join('\n');
    },
};
