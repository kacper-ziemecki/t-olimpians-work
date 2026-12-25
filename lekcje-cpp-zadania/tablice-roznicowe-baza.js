// Tablice różnicowe — baza zadań: 10 łatwych, 11 średnich i 9 trudnych (od rozgrzewki do wielkiego finału).
const P = require('./tablice-roznicowe-pomoc');
const R = String.raw;
const { lin, pre, H, DV } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    const powtorz = (n, w) => Array(n).fill(w).join('\n');
    const wiersze = (q, f) => Array.from({ length: q }, (_, i) => f(i)).join('\n');
    const calk = (v) => v.every((x) => Number.isInteger(x));
    const pierwszeMaks = (a, od, kon) => { let g = od; for (let i = od + 1; i <= kon; i++) if (a[i] > a[g]) g = i; return g; };
    const zegar = (s) => { const [g, m] = s.split(':').map(Number); return g * 60 + m; };
    const naZegar = (x) => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
    return [
        // ================================================================ łatwe
        {
            id: 'rz-b-autobus', krok: 10, level: 'latwe',
            title: 'Autobus linii 7',
            short: 'Każdy pasażer wsiada na jednym przystanku, a wysiada na innym. Na którym odcinku jest największy tłok?',
            tags: ['D[a]++, D[b]−−', 'odcinki między przystankami'],
            statement: ['Autobus jedzie przez n przystanków ponumerowanych od 1 do n. Odcinek numer i to droga od przystanku i do przystanku i + 1, więc odcinków jest n − 1. Pasażer, który wsiada na przystanku a i wysiada na b, jedzie odcinkami od a do b − 1. Wypisz największą liczbę pasażerów na jednym odcinku i numer pierwszego takiego odcinka.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i liczba pasażerów q.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['Dwie liczby: największa liczba pasażerów i numer odcinka.'],
            constraints: ['2 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ a < b ≤ n'],
            examples: [{ input: '6 4\n1 3\n2 5\n4 6\n3 4', note: 'Pasażerów na odcinkach: 1, 2, 2, 2, 1. Najwięcej jest 2, pierwszy raz na odcinku 2.' }],
            hint: R`Pasażer dokłada 1 na odcinkach od a do b - 1, więc D[a]++ i D[b]--. Odcinków jest n - 1, dlatego pętla odtwarzająca idzie do n - 1.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 2 && n <= 1e5 && q >= 1 && q <= 4000 && v.length === 2 * q && v.every((x, i) => x >= 1 && x <= n && (i % 2 === 0 || v[i - 1] < x)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q, dl) => `${n} ${q}\n${wiersze(q, () => { const a = r.int(1, n - 1); return `${a} ${Math.min(n, a + r.int(1, dl))}`; })}`; return ['2 1\n1 2', '5 2\n1 2\n4 5', w(10, 8, 5), w(1000, 300, 60), w(100000, 4000, 200), w(100000, 4000, 100000), `100000 4000\n${powtorz(4000, '99999 100000')}`]; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); const a = P.poOperacjach(n, ops.map(([x, y]) => [x, y - 1, 1])); const g = pierwszeMaks(a, 1, n - 1); return `${a[g]} ${g}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        int a, b;
        cin >> a >> b;
        D[a]++;
        D[b]--;
    }
    int suma = 0, rekord = 0, gdzie = 0;
    for (int i = 1; i < n; i++) {
        suma += D[i];
        if (suma > rekord) {
            rekord = suma;
            gdzie = i;
        }
    }
    cout << rekord << " " << gdzie << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-z-obu-stron', krok: 10, level: 'latwe',
            title: 'Od początku i od końca',
            short: 'Raz nagrodę dostaje pierwszych k osób, raz ostatnich k. Jak wyglądają takie operacje w tablicy D?',
            tags: ['pierwsze k: od 1 do k', 'ostatnie k: od n − k + 1 do n'],
            statement: ['W kolejce stoi n osób. Rozdano q nagród. „P k v” oznacza, że każda z pierwszych k osób dostała v punktów, a „K k v” — że v punktów dostała każda z ostatnich k osób. Wypisz, ile punktów ma na końcu każda osoba.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy litera P albo K i dwie liczby: k i v.'],
            output_format: ['Jeden wiersz z n liczbami — punkty kolejnych osób.'],
            constraints: ['1 ≤ n, q ≤ 2000', '1 ≤ k ≤ n', '1 ≤ v ≤ 1000'],
            examples: [{ input: '5 3\nP 2 10\nK 4 1\nP 5 3', note: 'Pierwsza nagroda: 10, 10, 0, 0, 0. Druga: 0, 1, 1, 1, 1. Trzecia: po 3 dla wszystkich.' }],
            hint: R`Zamień każdą nagrodę na zwykłe l i r. Dla P to l = 1, r = k. Dla K to l = n - k + 1, r = n (sprawdź na k = 1: wychodzi l = n, czyli tylko ostatnia osoba). Dalej jak zawsze.`,
            check: (inp) => { const [a, ...w] = inp.split('\n'); const [n, q] = nums(a); return n >= 1 && n <= 2000 && q >= 1 && q <= 2000 && w.length === q && w.every((s) => { const m = s.match(/^[PK] (\d+) (\d+)$/); return m && +m[1] >= 1 && +m[1] <= n && +m[2] >= 1 && +m[2] <= 1000; }) ? null : 'dane'; },
            tests: (r) => { const w = (n, q) => `${n} ${q}\n${wiersze(q, () => `${r.pick(['P', 'K'])} ${r.int(1, n)} ${r.int(1, 1000)}`)}`; return ['1 2\nP 1 1\nK 1 2', '4 1\nK 1 9', '4 1\nP 1 9', w(12, 6), w(300, 200), w(2000, 2000), `2000 2000\n${powtorz(2000, 'K 2000 1000')}`]; },
            solve: (inp) => { const t = toks(inp); const n = Number(t[0]), q = Number(t[1]); const a = Array(n).fill(0); for (let i = 0; i < q; i++) { const k = Number(t[3 + 3 * i]), v = Number(t[4 + 3 * i]); if (t[2 + 3 * i] === 'P') for (let j = 0; j < k; j++) a[j] += v; else for (let j = n - k; j < n; j++) a[j] += v; } return lin(a); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        char c;
        int k, v;
        cin >> c >> k >> v;
        int l = 1, r = k;
        if (c == 'K') {
            l = n - k + 1;
            r = n;
        }
        D[l] += v;
        D[r + 1] -= v;
    }
    int suma = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        cout << suma << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-wszyscy-oprocz', krok: 10, level: 'latwe',
            title: 'Wszyscy oprócz nich',
            short: 'Punkty dostają wszyscy poza osobami od l do r. Kto na końcu ma najmniej?',
            tags: ['dopełnienie przedziału', 'dwa kawałki', 'minimum'],
            statement: ['W klasie jest n uczniów. Nauczycielka q razy rozdawała naklejki. Za każdym razem spóźnieni byli uczniowie od l do r, więc po v naklejek dostali wszyscy oprócz nich. Wypisz numer ucznia, który ma na końcu najmniej naklejek, i ile ich ma. Przy remisie wypisz najmniejszy numer.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Dwie liczby: numer ucznia i liczba jego naklejek.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 1000'],
            examples: [{ input: '5 2\n2 3 10\n3 5 4', note: 'Pierwsze rozdanie: 10, 0, 0, 10, 10. Drugie: 4, 4, 0, 0, 0. Razem: 14, 4, 0, 10, 10.' }],
            hint: R`Można dodać v na dwóch kawałkach: od 1 do l - 1 i od r + 1 do n. Prościej: dodaj v wszystkim (D[1] += v), a potem odejmij v od kawałka od l do r (D[l] -= v, D[r + 1] += v). Minimum zacznij od pierwszego ucznia i porównuj znakiem <.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 3000, lo: 1, hi: 1000 }),
            tests: (r) => ['1 1\n1 1 5', '4 1\n1 4 7', '4 1\n1 3 7', '4 1\n2 4 7', P.zOperacjami(r, 10, 6, 1, 9), P.zOperacjami(r, 1000, 200, 1, 1000, 30), P.zOperacjami(r, 100000, 3000, 1, 1000), P.zOperacjami(r, 100000, 3000, 1, 1000, 100)],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); const suma = ops.reduce((s, o) => s + o[2], 0); const a = P.poOperacjach(n, ops); const g = pierwszeMaks(a, 1, n); return `${g} ${suma - a[g]}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> D(n + 2, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[1] += v;
        D[l] -= v;
        D[r + 1] += v;
    }
    long long suma = 0, naj = -1;
    int kto = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (i == 1 || suma < naj) {
            naj = suma;
            kto = i;
        }
    }
    cout << kto << " " << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-winda', krok: 10, level: 'latwe',
            title: 'Przeciążona winda',
            short: 'Paczki jadą z piętra na piętro, a winda ma limit. Na którym piętrze pierwszy raz będzie za ciężko?',
            tags: ['waga zamiast jedynki', 'pierwsze przekroczenie limitu'],
            statement: ['Winda towarowa jedzie raz z piętra 1 na piętro n i zatrzymuje się na każdym. Do przewiezienia jest q paczek: paczka i wsiada na piętrze aᵢ, wysiada na piętrze bᵢ i waży wᵢ kilogramów. Na każdym piętrze najpierw wyładowuje się paczki, a potem ładuje nowe. Winda rusza bezpiecznie, gdy wiezie najwyżej L kilogramów. Wypisz numer pierwszego piętra, z którego ruszyłaby przeciążona, albo słowo OK, jeśli cała jazda jest bezpieczna.'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i L.', 'W każdym z następnych q wierszy trzy liczby: a, b i w.'],
            output_format: ['Numer piętra albo słowo OK.'],
            constraints: ['2 ≤ n ≤ 10⁵', '1 ≤ q ≤ 3000', '1 ≤ L ≤ 10¹³', '1 ≤ a < b ≤ n', '1 ≤ w ≤ 10⁹'],
            examples: [{ input: '5 3 100\n1 3 60\n3 5 50\n2 4 45', note: 'Ruszając z piętra 1 winda wiezie 60, a z piętra 2 już 60 + 45 = 105 > 100.' }, { input: '3 2 100\n1 2 100\n2 3 100', note: 'Na piętrze 2 pierwsza paczka wysiada, zanim wsiądzie druga.' }],
            hint: R`Gdy winda rusza z piętra i, wiezie paczki, dla których a <= i < b. To operacja „dodaj w od a do b - 1”: D[a] += w, D[b] -= w. Odtwarzaj wagę dla i od 1 do n - 1 i zatrzymaj się na pierwszym i, dla którego waga > L. Wagi sumują się do 3 · 10¹², więc long long.`,
            check: (inp) => { const [n, q, L, ...v] = nums(inp); if (!(n >= 2 && n <= 1e5 && q >= 1 && q <= 3000 && L >= 1 && L <= 1e13 && v.length === 3 * q)) return 'dane'; for (let i = 0; i < v.length; i += 3) if (!(v[i] >= 1 && v[i] < v[i + 1] && v[i + 1] <= n && v[i + 2] >= 1 && v[i + 2] <= 1e9)) return 'paczka'; return null; },
            tests: (r) => { const w = (n, q, L, dl, m) => `${n} ${q} ${L}\n${wiersze(q, () => { const a = r.int(1, n - 1); return `${a} ${Math.min(n, a + r.int(1, dl))} ${r.int(1, m)}`; })}`; return ['2 1 5\n1 2 5', '2 1 5\n1 2 6', w(10, 6, 20, 4, 9), w(1000, 200, 300, 40, 50), w(100000, 3000, 1200000000000, 100000, 1000000000), w(100000, 3000, 500000000000, 100000, 1000000000), w(100000, 3000, 12000000000, 100, 1000000000), `100000 3000 1000000000000\n${powtorz(3000, '99999 100000 1000000000')}`]; },
            solve: (inp) => { const { n, nagl, ops } = P.czytaj(inp, { k: 3 }); const a = P.poOperacjach(n, ops.map(([x, y, w]) => [x, y - 1, w])); for (let i = 1; i < n; i++) if (a[i] > nagl[2]) return String(i); return 'OK'; },
            cpp: H + R`int main() {
    int n, q;
    long long L;
    cin >> n >> q >> L;
    vector<long long> D(n + 2, 0);
    while (q--) {
        int a, b;
        long long w;
        cin >> a >> b >> w;
        D[a] += w;
        D[b] -= w;
    }
    long long waga = 0;
    for (int i = 1; i < n; i++) {
        waga += D[i];
        if (waga > L) {
            cout << i << "\n";
            return 0;
        }
    }
    cout << "OK\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-kontrola', krok: 10, level: 'latwe',
            title: 'Kontrola w magazynie',
            short: 'Magazynier podał stan półek po wszystkich dostawach. Na ilu półkach się pomylił?',
            tags: ['stan początkowy', 'porównanie dwóch tablic'],
            statement: ['W magazynie jest n półek, na i-tej leżało aᵢ skrzynek. Potem było q dostaw i wywozów: liczba skrzynek na półkach od l do r zmieniła się o v. Magazynier policzył skrzynki i zapisał w zeszycie b₁, …, bₙ. Sprawdź zeszyt: wypisz, na ilu półkach zapis nie zgadza się z prawdą, i numer pierwszej takiej półki (0, jeśli wszystko się zgadza).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb: a₁, …, aₙ.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.', 'W ostatnim wierszu n liczb: b₁, …, bₙ.'],
            output_format: ['Dwie liczby: liczba błędnych zapisów i numer pierwszej błędnej półki.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 3000', '−10⁹ ≤ aᵢ, bᵢ ≤ 10⁹', '−10⁵ ≤ v ≤ 10⁵'],
            examples: [{ input: '4 2\n5 5 5 5\n1 3 2\n3 4 -1\n7 7 7 4', note: 'Prawdziwy stan to 7, 7, 6, 4. Pomyłka jest tylko na półce 3.' }],
            hint: R`Zbuduj D ze zmian. Potem dla każdego i policz prawdziwy stan a[i] + zmiana i porównaj go z b[i]. Licz różnice, a numer zapisz tylko za pierwszym razem (gdy licznik był jeszcze zerem).`,
            check: P.sprawdz({ maxN: 5000, maxQ: 3000, lo: -1e5, hi: 1e5, start: [-1e9, 1e9], dalej: (v, [n]) => v.length === n && v.every((x) => Math.abs(x) <= 1e9) }),
            tests: (r) => { const w = (n, q, ile) => { const a = r.arr(n, -1000, 1000), ops = P.operacje(r, n, q, -1000, 1000); const b = Array.from(P.poOperacjach(n, ops.split('\n').map(nums), a).slice(1, n + 1)); for (let i = 0; i < ile; i++) b[r.int(0, n - 1)] += r.pick([-1, 1, 1000]); return `${n} ${q}\n${lin(a)}\n${ops}\n${lin(b)}`; }; return ['1 1\n5\n1 1 3\n8', '1 1\n5\n1 1 3\n5', w(10, 5, 0), w(10, 5, 3), w(500, 100, 0), w(5000, 3000, 1), w(5000, 3000, 2000), w(5000, 3000, 0)]; },
            solve: (inp) => { const { n, a, ops, reszta } = P.czytaj(inp, { start: true }); const c = P.poOperacjach(n, ops, a); let ile = 0, g = 0; for (let i = 1; i <= n; i++) if (c[i] !== reszta[i - 1]) { ile++; if (!g) g = i; } return `${ile} ${g}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 1), D(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    long long zmiana = 0;
    int bledy = 0, pierwszy = 0;
    for (int i = 1; i <= n; i++) {
        long long b;
        cin >> b;
        zmiana += D[i];
        if (a[i] + zmiana != b) {
            if (bledy == 0) pierwszy = i;
            bledy++;
        }
    }
    cout << bledy << " " << pierwszy << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-spotkanie', krok: 10, level: 'latwe',
            title: 'Spotkanie całej paczki',
            short: 'Każdy ma dwa wolne okienka. W których godzinach może przyjść cała paczka?',
            tags: ['suma == liczba osób', 'dwa przedziały na osobę'],
            statement: ['Paczka q przyjaciół chce się spotkać w trakcie wyjazdu, który trwa n godzin (numery od 1 do n). Każda osoba podała dwa rozłączne okienka, w których ma czas: od godziny a do b oraz od godziny c do d, razem z końcami (b < c). Wypisz rosnąco wszystkie godziny, w których czas ma cała paczka, albo słowo BRAK.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy cztery liczby: a, b, c i d.'],
            output_format: ['Jeden wiersz z numerami godzin albo słowo BRAK.'],
            constraints: ['3 ≤ n ≤ 4000', '1 ≤ q ≤ 2000', '1 ≤ a ≤ b < c ≤ d ≤ n'],
            examples: [{ input: '10 3\n1 4 7 9\n3 5 8 10\n2 3 5 8', note: 'Wszyscy troje mają czas w godzinach 3 i 8.' }],
            hint: R`Każda osoba to dwie operacje „dodaj 1”: od a do b i od c do d. Okienka jednej osoby się nie nakładają, więc nikt nie policzy się w tej samej godzinie dwa razy. Godzina jest dobra dokładnie wtedy, gdy suma == q.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); if (!(n >= 3 && n <= 4000 && q >= 1 && q <= 2000 && v.length === 4 * q)) return 'dane'; for (let i = 0; i < v.length; i += 4) if (!(v[i] >= 1 && v[i] <= v[i + 1] && v[i + 1] < v[i + 2] && v[i + 2] <= v[i + 3] && v[i + 3] <= n)) return 'okienka'; return null; },
            tests: (r) => { const w = (n, q, luz) => `${n} ${q}\n${wiersze(q, () => { const s = r.int(Math.floor(n * 0.45), Math.floor(n * 0.55)); return `${r.int(1, luz)} ${s - r.int(1, luz)} ${s + r.int(0, luz)} ${n - r.int(0, luz)}`; })}`; return ['3 1\n1 1 3 3', '3 2\n1 1 2 2\n3 3 3 3'.replace('3 3 3 3', '1 2 3 3'), '4 2\n1 1 2 2\n3 3 4 4', w(100, 5, 10), w(1000, 50, 100), w(4000, 2000, 300), w(4000, 100, 1), `4000 2000\n${powtorz(2000, '1 2000 2001 4000')}`]; },
            solve: (inp) => { const [n, q, ...v] = nums(inp); const ops = []; for (let i = 0; i < v.length; i += 2) ops.push([v[i], v[i + 1], 1]); const a = P.poOperacjach(n, ops); const w = []; for (let i = 1; i <= n; i++) if (a[i] === q) w.push(i); return w.length ? lin(w) : 'BRAK'; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    for (int i = 0; i < q; i++) {
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        D[a]++;
        D[b + 1]--;
        D[c]++;
        D[d + 1]--;
    }
    int suma = 0;
    bool jest = false;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (suma == q) {
            cout << i << " ";
            jest = true;
        }
    }
    if (!jest) cout << "BRAK";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-dwie-ekipy', krok: 10, level: 'latwe',
            title: 'Dwie ekipy malarzy',
            short: 'Ekipa A maluje na żółto, ekipa B na niebiesko. Ile desek zrobi się zielonych?',
            tags: ['dwie tablice różnic', 'cztery przypadki'],
            statement: ['Płot ma n desek. Ekipa A maluje kawałki płotu na żółto, a ekipa B na niebiesko; razem było q malowań od l do r. Deska pomalowana przez obie ekipy (nieważne ile razy i w jakiej kolejności) robi się zielona. Wypisz, ile desek jest zielonych, ile żółtych, ile niebieskich, a ile zostało niepomalowanych.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy litera A albo B i dwie liczby: l i r.'],
            output_format: ['Cztery liczby: zielone, żółte, niebieskie, niepomalowane.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '8 3\nA 1 4\nB 3 6\nA 2 3', note: 'Zielone są deski 3 i 4, żółte 1 i 2, niebieskie 5 i 6, a deski 7 i 8 zostały niepomalowane.' }],
            hint: R`Zrób dwie osobne tablice różnic: DA i DB. W pętli odtwarzającej trzymaj dwie sumy: a i b. Zielona, gdy a > 0 && b > 0, żółta, gdy tylko a > 0, niebieska, gdy tylko b > 0, a w pozostałym przypadku niepomalowana.`,
            check: (inp) => { const [a, ...w] = inp.split('\n'); const [n, q] = nums(a); return n >= 1 && n <= 1e5 && q >= 1 && q <= 4000 && w.length === q && w.every((s) => { const m = s.match(/^[AB] (\d+) (\d+)$/); return m && +m[1] >= 1 && +m[1] <= +m[2] && +m[2] <= n; }) ? null : 'dane'; },
            tests: (r) => { const w = (n, q, dl, lit = 'AB') => `${n} ${q}\n${wiersze(q, () => { const l = r.int(1, n); return `${r.pick([...lit])} ${l} ${Math.min(n, l + r.int(0, dl - 1))}`; })}`; return ['1 1\nA 1 1', '1 2\nA 1 1\nB 1 1', w(15, 4, 5), w(1000, 40, 40), w(100000, 4000, 30), w(100000, 4000, 100000), w(100000, 3000, 50, 'B')]; },
            solve: (inp) => { const t = toks(inp); const n = Number(t[0]); const o = { A: [], B: [] }; for (let i = 2; i < t.length; i += 3) o[t[i]].push([Number(t[i + 1]), Number(t[i + 2]), 1]); const a = P.poOperacjach(n, o.A), b = P.poOperacjach(n, o.B); const c = [0, 0, 0, 0]; for (let i = 1; i <= n; i++) c[a[i] && b[i] ? 0 : a[i] ? 1 : b[i] ? 2 : 3]++; return lin(c); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> DA(n + 2, 0), DB(n + 2, 0);
    while (q--) {
        char c;
        int l, r;
        cin >> c >> l >> r;
        if (c == 'A') {
            DA[l]++;
            DA[r + 1]--;
        } else {
            DB[l]++;
            DB[r + 1]--;
        }
    }
    int a = 0, b = 0, zielone = 0, zolte = 0, niebieskie = 0, puste = 0;
    for (int i = 1; i <= n; i++) {
        a += DA[i];
        b += DB[i];
        if (a > 0 && b > 0) zielone++;
        else if (a > 0) zolte++;
        else if (b > 0) niebieskie++;
        else puste++;
    }
    cout << zielone << " " << zolte << " " << niebieskie << " " << puste << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-capslock', krok: 10, level: 'latwe',
            title: 'Zwariowany Caps Lock',
            short: 'Każda operacja zamienia małe litery na wielkie i odwrotnie na kawałku napisu. Jaki napis zostanie?',
            tags: ['parzystość', 'napis numerowany od 0'],
            statement: ['Podany jest napis z n małych i wielkich liter alfabetu angielskiego. q razy ktoś zaznaczył kawałek napisu od litery l do litery r (licząc od 1) i odwrócił w nim wielkość liter: małe zamieniły się w wielkie, a wielkie w małe. Wypisz końcowy napis.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jeden wiersz z końcowym napisem.'],
            constraints: ['1 ≤ n ≤ 20 000', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '6 2\nKotEKa\n1 4\n3 6', note: 'Po pierwszej operacji: kOTeKa. Litery 3 i 4 odwracają się drugi raz, więc na końcu jest kOtEkA.' }],
            hint: R`Policz tablicą różnic, ile razy odwrócono każdą literę. Przy parzystej liczbie litera się nie zmienia. Przy nieparzystej: jeśli islower(c), wypisz toupper(c), a w przeciwnym razie tolower(c). Wynik toupper przypisz do zmiennej char, inaczej cout wypisze liczbę. Litera numer i to s[i - 1].`,
            check: (inp) => { const [n, q, s, ...v] = toks(inp); return s.length === Number(n) && s.length <= 20000 && /^[A-Za-z]+$/.test(s) && Number(q) >= 1 && Number(q) <= 4000 && v.length === 2 * Number(q) && v.map(Number).every((x, i, t) => x >= 1 && x <= s.length && (i % 2 === 0 || t[i - 1] <= x)) ? null : 'dane'; },
            tests: (r) => { const AZ = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; const w = (n, q) => `${n} ${q}\n${r.word(n, AZ)}\n${P.operacje(r, n, q)}`; return ['1 1\na\n1 1', '1 2\nZ\n1 1\n1 1', w(12, 5), w(300, 101), w(20000, 4000), w(20000, 3999)]; },
            solve: (inp) => { const [n, q, s, ...v] = toks(inp); const ops = []; for (let i = 0; i < v.length; i += 2) ops.push([Number(v[i]), Number(v[i + 1]), 1]); const a = P.poOperacjach(Number(n), ops); return [...s].map((c, i) => (a[i + 1] % 2 ? (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()) : c)).join(''); },
            cpp: H + R`int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<int> D(n + 2, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;
    }
    int razy = 0;
    for (int i = 1; i <= n; i++) {
        razy += D[i];
        char c = s[i - 1];
        if (razy % 2 == 1) {
            if (islower(c)) c = toupper(c);
            else c = tolower(c);
        }
        cout << c;
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-przesuwany-szyfr', krok: 10, level: 'latwe',
            title: 'Przesuwany szyfr',
            short: 'Na kawałkach napisu litery przesuwają się w alfabecie, w przód albo w tył. Odczytaj, co wyszło.',
            tags: ['alfabet w kółko', 'ujemna reszta', 'suma przesunięć'],
            statement: ['Podany jest napis z n małych liter alfabetu angielskiego. Szyfrowanie składa się z q kroków. W jednym kroku każdą literę od l-tej do r-tej (licząc od 1) przesuwamy w alfabecie o k miejsc: gdy k jest dodatnie — do przodu, a gdy ujemne — do tyłu. Za literą z jest znowu a, a przed a jest z. Wypisz napis po wszystkich krokach.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis.', 'W każdym z następnych q wierszy trzy liczby: l, r i k.'],
            output_format: ['Jeden wiersz z zaszyfrowanym napisem.'],
            constraints: ['1 ≤ n ≤ 20 000', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n', '−10⁶ ≤ k ≤ 10⁶'],
            examples: [{ input: '5 2\nkotek\n1 3 2\n3 5 -5', note: 'Przesunięcia: 2, 2, −3, −5, −5. Z k robi się m, z o — q, z t — q, z e — z, a z ostatniego k — f.' }],
            hint: R`Tablicą różnic policz łączne przesunięcie p każdej litery (long long). Numer litery w alfabecie to s[i - 1] - 'a', od 0 do 25. Nowy numer: ((numer + p) % 26 + 26) % 26 — podwójne modulo naprawia liczby ujemne. Na końcu dodaj 'a' i zapisz do zmiennej char.`,
            check: (inp) => { const [n, q, s, ...v] = toks(inp); if (!(s.length === Number(n) && s.length <= 20000 && /^[a-z]+$/.test(s) && Number(q) >= 1 && Number(q) <= 3000 && v.length === 3 * Number(q))) return 'dane'; const t = v.map(Number); for (let i = 0; i < t.length; i += 3) if (!(t[i] >= 1 && t[i] <= t[i + 1] && t[i + 1] <= s.length && Math.abs(t[i + 2]) <= 1e6)) return 'krok'; return null; },
            tests: (r) => { const w = (n, q, m) => `${n} ${q}\n${r.word(n)}\n${P.operacje(r, n, q, -m, m)}`; return ['1 1\nz\n1 1 1', '1 1\na\n1 1 -1', '3 1\nabc\n1 3 26', w(12, 5, 5), w(300, 100, 1000), w(20000, 3000, 1000000), `20000 3000\n${r.word(20000)}\n${powtorz(3000, '1 20000 -1000000')}`]; },
            solve: (inp) => { const [n, q, s, ...v] = toks(inp); const ops = []; for (let i = 0; i < v.length; i += 3) ops.push(v.slice(i, i + 3).map(Number)); const a = P.poOperacjach(Number(n), ops); return [...s].map((c, i) => String.fromCharCode(97 + ((((c.charCodeAt(0) - 97 + a[i + 1]) % 26) + 26) % 26))).join(''); },
            cpp: H + R`int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<long long> D(n + 2, 0);
    while (q--) {
        int l, r, k;
        cin >> l >> r >> k;
        D[l] += k;
        D[r + 1] -= k;
    }
    long long p = 0;
    for (int i = 1; i <= n; i++) {
        p += D[i];
        long long numer = s[i - 1] - 'a';
        numer = ((numer + p) % 26 + 26) % 26;
        char c = 'a' + numer;
        cout << c;
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-podium', krok: 10, level: 'latwe',
            title: 'Podium',
            short: 'Po q rundach rozdawania punktów wypisz trzy najlepsze osoby. Tablica różnic, a po niej sortowanie.',
            tags: ['odtworzenie + sort', 'pair', 'remisy'],
            statement: ['W konkursie bierze udział n osób. Było q rund. W każdej rundzie punkty zdobyły osoby od l do r, każda po v punktów. Wypisz podium: numery i wyniki trzech najlepszych osób, od najlepszej. Przy równej liczbie punktów wyżej stoi osoba o mniejszym numerze.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Trzy wiersze: numer osoby i liczba punktów.'],
            constraints: ['3 ≤ n ≤ 10⁵', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 1000'],
            examples: [{ input: '5 3\n1 3 10\n3 5 4\n2 2 4', note: 'Punkty: 10, 14, 14, 4, 4. Osoby 2 i 3 mają po 14, więc wyżej stoi osoba 2.' }],
            hint: R`Po odtworzeniu włóż do vectora pary {-punkty, numer} i posortuj rosnąco. Dzięki minusowi najwięcej punktów jest na początku, a przy remisie sort sam ustawi mniejszy numer wyżej. Wypisz trzy pierwsze pary, zmieniając znak punktów z powrotem.`,
            check: (inp) => (nums(inp)[0] < 3 ? 'n' : P.sprawdz({ maxN: 1e5, maxQ: 3000, lo: 1, hi: 1000 })(inp)),
            tests: (r) => ['3 1\n1 3 5', '3 1\n3 3 5', '4 2\n4 4 9\n2 3 9', P.zOperacjami(r, 10, 6, 1, 5), P.zOperacjami(r, 1000, 200, 1, 100), P.zOperacjami(r, 100000, 3000, 1, 1000), P.zOperacjami(r, 100000, 3000, 1, 1000, 20)],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); const a = P.poOperacjach(n, ops); const w = Array.from({ length: n }, (_, i) => i + 1).sort((x, y) => a[y] - a[x] || x - y).slice(0, 3); return w.map((i) => `${i} ${a[i]}`).join('\n'); },
            cpp: DV + R`    vector<pair<long long, int>> osoby;
    long long suma = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        osoby.push_back({-suma, i});
    }
    sort(osoby.begin(), osoby.end());
    for (int i = 0; i < 3; i++) cout << osoby[i].second << " " << -osoby[i].first << "\n";
    return 0;
}`,
        },
        // ================================================================ średnie
        {
            id: 'rz-b-rowny-odcinek', krok: 10, level: 'srednie',
            title: 'Najdłuższy równy odcinek',
            short: 'Spychacze usypały nierówny teren. Gdzie jest najdłuższy kawałek o jednej wysokości? Zajrzyj do samej tablicy D.',
            tags: ['D[i] == 0 znaczy „tak samo jak obok”', 'najdłuższa seria'],
            statement: ['Teren ma n metrów i na początku jest płaski, na wysokości 0. Potem q razy na metrach od l do r dosypano v centymetrów ziemi (v ujemne: zebrano). Szukasz miejsca na boisko, czyli najdłuższego spójnego kawałka, na którym wszystkie metry mają taką samą wysokość. Wypisz jego długość i numer pierwszego metra. Przy remisie wybierz kawałek położony najbliżej początku.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Dwie liczby: długość kawałka i jego początek.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n', '−1000 ≤ v ≤ 1000'],
            examples: [{ input: '9 2\n2 4 5\n5 7 5', note: 'Wysokości: 0, 5, 5, 5, 5, 5, 5, 0, 0. Dwa nasypy stykają się na tej samej wysokości, więc równy kawałek ma 6 metrów i zaczyna się od metra 2.' }],
            hint: R`Metr i ma tę samą wysokość co metr i - 1 dokładnie wtedy, gdy po wszystkich operacjach D[i] == 0. Nie musisz nawet odtwarzać wysokości! Idź i od 2 do n: gdy D[i] == 0, seria rośnie, a gdy nie — zaczyna się nowa seria od i. Uwaga: zapisy w D mogą się skasować (jak w przykładzie), więc patrz na D dopiero po wszystkich operacjach.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 3000, lo: -1000, hi: 1000 }),
            tests: (r) => ['1 1\n1 1 5', '4 1\n1 4 3', '4 2\n1 2 1\n3 4 2', P.zOperacjami(r, 15, 5, -2, 2), P.zOperacjami(r, 1000, 100, -5, 5), P.zOperacjami(r, 100000, 3000, -1000, 1000), P.zOperacjami(r, 100000, 1000, -1, 1, 300), `100000 2\n1 50000 0\n50001 100000 1`],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); const a = P.poOperacjach(n, ops); let best = 0, g = 0, s = 1; for (let i = 1; i <= n; i++) { if (i > 1 && a[i] !== a[i - 1]) s = i; if (i - s + 1 > best) { best = i - s + 1; g = s; } } return `${best} ${g}`; },
            cpp: DV + R`    int start = 1, rekord = 1, gdzie = 1;
    for (int i = 2; i <= n; i++) {
        if (D[i] != 0) start = i;
        if (i - start + 1 > rekord) {
            rekord = i - start + 1;
            gdzie = start;
        }
    }
    cout << rekord << " " << gdzie << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-sklepy-nocne', krok: 10, level: 'srednie',
            title: 'Sklepy nocne',
            short: 'Sklepy otwierają się o różnych godzinach, a niektóre pracują przez północ. Przez ile minut doby otwartych jest co najmniej k?',
            tags: ['doba to okrąg', 'HH:MM na minuty', 'przez północ'],
            statement: ['W mieście jest q sklepów. Sklep otwiera się codziennie o godzinie A i zamyka o godzinie B, obie w zapisie HH:MM. Jest otwarty od minuty A do minuty tuż przed B. Gdy B jest wcześniej niż A, sklep pracuje przez północ, na przykład od 22:00 do 06:00. (A i B są zawsze różne). Wypisz, przez ile minut doby otwartych jest co najmniej k sklepów i o której godzinie jest tak po raz pierwszy od 00:00. Jeśli nigdy, wypisz 0 i kreskę: 0 -'],
            input_format: ['W pierwszym wierszu dwie liczby: q i k.', 'W każdym z następnych q wierszy dwie godziny: A i B.'],
            output_format: ['Liczba minut i godzina w zapisie HH:MM (albo znak -).'],
            constraints: ['1 ≤ k ≤ q ≤ 3000', 'A ≠ B, godziny od 00:00 do 23:59'],
            examples: [{ input: '3 2\n22:00 06:00\n05:30 14:00\n05:00 05:45', note: 'Dwa sklepy naraz są otwarte od 05:00 do 06:00: najpierw pierwszy i trzeci, potem przez chwilę wszystkie, a na końcu pierwszy i drugi. To 60 minut.' }],
            hint: R`Zamień godzinę na minuty: czytaj int g, m oraz char dwukropek, minuta = g * 60 + m. Doba ma 1440 minut, numery od 0 do 1439. Gdy a < b: D[a]++, D[b]--. Gdy a > b, rozetnij na dwa kawałki: od a do końca doby (D[a]++, D[1440]--) i od 0 do b (D[0]++, D[b]--). Przy wypisywaniu dopisz zera wiodące: jeśli liczba < 10, najpierw wypisz "0".`,
            check: (inp) => { const [q, k, ...g] = toks(inp); return Number(q) >= 1 && Number(q) <= 3000 && Number(k) >= 1 && Number(k) <= Number(q) && g.length === 2 * Number(q) && g.every((s, i) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s) && (i % 2 === 0 || g[i - 1] !== s)) ? null : 'dane'; },
            tests: (r) => { const w = (q, k, dl) => `${q} ${k}\n${wiersze(q, () => { const a = r.int(0, 1439); return `${naZegar(a)} ${naZegar((a + r.int(1, dl)) % 1440)}`; })}`; return ['1 1\n00:00 23:59', '1 1\n23:59 00:00', '2 2\n10:00 12:00\n12:00 13:00', '2 2\n20:00 02:00\n01:00 03:00', w(8, 3, 700), w(200, 90, 1000), w(3000, 1500, 1439), w(3000, 1480, 1439), w(3000, 5, 3), `3000 3000\n${powtorz(3000, '18:00 04:00')}`]; },
            solve: (inp) => { const [, k, ...g] = toks(inp); const c = Array(1440).fill(0); for (let i = 0; i < g.length; i += 2) { const b = zegar(g[i + 1]); for (let t = zegar(g[i]); t !== b; t = (t + 1) % 1440) c[t]++; } const ile = c.filter((x) => x >= Number(k)).length; return ile ? `${ile} ${naZegar(c.findIndex((x) => x >= Number(k)))}` : '0 -'; },
            cpp: H + R`int czytaj() {
    int g, m;
    char dwukropek;
    cin >> g >> dwukropek >> m;
    return g * 60 + m;
}

