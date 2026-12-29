// DP na drzewach — ćwiczenia do części 7–14 (wkład krawędzi, przekorzenianie, więcej stanów, plecak, kolejność dzieci, zgadywanie wyniku, ścieżki).
const P = require('./drzewa-dp-pomoc');
const R = String.raw;
const { G, GW, WCZYTAJ, WCZYTAJ_W, krawedzie, zapis, drzewo, czytaj, sprawdz } = P;
const MOD = 1000000007n;
const zWaga = (r, e, m) => e.map((x) => [...x, r.int(1, m)]);

module.exports = () => [
    // ------------------------------------------------------------ 7 · wkład krawędzi
    {
        id: 'dd-suma-drog', krok: 7, level: 'latwe',
        title: 'Wszystkie podróże',
        short: 'Każde dwa miasta dzieli jakaś odległość. Zsumuj odległości między wszystkimi parami miast.',
        tags: [],
        statement: ['Kraj ma n miast połączonych n − 1 drogami w drzewo. Każda droga ma długość w kilometrach. Odległość między dwoma miastami to długość jedynej trasy, która je łączy.', 'Podaj sumę odległości między wszystkimi parami miast. Każdą parę licz raz.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('trzy liczby a, b i d — droga między miastami a i b ma d kilometrów')],
        output_format: ['Jedna liczba — suma odległości.'],
        constraints: ['1 ≤ n ≤ 20000', '1 ≤ d ≤ 1000'],
        examples: [
            { input: '4\n1 2 3\n2 3 1\n2 4 5', note: 'Odległości: 1–2 to 3, 1–3 to 4, 1–4 to 8, 2–3 to 1, 2–4 to 5, 3–4 to 6. Razem 27.' },
            { input: '2\n2 1 7', note: 'Jest jedna para miast.' },
        ],
        hint: R`Zamiast pytać o pary, zapytaj o drogi. Drogą, po której jednej stronie leży s miast, przechodzi s · (n − s) tras.`,
        check: sprawdz({ maxN: 20000, waga: [1, 1000] }),
        tests: (r) => ['1', ...[['losowe', 10, 9], ['sciezka', 20000, 1000], ['losowe', 20000, 1000], ['glebokie', 4000, 100], ['gwiazda', 5000, 1000], ['gasienica', 4000, 7]].map(([k, n, m]) => zapis(n, zWaga(r, krawedzie(r, n, k), m)))],
        solve: (inp) => { const { n, e } = czytaj(inp, { waga: true }); const D = drzewo(n, e), s = new Array(n + 1).fill(1); let w = 0n; for (const v of D.odDolu) if (v !== 1) { s[D.oj[v]] += s[v]; w += BigInt(D.wo[v]) * BigInt(s[v]) * BigInt(n - s[v]); } return String(w); },
        cpp: GW + R`long long wynik = 0;

long long dfs(int v, int o) {
    long long roz = 1;
    for (auto [u, d] : g[v]) {
        if (u == o) continue;
        long long s = dfs(u, v);
        wynik += d * s * (n - s);
        roz += s;
    }
    return roz;
}

int main() {
    cin >> n;
` + WCZYTAJ_W + R`    dfs(1, 0);
    cout << wynik << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-listy', krok: 7, level: 'srednie',
        title: 'Każdy pisze do każdego',
        short: 'Mieszkańcy różnych miast wysyłają sobie listy. Ile łącznie zapłacą za wszystkie drogi?',
        tags: [],
        statement: ['Kraj ma n miast połączonych n − 1 drogami w drzewo. W mieście v mieszka a_v osób. Przewiezienie jednego listu drogą i kosztuje c_i groszy.', 'Każdy mieszkaniec kraju wysłał jeden list do każdego innego mieszkańca kraju. List w obrębie miasta jest darmowy, a pozostałe jadą najkrótszą trasą. Podaj łączny koszt wszystkich listów.'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('trzy liczby a, b i c — miasta połączone drogą i koszt przewiezienia nią jednego listu')],
        output_format: ['Jedna liczba — łączny koszt w groszach.'],
        constraints: ['1 ≤ n ≤ 20000', '0 ≤ a_v ≤ 50', '1 ≤ c ≤ 100'],
        examples: [
            { input: '3\n2 1 3\n1 2 4\n2 3 1', note: 'Drogą 1–2 jadą listy między 2 osobami z miasta 1 i 4 osobami z miast 2 i 3: 2 · 2 · 4 = 16 listów po 4 grosze. Drogą 2–3 jedzie 2 · 3 · 3 = 18 listów po groszu. Razem 64 + 18 = 82.' },
            { input: '2\n5 0\n1 2 9', note: 'W mieście 2 nikt nie mieszka, więc żaden list nie jedzie drogą.' },
        ],
        hint: R`Po jednej stronie drogi mieszka A osób, a po drugiej S − A. Listy jadą w obie strony, więc tą drogą przejeżdża ich 2 · A · (S − A).`,
        check: sprawdz({ maxN: 20000, wart: [0, 50], waga: [1, 100] }),
        tests: (r) => ['1\n50', '4\n0 0 0 0\n1 2 1\n1 3 1\n3 4 1', ...[['losowe', 10, 9], ['losowe', 20000, 100], ['glebokie', 5000, 100], ['gwiazda', 5000, 100]].map(([k, n, m]) => zapis(n, r.arr(n, 0, Math.min(50, m)), zWaga(r, krawedzie(r, n, k), m))), zapis(20000, Array(20000).fill(50), krawedzie(r, 20000, 'sciezka').map((x) => [...x, 100]))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true, waga: true }); const D = drzewo(n, e), s = a.slice(), S = a.reduce((x, y) => x + y, 0); let w = 0n; for (const v of D.odDolu) if (v !== 1) { s[D.oj[v]] += s[v]; w += 2n * BigInt(D.wo[v]) * BigInt(s[v]) * BigInt(S - s[v]); } return String(w); },
        cpp: GW + R`long long osoby[20001], S = 0, wynik = 0;

void dfs(int v, int o) {
    for (auto [u, c] : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        wynik += 2 * c * osoby[u] * (S - osoby[u]);
        osoby[v] += osoby[u];
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) {
        cin >> osoby[v];
        S += osoby[v];
    }
` + WCZYTAJ_W + R`    dfs(1, 0);
    cout << wynik << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 8 · przekorzenianie: sumy
    {
        id: 'dd-dostawy', krok: 8, level: 'latwe',
        title: 'Skąd wozić paczki?',
        short: 'Dla każdego miasta policz, ile kilometrów zrobi kurier, gdy właśnie tam stanie magazyn.',
        tags: [],
        statement: ['Kraj ma n miast połączonych n − 1 drogami w drzewo. Każda droga ma 1 km. Firma chce postawić magazyn w jednym z miast. Do każdego z pozostałych miast kurier pojedzie osobno.', 'Dla każdego miasta v podaj sumę odległości z v do wszystkich pozostałych miast.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('dwie liczby a i b — miasta połączone drogą')],
        output_format: ['Jeden wiersz z n liczbami: sumy dla miast 1, 2, …, n.'],
        constraints: ['1 ≤ n ≤ 3000'],
        examples: [
            { input: '5\n1 2\n1 3\n3 4\n3 5', note: 'Z miasta 3 do pozostałych jest 1 + 2 + 1 + 1 = 5 km. Z miasta 2 jest 1 + 2 + 3 + 3 = 9 km.' },
            { input: '3\n1 2\n2 3', note: 'Z miasta 2 jest po 1 km do obu miast. Z miast na końcach jest 1 + 2 = 3 km.' },
        ],
        hint: R`Policz wynik dla korzenia. Gdy magazyn przenosi się z v do dziecka u, do miast z poddrzewa u robi się o 1 km bliżej, a do wszystkich innych o 1 km dalej.`,
        check: sprawdz({ maxN: 3000 }),
        tests: (r) => ['1', '2\n1 2', ...[['losowe', 10], ['sciezka', 3000], ['losowe', 3000], ['glebokie', 3000], ['gwiazda', 3000], ['gasienica', 3000]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const D = drzewo(n, e), s = new Array(n + 1).fill(1), w = new Array(n + 1).fill(0); for (const v of D.odDolu) if (v !== 1) s[D.oj[v]] += s[v]; for (const v of D.kol) if (v === 1) w[1] = D.gl.reduce((x, y) => x + y, 0); else w[v] = w[D.oj[v]] + n - 2 * s[v]; return w.slice(1).join(' '); },
        cpp: G + R`long long roz[20001], suma[20001];

void wDol(int v, int o, int gl) {
    roz[v] = 1;
    suma[1] += gl;
    for (int u : g[v]) {
        if (u == o) continue;
        wDol(u, v, gl + 1);
        roz[v] += roz[u];
    }
}

void przenies(int v, int o) {
    for (int u : g[v]) {
        if (u == o) continue;
        suma[u] = suma[v] + n - 2 * roz[u];
        przenies(u, v);
    }
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    wDol(1, 0, 0);
    przenies(1, 0);
    for (int v = 1; v <= n; v++) cout << suma[v] << " ";
    cout << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-szkola', krok: 8, level: 'srednie',
        title: 'Gdzie postawić szkołę?',
        short: 'W każdej wsi mieszkają dzieci. Postaw szkołę tak, żeby wszystkie razem miały do niej jak najbliżej.',
        tags: [],
        statement: ['Gmina ma n wsi połączonych n − 1 drogami w drzewo. We wsi v mieszka a_v dzieci, a droga i ma d_i kilometrów. Szkoła stanie w jednej ze wsi.', 'Wybierz wieś, dla której suma dróg wszystkich dzieci do szkoły jest najmniejsza.'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('trzy liczby a, b i d — droga między wsiami a i b ma d kilometrów')],
        output_format: ['Dwie liczby: numer wsi i suma dróg wszystkich dzieci w jedną stronę. Gdy kilka wsi jest równie dobrych, podaj najmniejszy numer.'],
        constraints: ['1 ≤ n ≤ 20000', '0 ≤ a_v ≤ 1000', '1 ≤ d ≤ 1000'],
        examples: [
            { input: '4\n3 1 2 6\n1 2 5\n2 3 1\n2 4 2', note: 'Szkoła we wsi 4: dzieci ze wsi 1 mają po 7 km, ze wsi 2 po 2 km, ze wsi 3 po 3 km. Razem 3 · 7 + 1 · 2 + 2 · 3 = 29. We wsi 2 byłoby 3 · 5 + 2 · 1 + 6 · 2 = 29, czyli tyle samo, a numer jest mniejszy.' },
            { input: '3\n1 1 10\n1 2 4\n2 3 4', note: 'We wsi 3 jest najwięcej dzieci. Pozostałe mają do niej 8 km i 4 km.' },
        ],
        hint: R`Po przejściu ze wsi v do dziecka u drogą długości d wszystkie dzieci z poddrzewa u mają o d bliżej, a pozostałe o d dalej.`,
        check: sprawdz({ maxN: 20000, wart: [0, 1000], waga: [1, 1000] }),
        tests: (r) => ['1\n5', '3\n0 0 0\n1 2 3\n2 3 3', ...[['losowe', 10, 9], ['sciezka', 20000, 1000], ['losowe', 20000, 1000], ['glebokie', 4000, 1000], ['gwiazda', 4000, 1000], ['gasienica', 4000, 5]].map(([k, n, m]) => zapis(n, r.arr(n, 0, m), zWaga(r, krawedzie(r, n, k), m)))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true, waga: true }); const D = drzewo(n, e), s = a.slice(), S = a.reduce((x, y) => x + y, 0), w = new Array(n + 1).fill(0); for (const v of D.odDolu) if (v !== 1) { s[D.oj[v]] += s[v]; w[1] += s[v] * D.wo[v]; } let b = 1; for (const v of D.kol) if (v !== 1) w[v] = w[D.oj[v]] + D.wo[v] * (S - 2 * s[v]); for (let v = 2; v <= n; v++) if (w[v] < w[b]) b = v; return `${b} ${w[b]}`; },
        cpp: GW + R`long long dzieci[20001], suma[20001], S = 0;

void wDol(int v, int o) {
    for (auto [u, d] : g[v]) {
        if (u == o) continue;
        wDol(u, v);
        dzieci[v] += dzieci[u];
        suma[1] += dzieci[u] * d;
    }
}

void przenies(int v, int o) {
    for (auto [u, d] : g[v]) {
        if (u == o) continue;
        suma[u] = suma[v] + d * (S - 2 * dzieci[u]);
        przenies(u, v);
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) {
        cin >> dzieci[v];
        S += dzieci[v];
    }
` + WCZYTAJ_W + R`    wDol(1, 0);
    przenies(1, 0);
    int naj = 1;
    for (int v = 2; v <= n; v++) {
        if (suma[v] < suma[naj]) naj = v;
    }
    cout << naj << " " << suma[naj] << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 9 · przekorzenianie bez odejmowania
    {
        id: 'dd-najdalej', krok: 9, level: 'srednie',
        title: 'Jak najdalej od domu',
        short: 'Dla każdego miasta podaj, jak daleko można z niego wyjechać.',
        tags: [],
        statement: ['Kraj ma n miast połączonych n − 1 drogami w drzewo. Droga i ma d_i kilometrów.', 'Dla każdego miasta v podaj odległość do miasta, które leży od v najdalej.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('trzy liczby a, b i d — droga między miastami a i b ma d kilometrów')],
        output_format: ['Jeden wiersz z n liczbami: odpowiedzi dla miast 1, 2, …, n.'],
        constraints: ['1 ≤ n ≤ 3000', '1 ≤ d ≤ 1000'],
        examples: [
            { input: '5\n1 2 3\n1 3 1\n3 4 2\n3 5 6', note: 'Z miasta 2 najdalej jest do miasta 5: 3 + 1 + 6 = 10 km. Z miasta 1 też najdalej jest do miasta 5, tym razem 7 km.' },
            { input: '1', note: 'Nie ma innych miast, więc odległość wynosi 0.' },
        ],
        hint: R`Najdalsze miasto leży w poddrzewie v albo poza nim. Gdy schodzisz do dziecka u, potrzebujesz najdłuższej drogi z v, która nie zaczyna się od u. Wystarczy pamiętać dwie najdłuższe gałęzie v.`,
        check: sprawdz({ maxN: 3000, waga: [1, 1000] }),
        tests: (r) => ['2\n1 2 1000', ...[['losowe', 10, 9], ['sciezka', 3000, 1000], ['losowe', 3000, 1000], ['glebokie', 3000, 50], ['gwiazda', 3000, 1000], ['gasienica', 3000, 1000]].map(([k, n, m]) => zapis(n, zWaga(r, krawedzie(r, n, k), m)))],
        solve: (inp) => { const { n, e } = czytaj(inp, { waga: true }); const D = drzewo(n, e), a = new Array(n + 1).fill(0), b = new Array(n + 1).fill(0), g = new Array(n + 1).fill(0); for (const v of D.odDolu) if (v !== 1) { const o = D.oj[v], x = a[v] + D.wo[v]; if (x > a[o]) { b[o] = a[o]; a[o] = x; } else if (x > b[o]) b[o] = x; } for (const v of D.kol) if (v !== 1) { const o = D.oj[v], bez = a[o] === a[v] + D.wo[v] ? b[o] : a[o]; g[v] = D.wo[v] + Math.max(g[o], bez); } return Array.from({ length: n }, (_, i) => Math.max(a[i + 1], g[i + 1])).join(' '); },
        cpp: GW + R`long long naj1[20001], naj2[20001], gora[20001];

void wDol(int v, int o) {
    for (auto [u, d] : g[v]) {
        if (u == o) continue;
        wDol(u, v);
        long long x = naj1[u] + d;
        if (x > naj1[v]) {
            naj2[v] = naj1[v];
            naj1[v] = x;
        } else {
            naj2[v] = max(naj2[v], x);
        }
    }
}

void wGore(int v, int o) {
    for (auto [u, d] : g[v]) {
        if (u == o) continue;
        long long bezU = (naj1[u] + d == naj1[v]) ? naj2[v] : naj1[v];
        gora[u] = d + max(gora[v], bezU);
        wGore(u, v);
    }
}

int main() {
    cin >> n;
` + WCZYTAJ_W + R`    wDol(1, 0);
    wGore(1, 0);
    for (int v = 1; v <= n; v++) cout << max(naj1[v], gora[v]) << " ";
    cout << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-remont', krok: 9, level: 'trudne',
        title: 'Zamknięta droga',
        short: 'Trzeba zamknąć jedną drogę. Wybierz taką, żeby najdłuższa trasa, która zostanie, była jak najkrótsza.',
        tags: [],
        statement: ['Kraj ma n miast połączonych n − 1 drogami w drzewo. Droga i ma d_i kilometrów. Jedną drogę trzeba na stałe zamknąć. Kraj rozpadnie się wtedy na dwie części.', 'Trasa prowadzi między dwoma miastami z tej samej części i nie zawraca. Wybierz drogę do zamknięcia tak, żeby najdłuższa trasa, jaka zostanie w kraju, była jak najkrótsza.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('trzy liczby a, b i d — droga między miastami a i b ma d kilometrów') + ' Drogi mają numery 1, 2, …, n − 1 w kolejności podania.'],
        output_format: ['Dwie liczby: długość najdłuższej trasy po zamknięciu i numer zamkniętej drogi. Gdy pasuje kilka dróg, podaj najmniejszy numer.'],
        constraints: ['2 ≤ n ≤ 20000', '1 ≤ d ≤ 10⁶'],
        examples: [
            { input: '5\n1 2 3\n2 3 4\n3 4 2\n3 5 1', note: 'Po zamknięciu drogi 2 zostają części {1, 2} oraz {3, 4, 5}. W obu najdłuższa trasa ma 3 km. Po zamknięciu drogi 1 zostałaby trasa 2–3–4 o długości 6 km.' },
            { input: '2\n1 2 5', note: 'Zostają dwa samotne miasta, więc najdłuższa trasa ma 0 km.' },
        ],
        hint: R`Dla każdej drogi do dziecka u potrzebujesz dwóch liczb: najdłuższej trasy w poddrzewie u i najdłuższej trasy poza nim. Trasa poza poddrzewem u może być sklejona w ojcu v z dwóch najdłuższych gałęzi (także tej w górę), ale bez gałęzi u. Pamiętaj więc trzy najdłuższe gałęzie i dwie najdłuższe trasy w dzieciach.`,
        check: sprawdz({ maxN: 20000, minN: 2, waga: [1, 1e6] }),
        tests: (r) => ['3\n1 2 1\n1 3 1', ...[['losowe', 10, 9], ['losowe', 30, 5], ['sciezka', 20000, 1e6], ['losowe', 20000, 1e6], ['glebokie', 4000, 100], ['gwiazda', 4000, 1e6], ['gasienica', 4000, 1000]].map(([k, n, m]) => zapis(n, zWaga(r, krawedzie(r, n, k), m)))],
        solve: (inp) => {
            const { n, e } = czytaj(inp, { waga: true });
            const D = drzewo(n, e), dol = new Array(n + 1).fill(0), sr = new Array(n + 1).fill(0), gora = new Array(n + 1).fill(0), srG = new Array(n + 1).fill(0);
            for (const v of D.odDolu) if (v !== 1) { const o = D.oj[v], x = dol[v] + D.wo[v]; sr[o] = Math.max(sr[o], sr[v], dol[o] + x); dol[o] = Math.max(dol[o], x); }
            let naj = Infinity, nr = 0;
            for (const v of D.kol) {
                const ga = [[gora[v], 0]], tr = [[srG[v], 0]];
                for (const u of D.dzieci(v)) { ga.push([dol[u] + D.wo[u], u]); tr.push([sr[u], u]); }
                ga.sort((a, b) => b[0] - a[0]); tr.sort((a, b) => b[0] - a[0]);
                for (const u of D.dzieci(v)) {
                    const bez = ga.slice(0, 3).filter((x) => x[1] !== u), t = tr.slice(0, 2).find((x) => x[1] !== u);
                    gora[u] = D.wo[u] + bez[0][0];
                    srG[u] = Math.max(t[0], bez[0][0] + (bez[1] ? bez[1][0] : 0));
                    const w = Math.max(sr[u], srG[u]), i = D.nrKr[u] + 1;
                    if (w < naj || (w === naj && i < nr)) { naj = w; nr = i; }
                }
            }
            return `${naj} ${nr}`;
        },
        cpp: P.H + R`struct Krawedz {
    int u;
    long long d;
    int nr;
};

int n;
vector<Krawedz> g[20001];
long long dol[20001], sr[20001], gora[20001], srGora[20001];
long long wynik[20001];

void wDol(int v, int o) {
    for (auto [u, d, nr] : g[v]) {
        if (u == o) continue;
        wDol(u, v);
        long long x = dol[u] + d;
        sr[v] = max({sr[v], sr[u], dol[v] + x});
        dol[v] = max(dol[v], x);
    }
}

void wGore(int v, int o) {
    vector<pair<long long, int>> galezie = {{gora[v], 0}};
    vector<pair<long long, int>> trasy = {{srGora[v], 0}};
    for (auto [u, d, nr] : g[v]) {
        if (u == o) continue;
        galezie.push_back({dol[u] + d, u});
        trasy.push_back({sr[u], u});
    }
    sort(galezie.rbegin(), galezie.rend());
    sort(trasy.rbegin(), trasy.rend());
    for (auto [u, d, nr] : g[v]) {
        if (u == o) continue;
        long long g1 = -1, g2 = 0;
        for (int i = 0; i < (int)galezie.size() && i < 3; i++) {
            if (galezie[i].second == u) continue;
            if (g1 == -1) {
                g1 = galezie[i].first;
            } else {
                g2 = galezie[i].first;
                break;
            }
        }
        long long t = trasy[0].second == u ? trasy[1].first : trasy[0].first;
        gora[u] = d + g1;
        srGora[u] = max(t, g1 + g2);
        wynik[nr] = max(sr[u], srGora[u]);
        wGore(u, v);
    }
}

int main() {
    cin >> n;
    for (int i = 1; i < n; i++) {
        int a, b;
        long long d;
        cin >> a >> b >> d;
        g[a].push_back({b, d, i});
        g[b].push_back({a, d, i});
    }
    wDol(1, 0);
    wGore(1, 0);
    int naj = 1;
    for (int i = 2; i < n; i++) {
        if (wynik[i] < wynik[naj]) naj = i;
    }
    cout << wynik[naj] << " " << naj << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 10 · więcej stanów
    {
        id: 'dd-straznicy', krok: 10, level: 'srednie',
        title: 'Strażnicy zamku',
        short: 'Strażnik pilnuje swojej komnaty i wszystkich sąsiednich. Obstaw cały zamek najtaniej.',
        tags: [],
        statement: ['Zamek ma n komnat połączonych n − 1 korytarzami w drzewo. Strażnik postawiony w komnacie v kosztuje a_v. Pilnuje komnaty v i wszystkich komnat, do których prowadzi z niej korytarz.', 'Podaj najmniejszy łączny koszt strażników, przy którym każda komnata jest pilnowana.'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('dwie liczby a i b — komnaty połączone korytarzem')],
        output_format: ['Jedna liczba — najmniejszy koszt.'],
        constraints: ['1 ≤ n ≤ 5000', '1 ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '6\n9 2 3 1 5 4\n1 2\n2 3\n3 4\n4 5\n5 6', note: 'Strażnik w komnacie 2 pilnuje komnat 1, 2 i 3. Komnat 4, 5 i 6 najtaniej upilnuje strażnik w komnacie 5 za 5 albo dwóch w 4 i 6, też za 1 + 4 = 5. Razem 7.' },
            { input: '4\n10 1 1 1\n1 2\n1 3\n1 4', note: 'Trzej strażnicy po 1 są tańsi niż jeden w środku za 10.' },
        ],
        hint: R`Komnata v może być w jednym z trzech stanów: stoi w niej strażnik; nie stoi, ale pilnuje jej strażnik z dziecka; nikt z jej poddrzewa jej nie pilnuje i czeka na strażnika w ojcu. Policz najmniejszy koszt dla każdego stanu.`,
        check: sprawdz({ maxN: 5000, wart: [1, 1e9] }),
        tests: (r) => ['1\n7', '2\n5 3\n1 2', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 5000, 10], ['gwiazda', 3000, 1000], ['gasienica', 5000, 5], ['binarne', 4095, 1]].map(([k, n, m]) => zapis(n, r.arr(n, 1, m), krawedzie(r, n, k)))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), S = a.slice(), C = new Array(n + 1).fill(0), dop = new Array(n + 1).fill(Infinity), P2 = (v) => C[v] + dop[v]; for (const u of D.odDolu) if (u !== 1) { const v = D.oj[u], pil = P2(u), m = Math.min(S[u], pil); S[v] += Math.min(m, C[u]); C[v] += m; dop[v] = Math.min(dop[v], S[u] - m); } return String(Math.min(S[1], P2(1))); },
        cpp: G + R`const long long INF = 1e18;
long long a[20001], straz[20001], zDziecka[20001], czeka[20001];

void dfs(int v, int o) {
    straz[v] = a[v];
    czeka[v] = 0;
    long long doplata = INF;
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        long long samo = min(straz[u], zDziecka[u]);
        straz[v] += min(samo, czeka[u]);
        czeka[v] += samo;
        doplata = min(doplata, straz[u] - samo);
    }
    zDziecka[v] = min(INF, czeka[v] + doplata);
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> a[v];
` + WCZYTAJ + R`    dfs(1, 0);
    cout << min(straz[1], zDziecka[1]) << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-stragany', krok: 10, level: 'trudne',
        title: 'Stragany z lodami',
        short: 'Dwa stragany nie mogą stać obok siebie ani mieć wspólnego sąsiada. Zarób jak najwięcej.',
        tags: [],
        statement: ['Park ma n polan połączonych n − 1 alejkami w drzewo. Stragan na polanie v zarobi a_v bajtalarów. Żeby stragany nie odbierały sobie klientów, każde dwa muszą być oddalone o co najmniej 3 alejki.', 'Ustaw stragany tak, żeby zarobiły razem jak najwięcej.'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('dwie liczby a i b — polany połączone alejką')],
        output_format: ['Jedna liczba — największy łączny zarobek.'],
        constraints: ['1 ≤ n ≤ 5000', '0 ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '6\n3 9 4 5 1 8\n1 2\n1 3\n2 4\n3 5\n5 6', note: 'Polany 2 i 6 dzielą 4 alejki, więc oba stragany mogą stać: 9 + 8 = 17.' },
            { input: '4\n2 5 4 3\n1 2\n1 3\n1 4', note: 'Każde dwie polany dzielą najwyżej 2 alejki. Zmieści się tylko jeden stragan, najlepiej na polanie 2.' },
        ],
        hint: R`Rozróżnij trzy sytuacje: stragan stoi w v; stoi w jednym z dzieci v; nie stoi ani w v, ani w żadnym dziecku. W drugiej sytuacji dokładnie jedno dziecko ma stragan, a w pozostałych dzieciach i w v go nie ma.`,
        check: sprawdz({ maxN: 5000, wart: [0, 1e9] }),
        tests: (r) => ['1\n0', '2\n5 3\n1 2', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 5000, 10], ['gwiazda', 3000, 1000], ['gasienica', 5000, 5], ['binarne', 4095, 1e9]].map(([k, n, m]) => zapis(n, r.arr(n, 0, m), krawedzie(r, n, k)))],
        // S: stoi w v; Z = suma bez straganu w dzieciach; dziecko bez straganu: max(jego Z-stan, jego „w dziecku”)
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), S = a.slice(), N = new Array(n + 1).fill(0), dop = new Array(n + 1).fill(-Infinity); for (const u of D.odDolu) if (u !== 1) { const v = D.oj[u], bez = Math.max(N[u], N[u] + dop[u]); S[v] += N[u]; N[v] += bez; dop[v] = Math.max(dop[v], S[u] - bez); } return String(Math.max(S[1], N[1], N[1] + dop[1])); },
        cpp: G + R`const long long INF = 1e18;
long long a[20001], stoi[20001], wDziecku[20001], daleko[20001];

void dfs(int v, int o) {
    stoi[v] = a[v];
    daleko[v] = 0;
    long long doplata = -INF;
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        long long bez = max(daleko[u], wDziecku[u]);
        stoi[v] += daleko[u];
        daleko[v] += bez;
        doplata = max(doplata, stoi[u] - bez);
    }
    wDziecku[v] = max(-INF, daleko[v] + doplata);
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> a[v];
` + WCZYTAJ + R`    dfs(1, 0);
    cout << max({stoi[1], wDziecku[1], daleko[1]}) << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 11 · plecak na drzewie
    {
        id: 'dd-jaskinie', krok: 11, level: 'srednie',
        title: 'Wyprawa z latarkami',
        short: 'Latarek wystarczy na k komór jaskini. Które komory zwiedzić, żeby zebrać najwięcej kryształów?',
        tags: [],
        statement: ['Jaskinia ma n komór połączonych korytarzami w drzewo. Wejście prowadzi do komory 1. W komorze v jest a_v kryształów.', 'W każdej odwiedzonej komorze trzeba zostawić latarkę, a latarek jest k. Do komory da się wejść tylko przez komory, które już odwiedzono. Powrót nic nie kosztuje. Ile najwięcej kryształów da się zebrać?'],
        input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('dwie liczby a i b — komory połączone korytarzem')],
        output_format: ['Jedna liczba — największa liczba kryształów.'],
        constraints: ['1 ≤ k ≤ n ≤ 2000', '0 ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '6 3\n1 2 1 9 5 4\n1 2\n1 3\n2 4\n3 5\n3 6', note: 'Odwiedzamy komory 1, 2 i 4: 1 + 2 + 9 = 12 kryształów. Komory 1, 3 i 5 dałyby tylko 7.' },
            { input: '3 1\n4 100 100\n1 2\n1 3', note: 'Jedyna latarka musi zostać w komorze 1.' },
        ],
        hint: R`Niech dp[v][j] to najlepszy wynik dla j komór z poddrzewa v, wśród których jest v. Dokładając dziecko u, rozdziel j między to, co już masz, i u. Pętle prowadź tylko do rozmiarów poddrzew, wtedy całość ma O(n²).`,
        check: sprawdz({ k: 2, maxN: 2000, wart: [0, 1e9], nagl: ([n, k]) => k >= 1 && k <= n }),
        tests: (r) => ['1 1\n5', ...[['losowe', 10, 4, 9], ['losowe', 12, 6, 9], ['sciezka', 2000, 1000, 1e9], ['losowe', 2000, 1000, 1e9], ['glebokie', 2000, 700, 1e9], ['gwiazda', 2000, 999, 1e9], ['binarne', 2000, 1500, 1e9], ['gasienica', 2000, 1200, 1e9]].map(([k, n, ile, m]) => zapis([n, ile], r.arr(n, 0, m), krawedzie(r, n, k)))],
        solve: (inp) => { const { n, nagl: [, K], a, e } = czytaj(inp, { k: 2, wart: true }); const D = drzewo(n, e), dp = a.map((x) => [0, x]); for (const u of D.odDolu) if (u !== 1) { const v = D.oj[u], A = dp[v], B = dp[u], C = new Array(A.length + B.length - 1).fill(-Infinity); C[0] = 0; for (let i = 1; i < A.length; i++) for (let j = 0; j < B.length; j++) if (A[i] + B[j] > C[i + j]) C[i + j] = A[i] + B[j]; dp[v] = C; dp[u] = null; } return String(dp[1][K]); },
        cpp: G + R`int k;
long long a[20001];

// dp[j]: najwięcej kryształów z j komór poddrzewa v, w tym z v (dp[0] = 0)
vector<long long> dfs(int v, int o) {
    vector<long long> dp = {0, a[v]};
    for (int u : g[v]) {
        if (u == o) continue;
        vector<long long> du = dfs(u, v);
        vector<long long> nowe(dp.size() + du.size() - 1, 0);
        for (int i = 1; i < (int)dp.size(); i++) {
            for (int j = 0; j < (int)du.size(); j++) {
                nowe[i + j] = max(nowe[i + j], dp[i] + du[j]);
            }
        }
        dp = nowe;
    }
    return dp;
}

int main() {
    cin >> n >> k;
    for (int v = 1; v <= n; v++) cin >> a[v];
` + WCZYTAJ + R`    cout << dfs(1, 0)[k] << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-druzyny', krok: 11, level: 'trudne',
        title: 'Ile jest spokojnych drużyn?',
        short: 'Skłóceni sąsiedzi nie mogą grać razem. Policz drużyny każdej wielkości.',
        tags: [],
        statement: ['W bloku mieszka n osób. Kłótnie między nimi tworzą drzewo: jest n − 1 skłóconych par i każdych dwoje mieszkańców łączy ciąg takich par.', 'Drużyna jest spokojna, gdy nie ma w niej żadnej skłóconej pary. Ile jest spokojnych drużyn, które mają dokładnie k osób? Wynik podaj modulo 1 000 000 007.'],
        input_format: ['W pierwszym wierszu dwie liczby: n i k.', P.DRZEWO_WE('dwie liczby a i b — skłócone osoby')],
        output_format: ['Jedna liczba — ile jest spokojnych drużyn k-osobowych, modulo 1 000 000 007.'],
        constraints: ['1 ≤ k ≤ n ≤ 2000'],
        examples: [
            { input: '4 2\n1 2\n2 3\n3 4', note: 'Spokojne pary to {1, 3}, {1, 4} oraz {2, 4}.' },
            { input: '4 3\n1 2\n1 3\n1 4', note: 'Jedyna spokojna trójka to {2, 3, 4}.' },
        ],
        hint: R`Połącz dwa pomysły: stan „v w drużynie / poza drużyną” i tablicę po liczbie wybranych osób z poddrzewa. Łącząc dzieci, dodawaj iloczyny zamiast brać maksimum.`,
        check: sprawdz({ k: 2, maxN: 2000, nagl: ([n, k]) => k >= 1 && k <= n }),
        tests: (r) => ['1 1', '2 2\n1 2', ...[['losowe', 10, 3], ['losowe', 12, 5], ['sciezka', 2000, 600], ['losowe', 2000, 700], ['glebokie', 2000, 500], ['gwiazda', 2000, 999], ['binarne', 2000, 800], ['gasienica', 2000, 1000]].map(([k, n, ile]) => zapis([n, ile], krawedzie(r, n, k)))],
        solve: (inp) => {
            const { n, nagl: [, K], e } = czytaj(inp, { k: 2 });
            const D = drzewo(n, e), M = 1000000007, mul = (a, b) => ((a * (b >>> 16)) % M * 65536 + a * (b & 65535)) % M;
            const W = Array.from({ length: n + 1 }, () => [0, 1]), B = Array.from({ length: n + 1 }, () => [1, 0]);
            const lacz = (x, y) => { const c = new Array(x.length + y.length - 1).fill(0); for (let i = 0; i < x.length; i++) if (x[i]) for (let j = 0; j < y.length; j++) if (y[j]) c[i + j] = (c[i + j] + mul(x[i], y[j])) % M; return c; };
            for (const u of D.odDolu) if (u !== 1) { const v = D.oj[u]; W[v] = lacz(W[v], B[u]); B[v] = lacz(B[v], B[u].map((x, i) => (x + W[u][i]) % M)); W[u] = B[u] = null; }
            return String((W[1][K] + B[1][K]) % M);
        },
        cpp: G + R`const long long MOD = 1000000007;
int k;
vector<long long> w[20001], bez[20001];

vector<long long> polacz(const vector<long long>& x, const vector<long long>& y) {
    vector<long long> z(x.size() + y.size() - 1, 0);
    for (int i = 0; i < (int)x.size(); i++) {
        for (int j = 0; j < (int)y.size(); j++) {
            z[i + j] = (z[i + j] + x[i] * y[j]) % MOD;
        }
    }
    return z;
}

void dfs(int v, int o) {
    w[v] = {0, 1};
    bez[v] = {1, 0};
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        w[v] = polacz(w[v], bez[u]);
        for (int j = 0; j < (int)bez[u].size(); j++) w[u][j] = (w[u][j] + bez[u][j]) % MOD;
        bez[v] = polacz(bez[v], w[u]);
        w[u].clear();
        bez[u].clear();
    }
}

int main() {
    cin >> n >> k;
` + WCZYTAJ + R`    dfs(1, 0);
    cout << (w[1][k] + bez[1][k]) % MOD << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 12 · kolejność dzieci
    {
        id: 'dd-telefony', krok: 12, level: 'srednie',
        title: 'Łańcuch telefonów',
        short: 'Szef dzwoni do podwładnych po kolei, a oni dzwonią dalej. Kiedy najwcześniej wszyscy znają wiadomość?',
        tags: [],
        statement: ['Firma ma kształt drzewa z prezesem w wierzchołku 1. Prezes zna ważną wiadomość. Każdy, kto ją zna, może dzwonić do swoich bezpośrednich podwładnych. Jedna rozmowa trwa dokładnie minutę, a jedna osoba prowadzi naraz jedną rozmowę. Różne osoby mogą rozmawiać w tym samym czasie.', 'Ile minut minie, zanim wszyscy poznają wiadomość, jeśli każdy ustawi rozmowy w najlepszej kolejności?'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE()],
        output_format: ['Jedna liczba — najmniejsza liczba minut.'],
        constraints: ['1 ≤ n ≤ 5000'],
        examples: [
            { input: '6\n1 2\n1 3\n3 4\n4 5\n1 6', note: 'Prezes dzwoni najpierw do osoby 3, potem do 2 i do 6. Osoba 3 dzwoni w drugiej minucie do 4, a ta w trzeciej do 5. Po trzech minutach wiedzą wszyscy.' },
            { input: '4\n1 2\n1 3\n1 4', note: 'Prezes musi wykonać trzy rozmowy jedna po drugiej.' },
        ],
        hint: R`Niech t[v] to czas od chwili, gdy v pozna wiadomość, do chwili, gdy zna ją całe jego poddrzewo. Najpierw dzwoń do tych, których poddrzewa potrzebują najwięcej czasu.`,
        check: sprawdz({ maxN: 5000 }),
        tests: (r) => ['1', '2\n1 2', ...[['losowe', 10], ['losowe', 200], ['sciezka', 5000], ['losowe', 5000], ['glebokie', 5000], ['gwiazda', 5000], ['gasienica', 5000], ['binarne', 4095]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const D = drzewo(n, e), t = new Array(n + 1).fill(0); for (const v of D.odDolu) { const d = D.dzieci(v).map((u) => t[u]).sort((a, b) => b - a); d.forEach((x, i) => { t[v] = Math.max(t[v], x + i + 1); }); } return String(t[1]); },
        cpp: G + R`int dfs(int v, int o) {
    vector<int> t;
    for (int u : g[v]) {
        if (u != o) t.push_back(dfs(u, v));
    }
    sort(t.rbegin(), t.rend());
    int wynik = 0;
    for (int i = 0; i < (int)t.size(); i++) wynik = max(wynik, t[i] + i + 1);
    return wynik;
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    cout << dfs(1, 0) << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 13 · zgadnij wynik
    {
        id: 'dd-podzial', krok: 13, level: 'trudne',
        title: 'Podział królestwa',
        short: 'Król dzieli królestwo między k dzieci. Najbogatsza część ma być jak najmniej bogata.',
        tags: [],
        statement: ['Królestwo ma n miast połączonych n − 1 drogami w drzewo. Miasto v ma a_v mieszkańców. Król chce podzielić królestwo na dokładnie k niepustych części, zamykając k − 1 dróg.', 'Wybierz drogi tak, żeby część z największą liczbą mieszkańców miała ich jak najmniej. Podaj tę liczbę.'],
        input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('dwie liczby a i b — miasta połączone drogą')],
        output_format: ['Jedna liczba — liczba mieszkańców największej części.'],
        constraints: ['1 ≤ k ≤ n ≤ 5000', '1 ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '5 2\n4 3 2 5 1\n1 2\n1 3\n2 4\n2 5', note: 'Zamykamy drogę 1–2. Części mają 4 + 2 = 6 oraz 3 + 5 + 1 = 9 mieszkańców. Zamknięcie drogi 2–4 dałoby 10 i 5.' },
            { input: '3 3\n7 2 4\n1 2\n2 3', note: 'Każde miasto jest osobną częścią.' },
        ],
        hint: R`Zgadnij wynik M i sprawdź, ile dróg trzeba zamknąć, żeby żadna część nie przekroczyła M. Idź od liści: gdy suma w v jest za duża, odcinaj dzieci z największymi sumami. Potem szukaj najmniejszego dobrego M binarnie.`,
        check: sprawdz({ k: 2, maxN: 5000, wart: [1, 1e9], nagl: ([n, k]) => k >= 1 && k <= n }),
        tests: (r) => ['1 1\n5', ...[['losowe', 10, 3, 9], ['losowe', 12, 5, 20], ['sciezka', 5000, 70, 1e9], ['losowe', 5000, 100, 1e9], ['glebokie', 5000, 4000, 1e9], ['gwiazda', 5000, 2500, 1e9], ['binarne', 4095, 60, 1000], ['gasienica', 5000, 1, 1e9]].map(([k, n, ile, m]) => zapis([n, ile], r.arr(n, 1, m), krawedzie(r, n, k)))],
        solve: (inp) => {
            const { n, nagl: [, K], a, e } = czytaj(inp, { k: 2, wart: true });
            const D = drzewo(n, e), dz = Array.from({ length: n + 1 }, (_, v) => (v ? D.dzieci(v) : []));
            const ciec = (M) => { const s = a.slice(); let c = 0; for (const v of D.odDolu) { let x = a[v]; const d = dz[v].map((u) => s[u]).sort((p, q) => p - q); for (const y of d) if (x + y <= M) x += y; else c++; s[v] = x; } return c; };
            let l = Math.max(...a.slice(1)), p = a.reduce((x, y) => x + y, 0);
            while (l < p) { const m = Math.floor((l + p) / 2); if (ciec(m) <= K - 1) p = m; else l = m + 1; }
            return String(l);
        },
        cpp: G + R`int k, ciecia;
long long a[20001], M;

// suma części, która zostaje przy v; po drodze zlicza zamknięte drogi
long long dfs(int v, int o) {
    vector<long long> d;
    for (int u : g[v]) {
        if (u != o) d.push_back(dfs(u, v));
    }
    sort(d.begin(), d.end());
    long long suma = a[v];
    for (long long x : d) {
        if (suma + x <= M) suma += x;
        else ciecia++;
    }
    return suma;
}

int main() {
    cin >> n >> k;
    long long l = 0, p = 0;
    for (int v = 1; v <= n; v++) {
        cin >> a[v];
        l = max(l, a[v]);
        p += a[v];
    }
` + WCZYTAJ + R`    while (l < p) {
        M = (l + p) / 2;
        ciecia = 0;
        dfs(1, 0);
        if (ciecia <= k - 1) p = M;
        else l = M + 1;
    }
    cout << l << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 14 · rozłączne ścieżki
    {
        id: 'dd-patrole', krok: 14, level: 'srednie',
        title: 'Nocne patrole',
        short: 'Każdy patrol idzie jedną trasą bez zawracania, a trasy się nie spotykają. Ilu patroli potrzeba na całe miasto?',
        tags: [],
        statement: ['Miasto ma n placów połączonych n − 1 ulicami w drzewo. Patrol wybiera ścieżkę: zaczyna na jakimś placu, idzie ulicami i nigdy nie wraca na plac, na którym już był. Trasa może mieć też jeden plac.', 'Każdy plac ma odwiedzić dokładnie jeden patrol. Ile najmniej patroli wystarczy?'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('dwie liczby a i b — place połączone ulicą')],
        output_format: ['Jedna liczba — najmniejsza liczba patroli.'],
        constraints: ['1 ≤ n ≤ 5000'],
        examples: [
            { input: '7\n1 2\n1 3\n2 4\n2 5\n3 6\n3 7', note: 'Trzy trasy: 4–2–5, 6–3–7 oraz sam plac 1.' },
            { input: '4\n1 2\n2 3\n3 4', note: 'Jeden patrol przejdzie przez całe miasto.' },
        ],
        hint: R`Zacznij od n tras po jednym placu. Każda użyta ulica skleja dwie trasy, więc zmniejsza ich liczbę o 1. Z placu v wychodzą najwyżej dwie użyte ulice. Idąc od liści, zapamiętaj, czy trasa kończy się w v i może pójść dalej do ojca.`,
        check: sprawdz({ maxN: 5000 }),
        tests: (r) => ['1', '2\n1 2', ...[['losowe', 10], ['losowe', 200], ['sciezka', 5000], ['losowe', 5000], ['glebokie', 5000], ['gwiazda', 5000], ['gasienica', 5000], ['binarne', 4095]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const D = drzewo(n, e), wolne = new Array(n + 1).fill(0); let t = n; for (const v of D.odDolu) { const uz = Math.min(2, wolne[v]); t -= uz; if (uz < 2 && v !== 1) wolne[D.oj[v]]++; } return String(t); },
        cpp: G + R`int trasy;

// true, gdy trasa kończy się w v i można ją przedłużyć do ojca
bool dfs(int v, int o) {
    int uzyte = 0;
    for (int u : g[v]) {
        if (u == o) continue;
        if (dfs(u, v) && uzyte < 2) {
            uzyte++;
            trasy--;
        }
    }
    return uzyte < 2;
}

int main() {
    cin >> n;
    trasy = n;
` + WCZYTAJ + R`    dfs(1, 0);
    cout << trasy << "\n";
    return 0;
}`,
    },
];
