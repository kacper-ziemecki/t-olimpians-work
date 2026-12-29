module.exports = {
    id: 'ikoi-nawiasy',
    szkopul: '1naw',
    zrodlo: 'IKOI 2026/2027 · Codeforces 380C',
    title: 'Nawiasy Bajtka',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '256 MB',
    statement: [
        'Bajtek zapisał napis s złożony z n znaków „(” i „)”. Wyrażenie jest poprawne, gdy wszystkie jego nawiasy da się połączyć w pary: „(” z późniejszym „)”, tak żeby pary się nie przeplatały. Puste wyrażenie też jest poprawne.',
        'Bajtek zadaje m pytań. W pytaniu wskazuje fragment napisu od znaku numer l do znaku numer r. Z tego fragmentu można skreślić dowolne znaki (również żadnego), a pozostałe zostają w tej samej kolejności. Jaką największą długość może mieć otrzymane w ten sposób poprawne wyrażenie?',
        'Pytania są niezależne — skreślenia z jednego nie wpływają na następne.',
    ],
    input_format: [
        'W pierwszym wierszu jest napis s złożony z n znaków „(” i „)”, bez odstępów. Liczba n nie jest podana.',
        'W drugim wierszu jest liczba całkowita m.',
        'W każdym z kolejnych m wierszy są dwie liczby l i r — numery pierwszego i ostatniego znaku fragmentu (znaki numerujemy od 1).',
    ],
    output_format: ['Wypisz m wierszy. W i-tym z nich wypisz odpowiedź na i-te pytanie: największą długość poprawnego wyrażenia.'],
    constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ m ≤ 100 000', '1 ≤ l ≤ r ≤ n'],
    examples: [
        { input: ')(())(()\n4\n1 8\n3 6\n4 7\n2 5', note: 'Pytanie 1: z całego napisu skreślamy pierwszy znak i jeden z dwóch „(” pod koniec, zostaje (())() — długość 6. Pytanie 2: we fragmencie ())( jest tylko jeden znak „(”, za którym stoi „)”, zostaje więc (). Pytanie 3: we fragmencie ))(( żaden „(” nie stoi przed „)”, zostaje pusty napis. Pytanie 4: fragment (()) jest poprawny w całości.' },
    ],
    hint: 'Po połączeniu w pary wszystkiego, co się da, z fragmentu zostaje tylko kilka „)”, a po nich kilka „(”. Zastanów się, jak z takich dwóch liczb dla lewej i prawej połowy policzyć je dla całości.',
    testy: ['(\n1\n1 1', ')(\n3\n1 1\n2 2\n1 2', ['los', 40, 40], ['los', 2000, 2000], ['los', 1000000, 3900], ['dlugie', 1000000, 3800, 80], ['dlugie', 1000000, 13000, 0], ['dlugie', 999999, 3800, 100]],
    stres: (r) => { const n = r.int(1, 10), m = r.int(1, 6), q = []; for (let i = 0; i < m; i++) { const a = r.int(1, n), b = r.int(1, n); q.push(`${Math.min(a, b)} ${Math.max(a, b)}`); } return `${r.slowo(n, '()')}\n${m}\n${q.join('\n')}`; },
    brutMax: 400,
    // dp po przedziałach: pierwszy znak skreślamy albo łączymy z którymś „)”
    brut: (we) => {
        const t = we.split(/\s+/), s = t[0], n = s.length, d = Array.from({ length: n + 2 }, () => new Array(n + 2).fill(0));
        for (let i = n - 1; i >= 0; i--) for (let j = i; j < n; j++) {
            let w = d[i + 1][j + 1];
            if (s[i] === '(') for (let k = i + 1; k <= j; k++) if (s[k] === ')') w = Math.max(w, 2 + d[i + 1][k] + d[k + 1][j + 1]);
            d[i][j + 1] = w;
        }
        const out = [];
        for (let i = 0; i < +t[1]; i++) out.push(d[t[2 + 2 * i] - 1][+t[3 + 2 * i]]);
        return out.join('\n');
    },
};