int main() {
    int q, k;
    cin >> q >> k;
    vector<int> D(1445, 0);
    while (q--) {
        int a = czytaj();
        int b = czytaj();
        D[a]++;
        D[b]--;
        if (a > b) D[0]++;
    }
    int ile = 0, minuty = 0, pierwsza = -1;
    for (int i = 0; i < 1440; i++) {
        ile += D[i];
        if (ile >= k) {
            minuty++;
            if (pierwsza == -1) pierwsza = i;
        }
    }
    cout << minuty << " ";
    if (pierwsza == -1) {
        cout << "-\n";
        return 0;
    }
    int g = pierwsza / 60, m = pierwsza % 60;
    if (g < 10) cout << "0";
    cout << g << ":";
    if (m < 10) cout << "0";
    cout << m << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-termostat', krok: 10, level: 'srednie',
            title: 'Termostat w szklarni',
            short: 'Każda roślina daje inny plon, gdy jest jej za zimno, w sam raz i za ciepło. Ustaw temperaturę tak, żeby plon był największy.',
            tags: ['trzy poziomy = trzy przedziały', 'numery pól to temperatury'],
            statement: ['W szklarni rośnie q roślin, a termostat ustawia się na całkowitą temperaturę T od 0 do 100 000 (w setnych stopnia). Roślina i ma swój ulubiony zakres od aᵢ do bᵢ. Gdy T < aᵢ, daje xᵢ gramów plonu, gdy aᵢ ≤ T ≤ bᵢ — yᵢ gramów, a gdy T > bᵢ — zᵢ gramów. Wypisz największy możliwy łączny plon i najniższą temperaturę, która go daje.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z następnych q wierszy pięć liczb: a, b, x, y i z.'],
            output_format: ['Dwie liczby: największy plon i temperatura.'],
            constraints: ['1 ≤ q ≤ 2500', '0 ≤ a ≤ b ≤ 100 000', '0 ≤ x, y, z ≤ 10⁶'],
            examples: [{ input: '2\n10 20 5 9 1\n15 40 0 8 6', note: 'Dla T od 15 do 20 obie rośliny są w swoim zakresie: 9 + 8 = 17.' }],
            hint: R`Roślina to trzy operacje na temperaturach: dodaj x od 0 do a - 1, dodaj y od a do b, dodaj z od b + 1 do 100000. Razem daje to tylko trzy zapisy: D[0] += x, D[a] += y - x, D[b + 1] += z - y. Sprawdź na kartce, że to to samo! Tablica od 0 do 100001.`,
            check: (inp) => { const [q, ...v] = nums(inp); if (!(q >= 1 && q <= 2500 && v.length === 5 * q)) return 'dane'; for (let i = 0; i < v.length; i += 5) if (!(v[i] >= 0 && v[i] <= v[i + 1] && v[i + 1] <= 100000 && v.slice(i + 2, i + 5).every((x) => x >= 0 && x <= 1e6))) return 'roślina'; return null; },
            tests: (r) => { const w = (q, t, m) => `${q}\n${wiersze(q, () => `${lin(P.prz({ int: (a, b) => r.int(0, t) }, t))} ${r.int(0, m)} ${r.int(0, m)} ${r.int(0, m)}`)}`; return ['1\n0 100000 1 2 3', '1\n5 5 3 2 1', '1\n5 7 1 2 3', '1\n100000 100000 9 9 9', w(6, 20, 9), w(300, 1000, 100), w(2500, 100000, 1000000), `2500\n${wiersze(2500, () => { const a = r.int(20000, 60000); return `${a} ${a + r.int(0, 20000)} 0 1000000 0`; })}`]; },
            solve: (inp) => { const [q, ...v] = nums(inp); const ops = []; const M = 100001; for (let i = 0; i < v.length; i += 5) { const [a, b, x, y, z] = v.slice(i, i + 5); if (a > 0) ops.push([1, a, x]); ops.push([a + 1, b + 1, y]); if (b + 2 <= M) ops.push([b + 2, M, z]); } const s = P.poOperacjach(M, ops); const g = pierwszeMaks(s, 1, M); return `${s[g]} ${g - 1}`; },
            cpp: H + R`int main() {
    int q;
    cin >> q;
    const int M = 100000;
    vector<long long> D(M + 2, 0);
    while (q--) {
        int a, b;
        long long x, y, z;
        cin >> a >> b >> x >> y >> z;
        D[0] += x;
        D[a] += y - x;
        D[b + 1] += z - y;
    }
    long long plon = 0, rekord = -1;
    int gdzie = 0;
    for (int t = 0; t <= M; t++) {
        plon += D[t];
        if (plon > rekord) {
            rekord = plon;
            gdzie = t;
        }
    }
    cout << rekord << " " << gdzie << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-razy-dwa-razy-piec', krok: 10, level: 'srednie',
            title: 'Razy dwa, razy pięć',
            short: 'Mnożenie na kawałku? Zliczaj czynniki. Iloma zerami kończy się potem dana liczba?',
            tags: ['wykładniki zamiast liczb', 'dwie tablice różnic', 'min(dwójki, piątki)'],
            statement: ['Tablica ma n pól i na początku na każdym jest liczba 1. Potem q razy wszystkie liczby na polach od l do r pomnożono przez m, gdzie m to 2, 5 albo 10. Liczby zrobiły się tak ogromne, że nie mieszczą się w żadnym typie. Odpowiedz na p pytań: iloma zerami kończy się liczba na polu x?'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i p.', 'W każdym z następnych q wierszy trzy liczby: l, r i m.', 'W każdym z następnych p wierszy jedna liczba x.'],
            output_format: ['p wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q, p ≤ 3000', '1 ≤ l ≤ r ≤ n', 'm to 2, 5 albo 10'],
            examples: [{ input: '5 4 3\n1 4 2\n2 5 5\n4 5 5\n4 4 10\n1\n2\n4', note: 'Na polu 1 jest 2 (zero zer), na polu 2 jest 2 · 5 = 10 (jedno zero), a na polu 4: 2 · 5 · 5 · 10 = 500 (dwa zera).' }],
            hint: R`Zero na końcu bierze się z pary: jedna dwójka i jedna piątka w iloczynie. Zliczaj osobno, ile dwójek i ile piątek trafiło na każde pole: dwie tablice różnic. Mnożenie przez 10 dodaje jedną dwójkę i jedną piątkę. Liczba zer na polu x to min(dwojki[x], piatki[x]).`,
            check: (inp) => { const [n, q, p, ...v] = nums(inp); if (!(n >= 1 && n <= 1e5 && q >= 1 && q <= 3000 && p >= 1 && p <= 3000 && v.length === 3 * q + p)) return 'dane'; for (let i = 0; i < 3 * q; i += 3) if (!(v[i] >= 1 && v[i] <= v[i + 1] && v[i + 1] <= n && [2, 5, 10].includes(v[i + 2]))) return 'mnożenie'; return v.slice(3 * q).every((x) => x >= 1 && x <= n) ? null : 'pytanie'; },
            tests: (r) => { const w = (n, q, p, m = [2, 5, 10]) => `${n} ${q} ${p}\n${P.operacje(r, n, q).split('\n').map((s) => `${s} ${r.pick(m)}`).join('\n')}\n${r.arr(p, 1, n).join('\n')}`; return ['1 1 1\n1 1 10\n1', '2 2 2\n1 2 2\n2 2 5\n1\n2', w(10, 8, 10), w(500, 200, 200), w(100000, 3000, 3000), w(100000, 3000, 3000, [2, 2, 2, 5]), w(1000, 3000, 1000, [10])]; },
            solve: (inp) => { const { n, ops, reszta } = P.czytaj(inp, { k: 3 }); const d = P.poOperacjach(n, ops.map(([l, r, m]) => [l, r, m === 5 ? 0 : 1])), f = P.poOperacjach(n, ops.map(([l, r, m]) => [l, r, m === 2 ? 0 : 1])); return reszta.map((x) => Math.min(d[x], f[x])).join('\n'); },
            cpp: H + R`int main() {
    int n, q, p;
    cin >> n >> q >> p;
    vector<int> D2(n + 2, 0), D5(n + 2, 0);
    while (q--) {
        int l, r, m;
        cin >> l >> r >> m;
        if (m == 2 || m == 10) {
            D2[l]++;
            D2[r + 1]--;
        }
        if (m == 5 || m == 10) {
            D5[l]++;
            D5[r + 1]--;
        }
    }
    for (int i = 1; i <= n; i++) {
        D2[i] += D2[i - 1];
        D5[i] += D5[i - 1];
    }
    while (p--) {
        int x;
        cin >> x;
        cout << min(D2[x], D5[x]) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'rz-b-xor-na-kawalku', krok: 10, level: 'srednie',
            title: 'XOR na kawałku',
            short: 'Zamiast dodawania jest XOR. Co wpisać na początku kawałka, a co za jego końcem, żeby zmiana się skasowała?',
            tags: ['XOR zamiast +', 'D[l] ^= v, D[r + 1] ^= v'],
            statement: ['Tablica a ma n zer. Potem q razy każdą liczbę na polach od l do r zamieniono na a[i] ^ v (XOR, w C++ znak ^). Wypisz końcową tablicę.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Jeden wiersz z n liczbami.'],
            constraints: ['1 ≤ n ≤ 2000', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n', '0 ≤ v < 2³⁰'],
            examples: [{ input: '5 2\n1 3 6\n2 5 3', note: 'Na polach 2 i 3 działają obie operacje: 6 ^ 3 = 5.' }],
            hint: R`Przy dodawaniu zmianę kasuje odejmowanie. Przy XOR zmianę kasuje ten sam XOR jeszcze raz, bo v ^ v = 0. Zapisz więc D[l] ^= v oraz D[r + 1] ^= v, a odtwarzaj przez biezacy ^= D[i].`,
            check: P.sprawdz({ maxN: 2000, maxQ: 4000, lo: 0, hi: 2 ** 30 - 1 }),
            tests: (r) => ['1 1\n1 1 0', '3 2\n1 3 7\n1 3 7', P.zOperacjami(r, 10, 6, 0, 15), P.zOperacjami(r, 200, 100, 0, 2 ** 30 - 1), P.zOperacjami(r, 2000, 4000, 0, 2 ** 30 - 1), P.zOperacjami(r, 2000, 3000, 0, 1)],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); const a = Array(n).fill(0); for (const [l, r, v] of ops) for (let i = l - 1; i < r; i++) a[i] ^= v; return lin(a); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] ^= v;
        D[r + 1] ^= v;
    }
    int biezacy = 0;
    for (int i = 1; i <= n; i++) {
        biezacy ^= D[i];
        cout << biezacy << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-najlepsze-ustawienie', krok: 10, level: 'srednie',
            title: 'Ustaw liczby jak najlepiej',
            short: 'Znasz wszystkie pytania o sumy z góry i możesz przestawić liczby. Jak zrobić, żeby odpowiedzi były największe?',
            tags: ['ile razy liczy się każde miejsce', 'dwa sortowania'],
            statement: ['Masz n liczb i q pytań. Każde pytanie to para l, r, a odpowiedź to suma liczb stojących na miejscach od l do r. Zanim ktoś zacznie odpowiadać, możesz poustawiać liczby w dowolnej kolejności. Wypisz największą możliwą sumę wszystkich odpowiedzi.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jedna liczba — największa suma odpowiedzi.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 3000', '1 ≤ każda liczba ≤ 10⁶', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '3 3\n5 3 2\n1 2\n2 3\n1 3', note: 'Miejsce 2 jest w trzech pytaniach, a miejsca 1 i 3 — w dwóch. Na miejscu 2 stawiamy więc 5: 3 · 5 + 2 · 3 + 2 · 2 = 25.' }],
            hint: R`Policz tablicą różnic, w ilu pytaniach występuje każde miejsce. Liczba na miejscu i doda się do sumy właśnie tyle razy. Największą liczbę daj tam, gdzie liczy się najwięcej razy, drugą na drugie takie miejsce i tak dalej. W programie: posortuj liczby, posortuj ile[] i dodaj iloczyny par. Wynik dochodzi do 1,5 · 10¹³.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); if (!(n >= 1 && n <= 5000 && q >= 1 && q <= 3000 && v.length === n + 2 * q)) return 'dane'; return v.slice(0, n).every((x) => x >= 1 && x <= 1e6) && v.slice(n).every((x, i, t) => x >= 1 && x <= n && (i % 2 === 0 || t[i - 1] <= x)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q, m) => `${n} ${q}\n${lin(r.arr(n, 1, m))}\n${P.operacje(r, n, q)}`; return ['1 1\n7\n1 1', '4 1\n1 2 3 4\n3 3', w(8, 5, 10), w(300, 200, 1000), w(5000, 3000, 1000000), `5000 3000\n${lin(Array(5000).fill(1000000))}\n${powtorz(3000, '1 5000')}`]; },
            solve: (inp) => { const { n, a, ops } = P.czytaj(inp, { start: true, v: false }); const c = Array.from(P.poOperacjach(n, ops).slice(1, n + 1)).sort((x, y) => x - y); a.sort((x, y) => x - y); return String(a.reduce((s, x, i) => s + x * c[i], 0)); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> a(n), ile(n);
    for (auto &x : a) cin >> x;
    vector<int> D(n + 2, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;
    }
    long long suma = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        ile[i - 1] = suma;
    }
    sort(a.begin(), a.end());
    sort(ile.begin(), ile.end());
    long long wynik = 0;
    for (int i = 0; i < n; i++) wynik += a[i] * ile[i];
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-podroz-koleja', krok: 10, level: 'srednie',
            title: 'Podróż koleją',
            short: 'Zwiedzasz miasta w podanej kolejności, tam i z powrotem. Na których odcinkach opłaca się kupić kartę?',
            tags: ['ile razy przejeżdżasz odcinek', 'dwie opcje na odcinek', 'min'],
            statement: ['Wzdłuż torów leży n miast ponumerowanych od 1 do n. Odcinek i łączy miasta i oraz i + 1. Zwiedzasz m miast w kolejności p₁, p₂, …, pₘ i między kolejnymi miastami jedziesz pociągiem przez wszystkie odcinki po drodze. Zwykły bilet na jeden przejazd odcinkiem i kosztuje Aᵢ. Możesz też kupić kartę na ten odcinek za Cᵢ i wtedy każdy przejazd nim kosztuje tylko Bᵢ (Bᵢ < Aᵢ). Karta na jeden odcinek nie działa na innych. Wypisz najmniejszy koszt całej podróży.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i m.', 'W drugim wierszu m liczb: p₁, …, pₘ (sąsiednie są różne).', 'W każdym z następnych n − 1 wierszy trzy liczby: Aᵢ, Bᵢ i Cᵢ.'],
            output_format: ['Jedna liczba — najmniejszy koszt.'],
            constraints: ['2 ≤ n, m ≤ 4000', '1 ≤ Bᵢ < Aᵢ ≤ 10⁵', '1 ≤ Cᵢ ≤ 10⁵'],
            examples: [{ input: '4 4\n1 3 2 4\n120 90 100\n110 50 80\n250 70 130', note: 'Odcinek 1 przejeżdżasz raz, odcinek 2 trzy razy, a odcinek 3 raz. Koszty: min(120, 190) + min(330, 230) + min(250, 200) = 120 + 230 + 200 = 550.' }],
            hint: R`Przejazd z miasta x do y (gdy x > y, zamień je) używa odcinków od x do y - 1, więc D[x]++ i D[y]--. Po odtworzeniu wiesz, że odcinkiem i jedziesz ile razy. Każdy odcinek rozstrzygasz osobno: min(A * ile, C + B * ile). Dodaj te minima, w long long.`,
            check: (inp) => { const [n, m, ...v] = nums(inp); if (!(n >= 2 && n <= 4000 && m >= 2 && m <= 4000 && v.length === m + 3 * (n - 1))) return 'dane'; if (!v.slice(0, m).every((x, i, t) => x >= 1 && x <= n && (!i || t[i - 1] !== x))) return 'miasta'; for (let i = m; i < v.length; i += 3) if (!(v[i + 1] >= 1 && v[i + 1] < v[i] && v[i] <= 1e5 && v[i + 2] >= 1 && v[i + 2] <= 1e5)) return 'ceny'; return null; },
            tests: (r) => { const tr = (n, m) => { const t = [r.int(1, n)]; while (t.length < m) { const x = r.int(1, n); if (x !== t[t.length - 1]) t.push(x); } return t; }; const w = (n, t, a = 100000, c = 100000) => `${n} ${t.length}\n${lin(t)}\n${wiersze(n - 1, () => { const A = r.int(2, a); return `${A} ${r.int(1, A - 1)} ${r.int(1, c)}`; })}`; return ['2 2\n1 2\n5 3 1', '2 2\n2 1\n5 3 9', w(6, tr(6, 5), 100, 200), w(300, tr(300, 200)), w(4000, tr(4000, 4000)), w(4000, tr(4000, 2)), w(4000, Array.from({ length: 4000 }, (_, i) => (i % 2 ? 4000 : 1)))]; },
            solve: (inp) => { const [n, m, ...v] = nums(inp); const ops = []; for (let i = 1; i < m; i++) ops.push([Math.min(v[i], v[i - 1]), Math.max(v[i], v[i - 1]) - 1, 1]); const c = P.poOperacjach(n, ops); let w = 0; for (let i = 1; i < n; i++) { const [A, B, C] = v.slice(m + 3 * (i - 1), m + 3 * i); w += Math.min(A * c[i], C + B * c[i]); } return String(w); },
            cpp: H + R`int main() {
    int n, m;
    cin >> n >> m;
    vector<int> D(n + 2, 0);
    int skad;
    cin >> skad;
    for (int i = 1; i < m; i++) {
        int dokad;
        cin >> dokad;
        D[min(skad, dokad)]++;
        D[max(skad, dokad)]--;
        skad = dokad;
    }
    long long ile = 0, wynik = 0;
    for (int i = 1; i < n; i++) {
        long long A, B, C;
        cin >> A >> B >> C;
        ile += D[i];
        wynik += min(A * ile, C + B * ile);
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-brakujace-dyzury', krok: 10, level: 'srednie',
            title: 'Brakujące dyżury',
            short: 'Część dyżurów jest już obsadzona. Ile najmniej nowych dyżurów trzeba dodać, żeby każdego dnia było dokładnie tylu ratowników, ilu trzeba?',
            tags: ['najpierw odtwórz, potem zlicz ruchy', 'suma dodatnich różnic'],
            statement: ['Sezon na basenie ma n dni. W dniu i ma dyżurować dokładnie tᵢ ratowników. Zgłosiło się już q osób, a każda dyżuruje od dnia l do dnia r. Trzeba zatrudnić jeszcze kilka osób. Każda nowa osoba także dyżuruje przez jeden spójny okres dni, który ustalasz sam. Wypisz najmniejszą liczbę nowych osób, dzięki którym każdego dnia dyżurów będzie dokładnie tyle, ile potrzeba. (Zgłoszonych osób nigdy nie jest za dużo).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb: t₁, …, tₙ.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jedna liczba — ile osób trzeba zatrudnić.'],
            constraints: ['1 ≤ n ≤ 10⁴', '1 ≤ q ≤ 3000', '0 ≤ tᵢ ≤ 10⁹'],
            examples: [{ input: '6 2\n2 3 3 1 2 2\n1 3\n3 4', note: 'Zgłoszeni obsadzają 1, 1, 2, 1, 0, 0 dyżurów. Brakuje 1, 2, 1, 0, 2, 2. Wystarczą cztery osoby: 1–3, 2–2 i dwie na 5–6.' }],
            hint: R`Dwa etapy. Najpierw tablica różnic powie, ilu ratowników już jest każdego dnia, więc brak[i] = t[i] - jest[i]. Potem to zadanie „Mur z klocków”: z kawałków po +1 trzeba ułożyć dokładnie brak[1], …, brak[n]. Odpowiedź to suma max(0, brak[i] - brak[i - 1]), gdzie brak[0] = 0.`,
            check: (inp) => { const e = (() => { const [n, q, ...v] = nums(inp); return n >= 1 && n <= 1e4 && q >= 1 && q <= 3000 && v.length === n + 2 * q && v.slice(0, n).every((x) => x >= 0 && x <= 1e9) && v.slice(n).every((x, i, t) => x >= 1 && x <= n && (i % 2 === 0 || t[i - 1] <= x)); })(); if (!e) return 'dane'; const { n, a, ops } = P.czytaj(inp, { start: true, v: false }); const c = P.poOperacjach(n, ops); return a.every((x, i) => x >= c[i + 1]) ? null : 'za dużo zgłoszonych'; },
            tests: (r) => { const w = (n, q, m, dl) => { const o = P.operacje(r, n, q, undefined, undefined, dl); const c = P.poOperacjach(n, o.split('\n').map((s) => [...nums(s), 1])); return `${n} ${q}\n${lin(Array.from({ length: n }, (_, i) => c[i + 1] + r.int(0, m)))}\n${o}`; }; return ['1 1\n1\n1 1', '3 1\n5 1 5\n1 3', w(10, 4, 3), w(500, 100, 5, 20), w(10000, 3000, 0), w(10000, 3000, 999990000), w(10000, 3000, 1, 50)]; },
            solve: (inp) => { const { n, a, ops } = P.czytaj(inp, { start: true, v: false }); const c = P.poOperacjach(n, ops); let p = 0, w = 0; for (let i = 0; i < n; i++) { const b = a[i] - c[i + 1]; if (b > p) w += b - p; p = b; } return String(w); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> t(n + 1), D(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> t[i];
    while (q--) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;
    }
    long long jest = 0, poprzedni = 0, wynik = 0;
    for (int i = 1; i <= n; i++) {
        jest += D[i];
        long long brak = t[i] - jest;
        if (brak > poprzedni) wynik += brak - poprzedni;
        poprzedni = brak;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-mur-na-zywo', krok: 10, level: 'srednie',
            title: 'Mur, który ciągle się zmienia',
            short: 'Architekt co chwilę zmienia plan na kawałku muru, a Ty po każdej zmianie masz od razu podać najmniejszą liczbę ruchów.',
            tags: ['odpowiedź po każdej zmianie', 'zmieniają się tylko dwie różnice', 'O(1) na zmianę'],
            statement: ['Plan muru to wysokości a₁, …, aₙ. Mur budujesz tak jak w zadaniu „Mur z klocków”: w jednym ruchu dokładasz po jednym klocku na każdą kolumnę z wybranego spójnego kawałka. Architekt q razy zmienia plan: do wysokości kolumn od l do r dodaje v (v może być ujemne, ale wysokości w planie nigdy nie spadają poniżej zera). Po każdej zmianie wypisz, ile najmniej ruchów potrzeba, żeby zbudować od zera mur według aktualnego planu.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb: a₁, …, aₙ.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['q wierszy — odpowiedzi po kolejnych zmianach.'],
            constraints: ['1 ≤ n ≤ 10⁴', '1 ≤ q ≤ 1800', '0 ≤ aᵢ ≤ 10⁹', '−10⁵ ≤ v ≤ 10⁵'],
            examples: [{ input: '5 2\n1 3 2 0 2\n4 4 2\n1 2 4', note: 'Po pierwszej zmianie plan to 1, 3, 2, 2, 2, a różnice 1, 2, −1, 0, 0: potrzeba 3 ruchów. Po drugiej 5, 7, 2, 2, 2: różnice 5, 2, −5, 0, 0, czyli 7 ruchów.' }],
            hint: R`Odpowiedź to suma dodatnich różnic. Policz ją raz na początku i trzymaj w zmiennej wynik. Zmiana na kawałku rusza tylko D[l] i D[r + 1] (gdy r = n, to drugie pole już się nie liczy). Dla każdego z nich: odejmij od wyniku max(0, stare D), zmień D, dodaj max(0, nowe D).`,
            check: (inp) => { const e = P.sprawdz({ maxN: 1e4, maxQ: 1800, lo: -1e5, hi: 1e5, start: [0, 1e9] })(inp); if (e) return e; const { n, q, a, ops } = P.czytaj(inp, { start: true }); if (n * q > 2e7 || Math.min(...a) >= 1800 * 1e5) return null; for (const [l, r, v] of ops) for (let i = l - 1; i < r; i++) if ((a[i] += v) < 0) return 'ujemna wysokość'; return null; },
            tests: (r) => { const w = (n, q, lo, hi, m) => `${n} ${q}\n${lin(r.arr(n, lo, hi))}\n${P.operacje(r, n, q, -m, m)}`; return ['1 2\n5\n1 1 -5\n1 1 3', '3 2\n0 0 0\n1 3 4\n2 2 -4', w(8, 6, 60, 70, 9), w(200, 100, 100000, 100100, 900), w(10000, 1800, 180000000, 1000000000, 100000), w(9999, 1800, 180000000, 180000010, 100000), `10000 1800\n${lin(Array.from({ length: 10000 }, (_, i) => (i % 2 ? 1000000000 : 200000000)))}\n${wiersze(1800, (i) => `${2 + 2 * i} ${2 + 2 * i} -100000`)}`]; },
            solve: (inp) => { const { n, a, ops } = P.czytaj(inp, { start: true }); const d = a.map((x, i) => x - (i ? a[i - 1] : 0)); let w = d.reduce((s, x) => s + Math.max(0, x), 0); const zm = (i, v) => { if (i >= n) return; w += Math.max(0, d[i] + v) - Math.max(0, d[i]); d[i] += v; }; return ops.map(([l, r, v]) => { zm(l - 1, v); zm(r, -v); return w; }).join('\n'); },
            cpp: H + R`int n, q;
vector<long long> D;
long long wynik = 0;

void zmien(int i, long long v) {
    if (i > n) return;
    wynik -= max(0LL, D[i]);
    D[i] += v;
    wynik += max(0LL, D[i]);
}

int main() {
    cin >> n >> q;
    D.assign(n + 2, 0);
    wynik = 0;
    long long poprzedni = 0;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        D[i] = x - poprzedni;
        wynik += max(0LL, D[i]);
        poprzedni = x;
    }
    while (q--) {
        int l, r;
        long long v;
        cin >> l >> r >> v;
        zmien(l, v);
        zmien(r + 1, -v);
        cout << wynik << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'rz-b-zwolnij-jednego', krok: 10, level: 'srednie',
            title: 'Zwolnij jednego strażnika',
            short: 'Trzeba zrezygnować z jednego strażnika tak, żeby pilnowanych było jak najwięcej godzin. Którego?',
            tags: ['godziny z dokładnie jednym', 'prefiks zliczający jedynki', 'dla każdego O(1)'],
            statement: ['Muzeum pilnuje q strażników, a i-ty pracuje od godziny lᵢ do godziny rᵢ włącznie (godziny mają numery od 1 do n). Budżet się skurczył i jednego strażnika trzeba zwolnić. Godzina jest pilnowana, gdy pracuje wtedy co najmniej jeden strażnik. Wypisz, ile najwięcej godzin może być pilnowanych po zwolnieniu jednej osoby, i numer strażnika, którego trzeba zwolnić. Przy remisie wybierz najmniejszy numer.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Dwie liczby: liczba pilnowanych godzin i numer zwolnionego strażnika.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '10 3\n1 5\n4 8\n7 9', note: 'Pilnowane są godziny 1–9. Bez strażnika 1 tracimy godziny 1–3, bez 2 tylko godzinę 6, bez 3 tylko godzinę 9. Strażnicy 2 i 3 są tak samo dobrzy do zwolnienia, wybieramy numer 2.' }],
            hint: R`Gdy zwalniasz strażnika od l do r, tracisz tylko te godziny z jego kawałka, w których był SAM. Policz tablicą różnic, ilu strażników jest o każdej godzinie, a potem tablicę J: J[i] = ile godzin od 1 do i ma dokładnie jednego strażnika. Strata to J[r] - J[l - 1]. Wynik: wszystkie pilnowane godziny minus najmniejsza strata.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 4000 }),
            tests: (r) => { const w = (n, q, dl) => `${n} ${q}\n${wiersze(q, () => { const l = r.int(1, n); return `${l} ${Math.min(n, l + r.int(0, dl - 1))}`; })}`; return ['1 1\n1 1', '5 2\n1 5\n1 5', '6 2\n1 3\n4 6', w(12, 4, 6), w(200, 20, 30), w(100000, 4000, 40), w(100000, 4000, 20), w(100000, 1500, 200), w(100000, 1, 100000)]; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); const a = P.poOperacjach(n, ops); let wsz = 0; const j = [0]; for (let i = 1; i <= n; i++) { if (a[i] > 0) wsz++; j.push(j[i - 1] + (a[i] === 1 ? 1 : 0)); } let b = Infinity, g = 0; ops.forEach(([l, r], i) => { const s = j[r] - j[l - 1]; if (s < b) { b = s; g = i + 1; } }); return `${wsz - b} ${g}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> l(q + 1), r(q + 1), D(n + 2, 0), J(n + 1, 0);
    for (int i = 1; i <= q; i++) {
        cin >> l[i] >> r[i];
        D[l[i]]++;
        D[r[i] + 1]--;
    }
    int ilu = 0, pilnowane = 0;
    for (int i = 1; i <= n; i++) {
        ilu += D[i];
        if (ilu > 0) pilnowane++;
        J[i] = J[i - 1] + (ilu == 1 ? 1 : 0);
    }
    int strata = n + 1, kto = 0;
    for (int i = 1; i <= q; i++) {
        int s = J[r[i]] - J[l[i] - 1];
        if (s < strata) {
            strata = s;
            kto = i;
        }
    }
    cout << pilnowane - strata << " " << kto << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-najdluzszy-szczyt', krok: 10, level: 'srednie',
            title: 'Najdłuższe godziny szczytu',
            short: 'Oś czasu ma miliard sekund. Jak długo bez przerwy było w sklepie co najmniej k klientów?',
            tags: ['mapa zdarzeń', 'sklejanie sąsiednich kawałków', 'co najmniej k'],
            statement: ['Do sklepu weszło q klientów. Klient i był w środku od chwili aᵢ do chwili bᵢ. Godziny szczytu to czas, gdy w sklepie jest co najmniej k klientów. Wypisz długość najdłuższego nieprzerwanego szczytu i chwilę, w której się zaczął. Przy remisie wybierz wcześniejszy. Gdy w tej samej chwili ktoś wychodzi, a ktoś inny wchodzi, szczyt się nie przerywa, o ile klientów nadal jest co najmniej k. Jeśli szczytu nie było, wypisz 0 0.'],
            input_format: ['W pierwszym wierszu dwie liczby: q i k.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['Dwie liczby: długość szczytu i jego początek (albo 0 0).'],
            constraints: ['1 ≤ k ≤ q ≤ 3000', '0 ≤ a < b ≤ 10⁹'],
            examples: [{ input: '4 2\n0 10\n4 20\n10 15\n30 40', note: 'Co najmniej dwóch klientów jest od 4 do 15: w chwili 10 pierwszy wychodzi, a trzeci wchodzi. To 11 sekund.' }],
            hint: R`Zbuduj mapę D[a]++, D[b]--. Dzięki mapie wszystkie zmiany z jednej chwili od razu się sumują. Idąc po niej, po doliczeniu zmiany sprawdź: jeśli było < k, a teraz jest >= k, szczyt się zaczyna (zapamiętaj start). Jeśli było >= k, a teraz jest < k, szczyt się kończy i trwał x - start. Gdy zmiana niczego nie przekracza, nic nie rób.`,
            check: (inp) => { const [q, k, ...d] = nums(inp); return q >= 1 && q <= 3000 && k >= 1 && k <= q && d.length === 2 * q && d.every((x, i) => x >= 0 && x <= 1e9 && (i % 2 === 0 || d[i - 1] < x)) ? null : 'dane'; },
            tests: (r) => { const w = (q, k, m, dl) => `${q} ${k}\n${wiersze(q, () => { const a = r.int(0, m - 1); return `${a} ${Math.min(m, a + r.int(1, dl))}`; })}`; return ['1 1\n0 1000000000', '2 2\n0 5\n5 9', '3 1\n0 5\n5 9\n9 10', w(8, 2, 30, 8), w(300, 4, 10000, 200), w(3000, 1000, 1000000000, 1000000000), w(3000, 3, 1000000000, 1000000), w(3000, 1, 1000000000, 400000), w(3000, 1, 5000, 4)]; },
            solve: (inp) => { const [q, k, ...d] = nums(inp); const m = new Map(); d.forEach((x, i) => m.set(x, (m.get(x) || 0) + (i % 2 ? -1 : 1))); const z = [...m].sort((a, b) => a[0] - b[0]); let c = 0, s = -1, b = 0, g = 0; for (const [x, v] of z) { const st = c; c += v; if (st < k && c >= k) s = x; if (st >= k && c < k && x - s > b) { b = x - s; g = s; } } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int q, k;
    cin >> q >> k;
    map<int, int> D;
    while (q--) {
        int a, b;
        cin >> a >> b;
        D[a]++;
        D[b]--;
    }
    int ile = 0, start = 0, rekord = 0, gdzie = 0;
    for (auto [x, zmiana] : D) {
        int przedtem = ile;
        ile += zmiana;
        if (przedtem < k && ile >= k) start = x;
        if (przedtem >= k && ile < k && x - start > rekord) {
            rekord = x - start;
            gdzie = start;
        }
    }
    cout << rekord << " " << gdzie << "\n";
    return 0;
}`,
        },
        // ================================================================ trudne
        {
            id: 'rz-b-zwolnij-dwoch', krok: 10, level: 'trudne',
            title: 'Zwolnij dwóch strażników',
            short: 'Teraz trzeba zwolnić dwie osoby naraz. Uważaj na godziny, których pilnowali tylko we dwóch.',
            tags: ['wszystkie pary', 'prefiks jedynek i prefiks dwójek', 'część wspólna'],
            statement: ['Muzeum pilnuje q strażników, a i-ty pracuje od godziny lᵢ do godziny rᵢ włącznie. Trzeba zwolnić dokładnie dwóch. Wypisz, ile najwięcej godzin może być potem pilnowanych, czyli takich, w których pracuje co najmniej jeden strażnik.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jedna liczba — największa liczba pilnowanych godzin.'],
            constraints: ['1 ≤ n ≤ 10⁵', '2 ≤ q ≤ 1500', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '10 4\n1 6\n4 6\n4 9\n8 10', note: 'Bez strażników 2 i 4 pilnowane są godziny 1–9, tracimy tylko godzinę 10. Każda inna para jest gorsza albo taka sama.' }],
            hint: R`Zwalniając parę (i, j), tracisz: godziny, w których i był sam, godziny, w których j był sam, oraz godziny, w których byli dokładnie we dwóch — a te leżą w części wspólnej ich kawałków. Zrób dwa prefiksy: J (godziny z dokładnie jednym strażnikiem) i W (z dokładnie dwoma). Część wspólna to od max(l) do min(r); jeśli jest pusta, trzeci składnik wynosi 0. Par jest około miliona, każda w O(1).`,
            check: (inp) => (nums(inp)[1] < 2 ? 'q' : P.sprawdz({ maxN: 1e5, maxQ: 1500 })(inp)),
            tests: (r) => { const w = (n, q, dl) => `${n} ${q}\n${wiersze(q, () => { const l = r.int(1, n); return `${l} ${Math.min(n, l + r.int(0, dl - 1))}`; })}`; return ['1 2\n1 1\n1 1', '5 2\n1 2\n4 5', '6 3\n1 4\n1 4\n3 6', w(12, 5, 6), w(30, 8, 10), w(500, 40, 50), w(100000, 1500, 150), w(100000, 1500, 90), w(100000, 300, 1000), `100000 1500\n${wiersze(1500, (i) => { const k = Math.floor(i / 2) * 120 + 1; return `${k} ${k + 100 + (i % 5)}`; })}`]; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); const a = P.poOperacjach(n, ops); let wsz = 0; const j = [0], d = [0]; for (let i = 1; i <= n; i++) { if (a[i] > 0) wsz++; j.push(j[i - 1] + (a[i] === 1 ? 1 : 0)); d.push(d[i - 1] + (a[i] === 2 ? 1 : 0)); } const s = ops.map(([l, r]) => j[r] - j[l - 1]); let b = Infinity; for (let x = 0; x < ops.length; x++) for (let y = 0; y < x; y++) { const l = Math.max(ops[x][0], ops[y][0]), r = Math.min(ops[x][1], ops[y][1]); b = Math.min(b, s[x] + s[y] + (l <= r ? d[r] - d[l - 1] : 0)); } return String(wsz - b); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> l(q), r(q), D(n + 2, 0), J(n + 1, 0), W(n + 1, 0);
    for (int i = 0; i < q; i++) {
        cin >> l[i] >> r[i];
        D[l[i]]++;
        D[r[i] + 1]--;
    }
    int ilu = 0, pilnowane = 0;
    for (int i = 1; i <= n; i++) {
        ilu += D[i];
        if (ilu > 0) pilnowane++;
        J[i] = J[i - 1] + (ilu == 1 ? 1 : 0);
        W[i] = W[i - 1] + (ilu == 2 ? 1 : 0);
    }
    int strata = n + 1;
    for (int i = 0; i < q; i++) {
        for (int j = i + 1; j < q; j++) {
            int s = J[r[i]] - J[l[i] - 1] + J[r[j]] - J[l[j] - 1];
            int a = max(l[i], l[j]), b = min(r[i], r[j]);
            if (a <= b) s += W[b] - W[a - 1];
            strata = min(strata, s);
        }
    }
    cout << pilnowane - strata << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-szeroka-packa', krok: 10, level: 'trudne',
            title: 'Szeroka packa',
            short: 'Packa odwraca zawsze dokładnie k żetonów z rzędu. Ile uderzeń wystarczy, żeby wszystkie leżały orłem do góry?',
            tags: ['różnice pisane w trakcie przejścia', 'od lewej nie ma wyboru', 'zachłannie'],
            statement: ['Na stole leży w rzędzie n żetonów, każdy orłem (O) albo reszką (R) do góry. Uderzenie packą odwraca dokładnie k kolejnych żetonów. Packa musi trafić w całości w rząd żetonów. Wypisz najmniejszą liczbę uderzeń, po której wszystkie żetony leżą orłem do góry, albo słowo NIE, jeśli to niemożliwe.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu napis z n liter O i R.'],
            output_format: ['Jedna liczba albo słowo NIE.'],
            constraints: ['1 ≤ k ≤ n ≤ 60 000'],
            examples: [{ input: '7 3\nORROROO', note: 'Uderzenie w żetony 2–4 daje OOORROO (czwarty też się odwrócił). Uderzenie w 4–6 daje OOOOORO. Teraz trzeba by uderzyć w 6–8, ale żetonu 8 nie ma, więc odpowiedź to NIE.' }, { input: '6 2\nORROOO', note: 'Wystarczy jedno uderzenie w żetony 2 i 3.' }],
            hint: R`Patrz na pierwszy żeton od lewej. Jeśli leży reszką, MUSISZ uderzyć w kawałek, który się od niego zaczyna — nic innego już go nie poprawi bez psucia wcześniejszych. Potem przechodzisz do następnego. Nie odwracaj żetonów pętlą po k: trzymaj tablicę D i sumę na bieżąco. Uderzenie w miejscu i to D[i]++, D[i + k]--. Żeton i jest odwrócony, gdy suma jest nieparzysta. Jeśli trzeba uderzyć, a i + k - 1 > n, odpowiedź to NIE.`,
            check: (inp) => { const [n, k, s] = toks(inp); return s.length === Number(n) && s.length <= 60000 && Number(k) >= 1 && Number(k) <= s.length && /^[OR]+$/.test(s) ? null : 'dane'; },
            tests: (r) => { const w = (s, k) => `${s.length} ${k}\n${s}`; const dobry = (n, k, u) => { const d = Array(n + 2).fill(0); for (let i = 0; i < u; i++) { const l = r.int(1, n - k + 1); d[l] ^= 1; d[l + k] ^= 1; } let c = 0, s = ''; for (let i = 1; i <= n; i++) { c ^= d[i]; s += c ? 'R' : 'O'; } return w(s, k); }; return [w('O', 1), w('R', 1), w('RR', 2), w('RO', 2), dobry(12, 3, 4), dobry(300, 7, 90), dobry(60000, 100, 20000), dobry(60000, 30000, 15000), w(r.word(60000, 'OR'), 1), w(r.word(60000, 'OR'), 5), dobry(59999, 2, 40000)]; },
            solve: (inp) => { const [n, k, s] = toks(inp); const N = Number(n), K = Number(k); const d = new Uint8Array(N + K + 1); let c = 0, w = 0; for (let i = 0; i < N; i++) { c ^= d[i]; if ((s[i] === 'R') !== (c === 1)) { if (i + K > N) return 'NIE'; w++; c ^= 1; d[i + K] ^= 1; } } return String(w); },
            cpp: H + R`int main() {
    int n, k;
    string s;
    cin >> n >> k >> s;
    vector<int> D(n + k + 2, 0);
    int odwrocen = 0, uderzenia = 0;
    for (int i = 1; i <= n; i++) {
        odwrocen += D[i];
        bool reszka = (s[i - 1] == 'R');
        if (odwrocen % 2 == 1) reszka = !reszka;
        if (reszka) {
            if (i + k - 1 > n) {
                cout << "NIE\n";
                return 0;
            }
            uderzenia++;
            odwrocen++;
            D[i + k]--;
        }
    }
    cout << uderzenia << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-wulkany', krok: 10, level: 'trudne',
            title: 'Wyspa wulkanów',
            short: 'Każdy wulkan usypuje stożek: najwyżej pośrodku, coraz niżej na boki. Gdzie powstanie najwyższy szczyt?',
            tags: ['stożek = trzy zapisy w drugiej tablicy różnic', 'zapas z obu stron'],
            statement: ['Wyspa ma n kilometrów i na początku jest płaska. Wybuchło q wulkanów. Wulkan o sile s na kilometrze x podnosi teren o s metrów na kilometrze x, o s − 1 na kilometrach x − 1 i x + 1, o s − 2 na x − 2 i x + 2 i tak dalej, aż do 1 metra w odległości s − 1. To, co wypada poza wyspę, wpada do morza i się nie liczy. Wypisz wysokość najwyższego miejsca wyspy i numer pierwszego takiego kilometra.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: x i s.'],
            output_format: ['Dwie liczby: największa wysokość i numer kilometra.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ x ≤ n', '1 ≤ s ≤ 10⁵'],
            examples: [{ input: '7 2\n3 3\n5 2', note: 'Pierwszy wulkan: 1, 2, 3, 2, 1, 0, 0. Drugi: 0, 0, 0, 1, 2, 1, 0. Razem: 1, 2, 3, 3, 3, 1, 0.' }],
            hint: R`Zapisz różnice jednego stożka: +1 na polach od x - s + 1 do x (wspinaczka), potem -1 od x + 1 do x + s (zejście). To dwie operacje na kawałkach, więc w tablicy E wystarczą trzy zapisy: E[x - s + 1] += 1, E[x + 1] -= 2, E[x + s + 1] += 1. Numery mogą być ujemne i dużo większe od n, dlatego przesuń wszystko o 100000 i daj tablicy rozmiar n + 200005. Dwa przejścia: z E robisz różnice, z różnic wysokości. Rekordu szukaj tylko na polach wyspy.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 1 && n <= 1e5 && q >= 1 && q <= 4000 && v.length === 2 * q && v.every((x, i) => x >= 1 && x <= (i % 2 ? 1e5 : n)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q, m) => `${n} ${q}\n${wiersze(q, () => `${r.int(1, n)} ${r.int(1, m)}`)}`; return ['1 1\n1 1', '1 2\n1 100000\n1 7', '5 1\n1 3', '5 1\n5 100000', w(15, 5, 6), w(300, 60, 40), w(3000, 1000, 100), w(100000, 4000, 100000), w(100000, 4000, 300), `100000 4000\n${powtorz(4000, '50000 100000')}`]; },
            solve: (inp) => { const [n, q, ...v] = nums(inp); const O = 1e5; const e = new Float64Array(n + 2 * O + 5); for (let i = 0; i < v.length; i += 2) { const x = v[i] + O, s = v[i + 1]; e[x - s + 1] += 1; e[x + 1] -= 2; e[x + s + 1] += 1; } let d = 0, a = 0, b = -1, g = 0; for (let i = 0; i <= n + O; i++) { d += e[i]; a += d; if (i > O && a > b) { b = a; g = i - O; } } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    const int Z = 100000;
    vector<long long> E(n + 2 * Z + 5, 0);
    while (q--) {
        int x, s;
        cin >> x >> s;
        x += Z;
        E[x - s + 1] += 1;
        E[x + 1] -= 2;
        E[x + s + 1] += 1;
    }
    long long roznica = 0, wysokosc = 0, rekord = -1;
    int gdzie = 0;
    for (int i = 0; i <= n + Z; i++) {
        roznica += E[i];
        wysokosc += roznica;
        if (i > Z && wysokosc > rekord) {
            rekord = wysokosc;
            gdzie = i - Z;
        }
    }
    cout << rekord << " " << gdzie << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-paczki-podzielne', krok: 10, level: 'trudne',
            title: 'Paczki po równo',
            short: 'Najpierw dosypywanie na kawałkach, potem pytanie z poprzedniego tematu: ile fragmentów ma sumę podzielną przez k?',
            tags: ['tablica różnic', 'reszty sum prefiksowych', 'dwa tematy naraz'],
            statement: ['W rzędzie stoi n pustych pudełek. q razy do każdego pudełka od l do r dosypano v cukierków. Teraz k dzieci wybiera spójny, niepusty fragment rzędu pudełek i dzieli wszystkie cukierki z tego fragmentu po równo. Wypisz, ile jest fragmentów, w których liczba cukierków dzieli się przez k bez reszty (zero cukierków też dzieli się po równo).'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i k.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 3000', '1 ≤ k ≤ 10⁵', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 10⁶'],
            examples: [{ input: '4 2 3\n1 3 2\n3 4 5', note: 'W pudełkach jest 2, 2, 7, 5. Sumy prefiksowe 0, 2, 4, 11, 16 dają reszty 0, 2, 1, 2, 1. Równe pary: dwójki na miejscach 1 i 3 oraz jedynki na miejscach 2 i 4, czyli fragmenty 2–3 (suma 9) i 3–4 (suma 12).' }],
            hint: R`Etap 1: tablica różnic daje liczbę cukierków w pudełku i. Etap 2: idź po pudełkach i trzymaj resztę sumy prefiksowej: reszta = (reszta + cukierki) % k. Zaczynasz z ile[0] = 1. Dla każdego pudełka dodaj do wyniku ile[reszta], a potem zwiększ ile[reszta]. Oba etapy zmieszczą się w jednej pętli. Wynik w long long.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 3000, lo: 1, hi: 1e6, k: 3, nagl: ([, , k]) => k >= 1 && k <= 1e5 }),
            tests: (r) => { const w = (n, q, k, m, dl) => `${n} ${q} ${k}\n${P.operacje(r, n, q, 1, m, dl)}`; return ['1 1 1\n1 1 1', '1 1 2\n1 1 1', '5 1 7\n2 2 3', w(10, 5, 3, 9), w(500, 100, 7, 100, 20), w(100000, 3000, 100000, 1000000), w(100000, 3000, 2, 1000000), w(100000, 3000, 1, 1000), w(100000, 200, 997, 1000, 100), `100000 1 100000\n1 100000 1`]; },
            solve: (inp) => { const { n, nagl, ops } = P.czytaj(inp, { k: 3 }); const k = nagl[2]; const a = P.poOperacjach(n, ops); const c = new Float64Array(k); c[0] = 1; let s = 0, w = 0; for (let i = 1; i <= n; i++) { s = (s + a[i]) % k; w += c[s]++; } return String(w); },
            cpp: H + R`int main() {
    int n, q, k;
    cin >> n >> q >> k;
    vector<long long> D(n + 2, 0), ile(k, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    ile[0] = 1;
    long long cukierki = 0, reszta = 0, wynik = 0;
    for (int i = 1; i <= n; i++) {
        cukierki += D[i];
        reszta = (reszta + cukierki) % k;
        wynik += ile[reszta];
        ile[reszta]++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-co-d-pole', krok: 10, level: 'trudne',
            title: 'Co d-ta doniczka',
            short: 'Konewka podlewa co d-tą doniczkę. Tablica różnic też może skakać o d pól.',
            tags: ['różnice z krokiem d', 'a[i] = a[i − d] + D[i]'],
            statement: ['W rzędzie stoi n doniczek. Automat podlewa zawsze co d-tą doniczkę. Uruchomiono go q razy: za każdym razem zaczął od doniczki l i podlał c doniczek, czyli l, l + d, l + 2d, …, l + (c − 1)·d, każdą porcją v mililitrów. Liczba d jest przy każdym uruchomieniu taka sama. Wypisz, ile mililitrów dostała najbardziej podlana doniczka i jaki ma numer (przy remisie najmniejszy).'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i d.', 'W każdym z następnych q wierszy trzy liczby: l, c i v.'],
            output_format: ['Dwie liczby: największa ilość wody i numer doniczki.'],
            constraints: ['1 ≤ d ≤ n ≤ 2 · 10⁵', '1 ≤ q ≤ 3000', '1 ≤ l, 1 ≤ c, l + (c − 1)·d ≤ n', '1 ≤ v ≤ 10⁶'],
            examples: [{ input: '10 3 3\n1 4 5\n4 2 1\n2 3 4', note: 'Pierwsze uruchomienie podlewa doniczki 1, 4, 7, 10, drugie 4 i 7, trzecie 2, 5, 8. Najwięcej (6) mają doniczki 4 i 7.' }],
            hint: R`Zwykła tablica różnic mówi, o ile pole różni się od sąsiada o 1 w lewo. Tu porównuj pole z polem o d w lewo: D[l] += v na starcie, a D[l + c * d] -= v na pierwszej doniczce, której już nie podlano. Odtwarzasz wzorem a[i] = a[i - d] + D[i] (gdy i <= d, samo D[i]). l + c * d może wystawać poza n nawet o d, więc daj tablicy rozmiar n + d + 1.`,
            check: (inp) => { const [n, q, d, ...v] = nums(inp); if (!(d >= 1 && d <= n && n <= 2e5 && q >= 1 && q <= 3000 && v.length === 3 * q)) return 'dane'; for (let i = 0; i < v.length; i += 3) if (!(v[i] >= 1 && v[i + 1] >= 1 && v[i] + (v[i + 1] - 1) * d <= n && v[i + 2] >= 1 && v[i + 2] <= 1e6)) return 'uruchomienie'; return null; },
            tests: (r) => { const w = (n, q, d, m) => `${n} ${q} ${d}\n${wiersze(q, () => { const l = r.int(1, n); return `${l} ${r.int(1, Math.floor((n - l) / d) + 1)} ${r.int(1, m)}`; })}`; return ['1 1 1\n1 1 5', '5 1 5\n3 1 2', w(12, 5, 3, 9), w(300, 100, 7, 100), w(200000, 3000, 1, 1000000), w(200000, 3000, 2, 1000000), w(200000, 3000, 447, 1000000), w(200000, 3000, 150000, 1000000), `200000 3000 2\n${powtorz(3000, '2 100000 1000000')}`]; },
            solve: (inp) => { const [n, q, d, ...v] = nums(inp); const D = new Float64Array(n + d + 1); for (let i = 0; i < v.length; i += 3) { D[v[i]] += v[i + 2]; D[v[i] + v[i + 1] * d] -= v[i + 2]; } let b = -1, g = 0; for (let i = 1; i <= n; i++) { if (i > d) D[i] += D[i - d]; if (D[i] > b) { b = D[i]; g = i; } } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int n, q, d;
    cin >> n >> q >> d;
    vector<long long> a(n + d + 1, 0);
    while (q--) {
        long long l, c, v;
        cin >> l >> c >> v;
        a[l] += v;
        a[l + c * d] -= v;
    }
    long long rekord = -1;
    int gdzie = 0;
    for (int i = 1; i <= n; i++) {
        if (i > d) a[i] += a[i - d];
        if (a[i] > rekord) {
            rekord = a[i];
            gdzie = i;
        }
    }
    cout << rekord << " " << gdzie << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-rozkazy-w-rozkazach', krok: 10, level: 'trudne',
            title: 'Rozkazy w rozkazach',
            short: 'Rozkaz może brzmieć „powtórzcie rozkazy od x do y”, a tam mogą być kolejne powtórzenia. Zacznij od końca!',
            tags: ['tablica różnic od końca', 'ile razy wykona się rozkaz', 'modulo 10⁹ + 7'],
            statement: ['Na placu stoi n skrzyń z zerem monet. Jest lista q rozkazów, wykonywanych po kolei. Rozkaz „1 l r” oznacza: dołóż po jednej monecie do każdej skrzyni od l do r. Rozkaz „2 x y” oznacza: wykonajcie jeszcze raz wszystkie rozkazy z listy od numeru x do numeru y. Numer y jest zawsze mniejszy od numeru tego rozkazu, więc nic nie kręci się w nieskończoność. Wśród powtarzanych rozkazów mogą być znowu rozkazy typu 2 i wtedy też trzeba je wykonać. Wypisz, ile monet jest na końcu w każdej skrzyni. Liczby mogą być gigantyczne, więc podaj reszty z dzielenia przez 1 000 000 007.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby opisujące rozkaz: 1 l r albo 2 x y.'],
            output_format: ['Jeden wiersz z n liczbami — monety w kolejnych skrzyniach modulo 1 000 000 007.'],
            constraints: ['1 ≤ n ≤ 2000', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n', '1 ≤ x ≤ y < numer rozkazu'],
            examples: [{ input: '4 4\n1 1 3\n1 3 4\n2 1 2\n2 2 3', note: 'Rozkaz 4 powtarza rozkazy 2 i 3, a rozkaz 3 powtarza 1 i 2. Rozkaz 1 wykona się 3 razy (sam, przez 3 i przez 4→3), a rozkaz 2 cztery razy.' }],
            hint: R`Niech ile[i] to liczba wykonań rozkazu i. Każdy wykonuje się raz z listy, plus tyle razy, ile wykonano rozkazy typu 2, które go obejmują. Te rozkazy są zawsze PÓŹNIEJ na liście, więc idź od q do 1: wtedy ile[i] jest już gotowe, gdy do niego dochodzisz. Rozkaz „2 x y” dodaje ile[i] wszystkim od x do y. Idąc od prawej, zapisuj to odwrotnie: R[y] += ile, R[x - 1] -= ile, a sumę licz od końca. Rozkaz „1 l r” dodaje ile[i] do zwykłej tablicy D. Po każdym odejmowaniu napraw resztę: (a - b + M) % M.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); if (!(n >= 1 && n <= 2000 && q >= 1 && q <= 4000 && v.length === 3 * q)) return 'dane'; for (let i = 0; i < q; i++) { const [t, a, b] = v.slice(3 * i, 3 * i + 3); if (!(a >= 1 && a <= b && (t === 1 ? b <= n : t === 2 && b <= i))) return 'rozkaz'; } return null; },
            tests: (r) => { const w = (n, q, p) => `${n} ${q}\n${wiersze(q, (i) => (i > 0 && r() < p ? `2 ${lin(P.prz(r, i))}` : `1 ${lin(P.prz(r, n))}`))}`; return ['1 1\n1 1 1', '3 3\n1 1 2\n2 1 1\n2 1 2', w(6, 8, 0.4), w(200, 100, 0.5), w(2000, 4000, 0.5), w(2000, 4000, 0.95), w(2000, 4000, 0), `2000 4000\n1 1 2000\n${wiersze(3999, (i) => `2 1 ${i + 1}`)}`]; },
            solve: (inp) => { const M = 1000000007; const [n, q, ...v] = nums(inp); const R2 = new Float64Array(q + 2), D = new Float64Array(n + 2); let c = 0; for (let i = q; i >= 1; i--) { c = (c + R2[i]) % M; const ile = (c + 1) % M; const [t, a, b] = v.slice(3 * i - 3, 3 * i); if (t === 1) { D[a] = (D[a] + ile) % M; D[b + 1] = (D[b + 1] - ile + M) % M; } else { R2[b] = (R2[b] + ile) % M; R2[a - 1] = (R2[a - 1] - ile + M) % M; } } const o = []; let s = 0; for (let i = 1; i <= n; i++) { s = (s + D[i]) % M; o.push(s); } return lin(o); },
            cpp: H + R`int main() {
    const long long M = 1000000007;
    int n, q;
    cin >> n >> q;
    vector<int> t(q + 1), a(q + 1), b(q + 1);
    for (int i = 1; i <= q; i++) cin >> t[i] >> a[i] >> b[i];
    vector<long long> R(q + 2, 0), D(n + 2, 0);
    long long powtorki = 0;
    for (int i = q; i >= 1; i--) {
        powtorki = (powtorki + R[i]) % M;
        long long ile = (powtorki + 1) % M;
        if (t[i] == 1) {
            D[a[i]] = (D[a[i]] + ile) % M;
            D[b[i] + 1] = (D[b[i] + 1] - ile + M) % M;
        } else {
            R[b[i]] = (R[b[i]] + ile) % M;
            R[a[i] - 1] = (R[a[i] - 1] - ile + M) % M;
        }
    }
    long long monety = 0;
    for (int i = 1; i <= n; i++) {
        monety = (monety + D[i]) % M;
        cout << monety << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-szczesliwa-kolejka', krok: 10, level: 'trudne',
            title: 'Niecierpliwa kolejka',
            short: 'Pierwsza osoba przechodzi na koniec i tak w kółko. Po ilu takich ruchach najwięcej osób jest zadowolonych?',
            tags: ['każdy „głosuje” na przedział odpowiedzi', 'przedział przez koniec'],
            statement: ['W kolejce stoi n osób na miejscach od 1 do n. Osoba, która na początku stoi na miejscu i, jest zadowolona, gdy jej aktualne miejsce ma numer najwyżej aᵢ. Jeden ruch polega na tym, że pierwsza osoba przechodzi na sam koniec, a wszyscy inni przesuwają się o jedno miejsce do przodu. Wykonujesz k ruchów, gdzie k to liczba od 0 do n − 1. Wypisz największą możliwą liczbę zadowolonych osób i najmniejsze k, które ją daje.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb: a₁, …, aₙ.'],
            output_format: ['Dwie liczby: największa liczba zadowolonych osób i najmniejsze k.'],
            constraints: ['1 ≤ n ≤ 10⁴', '1 ≤ aᵢ ≤ n'],
            examples: [{ input: '4\n1 1 2 1', note: 'Dla k = 0 miejsca to 1, 2, 3, 4: zadowolona jest tylko osoba 1. Dla k = 1 osoby 2, 3, 4, 1 stoją na miejscach 1, 2, 3, 4: zadowolone są osoby 2 i 3.' }],
            hint: R`Zamiast dla każdego k liczyć zadowolonych (n² kroków), zapytaj każdą osobę, które k jej pasują. Osoba i stoi na miejscu 1 po dokładnie i - 1 ruchach, na miejscu 2 po i - 2 ruchach, a na miejscu a po i - a ruchach. Pasują jej więc k od i - a do i - 1. Gdy i - a jest ujemne, przedział zawija się przez koniec: k od 0 do i - 1 oraz od n + i - a do n - 1. Każda osoba dodaje 1 na swoim przedziale w tablicy różnic indeksowanej liczbą ruchów. Potem maksimum.`,
            check: (inp) => { const [n, ...a] = nums(inp); return n >= 1 && n <= 1e4 && a.length === n && a.every((x) => x >= 1 && x <= n) ? null : 'dane'; },
            tests: (r) => { const w = (a) => `${a.length}\n${lin(a)}`; return [w([1]), w([2, 2]), w([1, 1, 1]), w([3, 1, 2]), w(r.arr(12, 1, 12)), w(r.arr(300, 1, 50)), w(r.arr(10000, 1, 10000)), w(r.arr(10000, 1, 100)), w(Array.from({ length: 10000 }, (_, i) => (i < 5000 ? 1 : 3000))), w(Array.from({ length: 10000 }, (_, i) => 10000 - i))]; },
            solve: (inp) => { const [n, ...a] = nums(inp); const ops = []; a.forEach((x, j) => { const i = j + 1; if (i - x >= 0) ops.push([i - x + 1, i, 1]); else { ops.push([1, i, 1]); ops.push([n + i - x + 1, n, 1]); } }); const c = P.poOperacjach(n, ops); const g = pierwszeMaks(c, 1, n); return `${c[g]} ${g - 1}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<int> D(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int a;
        cin >> a;
        if (i - a >= 0) {
            D[i - a]++;
            D[i]--;
        } else {
            D[0]++;
            D[i]--;
            D[n + i - a]++;
        }
    }
    int suma = 0, rekord = -1, ruchy = 0;
    for (int k = 0; k < n; k++) {
        suma += D[k];
        if (suma > rekord) {
            rekord = suma;
            ruchy = k;
        }
    }
    cout << rekord << " " << ruchy << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-wyspy-i-mosty', krok: 10, level: 'trudne',
            title: 'Wyspy i zamknięty most',
            short: 'Wyspy leżą w kółko, a jeden most trzeba zamknąć. Który most najmniej wydłuży wycieczkę?',
            tags: ['okrąg', 'koszt dla każdej odpowiedzi naraz', 'dwa łuki'],
            statement: ['n wysp leży na okręgu. Most numer i łączy wyspy i oraz i + 1, a most n łączy wyspę n z wyspą 1. Przejście każdego mostu zajmuje minutę. Wycieczka odwiedza po kolei wyspy p₁, p₂, …, pₘ i między kolejnymi wyspami idzie zawsze najkrótszą drogą. Jeden most trzeba zamknąć na remont, a wtedy wycieczka musi go omijać. Wypisz najmniejszy możliwy łączny czas wycieczki po zamknięciu jednego mostu i numer tego mostu. Przy remisie wybierz najmniejszy numer.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i m.', 'W drugim wierszu m liczb: p₁, …, pₘ (sąsiednie są różne).'],
            output_format: ['Dwie liczby: najmniejszy czas i numer zamkniętego mostu.'],
            constraints: ['3 ≤ n ≤ 10⁵', '2 ≤ m ≤ 10⁴', '1 ≤ pᵢ ≤ n'],
            examples: [{ input: '5 4\n1 2 5 1', note: 'Po zamknięciu mostu 2 wycieczka idzie 1→2 (1 minuta), 2→1→5 (2 minuty) i 5→1 (1 minuta), razem 4. Zamknięcie mostu 3 albo 4 daje tyle samo, ale 2 to najmniejszy numer.' }],
            hint: R`Weź jedno przejście między wyspami x < y. Są dwie drogi: przez mosty od x do y - 1 (d = y - x minut) i dookoła (n - d minut). Jeśli zamknięty jest most z pierwszej drogi, trzeba iść dookoła: koszt n - d. Jeśli zamknięty jest inny most, można iść wprost: koszt d. Uwaga: wprost wolno iść tylko wtedy, gdy wprost jest otwarte, a po zamknięciu jednego mostu zostaje dokładnie jedna droga! Zrób tablicę koszt[most]: na przedziale od x do y - 1 dodaj n - d, a na pozostałych mostach dodaj d. Wszystkie przejścia razem to tablica różnic, a odpowiedź to jej minimum.`,
            check: (inp) => { const [n, m, ...p] = nums(inp); return n >= 3 && n <= 1e5 && m >= 2 && m <= 1e4 && p.length === m && p.every((x, i) => x >= 1 && x <= n && (!i || p[i - 1] !== x)) ? null : 'dane'; },
            tests: (r) => { const tr = (n, m, krok) => { const t = [r.int(1, n)]; while (t.length < m) { const x = krok ? ((t[t.length - 1] - 1 + r.int(1, krok) * r.pick([1, -1]) + n) % n) + 1 : r.int(1, n); if (x !== t[t.length - 1]) t.push(x); } return `${n} ${m}\n${lin(t)}`; }; return ['3 2\n1 3', '3 2\n1 2', '4 5\n1 2 3 4 1', tr(8, 6), tr(300, 100), tr(100000, 10000), tr(100000, 10000, 20), tr(99999, 10000, 5000), tr(100000, 2)]; },
            solve: (inp) => { const [n, m, ...p] = nums(inp); const ops = []; for (let i = 1; i < m; i++) { const x = Math.min(p[i], p[i - 1]), y = Math.max(p[i], p[i - 1]), d = y - x; ops.push([1, n, d]); ops.push([x, y - 1, n - 2 * d]); } const c = P.poOperacjach(n, ops); let g = 1; for (let i = 2; i <= n; i++) if (c[i] < c[g]) g = i; return `${c[g]} ${g}`; },
            cpp: H + R`int main() {
    long long n;
    int m;
    cin >> n >> m;
    vector<long long> D(n + 2, 0);
    long long skad;
    cin >> skad;
    for (int i = 1; i < m; i++) {
        long long dokad;
        cin >> dokad;
        long long x = min(skad, dokad), y = max(skad, dokad);
        long long d = y - x;
        D[1] += d;
        D[x] += (n - d) - d;
        D[y] -= (n - d) - d;
        skad = dokad;
    }
    long long koszt = 0, naj = -1;
    int most = 0;
    for (int i = 1; i <= n; i++) {
        koszt += D[i];
        if (naj == -1 || koszt < naj) {
            naj = koszt;
            most = i;
        }
    }
    cout << naj << " " << most << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-b-final', krok: 10, level: 'trudne',
            title: 'Wielki finał: świetlny pierścień',
            short: 'Milion diod w kółku, milion rozbłysków przez koniec i szukanie najjaśniejszego łuku. Wszystkie sztuczki naraz.',
            tags: ['generator', 'okrąg', 'różnice + prefiksy + okno długości k', 'long long'],
            statement: [
                'Na rynku stoi pierścień z n diod ponumerowanych od 1 do n, a za diodą n jest znowu dioda 1. Wszystkie są zgaszone, czyli mają jasność 0. Potem jest q rozbłysków: każdy dodaje v do jasności dł kolejnych diod, zaczynając od diody p i idąc w stronę rosnących numerów (po diodzie n wraca się do diody 1).',
                'Rozbłysków jest za dużo, żeby je wczytywać. Generator z lekcji o złożoności czasowej daje 3q liczb: x₁ = s, a każda następna to xᵢ = (xᵢ₋₁ · a + b) mod m. Każde trzy kolejne liczby (x, y, z) opisują jeden rozbłysk: p = x mod n + 1, dł = y mod n + 1, v = z mod 1000 + 1.',
                'Fotograf chce zrobić zdjęcie łuku złożonego z dokładnie k kolejnych diod pierścienia (łuk też może przechodzić przez diodę n). Wypisz największą łączną jasność takiego łuku i numer jego pierwszej diody. Przy remisie wybierz najmniejszy numer.',
            ],
            input_format: ['Jeden wiersz z siedmioma liczbami: n, q, k, s, a, b, m.'],
            output_format: ['Dwie liczby: największa łączna jasność i numer pierwszej diody łuku.'],
            constraints: ['1 ≤ k ≤ n ≤ 10⁶', '1 ≤ q ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '5 2 2 3 7 1 10', note: 'Generator daje 3, 2, 5, 6, 3, 2. Pierwszy rozbłysk: p = 4, dł = 3, v = 6 — diody 4, 5 i 1. Drugi: p = 2, dł = 4, v = 3 — diody 2, 3, 4, 5. Jasność: 6, 3, 3, 9, 9. Najjaśniejsze dwie sąsiednie to 4 i 5: razem 18.' }],
            hint: R`Rozbij problem na kawałki. 1) Generator: jedna zmienna long long, po każdym użyciu x = (x * a + b) % m. 2) Rozbłysk od p o długości dl kończy się na r = p + dl - 1. Gdy r <= n, zwykłe dwa zapisy; gdy r > n, dwa kawałki: od p do n i od 1 do r - n. 3) Odtwórz jasności i zbuduj sumy prefiksowe P. 4) Łuk od i ma koniec e = i + k - 1. Gdy e <= n, jego suma to P[e] - P[i - 1]. Gdy e > n, to P[n] - P[i - 1] + P[e - n]. Wszystko w long long: suma dochodzi do 10¹⁵.`,
            check: (inp) => { const v = nums(inp); const [n, q, k, s, a, b, m] = v; return v.length === 7 && calk(v) && n >= 1 && n <= 1e6 && q >= 1 && q <= 1e6 && k >= 1 && k <= n && m >= 1 && m <= 1e9 && [s, a, b].every((x) => x >= 0 && x < m) ? null : 'dane'; },
            tests: () => ['1 1 1 0 0 0 1', '7 1 3 4 2 1 9', '12 10 5 3 5 7 101', '1000 3000 10 7 5 3 1048576', '1000000 1000000 1000000 123456789 69621 11 999999937', '1000000 1000000 1000 123456789 69621 11 999999937', '999983 1000000 500000 5 21 7 1000003', '1000000 1000000 1 999999999 1 0 1000000000', '10 1000000 3 7 5 3 1048576', '1000000 300000 777777 7 5 3 1048576'],
            solve: (inp) => { const [n, q, k, s, a, b, m] = nums(inp); const x = P.generuj(3 * q, s, a, b, m); const d = new Float64Array(n + 2); for (let i = 0; i < q; i++) { const p = (x[3 * i] % n) + 1, r = p + (x[3 * i + 1] % n), v = (x[3 * i + 2] % 1000) + 1; d[p] += v; if (r <= n) d[r + 1] -= v; else { d[1] += v; d[r - n + 1] -= v; } } const pr = new Float64Array(2 * n + 1); let j = 0; const jas = new Float64Array(n + 1); for (let i = 1; i <= n; i++) { j += d[i]; jas[i] = j; } for (let i = 1; i <= 2 * n; i++) pr[i] = pr[i - 1] + jas[i > n ? i - n : i]; let best = -1, g = 0; for (let i = 1; i <= n; i++) { const w = pr[i + k - 1] - pr[i - 1]; if (w > best) { best = w; g = i; } } return `${best} ${g}`; },
            cpp: H + R`int main() {
    long long n, q, k, s, a, b, m;
    cin >> n >> q >> k >> s >> a >> b >> m;
    vector<long long> D(n + 2, 0), P(n + 1, 0);
    long long x = s;
    for (int i = 0; i < q; i++) {
        long long p = x % n + 1;
        x = (x * a + b) % m;
        long long dl = x % n + 1;
        x = (x * a + b) % m;
        long long v = x % 1000 + 1;
        x = (x * a + b) % m;
        long long r = p + dl - 1;
        D[p] += v;
        if (r <= n) {
            D[r + 1] -= v;
        } else {
            D[1] += v;
            D[r - n + 1] -= v;
        }
    }
    long long jasnosc = 0;
    for (int i = 1; i <= n; i++) {
        jasnosc += D[i];
        P[i] = P[i - 1] + jasnosc;
    }
    long long rekord = -1;
    int gdzie = 0;
    for (int i = 1; i <= n; i++) {
        long long e = i + k - 1;
        long long suma;
        if (e <= n) suma = P[e] - P[i - 1];
        else suma = P[n] - P[i - 1] + P[e - n];
        if (suma > rekord) {
            rekord = suma;
            gdzie = i;
        }
    }
    cout << rekord << " " << gdzie << "\n";
    return 0;
}`,
        },
    ];
};
