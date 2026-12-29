const { drzewo } = require('../../../zadania-tematowe-app/plus.js');
module.exports = {
    id: 'ikoi-luk',
    szkopul: '3luk',
    zrodlo: 'IKOI 2026/2027',
    title: 'Łuk triumfalny',
    level: 'srednie',
    time_limit: '5 s',
    memory_limit: '128 MB',
    statement: [
        'W królestwie jest n miast połączonych n − 1 dwukierunkowymi drogami; z każdego miasta da się dojechać do każdego innego. Królowa jest w stolicy, czyli w mieście 1, i zaczyna objazd kraju. W stolicy stoi już łuk triumfalny, w pozostałych miastach jeszcze nie.',
        'Każdego dnia najpierw każda z zatrudnionych ekip stawia jeden łuk w dowolnym mieście, a potem królowa przejeżdża jedną drogą do sąsiedniego miasta. Dokąd pojedzie, nie wiadomo wcześniej; może też wracać do miast, w których już była. Raz postawiony łuk zostaje na zawsze.',
        'Oblicz, ile ekip trzeba co najmniej zatrudnić, żeby bez względu na wybory królowej w każdym mieście, do którego wjeżdża, stał już łuk.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W każdym z kolejnych n − 1 wierszy są dwie liczby a i b: numery miast połączonych drogą.'],
    output_format: ['Wypisz jedną liczbę — najmniejszą wystarczającą liczbę ekip.'],
    constraints: ['1 ≤ n ≤ 300 000', '1 ≤ a, b ≤ n'],
    examples: [
        { input: '7\n1 2\n2 3\n3 4\n3 5\n3 6\n3 7', note: 'Dwie ekipy stawiają łuki pierwszego dnia w miastach 2 i 3, drugiego w 4 i 5, trzeciego w 6 i 7 — zawsze przed przyjazdem królowej. Jedna ekipa nie wystarczy: królowa może pojechać prosto do miasta 3 i po trzech dniach wybrać któreś z miast 4, 5, 6, 7 bez łuku.' },
    ],
    hint: 'Ustal liczbę ekip i sprawdź, czy wystarczy. Dla każdego miasta policz, ile łuków w głębi jego poddrzewa musi stać już w chwili, gdy królowa do niego wjeżdża.',
    testy: ['1', '2\n2 1', '4\n1 2\n1 3\n1 4', ['drzewo', 30, 'los'], ['pek', 200, 5], ['drzewo', 5000, 'glebokie'], ['pek', 10000, 40], ['drzewo', 280000, 'sciezka'], ['drzewo', 280000, 'miotla'], ['pek', 280000, 100], ['pek', 280000, 3000]],
    stres: (r) => { const n = r.int(1, 7); return `${n}\n${drzewo(r, n, r.z(['los', 'glebokie', 'miotla', 'binarne', 'gwiazda'])).map((k) => k.join(' ')).join('\n')}`; },
    // gra: stan to miasto królowej i zbiór miast z łukami
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], g = Array.from({ length: n }, () => []), pelny = (1 << n) - 1;
        for (let i = 0; i < n - 1; i++) { const a = t[1 + 2 * i] - 1, b = t[2 + 2 * i] - 1; g[a].push(b); g[b].push(a); }
        const bity = (x) => { let c = 0; for (; x; x &= x - 1) c++; return c; };
        for (let k = 0; ; k++) {
            const pam = new Map();
            const ok = (v, s) => {
                if (s === pelny) return true;
                if (!k) return false;
                const klucz = v * 256 + s;
                if (pam.has(klucz)) return pam.get(klucz);
                const wolne = pelny ^ s, ile = Math.min(k, bity(wolne));
                let w = false;
                for (let d = wolne; d && !w; d = (d - 1) & wolne) if (bity(d) === ile) w = g[v].every((u) => (s | d) >> u & 1 && ok(u, s | d));
                pam.set(klucz, w);
                return w;
            };
            if (ok(0, 1)) return String(k);
        }
    },
    brutMax: 40,
};
