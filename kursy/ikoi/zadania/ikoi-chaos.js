module.exports = {
    id: 'ikoi-chaos',
    szkopul: '0cha',
    zrodlo: 'IKOI 2026/2027',
    title: 'Chaos',
    level: 'srednie',
    time_limit: '3 s',
    memory_limit: '64 MB',
    statement: [
        'Wzdłuż ulicy stoi n hulajnogarzy ponumerowanych od 1 do n. Hulajnogarz numer i należy do gangu aᵢ.',
        'Chaos na fragmencie ulicy od l do r liczymy tak: dla każdego gangu bierzemy liczbę jego członków stojących na tym fragmencie, a potem wszystkie te liczby łączymy operacją xor (alternatywa wykluczająca na bitach, w C++ operator ^). Gangi, których na fragmencie nie ma, dają 0, więc niczego nie zmieniają.',
        'Odpowiedz na q pytań o chaos na podanych fragmentach.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: liczba hulajnogarzy i liczba pytań.',
        'W drugim wierszu jest n liczb a₁, a₂, …, aₙ — numery gangów.',
        'W każdym z kolejnych q wierszy są dwie liczby l i r — początek i koniec fragmentu (oba końce należą do fragmentu).',
    ],
    output_format: ['Wypisz q wierszy. W i-tym z nich wypisz chaos dla i-tego pytania.'],
    constraints: ['1 ≤ n ≤ 200 000', '1 ≤ q ≤ 100 000', '1 ≤ aᵢ ≤ n', '1 ≤ l ≤ r ≤ n'],
    examples: [
        { input: '6 3\n2 2 5 2 5 1\n1 4\n2 5\n4 6', note: 'Na fragmencie 1–4 gang 2 ma trzech członków, a gang 5 jednego: 3 xor 1 = 2. Na fragmencie 2–5 oba te gangi mają po dwóch członków: 2 xor 2 = 0. Na fragmencie 4–6 stoi po jednym członku trzech gangów: 1 xor 1 xor 1 = 1.' },
    ],
    hint: 'Gdy znasz wynik dla jednego fragmentu, łatwo go poprawić po przesunięciu końca o jeden. Zastanów się, w jakiej kolejności odpowiadać na pytania, żeby przesunięć było mało.',
    testy: ['1 1\n1\n1 1', '4 3\n4 4 4 4\n1 4\n1 3\n2 3', ['los', 30, 40, 5, 1], ['los', 1000, 3000, 30, 1], ['los', 2000, 3000, 2000, 1], ['los', 200000, 10000, 200000, 50000], ['los', 200000, 6500, 450, 1], ['los', 199999, 4500, 3, 100000], ['los', 200000, 10000, 60000, 120000]],
    stres: (r) => { const n = r.int(1, 10), q = r.int(1, 8), m = r.int(1, n); let s = `${n} ${q}\n${r.liczby(n, 1, m).join(' ')}`; for (let i = 0; i < q; i++) { const l = r.int(1, n); s += `\n${l} ${r.int(l, n)}`; } return s; },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], out = [];
        for (let i = 0; i < t[1]; i++) {
            const m = {};
            for (const x of t.slice(1 + t[2 + n + 2 * i], 2 + t[3 + n + 2 * i])) m[x] = (m[x] || 0) + 1;
            out.push(Object.values(m).reduce((a, b) => a ^ b, 0));
        }
        return out.join('\n');
    },
};
