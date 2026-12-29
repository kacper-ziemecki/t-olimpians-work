module.exports = {
    id: 'ikoi-drzewo-genealogiczne',
    szkopul: '2drz',
    zrodlo: 'IKOI 2026/2027 · XXXII OI',
    title: 'Drzewo genealogiczne',
    level: 'srednie',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'W rodzinie Bajtazara nazwisko dziecka powstaje ze sklejenia nazwisk obojga rodziców, a rodzice sami wybierają, które z nich będzie pierwsze. Dziecko rodziców o nazwiskach u i w nazywa się więc uw albo wu.',
        'Przed n pokoleniami żyło 2^n przodków, a nazwisko każdego z nich było jedną literą. Przodkowie są ponumerowani od 1 do 2^n. Pary tworzyli przodek 1 z przodkiem 2, przodek 3 z przodkiem 4 i tak dalej, a każda para miała jedno dziecko. Dzieci numerujemy w kolejności par rodziców i tak samo łączymy je w pary w następnym pokoleniu. Po n pokoleniach został jeden potomek — Bajtazar — z nazwiskiem długości 2^n.',
        'Bajtazar ma zapisane nazwiska przodków i swoje nazwisko, ale oba zapisy ciągle poprawia. Na początku i po każdej z q poprawek odpowiedz, czy przy obecnych zapisach przodkowie mogli tak wybierać kolejność, żeby Bajtazar nazywał się dokładnie tak, jak jest zapisane.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: liczba pokoleń i liczba poprawek.',
        'W drugim wierszu jest nazwisko Bajtazara: 2^n małych liter alfabetu angielskiego.',
        'W trzecim wierszu jest 2^n małych liter: i-ta z nich to nazwisko przodka numer i.',
        'W każdym z kolejnych q wierszy jest opis poprawki t k b: dwie liczby i litera. Dla t = 1 k-ta litera nazwiska Bajtazara zmienia się na b. Dla t = 2 nazwisko przodka numer k zmienia się na b. Poprawki się kumulują.',
    ],
    output_format: ['Wypisz q + 1 wierszy: odpowiedź przed poprawkami i po każdej z nich. Odpowiedź to TAK, jeśli takie nazwisko mogło powstać, albo NIE w przeciwnym razie.'],
    constraints: ['1 ≤ n ≤ 20', '0 ≤ q ≤ 1 000 000', '1 ≤ t ≤ 2', '1 ≤ k ≤ 2^n'],
    examples: [
        { input: '2 3\nabcd\ndcab\n1 1 c\n2 3 c\n2 1 b', note: 'Na początku rodzice Bajtazara mogli się nazywać cd i ab, a z ich nazwisk powstaje abcd. Po pierwszej poprawce nazwisko to cbcd, ale przodkowie 3 i 4 to a i b, więc skądś musiałaby się wziąć litera a. Po drugiej przodkowie to d, c, c, b: rodzice nazywali się cd i cb, więc cbcd jest możliwe. Po trzeciej wśród przodków nie ma litery d.' },
    ],
    hint: 'Dwa drzewa są takie same z dokładnością do zamiany dzieci, gdy mają taką samą postać kanoniczną. Zamiast całej postaci trzymaj w węźle hasz, który nie zależy od kolejności dzieci. Ile węzłów zmienia jedna poprawka?',
    testy: ['1 0\nab\nba', '1 2\naa\nab\n1 2 b\n2 1 b', ['zmiany', 3, 60, 'ab'], ['zmiany', 6, 400, 'abc'], ['zmiany', 10, 5000, 'ab'], ['zmiany', 18, 7000, 'abcdefghijklmnopqrstuvwxyz'], ['zmiany', 20, 7000, 'ab'], ['litera', 20, 7000], ['przesuniete', 20, 6000]],
    stres: (r) => {
        const n = r.int(1, 3), N = 1 << n, q = r.int(0, 10), alf = r.z(['ab', 'ab', 'abc']), a = [...r.slowo(N, alf)], w = [];
        const mieszaj = (s) => { if (s.length === 1) return s; const h = s.length / 2, x = mieszaj(s.slice(0, h)), y = mieszaj(s.slice(h)); return r.int(0, 1) ? x + y : y + x; };
        w.push(`${n} ${q}`, r.int(0, 3) ? mieszaj(a.join('')) : r.slowo(N, alf), a.join(''));
        for (let i = 0; i < q; i++) w.push(`${r.int(1, 2)} ${r.int(1, N)} ${r.slowo(1, alf)}`);
        return w.join('\n');
    },
    brutMax: 700,
    brut: (we) => {
        const t = we.split(/\s+/), s = [null, [...t[2]], [...t[3]]], out = [];
        const kan = (x) => { if (x.length === 1) return x; const h = x.length / 2; return [kan(x.slice(0, h)), kan(x.slice(h))].sort().join(''); };
        const odp = () => out.push(kan(s[1].join('')) === kan(s[2].join('')) ? 'TAK' : 'NIE');
        odp();
        for (let i = 4; i + 2 < t.length; i += 3) { s[t[i]][t[i + 1] - 1] = t[i + 2]; odp(); }
        return out.join('\n');
    },
};
