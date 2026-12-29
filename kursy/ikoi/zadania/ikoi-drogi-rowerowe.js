module.exports = {
    id: 'ikoi-drogi-rowerowe',
    szkopul: '2dro',
    zrodlo: 'XXV OI, etap II',
    title: 'Drogi rowerowe',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '64 MB',
    statement: [
        'Sieć dróg rowerowych składa się z n skrzyżowań i m jednokierunkowych odcinków. Trasa ze skrzyżowania u do innego skrzyżowania v to ciąg różnych skrzyżowań, który zaczyna się w u, kończy w v i w którym z każdego skrzyżowania prowadzi odcinek do następnego.',
        'Projektant sieci pilnował jednej zasady: jeśli ze skrzyżowania v nie ma żadnej trasy do u, to z u do v jest co najwyżej jedna trasa. Dana sieć na pewno spełnia tę zasadę.',
        'Dla każdego skrzyżowania policz, do ilu innych skrzyżowań prowadzi z niego trasa.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i m: liczba skrzyżowań i liczba odcinków.', 'W każdym z kolejnych m wierszy są dwie różne liczby a i b: jednokierunkowy odcinek ze skrzyżowania a do skrzyżowania b. Żaden odcinek nie jest podany dwa razy.'],
    output_format: ['Wypisz n wierszy. W i-tym wierszu wypisz, do ilu innych skrzyżowań da się dojechać ze skrzyżowania i.'],
    constraints: ['2 ≤ n ≤ 50 000', '1 ≤ m ≤ 100 000', '1 ≤ a, b ≤ n, a ≠ b'],
    examples: [
        { input: '6 6\n1 2\n2 3\n3 1\n3 4\n5 4\n5 6', note: 'Skrzyżowania 1, 2 i 3 leżą na jednej pętli, więc z każdego z nich da się dojechać do dwóch pozostałych i jeszcze do 4. Ze skrzyżowania 5 dojeżdżamy tylko do 4 i 6, a z 4 i 6 nic nie wychodzi.' },
        { input: '3 3\n1 2\n2 1\n2 3', note: 'Z 1 do 3 prowadzi tylko trasa 1, 2, 3, a z 3 nie da się wrócić. Między 1 i 2 można jeździć w obie strony.' },
    ],
    hint: 'Co zasada projektanta mówi o trasach między dwiema różnymi silnie spójnymi składowymi? Czy przy sumowaniu wyników można wtedy policzyć coś dwa razy?',
    ucinanie: true,
    testy: ['2 1\n2 1', '5 6\n1 2\n2 1\n1 3\n3 1\n4 2\n3 5', ['siec', 40, 60, 4, 1000], ['siec', 2000, 4500, 1, 20], ['siec', 5000, 9000, 6, 3], ['klika', 400, 250], ['siec', 50000, 100000, 5, 1000000], ['siec', 50000, 100000, 1, 4], ['siec', 50000, 100000, 3000, 2], ['klika', 10300, 300], ['sciezka', 50000, 0], ['sciezka', 50000, 1]],
    // połowa: losowy graf z niewielu krawędzi, który przeszedł sprawdzenie zasady; połowa: generator dużych testów
    stres: (r, i) => {
        if (i % 2) return TolPlus.zadania['ikoi-drogi-rowerowe'].gen.siec(r, r.int(2, 14), r.int(1, 20), r.int(1, 4), r.int(1, 5));
        for (;;) {
            const n = r.int(2, 6), k = [];
            for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (a !== b) k.push([a, b]);
            const e = r.tasuj(k).slice(0, r.int(1, Math.min(k.length, n + 3)));
            if (sprawiedliwa(n, e)) return `${n} ${e.length}\n${e.map((x) => x.join(' ')).join('\n')}`;
        }
    },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], e = [];
        for (let i = 0; i < t[1]; i++) e.push([t[2 + 2 * i], t[3 + 2 * i]]);
        if (n <= 14 && !sprawiedliwa(n, e)) throw new Error('dane nie spełniają zasady: ' + we);
        const out = [];
        for (let s = 1; s <= n; s++) {
            const byl = new Set([s]), st = [s];
            while (st.length) { const v = st.pop(); for (const [a, b] of e) if (a === v && !byl.has(b)) { byl.add(b); st.push(b); } }
            out.push(byl.size - 1);
        }
        return out.join('\n');
    },
};

// liczy wszystkie trasy między parami skrzyżowań i sprawdza zasadę z treści
function sprawiedliwa(n, e) {
    const g = Array.from({ length: n + 1 }, () => []), ile = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
    for (const [a, b] of e) g[a].push(b);
    for (let s = 1; s <= n; s++) {
        const byl = Array(n + 1).fill(false);
        (function idz(v) { byl[v] = true; for (const u of g[v]) if (!byl[u]) { ile[s][u]++; idz(u); } byl[v] = false; })(s);
    }
    for (let u = 1; u <= n; u++) for (let v = 1; v <= n; v++) if (u !== v && !ile[v][u] && ile[u][v] > 1) return false;
    return true;
}
