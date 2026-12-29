module.exports = {
    id: 'ikoi-wyscig',
    szkopul: '3wys',
    zrodlo: 'IKOI 2026/2027 · XXXI OI, etap III',
    title: 'Wyścig kolarski',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '1024 MB',
    statement: [
        'W mieście jest n skrzyżowań i m jednokierunkowych ulic. Ze skrzyżowania 1 da się dojechać do każdego innego. Ulica może prowadzić z powrotem na to samo skrzyżowanie, a między dwoma skrzyżowaniami może być kilka ulic.',
        'Trasa wyścigu zaczyna się na pewnym skrzyżowaniu s, prowadzi co najmniej jedną ulicą, zgodnie z kierunkami ulic, i kończy się z powrotem na s.',
        'Przed wyścigiem można raz zmienić organizację ruchu: wybrać ciąg różnych ulic, w którym każda następna zaczyna się na skrzyżowaniu, na którym kończy się poprzednia, i odwrócić kierunek wszystkich ulic z tego ciągu. Ciąg może wielokrotnie przechodzić przez to samo skrzyżowanie, może też być pusty (wtedy nic się nie zmienia).',
        'Skrzyżowanie s jest dobre, jeśli da się tak zmienić organizację ruchu, żeby istniała trasa wyścigu z s do s. Dla każdego skrzyżowania zmianę dobieramy osobno.',
        'Miasto ma też q propozycji nowych ulic i najwyżej jedną z nich wybuduje. Podaj, ile jest dobrych skrzyżowań teraz, a potem dla każdej propozycji — ile byłoby ich po wybudowaniu tylko tej jednej ulicy.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i m: liczba skrzyżowań i liczba ulic.',
        'W każdym z kolejnych m wierszy są dwie liczby a i b: ulica prowadzi ze skrzyżowania a na skrzyżowanie b.',
        'W następnym wierszu jest liczba całkowita q.',
        'W każdym z kolejnych q wierszy są dwie liczby x i y: proponowana ulica prowadziłaby z x do y.',
    ],
    output_format: ['Wypisz q + 1 wierszy: w pierwszym liczbę dobrych skrzyżowań bez nowych ulic, a w kolejnych — liczbę dobrych skrzyżowań po wybudowaniu samej pierwszej, samej drugiej, … proponowanej ulicy.'],
    constraints: ['1 ≤ n ≤ 1 000 000', '0 ≤ m, q ≤ 1 000 000', '1 ≤ a, b, x, y ≤ n', 'Ze skrzyżowania 1 można dojechać do każdego innego.'],
    examples: [
        { input: '6 6\n1 2\n1 3\n3 4\n3 5\n4 5\n5 6\n3\n2 1\n6 6\n2 6', note: 'Teraz dobre są skrzyżowania 3, 4 i 5: po odwróceniu ulicy 3 → 5 powstaje trasa 3 → 4 → 5 → 3. Ulica 2 → 1 razem z 1 → 2 dodaje do nich skrzyżowania 1 i 2. Ulica 6 → 6 sama jest trasą, więc dobre staje się skrzyżowanie 6. Z ulicą 2 → 6 wystarczy odwrócić ciąg 1 → 2 → 6: powstaje trasa 1 → 3 → 4 → 5 → 6 → 2 → 1 przez wszystkie skrzyżowania.' },
    ],
    hint: 'Zapomnij na chwilę o kierunkach. Które ulice leżą na jakimś cyklu, a które nie? Sprawdź na małych przykładach, czy na takim cyklu zawsze da się ustawić kierunki. Potem zastanów się, co zmienia jedna nowa ulica x–y.',
    testy: ['1 0\n2\n1 1\n1 1', '1 1\n1 1\n0', '3 2\n1 2\n2 3\n3\n1 2\n1 3\n3 2', '4 5\n1 2\n1 2\n2 3\n3 4\n4 4\n2\n3 2\n4 1', ['drzewo', 30, 'los', 5, 4, 40], ['drzewo', 2000, 'glebokie', 300, 5, 3000], ['drzewo', 250000, 'los', 20000, 4, 4000], ['drzewo', 200000, 'sciezka', 60000, 3, 4000], ['drzewo', 250000, 'glebokie', 25000, 10, 4000], ['drzewo', 250000, 'miotla', 0, 1, 4000]],
    stres: (r) => { const n = r.int(1, 6); return TolPlus.zadania['ikoi-wyscig'].gen.drzewo(r, n, r.z(['los', 'sciezka', 'gwiazda', 'binarne', 'glebokie']), r.int(0, 2), r.int(0, 5), r.int(0, 3)); },
    brutMax: 60,
    // wszystkie możliwe zbiory odwróconych ulic (ciągi ulic od dowolnego skrzyżowania), potem osiągalność
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], m = t[1], e = [], out = [];
        for (let i = 0; i < m; i++) e.push([t[2 + 2 * i], t[3 + 2 * i]]);
        const licz = (e) => {
            const dobre = new Set(), byl = new Set(), zb = new Set();
            const idz = (v, maska) => {
                const k = v + ' ' + maska;
                if (byl.has(k)) return;
                byl.add(k); zb.add(maska);
                e.forEach(([a, b], i) => { if (a === v && !(maska >> i & 1)) idz(b, maska | 1 << i); });
            };
            for (let v = 1; v <= n; v++) idz(v, 0);
            for (const maska of zb) {
                const d = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(false));
                e.forEach(([a, b], i) => { if (maska >> i & 1) d[b][a] = true; else d[a][b] = true; });
                for (let k = 1; k <= n; k++) for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) if (d[i][k] && d[k][j]) d[i][j] = true;
                for (let v = 1; v <= n; v++) if (d[v][v]) dobre.add(v);
            }
            return dobre.size;
        };
        out.push(licz(e));
        for (let i = 3 + 2 * m; i < t.length; i += 2) out.push(licz(e.concat([[t[i], t[i + 1]]])));
        return out.join('\n');
    },
};
