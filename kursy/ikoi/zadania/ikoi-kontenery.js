module.exports = {
    id: 'ikoi-kontenery',
    szkopul: '1kon',
    zrodlo: 'XXIV OI, etap II',
    title: 'Kontenery',
    level: 'srednie',
    time_limit: '2 s',
    memory_limit: '128 MB',
    statement: [
        'Rampa ma n miejsc ponumerowanych od 1 do n. Na każdym miejscu może stać dowolnie wysoki stos kontenerów; na początku rampa jest pusta.',
        'Dźwig wykona k poleceń. Polecenie (a, l, d) znaczy: postaw l kontenerów, po jednym na miejscach a, a + d, a + 2d, …, a + (l − 1)·d.',
        'Oblicz, ile kontenerów będzie stało na każdym miejscu po wykonaniu wszystkich poleceń.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i k: liczba miejsc i liczba poleceń.',
        'W każdym z kolejnych k wierszy są trzy dodatnie liczby całkowite a, l i d opisujące polecenie.',
    ],
    output_format: ['Wypisz w jednym wierszu n liczb oddzielonych odstępami: liczby kontenerów na miejscach 1, 2, …, n.'],
    constraints: ['1 ≤ n, k ≤ 100 000', 'a, l, d ≥ 1 oraz a + (l − 1)·d ≤ n', 'Jeśli l = 1, to d = 1.'],
    examples: [
        { input: '7 3\n1 3 3\n2 5 1\n4 2 2', note: 'Pierwsze polecenie stawia kontenery na miejscach 1, 4 i 7, drugie na miejscach od 2 do 6, a trzecie na miejscach 4 i 6. Na miejscu 4 stoją więc trzy kontenery, na miejscu 6 dwa, a na każdym innym jeden.' },
    ],
    hint: 'Przy dużym odstępie d polecenie stawia mało kontenerów. Przy małym odstępie możliwych wartości d jest mało — spróbuj obsłużyć razem wszystkie polecenia z tym samym d.',
    ucinanie: true,
    testy: ['1 1\n1 1 1', '5 4\n1 5 1\n1 3 2\n2 2 3\n5 1 1', ['los', 20, 15], ['los', 1000, 2000], ['geste', 3000, 5000, 1, 8], ['los', 100000, 100000], ['geste', 100000, 100000, 1, 6], ['geste', 100000, 100000, 1, 700], ['geste', 99991, 100000, 7, 7]],
    stres: (r) => {
        const n = r.int(1, 14), k = r.int(1, 8);
        let s = `${n} ${k}`;
        for (let i = 0; i < k; i++) { const a = r.int(1, n), d = r.int(1, 4), l = r.int(1, Math.floor((n - a) / d) + 1); s += `\n${a} ${l} ${l === 1 ? 1 : d}`; }
        return s;
    },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), c = Array(t[0]).fill(0);
        for (let i = 0; i < t[1]; i++) for (let j = 0; j < t[3 + 3 * i]; j++) c[t[2 + 3 * i] - 1 + j * t[4 + 3 * i]]++;
        return c.join(' ');
    },
};
