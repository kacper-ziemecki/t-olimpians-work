const pamiec = {};

module.exports = {
    id: 'ikoi-wykaz-drog',
    szkopul: '4wyk',
    zrodlo: 'XXXIII OI, etap II',
    title: 'Wykaz dróg',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '512 MB',
    statement: [
        'W Bajtocji jest n miast i m jednokierunkowych dróg. Dokładamy nowe jednokierunkowe drogi, jedną po drugiej.',
        'Drogę z miasta c do miasta d wolno dołożyć tylko wtedy, gdy w tej chwili nie da się przejechać z c do d. Liczą się przy tym drogi istniejące na początku i wszystkie dołożone do tej pory; nie przeszkadza, że da się przejechać w drugą stronę, z d do c.',
        'Dołóż w ten sposób jak najwięcej dróg.',
    ],
    input_format: ['W pierwszym wierszu są dwie liczby całkowite n i m: liczba miast i liczba dróg na początku.', 'W każdym z kolejnych m wierszy są dwie różne liczby a i b: jednokierunkowa droga z miasta a do miasta b. Drogi nie powtarzają się.'],
    output_format: ['W pierwszym wierszu wypisz k — największą liczbę dróg, które można dołożyć.', 'W kolejnych k wierszach wypisz te drogi w kolejności dokładania, każdą jako dwie liczby c d (droga z c do d). Jeśli jest wiele rozwiązań, wypisz dowolne.'],
    constraints: ['1 ≤ n ≤ 1500', '0 ≤ m ≤ n(n − 1)', '1 ≤ a, b ≤ n, a ≠ b'],
    examples: [
        { input: '2 0', note: 'Na początku nie da się przejechać w żadną stronę. Dokładamy drogę w jedną stronę, a potem w drugą.' },
        { input: '4 3\n1 2\n2 1\n3 4', note: 'Na początku da się przejechać tylko z 1 do 2, z 2 do 1 i z 3 do 4. W chwili dokładania każdej z wypisanych dróg nie ma jeszcze przejazdu między jej końcami w tym kierunku, a po dołożeniu ostatniej da się przejechać z każdego miasta do każdego innego.' },
    ],
    hint: 'Jedna droga może otworzyć wiele nowych przejazdów naraz, a tego chcemy uniknąć. Najpierw dokładaj drogi tak, żeby nie powstał żaden nowy cykl i żeby każda otwierała przejazd tylko między jedną parą grup miast.',
    ucinanie: true,
    testy: ['1 0', '4 0', '5 5\n1 2\n1 3\n2 4\n3 4\n4 5', '3 6\n1 2\n1 3\n2 1\n2 3\n3 1\n3 2', ['los', 20, 25, 0], ['los', 70, 60, 1], ['grupy', 80, 30, 40, 5], ['grupy', 200, 60, 80, 60], '300 0', ['los', 1500, 90000, 1], ['grupy', 1500, 1400, 6000, 8], ['los', 1500, 350000, 1], ['grupy', 1500, 1100, 200000, 400]],
    stres: (r) => { const n = r.int(1, 10) > 8 ? 5 : r.int(1, 4), m = Math.min(n * (n - 1), r.int(0, n + 1)); return TolPlus.zadania['ikoi-wykaz-drog'].gen.los(r, n, n > 1 ? Math.min(m, n * (n - 1) / 2) : 0, r.int(0, 1)); },
    // najdłuższy ciąg dokładań: przegląd wszystkich możliwych relacji „da się przejechać” (tylko liczba dróg)
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0];
        if (n > 5) return String(n * (n - 1) / 2 + n - 1);        // trafiają tu tylko dane bez dróg
        const bit = (a, b) => 1 << (a * n + b);
        const domknij = (s) => { for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (s & bit(i, k)) for (let j = 0; j < n; j++) if (s & bit(k, j)) s |= bit(i, j); return s; };
        const licz = (s) => {
            const kl = n + ':' + s;
            if (pamiec[kl] !== undefined) return pamiec[kl];
            let w = 0;
            for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (!(s & bit(a, b))) w = Math.max(w, 1 + licz(domknij(s | bit(a, b))));
            return (pamiec[kl] = w);
        };
        let s = 0;
        for (let i = 0; i < n; i++) s |= bit(i, i);
        for (let i = 0; i < t[1]; i++) s |= bit(t[2 + 2 * i] - 1, t[3 + 2 * i] - 1);
        return String(licz(domknij(s)));
    },
    brutMax: 26,
};
