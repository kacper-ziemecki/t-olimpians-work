module.exports = {
    id: 'ikoi-problem',
    szkopul: '4pro',
    zrodlo: 'IKOI 2026/2027',
    title: 'Problem',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '256 MB',
    statement: [
        'Na ulicy stoi w rzędzie n osób ponumerowanych od 1 do n. Osoba numer i należy do gangu aᵢ.',
        'Gang jest słaby na fragmencie ulicy od l do r, jeśli stoi tam co najmniej jeden i co najwyżej k jego członków. Odpowiedz na q pytań: ile jest słabych gangów na fragmencie od l do r przy podanym k?',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: liczba osób i liczba pytań.',
        'W drugim wierszu jest n liczb a₁, a₂, …, aₙ — numery gangów.',
        'W każdym z kolejnych q wierszy są trzy liczby l, r i k opisujące pytanie. Oba końce należą do fragmentu.',
    ],
    output_format: ['Wypisz q wierszy. W i-tym z nich wypisz liczbę słabych gangów dla i-tego pytania.'],
    constraints: ['1 ≤ n, q ≤ 200 000', '1 ≤ aᵢ ≤ n', '1 ≤ l ≤ r ≤ n', '1 ≤ k ≤ n'],
    examples: [
        { input: '7 4\n3 1 3 3 2 1 2\n1 4 1\n1 4 3\n2 7 2\n2 7 1', note: 'Na fragmencie 1–4 stoi trzech członków gangu 3 i jeden członek gangu 1. Dla k = 1 słaby jest tylko gang 1, a dla k = 3 oba. Na fragmencie 2–7 gangi 1, 2 i 3 mają po dwóch członków, więc dla k = 2 słabe są wszystkie trzy, a dla k = 1 żaden.' },
    ],
    hint: 'Przesuwaj końce fragmentu po jednym i pamiętaj, ile gangów ma dokładnie c członków. Przesunięć jest dużo więcej niż pytań, więc to one muszą być bardzo szybkie.',
    testy: ['1 1\n1\n1 1 1', '5 3\n2 2 2 2 2\n1 5 4\n1 5 5\n3 3 1', ['los', 30, 40, 6, 1, 5], ['los', 1000, 3000, 40, 1, 40], ['los', 2000, 3000, 2000, 1, 4], ['los', 200000, 14000, 9, 150000, 25000], ['skos', 200000, 7000, 600, 1], ['los', 200000, 4200, 200000, 1, 3], ['skos', 199999, 7000, 450, 100000]],
    stres: (r) => { const n = r.int(1, 10), q = r.int(1, 8), m = r.int(1, n); let s = `${n} ${q}\n${r.liczby(n, 1, m).join(' ')}`; for (let i = 0; i < q; i++) { const l = r.int(1, n); s += `\n${l} ${r.int(l, n)} ${r.int(1, r.int(0, 3) ? Math.min(n, 4) : n)}`; } return s; },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], out = [];
        for (let i = 0; i < t[1]; i++) {
            const [l, r, k] = t.slice(2 + n + 3 * i, 5 + n + 3 * i), m = {};
            for (const x of t.slice(1 + l, 2 + r)) m[x] = (m[x] || 0) + 1;
            out.push(Object.values(m).filter((c) => c <= k).length);
        }
        return out.join('\n');
    },
};
