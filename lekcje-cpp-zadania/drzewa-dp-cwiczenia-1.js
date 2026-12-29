// DP na drzewach — ćwiczenia do części 1–6 (drzewo w programie, wynik z dzieci, stan, wziąć czy nie, liczenie sposobów, średnica).
const P = require('./drzewa-dp-pomoc');
const R = String.raw;
const { G, GW, WCZYTAJ, WCZYTAJ_W, krawedzie, zapis, drzewo, czytaj, sprawdz } = P;
const MOD = 1000000007n;

module.exports = () => [
    // ------------------------------------------------------------ 1 · drzewo w programie
    {
        id: 'dd-szefowie', krok: 1, level: 'latwe',
        title: 'Kto jest czyim szefem?',
        short: 'Znasz tylko pary osób, które pracują razem. Prezesem jest osoba numer 1. Odtwórz całą hierarchię.',
        tags: [],
        statement: ['W firmie pracuje n osób. Osoba numer 1 jest prezesem, a każda inna ma dokładnie jednego bezpośredniego szefa. Ktoś zapisał wszystkie pary „szef i jego podwładny”, ale zapomniał zaznaczyć, kto w parze jest szefem.', 'Dla każdej osoby poza prezesem podaj numer jej bezpośredniego szefa.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('dwie liczby a i b — osoby z jednej pary, w dowolnej kolejności')],
        output_format: ['Jeden wiersz z n − 1 liczbami: numery szefów osób 2, 3, …, n.'],
        constraints: ['2 ≤ n ≤ 5000'],
        examples: [
            { input: '5\n2 1\n3 2\n2 5\n4 1', note: 'Prezes jest w parze z osobami 2 i 4, więc jest ich szefem. Osoba 2 jest też w parze z 3 i 5. Ma już szefa, więc to ona jest szefem osób 3 i 5.' },
            { input: '3\n3 2\n1 3', note: 'Szefem osoby 3 jest prezes, a szefem osoby 2 jest osoba 3.' },
        ],
        hint: R`Zbuduj listę sąsiedztwa i uruchom DFS z wierzchołka 1. Gdy wchodzisz do u z wierzchołka v, to v jest szefem u.`,
        check: sprawdz({ maxN: 5000, minN: 2 }),
        tests: (r) => ['2\n2 1', ...[['losowe', 10], ['sciezka', 200], ['gwiazda', 300], ['glebokie', 2000], ['losowe', 5000], ['sciezka', 5000]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); return Array.from(drzewo(n, e).oj.slice(2)).join(' '); },
        cpp: G + R`int szef[20001];

void dfs(int v, int o) {
    szef[v] = o;
    for (int u : g[v]) {
        if (u != o) dfs(u, v);
    }
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    dfs(1, 0);
    for (int v = 2; v <= n; v++) cout << szef[v] << " ";
    cout << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-pietra', krok: 1, level: 'latwe',
        title: 'Piętra drzewa',
        short: 'Korzeń stoi na piętrze 0, jego dzieci na piętrze 1 i tak dalej. Policz mieszkańców każdego piętra.',
        tags: [],
        statement: ['Drzewo ma n wierzchołków, a jego korzeniem jest wierzchołek 1. Korzeń stoi na piętrze 0. Każdy inny wierzchołek stoi o jedno piętro dalej niż jego ojciec.', 'Policz, ile wierzchołków stoi na każdym piętrze.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE()],
        output_format: ['Jeden wiersz: liczby wierzchołków na piętrach 0, 1, 2, … aż do ostatniego niepustego piętra.'],
        constraints: ['1 ≤ n ≤ 5000'],
        examples: [
            { input: '6\n1 2\n1 3\n3 4\n3 5\n5 6', note: 'Piętro 0: wierzchołek 1. Piętro 1: wierzchołki 2 i 3. Piętro 2: wierzchołki 4 i 5. Piętro 3: wierzchołek 6.' },
            { input: '1', note: 'Jest sam korzeń.' },
        ],
        hint: R`W DFS przekazuj numer piętra: dfs(u, v, p + 1). Przy wejściu do wierzchołka zrób ile[p]++.`,
        check: sprawdz({ maxN: 5000 }),
        tests: (r) => ['2\n1 2', ...[['losowe', 12], ['binarne', 1000], ['gwiazda', 500], ['sciezka', 5000], ['losowe', 5000], ['glebokie', 5000]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const ile = []; drzewo(n, e).gl.slice(1).forEach((x) => { ile[x] = (ile[x] || 0) + 1; }); return ile.join(' '); },
        cpp: G + R`int ile[20001];

void dfs(int v, int o, int p) {
    ile[p]++;
    for (int u : g[v]) {
        if (u != o) dfs(u, v, p + 1);
    }
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    dfs(1, 0, 0);
    for (int p = 0; p < n && ile[p] > 0; p++) cout << ile[p] << " ";
    cout << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 2 · wynik z dzieci
    {
        id: 'dd-zespoly', krok: 2, level: 'latwe',
        title: 'Zespoły',
        short: 'Zespół szefa to on sam i wszyscy, którzy są pod nim. Podaj wielkość każdego zespołu.',
        tags: [],
        statement: ['Firma ma kształt drzewa z prezesem w wierzchołku 1. Zespół osoby v to ona sama, jej podwładni, podwładni podwładnych i tak dalej.', 'Dla każdej osoby podaj wielkość jej zespołu.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE()],
        output_format: ['Jeden wiersz z n liczbami: wielkości zespołów osób 1, 2, …, n.'],
        constraints: ['1 ≤ n ≤ 5000'],
        examples: [
            { input: '6\n1 2\n1 3\n3 4\n3 5\n5 6', note: 'Do zespołu osoby 3 należą 3, 4, 5 i 6. Osoba 2 nie ma podwładnych, więc jej zespół ma wielkość 1.' },
            { input: '4\n4 3\n3 2\n2 1', note: 'Każdy ma najwyżej jednego podwładnego. Zespół osoby 2 to 2, 3 i 4.' },
        ],
        hint: R`Rozmiar poddrzewa to 1 plus suma rozmiarów poddrzew dzieci. Policz go po powrocie z dzieci.`,
        check: sprawdz({ maxN: 5000 }),
        tests: (r) => ['1', '2\n2 1', ...[['losowe', 12], ['binarne', 1000], ['gwiazda', 500], ['sciezka', 5000], ['losowe', 5000], ['glebokie', 5000]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const D = drzewo(n, e), s = new Array(n + 1).fill(1); for (const v of D.odDolu) if (v !== 1) s[D.oj[v]] += s[v]; return s.slice(1).join(' '); },
        cpp: G + R`int roz[20001];

void dfs(int v, int o) {
    roz[v] = 1;
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        roz[v] += roz[u];
    }
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    dfs(1, 0);
    for (int v = 1; v <= n; v++) cout << roz[v] << " ";
    cout << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-skarby', krok: 2, level: 'latwe',
        title: 'Skarby pod ziemią',
        short: 'Pod każdą komorą kopalni leżą kolejne komory ze skarbami i długami. Która część kopalni jest najcenniejsza?',
        tags: [],
        statement: ['Kopalnia ma n komór połączonych w drzewo. Wejście prowadzi do komory 1. W komorze v leży skarb wart a_v bajtalarów. Liczba ujemna oznacza dług, który trzeba spłacić.', 'Kupując komorę v, kupujesz też wszystkie komory pod nią. Którą komorę opłaca się kupić najbardziej?'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE()],
        output_format: ['Dwie liczby: największa łączna wartość i numer komory, którą trzeba kupić. Gdy takich komór jest kilka, podaj najmniejszy numer.'],
        constraints: ['1 ≤ n ≤ 5000', '−10⁹ ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '6\n-9 2 1 -4 3 5\n1 2\n1 3\n3 4\n3 5\n5 6', note: 'Komora 5 razem z komorą 6 jest warta 3 + 5 = 8. Komora 3 z całym dołem jest warta tylko 1 − 4 + 3 + 5 = 5.' },
            { input: '3\n-5 -2 -2\n1 2\n1 3', note: 'Trzeba kupić jakąś komorę. Komory 2 i 3 są warte po −2, więc podajemy mniejszy numer.' },
        ],
        hint: R`Suma poddrzewa to a_v plus sumy poddrzew dzieci. Sumy mogą przekroczyć zakres int, więc użyj long long. Rekord zacznij od wartości pierwszej komory, a nie od zera.`,
        check: sprawdz({ maxN: 5000, wart: [-1e9, 1e9] }),
        tests: (r) => ['1\n-7', '2\n1000000000 1000000000\n2 1', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 3000, 5], ['gwiazda', 400, 2]].map(([k, n, m]) => zapis(n, r.arr(n, -m, m), krawedzie(r, n, k))), zapis(4000, r.arr(4000, 999999000, 1e9), krawedzie(r, 4000, 'sciezka'))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), s = a.slice(); for (const v of D.odDolu) if (v !== 1) s[D.oj[v]] += s[v]; let b = 1; for (let v = 2; v <= n; v++) if (s[v] > s[b]) b = v; return `${s[b]} ${b}`; },
        cpp: G + R`long long suma[20001];

void dfs(int v, int o) {
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        suma[v] += suma[u];
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> suma[v];
` + WCZYTAJ + R`    dfs(1, 0);
    int naj = 1;
    for (int v = 2; v <= n; v++) {
        if (suma[v] > suma[naj]) naj = v;
    }
    cout << suma[naj] << " " << naj << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-rowny-podzial', krok: 2, level: 'srednie',
        title: 'Sprawiedliwy podział',
        short: 'Dwie siostry dzielą wyspy, burząc jeden most. Ile mostów daje im po równo?',
        tags: [],
        statement: ['Archipelag składa się z n wysp połączonych n − 1 mostami. Z każdej wyspy da się dojść do każdej innej. Wyspa v jest warta a_v bajtalarów.', 'Dwie siostry chcą podzielić archipelag: zburzą jeden most i każda weźmie jedną z powstałych części. Ile jest mostów, po których zburzeniu obie części mają tę samą wartość?'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('dwie liczby a i b — wyspy połączone mostem')],
        output_format: ['Jedna liczba — ile mostów daje sprawiedliwy podział.'],
        constraints: ['2 ≤ n ≤ 5000', '−10⁹ ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '5\n4 1 2 3 0\n1 2\n1 5\n2 3\n2 4', note: 'Wszystkie wyspy są warte 10. Zburzenie mostu 1–2 daje części {1, 5} oraz {2, 3, 4}, warte 4 i 6. Most 2–4 daje 3 i 7. Żaden most nie daje 5 i 5.' },
            { input: '4\n3 0 0 3\n1 2\n2 3\n3 4', note: 'Każdy z trzech mostów rozdziela dwie cenne wyspy, a reszta jest warta 0.' },
        ],
        hint: R`Każdy most prowadzi od wierzchołka v do jego ojca. Po zburzeniu tego mostu jedną częścią jest całe poddrzewo v. Druga część to wszystko poza nim.`,
        check: sprawdz({ maxN: 5000, minN: 2, wart: [-1e9, 1e9] }),
        tests: (r) => ['2\n5 5\n1 2', '2\n5 4\n2 1', zapis(3000, Array(3000).fill(0), krawedzie(r, 3000)), zapis(5000, r.arr(5000, -1, 1), krawedzie(r, 5000, 'glebokie')), zapis(4001, [...r.arr(4000, 0, 0), 0].map((x, i) => (i === 0 || i === 4000 ? 1e9 : 0)), krawedzie(r, 4001, 'sciezka', false)), zapis(5000, r.arr(5000, -1e9, 1e9), krawedzie(r, 5000)), zapis(12, r.arr(12, 0, 1), krawedzie(r, 12))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), s = a.slice(); let w = 0; for (const v of D.odDolu) if (v !== 1) s[D.oj[v]] += s[v]; for (let v = 2; v <= n; v++) if (2 * s[v] === s[1]) w++; return String(w); },
        cpp: G + R`long long suma[20001];

void dfs(int v, int o) {
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        suma[v] += suma[u];
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> suma[v];
` + WCZYTAJ + R`    dfs(1, 0);
    int wynik = 0;
    for (int v = 2; v <= n; v++) {
        if (2 * suma[v] == suma[1]) wynik++;
    }
    cout << wynik << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 3 · stan i decyzja
    {
        id: 'dd-ogrod', krok: 3, level: 'latwe',
        title: 'Ogród wokół domu',
        short: 'Kupujesz działki, które łączą się z twoim domem. Jedne dają zysk, inne stratę. Ile najwięcej zarobisz?',
        tags: [],
        statement: ['Osiedle ma n działek połączonych ścieżkami w drzewo. Twój dom stoi na działce 1, która już należy do ciebie. Działka v przyniesie zysk a_v. Liczba ujemna oznacza stratę.', 'Możesz dokupić dowolne działki, ale wszystkie twoje działki muszą tworzyć jeden kawałek: z domu ma się dać dojść do każdej, nie schodząc ze swojego terenu. Jaki największy łączny zysk da się osiągnąć? Działkę 1 zawsze wliczamy.'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE()],
        output_format: ['Jedna liczba — największy łączny zysk.'],
        constraints: ['1 ≤ n ≤ 5000', '−10⁹ ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '6\n2 -3 4 5 -1 -2\n1 2\n1 3\n2 4\n3 5\n5 6', note: 'Najlepiej mieć działki 1, 2, 3 i 4: 2 − 3 + 4 + 5 = 8. Działka 2 daje stratę, ale prowadzi do działki 4.' },
            { input: '2\n-5 -1\n1 2', note: 'Działkę 1 masz zawsze, a działka 2 tylko pogorszy wynik.' },
        ],
        hint: R`Niech dp[v] to najlepszy zysk z kawałka, który leży w poddrzewie v i zawiera v. Dziecko dołączasz tylko wtedy, gdy jego dp jest dodatnie.`,
        check: sprawdz({ maxN: 5000, wart: [-1e9, 1e9] }),
        tests: (r) => ['1\n-7', '1\n7', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 3000, 5], ['gwiazda', 400, 100]].map(([k, n, m]) => zapis(n, r.arr(n, -m, m), krawedzie(r, n, k))), zapis(4000, r.arr(4000, 999999000, 1e9), krawedzie(r, 4000))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), s = a.slice(); for (const v of D.odDolu) if (v !== 1 && s[v] > 0) s[D.oj[v]] += s[v]; return String(s[1]); },
        cpp: G + R`long long dp[20001];

void dfs(int v, int o) {
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        dp[v] += max(0LL, dp[u]);
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> dp[v];
` + WCZYTAJ + R`    dfs(1, 0);
    cout << dp[1] << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-zawory', krok: 3, level: 'srednie',
        title: 'Zakręcić wodę',
        short: 'Woda płynie ze zbiornika rurami do domów. Zamknij rury jak najtaniej, żeby żaden dom nie dostał wody.',
        tags: [],
        statement: ['Wodociąg ma kształt drzewa. W wierzchołku 1 jest zbiornik, a każdy liść (wierzchołek z jedną rurą, inny niż 1) to dom. Woda płynie ze zbiornika w dół do wszystkich domów.', 'Zamknięcie rury kosztuje. Podaj najmniejszy łączny koszt zamknięcia rur, po którym woda nie dopłynie do żadnego domu.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('trzy liczby a, b i c — rura łączy a z b, a jej zamknięcie kosztuje c')],
        output_format: ['Jedna liczba — najmniejszy koszt.'],
        constraints: ['2 ≤ n ≤ 5000', '1 ≤ c ≤ 10⁹'],
        examples: [
            { input: '6\n1 2 7\n2 3 2\n2 4 3\n1 5 4\n5 6 9', note: 'Zamykamy rury 2–3 i 2–4 za 2 + 3 = 5 oraz rurę 1–5 za 4. Razem 9.' },
            { input: '4\n1 2 3\n2 3 2\n2 4 2', note: 'Taniej zamknąć jedną rurę 1–2 za 3 niż dwie rury za 2 + 2 = 4.' },
        ],
        hint: R`Niech dp[v] to koszt odcięcia od v wszystkich domów pod nim. Dla każdego dziecka u masz dwa wyjścia: zamknąć rurę v–u albo odciąć domy dopiero poniżej u. Jeśli u jest domem, zostaje tylko pierwsze.`,
        check: sprawdz({ maxN: 5000, minN: 2, waga: [1, 1e9] }),
        tests: (r) => ['2\n2 1 1000000000', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 5000, 100], ['gwiazda', 3000, 1e9], ['binarne', 4095, 20], ['gasienica', 5000, 50]].map(([k, n, m]) => zapis(n, krawedzie(r, n, k).map((x) => [...x, r.int(1, m)])))],
        solve: (inp) => { const { n, e } = czytaj(inp, { waga: true }); const D = drzewo(n, e), s = new Array(n + 1).fill(0); for (const v of D.odDolu) if (v !== 1) s[D.oj[v]] += D.dzieci(v).length ? Math.min(D.wo[v], s[v]) : D.wo[v]; return String(s[1]); },
        cpp: GW + R`const long long INF = 1e18;

long long dfs(int v, int o) {
    long long koszt = 0;
    bool lisc = true;
    for (auto [u, c] : g[v]) {
        if (u == o) continue;
        lisc = false;
        koszt += min(c, dfs(u, v));
    }
    return lisc ? INF : koszt;
}

int main() {
    cin >> n;
` + WCZYTAJ_W + R`    cout << dfs(1, 0) << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 4 · wziąć czy nie wziąć
    {
        id: 'dd-przyjecie', krok: 4, level: 'srednie',
        title: 'Przyjęcie bez szefa',
        short: 'Nikt nie bawi się dobrze obok swojego szefa. Zaproś gości tak, żeby było jak najweselej.',
        tags: [],
        statement: ['Firma ma kształt drzewa z prezesem w wierzchołku 1. Osoba v wnosi na przyjęcie a_v punktów humoru. Nikt nie przyjdzie, jeśli zaproszono też jego bezpośredniego szefa.', 'Wybierz gości tak, żeby suma punktów humoru była jak największa.'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE()],
        output_format: ['Jedna liczba — największa suma punktów humoru.'],
        constraints: ['1 ≤ n ≤ 5000', '0 ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '5\n10 6 7 2 3\n1 2\n1 3\n2 4\n2 5', note: 'Zapraszamy osoby 1, 4 i 5: 10 + 2 + 3 = 15. Osoby 2 i 3 dałyby razem 13.' },
            { input: '4\n1 8 1 9\n1 2\n2 3\n3 4', note: 'Zapraszamy osoby 2 i 4. Żadna nie jest bezpośrednim szefem drugiej.' },
        ],
        hint: R`Dla każdej osoby policz dwa wyniki poddrzewa: gdy v jest zaproszona i gdy v nie jest zaproszona. Gdy v przychodzi, jej dzieci muszą zostać w domu.`,
        check: sprawdz({ maxN: 5000, wart: [0, 1e9] }),
        tests: (r) => ['1\n0', '2\n3 5\n1 2', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 5000, 10], ['gwiazda', 3000, 1000], ['gasienica', 4000, 1e9]].map(([k, n, m]) => zapis(n, r.arr(n, 0, m), krawedzie(r, n, k)))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), t = a.slice(), b = new Array(n + 1).fill(0); for (const v of D.odDolu) if (v !== 1) { t[D.oj[v]] += b[v]; b[D.oj[v]] += Math.max(t[v], b[v]); } return String(Math.max(t[1], b[1])); },
        cpp: G + R`long long dp[20001][2];

void dfs(int v, int o) {
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        dp[v][1] += dp[u][0];
        dp[v][0] += max(dp[u][0], dp[u][1]);
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> dp[v][1];
` + WCZYTAJ + R`    dfs(1, 0);
    cout << max(dp[1][0], dp[1][1]) << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-lampy', krok: 4, level: 'srednie',
        title: 'Oświetlone ulice',
        short: 'Lampa na skrzyżowaniu oświetla wszystkie ulice, które z niego wychodzą. Oświetl całe miasto najtaniej.',
        tags: [],
        statement: ['Miasto ma n skrzyżowań połączonych n − 1 ulicami w drzewo. Lampa postawiona na skrzyżowaniu v kosztuje a_v i oświetla wszystkie ulice wychodzące z v.', 'Ulica jest oświetlona, gdy lampa stoi na co najmniej jednym jej końcu. Podaj najmniejszy koszt oświetlenia wszystkich ulic.'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE('dwie liczby a i b — skrzyżowania połączone ulicą')],
        output_format: ['Jedna liczba — najmniejszy koszt.'],
        constraints: ['1 ≤ n ≤ 5000', '1 ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '5\n5 4 1 1 9\n1 2\n2 3\n2 4\n1 5', note: 'Lampy na skrzyżowaniach 1 i 2 kosztują 5 + 4 = 9. Lampy na 1, 3 i 4 kosztują tylko 5 + 1 + 1 = 7 i też oświetlają każdą ulicę.' },
            { input: '1\n8', note: 'Nie ma żadnej ulicy, więc nie trzeba żadnej lampy.' },
        ],
        hint: R`Policz dla poddrzewa v dwa koszty: z lampą w v i bez niej. Bez lampy w v każde dziecko musi mieć lampę, bo inaczej ulica do niego zostanie ciemna.`,
        check: sprawdz({ maxN: 5000, wart: [1, 1e9] }),
        tests: (r) => ['2\n3 5\n1 2', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 5000, 10], ['gwiazda', 3000, 1000], ['gasienica', 4000, 5]].map(([k, n, m]) => zapis(n, r.arr(n, 1, m), krawedzie(r, n, k)))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), t = a.slice(), b = new Array(n + 1).fill(0); for (const v of D.odDolu) if (v !== 1) { t[D.oj[v]] += Math.min(t[v], b[v]); b[D.oj[v]] += t[v]; } return String(Math.min(t[1], b[1])); },
        cpp: G + R`long long dp[20001][2];

void dfs(int v, int o) {
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        dp[v][1] += min(dp[u][0], dp[u][1]);
        dp[v][0] += dp[u][1];
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> dp[v][1];
` + WCZYTAJ + R`    dfs(1, 0);
    cout << min(dp[1][0], dp[1][1]) << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 5 · liczenie sposobów
    {
        id: 'dd-kawalki', krok: 5, level: 'srednie',
        title: 'Ile jest wysp do kupienia?',
        short: 'Kupić można tylko grupę wysp, po której da się chodzić suchą nogą. Ile jest takich grup?',
        tags: [],
        statement: ['Archipelag ma n wysp połączonych n − 1 mostami w drzewo. Kupić można tylko niepustą grupę wysp, w której da się przejść z każdej wyspy na każdą, nie opuszczając tej grupy.', 'Policz, ile jest takich grup. Wynik podaj modulo 1 000 000 007.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('dwie liczby a i b — wyspy połączone mostem')],
        output_format: ['Jedna liczba — ile jest grup, modulo 1 000 000 007.'],
        constraints: ['1 ≤ n ≤ 5000'],
        examples: [
            { input: '3\n1 2\n1 3', note: 'Grupy to {1}, {2}, {3}, {1, 2}, {1, 3} oraz {1, 2, 3}. Grupa {2, 3} odpada, bo z 2 do 3 idzie się przez 1.' },
            { input: '4\n1 2\n2 3\n3 4', note: 'Na ścieżce grupą jest każdy ciągły fragment: 4 + 3 + 2 + 1 = 10.' },
        ],
        hint: R`Niech f[v] to liczba grup, których najwyższym wierzchołkiem jest v. Dla każdego dziecka masz 1 + f[u] możliwości: nie bierzesz go wcale albo bierzesz jedną z jego grup. Wybory dla różnych dzieci są niezależne.`,
        check: sprawdz({ maxN: 5000 }),
        tests: (r) => ['1', '2\n1 2', ...[['losowe', 10], ['sciezka', 5000], ['losowe', 5000], ['glebokie', 5000], ['gwiazda', 5000], ['binarne', 4095]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const D = drzewo(n, e), f = new Array(n + 1).fill(1n); let w = 0n; for (const v of D.odDolu) { w += f[v]; if (v !== 1) f[D.oj[v]] = f[D.oj[v]] * (1n + f[v]) % MOD; } return String(w % MOD); },
        cpp: G + R`const long long MOD = 1000000007;
long long wynik = 0;

long long dfs(int v, int o) {
    long long f = 1;
    for (int u : g[v]) {
        if (u == o) continue;
        f = f * (1 + dfs(u, v)) % MOD;
    }
    wynik = (wynik + f) % MOD;
    return f;
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    dfs(1, 0);
    cout << wynik << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-pary', krok: 5, level: 'trudne',
        title: 'Tańce w parach',
        short: 'Tańczyć mogą tylko znajomi, a każdy najwyżej w jednej parze. Ile jest sposobów na jedną piosenkę?',
        tags: [],
        statement: ['Na bal przyszło n osób. Znajomości między nimi tworzą drzewo. Podczas piosenki niektórzy znajomi tańczą w parach, a reszta stoi pod ścianą. Każdy może być najwyżej w jednej parze.', 'Na ile sposobów można wybrać tańczące pary? Możliwość, że nikt nie tańczy, też się liczy. Wynik podaj modulo 1 000 000 007.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('dwie liczby a i b — osoby, które się znają')],
        output_format: ['Jedna liczba — ile jest sposobów, modulo 1 000 000 007.'],
        constraints: ['1 ≤ n ≤ 5000'],
        examples: [
            { input: '4\n1 2\n2 3\n3 4', note: 'Nikt nie tańczy (1 sposób), tańczy jedna para (3 sposoby) albo tańczą naraz pary 1–2 i 3–4 (1 sposób). Razem 5.' },
            { input: '4\n1 2\n1 3\n1 4', note: 'Osoba 1 może zatańczyć z jedną z trzech osób albo stać. Razem 4 sposoby.' },
        ],
        hint: R`Trzymaj dwie liczby dla poddrzewa: ile jest sposobów, gdy v stoi, i ile, gdy v tańczy ze swoim dzieckiem. Dokładając dziecko u, rozpatrz osobno: v tańczy z u albo v nie tańczy z u.`,
        check: sprawdz({ maxN: 5000 }),
        tests: (r) => ['1', '2\n1 2', ...[['losowe', 9], ['sciezka', 5000], ['losowe', 5000], ['glebokie', 5000], ['gwiazda', 5000], ['gasienica', 5000]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const D = drzewo(n, e), s = new Array(n + 1).fill(1n), t = new Array(n + 1).fill(0n); for (const u of D.odDolu) if (u !== 1) { const v = D.oj[u], raz = (s[u] + t[u]) % MOD; t[v] = (t[v] * raz + s[v] * s[u]) % MOD; s[v] = s[v] * raz % MOD; } return String((s[1] + t[1]) % MOD); },
        cpp: G + R`const long long MOD = 1000000007;
long long stoi[20001], tanczy[20001];

void dfs(int v, int o) {
    stoi[v] = 1;
    tanczy[v] = 0;
    for (int u : g[v]) {
        if (u == o) continue;
        dfs(u, v);
        long long razem = (stoi[u] + tanczy[u]) % MOD;
        tanczy[v] = (tanczy[v] * razem + stoi[v] * stoi[u]) % MOD;
        stoi[v] = stoi[v] * razem % MOD;
    }
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    dfs(1, 0);
    cout << (stoi[1] + tanczy[1]) % MOD << "\n";
    return 0;
}`,
    },
    // ------------------------------------------------------------ 6 · średnica
    {
        id: 'dd-szlak', krok: 6, level: 'latwe',
        title: 'Najdłuższy szlak',
        short: 'Drogi w górach mają różne długości. Znajdź najdłuższą wycieczkę, która nie wraca tą samą drogą.',
        tags: [],
        statement: ['W górach stoi n schronisk połączonych n − 1 drogami w drzewo. Każda droga ma swoją długość w kilometrach.', 'Wycieczka zaczyna się w jednym schronisku, kończy w drugim i nie przechodzi dwa razy przez to samo schronisko. Ile kilometrów ma najdłuższa wycieczka?'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE('trzy liczby a, b i d — droga między schroniskami a i b ma d kilometrów')],
        output_format: ['Jedna liczba — długość najdłuższej wycieczki.'],
        constraints: ['1 ≤ n ≤ 5000', '1 ≤ d ≤ 10⁹'],
        examples: [
            { input: '5\n1 2 3\n2 3 4\n2 4 6\n1 5 2', note: 'Najdłuższa wycieczka prowadzi przez schroniska 4, 2, 1, 5 i ma 6 + 3 + 2 = 11 km.' },
            { input: '3\n1 2 10\n1 3 1', note: 'Trasa 2–1–3 ma 11 km.' },
        ],
        hint: R`Każda ścieżka ma swój najwyższy wierzchołek. Najdłuższa ścieżka z najwyższym punktem v skleja dwie najdłuższe gałęzie, które schodzą z v do różnych dzieci.`,
        check: sprawdz({ maxN: 5000, waga: [1, 1e9] }),
        tests: (r) => ['1', '2\n1 2 1000000000', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 5000, 100], ['gwiazda', 3000, 1e9], ['gasienica', 5000, 1000]].map(([k, n, m]) => zapis(n, krawedzie(r, n, k).map((x) => [...x, r.int(1, m)])))],
        solve: (inp) => { const { n, e } = czytaj(inp, { waga: true }); const D = drzewo(n, e), d = new Array(n + 1).fill(0); let w = 0; for (const u of D.odDolu) if (u !== 1) { const v = D.oj[u], x = d[u] + D.wo[u]; w = Math.max(w, d[v] + x); d[v] = Math.max(d[v], x); } return String(w); },
        cpp: GW + R`long long wynik = 0;

long long dfs(int v, int o) {
    long long naj = 0;
    for (auto [u, d] : g[v]) {
        if (u == o) continue;
        long long x = dfs(u, v) + d;
        wynik = max(wynik, naj + x);
        naj = max(naj, x);
    }
    return naj;
}

int main() {
    cin >> n;
` + WCZYTAJ_W + R`    dfs(1, 0);
    cout << wynik << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-slodka-trasa', krok: 6, level: 'srednie',
        title: 'Najsłodsza trasa',
        short: 'W jednych domach dostajesz cukierki, w innych je oddajesz. Zaplanuj trasę z największym zyskiem.',
        tags: [],
        statement: ['Wieś ma n domów połączonych ścieżkami w drzewo. Przechodząc przez dom v, zyskujesz a_v cukierków. Gdy liczba jest ujemna, musisz tyle oddać. Możesz mieć przejściowo dług.', 'Trasa zaczyna się w dowolnym domu, kończy w dowolnym domu (może w tym samym) i nie przechodzi dwa razy przez ten sam dom. Ile najwięcej cukierków możesz zyskać?'],
        input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb a_1, a_2, …, a_n.', P.DRZEWO_WE()],
        output_format: ['Jedna liczba — największy zysk.'],
        constraints: ['1 ≤ n ≤ 5000', '−10⁹ ≤ a_v ≤ 10⁹'],
        examples: [
            { input: '6\n-2 5 4 -1 6 3\n1 2\n1 3\n2 4\n4 5\n3 6', note: 'Trasa 5–4–2–1–3–6 daje 6 − 1 + 5 − 2 + 4 + 3 = 15.' },
            { input: '3\n-4 -7 -5\n1 2\n1 3', note: 'Trasa musi mieć co najmniej jeden dom. Najmniej tracisz, gdy odwiedzisz tylko dom 1.' },
        ],
        hint: R`Gałąź z ujemną sumą lepiej pominąć, czyli wziąć max(0, …). Wynik zacznij od bardzo małej liczby, bo wszystkie a_v mogą być ujemne.`,
        check: sprawdz({ maxN: 5000, wart: [-1e9, 1e9] }),
        tests: (r) => ['1\n-9', '2\n3 -1\n1 2', ...[['losowe', 10, 9], ['sciezka', 5000, 1e9], ['losowe', 5000, 1e9], ['glebokie', 5000, 10], ['gwiazda', 3000, 1000], ['gasienica', 5000, 50]].map(([k, n, m]) => zapis(n, r.arr(n, -m, m), krawedzie(r, n, k))), zapis(2000, r.arr(2000, -1e9, -5), krawedzie(r, 2000)), zapis(5000, r.arr(5000, 999999990, 1e9), krawedzie(r, 5000, 'sciezka'))],
        solve: (inp) => { const { n, a, e } = czytaj(inp, { wart: true }); const D = drzewo(n, e), d = new Array(n + 1).fill(0); let w = -Infinity; const b = new Array(n + 1).fill(0); for (const v of D.odDolu) { w = Math.max(w, a[v] + d[v] + b[v]); const x = a[v] + d[v], o = D.oj[v]; if (x > d[o]) { b[o] = d[o]; d[o] = x; } else if (x > b[o]) b[o] = x; } return String(w); },
        cpp: G + R`long long a[20001], wynik = -1e18;

long long dfs(int v, int o) {
    long long naj = 0;
    wynik = max(wynik, a[v]);
    for (int u : g[v]) {
        if (u == o) continue;
        long long x = max(0LL, dfs(u, v));
        wynik = max(wynik, a[v] + naj + x);
        naj = max(naj, x);
    }
    return a[v] + naj;
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> a[v];
` + WCZYTAJ + R`    dfs(1, 0);
    cout << wynik << "\n";
    return 0;
}`,
    },
    {
        id: 'dd-ile-szlakow', krok: 6, level: 'trudne',
        title: 'Ile jest najdłuższych szlaków?',
        short: 'Podaj długość najdłuższego szlaku i liczbę szlaków, które mają dokładnie taką długość.',
        tags: [],
        statement: ['Drzewo ma n wierzchołków. Szlak to ścieżka między dwoma różnymi wierzchołkami, a jego długość to liczba krawędzi. Szlak z u do v i szlak z v do u to ten sam szlak.', 'Podaj długość najdłuższego szlaku i liczbę szlaków o tej długości.'],
        input_format: ['W pierwszym wierszu liczba n.', P.DRZEWO_WE()],
        output_format: ['Dwie liczby: długość najdłuższego szlaku i liczba takich szlaków.'],
        constraints: ['2 ≤ n ≤ 5000'],
        examples: [
            { input: '4\n1 2\n1 3\n1 4', note: 'Najdłuższe szlaki mają długość 2: 2–1–3, 2–1–4 oraz 3–1–4.' },
            { input: '6\n1 2\n2 3\n3 4\n3 5\n2 6', note: 'Najdłuższe szlaki mają długość 3: 1–2–3–4, 1–2–3–5, 6–2–3–4 oraz 6–2–3–5.' },
        ],
        hint: R`Dla każdego v trzymaj parę: głębokość najdalszego wierzchołka w poddrzewie i liczbę wierzchołków na tej głębokości. Dokładając kolejne dziecko, najpierw połącz jego parę z dotychczasową, a dopiero potem ją popraw.`,
        check: sprawdz({ maxN: 5000, minN: 2 }),
        tests: (r) => ['2\n1 2', '3\n2 1\n1 3', ...[['losowe', 10], ['losowe', 40], ['sciezka', 5000], ['losowe', 5000], ['glebokie', 5000], ['gwiazda', 5000], ['binarne', 4095], ['gasienica', 5000]].map(([k, n]) => zapis(n, krawedzie(r, n, k)))],
        solve: (inp) => { const { n, e } = czytaj(inp); const D = drzewo(n, e), d = new Array(n + 1).fill(0), c = new Array(n + 1).fill(1); let w = 0, ile = 0; for (const u of D.odDolu) if (u !== 1) { const v = D.oj[u], x = d[u] + 1; if (d[v] + x > w) { w = d[v] + x; ile = 0; } if (d[v] + x === w) ile += c[v] * c[u]; if (x > d[v]) { d[v] = x; c[v] = 0; } if (x === d[v]) c[v] += c[u]; } return `${w} ${ile}`; },
        cpp: G + R`long long naj = 0, ile = 0;

pair<int, long long> dfs(int v, int o) {
    int gl = 0;
    long long c = 1;
    for (int u : g[v]) {
        if (u == o) continue;
        auto [x, cu] = dfs(u, v);
        x++;
        if (gl + x > naj) {
            naj = gl + x;
            ile = 0;
        }
        if (gl + x == naj) ile += c * cu;
        if (x > gl) {
            gl = x;
            c = 0;
        }
        if (x == gl) c += cu;
    }
    return {gl, c};
}

int main() {
    cin >> n;
` + WCZYTAJ + R`    dfs(1, 0);
    cout << naj << " " << ile << "\n";
    return 0;
}`,
    },
];
