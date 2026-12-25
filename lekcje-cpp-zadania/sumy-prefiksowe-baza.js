// Sumy prefiksowe — baza zadań na koniec tematu (poziom rośnie: łatwe → średnie → trudne).
const P = require('./sumy-prefiksowe-pomoc');
const R = String.raw;
const { lin, pre, H, NQ, GEN } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    const naPytania = (inp, f) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) o.push(f(p, v[2 + n + 2 * j], v[3 + n + 2 * j], n)); return o.join('\n'); };
    const PETLA = (cialo) => R`    while (q--) {
        int l, r;
        cin >> l >> r;
` + cialo + R`    }
    return 0;
}`;
    const WCZYTAJ_P = (nagl) => H + `int main() {
    ${nagl}
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) { long long x; cin >> x; P[i] = P[i - 1] + x; }
`;
    const generator = (inp) => { const t = toks(inp); return { x: P.czytajGen(t).x, d: t.slice(5).map(Number) }; };
    const prefGen = (x) => { const p = new Float64Array(x.length + 1); for (let i = 0; i < x.length; i++) p[i + 1] = p[i] + x[i]; return p; };
    return [
        // ------------------------------------------------------------ łatwe
        {
            id: 'sp-b-tygodnie', krok: 9, level: 'latwe',
            title: 'Kroki w tygodniach',
            short: 'Krokomierz zapisał n dni. Podaj sumę kroków w każdym tygodniu — ostatni może być niepełny.',
            tags: ['kawałki po 7', 'P[koniec] − P[początek]', 'min(n, …)'],
            statement: ['Krokomierz zapisał liczbę kroków z n kolejnych dni. Pierwszy tydzień to dni 1–7, drugi 8–14 i tak dalej; ostatni tydzień może być niepełny. Wypisz sumę kroków w każdym tygodniu.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — kroki w kolejnych dniach.'],
            output_format: ['Sumy kolejnych tygodni, każda w osobnym wierszu.'],
            constraints: ['1 ≤ n ≤ 10 000', '0 ≤ każda liczba ≤ 100 000'],
            examples: [{ input: '9\n1 2 3 4 5 6 7 10 20', note: 'Pierwszy tydzień: 1 + 2 + … + 7 = 28. Drugi tydzień ma tylko dwa dni: 30.' }],
            hint: R`Tydzień zaczyna się po dniu p = 0, 7, 14, … Pętla: for (int p = 0; p < n; p += 7), koniec tygodnia to k = min(n, p + 7), a suma to P[k] - P[p]. Tu nie ma „minus jeden”, bo p to numer dnia przed początkiem tygodnia.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e5 }),
            tests: (r) => { const mk = (n, m) => `${n}\n${lin(r.arr(n, 0, m))}`; return ['1\n5', mk(7, 9), mk(8, 9), mk(14, 100), mk(20, 100), mk(9996, 1e5), mk(10000, 1e5)]; },
            solve: (inp) => { const [n, ...a] = nums(inp); const p = pre(a); const o = []; for (let i = 0; i < n; i += 7) o.push(p[Math.min(n, i + 7)] - p[i]); return o.join('\n'); },
            cpp: WCZYTAJ_P('int n; cin >> n;') + R`    for (int p = 0; p < n; p += 7) cout << P[min(n, p + 7)] - P[p] << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-playlista', krok: 9, level: 'latwe',
            title: 'Playlista',
            short: 'Ile potrwa odsłuchanie piosenek od l do r? Wynik zapisz jako minuty i sekundy, na przykład 7:05.',
            tags: ['P[r] − P[l − 1]', 'sekundy na minuty', 'zero z przodu'],
            statement: ['Playlista ma n piosenek, i-ta trwa aᵢ sekund. Dla każdego z q pytań podaj, ile potrwa odsłuchanie piosenek od l-tej do r-tej. Czas zapisz jako minuty:sekundy, przy czym sekundy zawsze mają dwie cyfry (minut nie zamieniaj na godziny).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — długości piosenek w sekundach.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — czasy w postaci minuty:sekundy.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '1 ≤ aᵢ ≤ 1000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '4 3\n125 60 240 59\n1 2\n3 3\n2 4', note: '125 + 60 = 185 sekund, czyli 3:05. Piosenka 3 trwa 240 sekund, czyli 4:00. 60 + 240 + 59 = 359 sekund, czyli 5:59.' }],
            hint: R`Sekundy razem: t = P[r] - P[l - 1]. Minuty to t / 60, a reszta sekund t % 60. Gdy reszta jest mniejsza od 10, wypisz przed nią dodatkowe zero.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: 1, hi: 1000 }),
            tests: (r) => ['1 1\n5\n1 1', P.zPytaniami(r, r.arr(8, 1, 70), 20), P.zPytaniami(r, r.arr(300, 100, 400), 200), P.zPytaniami(r, r.arr(5000, 1, 1000), 2000), P.zPytaniami(r, Array(60).fill(60), 30)],
            solve: (inp) => naPytania(inp, (p, l, r) => { const t = p[r] - p[l - 1]; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }),
            cpp: NQ + PETLA(R`        long long t = P[r] - P[l - 1];
        cout << t / 60 << ":";
        if (t % 60 < 10) cout << "0";
        cout << t % 60 << "\n";
`),
        },
        {
            id: 'sp-b-rozdzialy', krok: 9, level: 'latwe',
            title: 'Spis treści',
            short: 'Znasz liczbę stron każdego rozdziału. Na której stronie zaczyna się i kończy rozdział k?',
            tags: ['pierwsza: P[k − 1] + 1', 'ostatnia: P[k]'],
            statement: ['Książka ma n rozdziałów, i-ty zajmuje aᵢ stron. Rozdziały następują po sobie bez przerw, a strony są ponumerowane od 1. Dla każdego z q pytań o rozdział k wypisz numer jego pierwszej i ostatniej strony.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — liczby stron.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy, w każdym dwie liczby: pierwsza i ostatnia strona rozdziału.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 1500', '1 ≤ aᵢ ≤ 1000', '1 ≤ k ≤ n'],
            examples: [{ input: '4 3\n10 5 1 20\n1\n3\n4', note: 'Rozdział 1 to strony 1–10, rozdział 2 to 11–15, rozdział 3 to tylko strona 16, a rozdział 4 to strony 17–36.' }],
            hint: R`Przed rozdziałem k jest P[k - 1] stron, więc zaczyna się on na następnej: P[k - 1] + 1. Po rozdziale k stron jest razem P[k] — to numer ostatniej.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 1500, lo: 1, hi: 1000, k: 1, pyt: ([k], n) => k >= 1 && k <= n }),
            tests: (r) => { const mk = (n, q, m) => `${n} ${q}\n${lin(r.arr(n, 1, m))}\n${Array.from({ length: q }, (_, i) => (i === 0 ? n : r.int(1, n))).join('\n')}`; return ['1 1\n1\n1', mk(6, 8, 5), mk(300, 200, 40), mk(5000, 1500, 1000)]; },
            solve: (inp) => { const v = nums(inp); const n = v[0]; const p = pre(v.slice(2, 2 + n)); return v.slice(2 + n).map((k) => `${p[k - 1] + 1} ${p[k]}`).join('\n'); },
            cpp: NQ + R`    while (q--) {
        int k;
        cin >> k;
        cout << P[k - 1] + 1 << " " << P[k] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-b-parking', krok: 9, level: 'latwe',
            title: 'Autokar na parkingu',
            short: 'Czy miejsca od l do r są wolne, żeby zmieścił się tam autokar? Jeśli nie — ile aut przeszkadza?',
            tags: ['zera i jedynki', 'napis', 'suma 0 = wolne'],
            statement: ['Parking to n miejsc w jednym rzędzie, zapisanych jako napis: kropka oznacza miejsce wolne, a znak # — zajęte. Kierowcy autokarów pytają, czy wszystkie miejsca od l do r są wolne. Dla każdego z q pytań wypisz WOLNE albo liczbę zajętych miejsc w tym fragmencie.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis z n znaków . i #.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — słowo WOLNE albo liczba.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '10 3\n..#...##..\n4 6\n1 10\n8 9', note: 'Miejsca 4–6 są wolne. Na całym parkingu stoją 3 auta. W miejscach 8–9 stoi jedno (na 8).' }],
            hint: R`Policz prefiksowo zajęte miejsca: C[i] = C[i - 1] + (s[i - 1] == '#' ? 1 : 0). Gdy C[r] - C[l - 1] wynosi 0, fragment jest wolny.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, napis: true }),
            tests: (r) => { const kr = (s, q, dl) => `${s.length} ${q}\n${s}\n${Array.from({ length: q }, () => { const l = r.int(1, s.length); return `${l} ${Math.min(s.length, l + r.int(0, dl))}`; }).join('\n')}`; return ['1 1\n#\n1 1', P.napisZPytaniami(r, r.word(12, '..#'), 20), kr(r.word(10000, '.........#'), 3000, 15), P.napisZPytaniami(r, '.'.repeat(200), 40), P.napisZPytaniami(r, r.word(10000, '.#'), 3000)]; },
            solve: (inp) => { const t = toks(inp); const p = pre([...t[2]].map((c) => (c === '#' ? 1 : 0))); const o = []; for (let j = 0; j < Number(t[1]); j++) { const x = p[Number(t[4 + 2 * j])] - p[Number(t[3 + 2 * j]) - 1]; o.push(x ? x : 'WOLNE'); } return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<int> C(n + 1, 0);
    for (int i = 1; i <= n; i++) C[i] = C[i - 1] + (s[i - 1] == '#' ? 1 : 0);
` + PETLA(R`        int x = C[r] - C[l - 1];
        if (x == 0) cout << "WOLNE\n";
        else cout << x << "\n";
`),
        },
        {
            id: 'sp-b-przez-dziewiec', krok: 9, level: 'latwe',
            title: 'Podzielne przez 9?',
            short: 'Z długiego numeru wycinamy kawałek. Czy powstała liczba dzieli się przez 9? Pomoże suma cyfr.',
            tags: ['suma cyfr', "s[i − 1] − '0'", 'cecha podzielności'],
            statement: ['Podany jest bardzo długi numer z n cyfr. W każdym z q pytań wycinamy z niego cyfry od l-tej do r-tej i czytamy je jako jedną liczbę (może zaczynać się od zer). Czy ta liczba jest podzielna przez 9? Przypomnienie: liczba dzieli się przez 9 dokładnie wtedy, gdy suma jej cyfr dzieli się przez 9.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis z n cyfr.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — w każdym TAK albo NIE.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '8 3\n27018354\n1 4\n5 7\n5 6', note: '2701: suma cyfr 10 — nie. 835: suma 16 — nie. 83: suma 11 — nie.' }, { input: '5 2\n40518\n1 3\n2 2', note: '405: suma cyfr 9, więc tak. Sama cyfra 0 też dzieli się przez 9.' }],
            hint: R`Wycięta liczba może mieć tysiące cyfr, więc nie wczytasz jej do żadnego typu. Wystarczy suma cyfr: cyfra numer i to s[i - 1] - '0'. Zrób z cyfr sumy prefiksowe i sprawdź, czy (P[r] - P[l - 1]) % 9 == 0.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, napis: true }),
            tests: (r) => ['1 1\n9\n1 1', '1 1\n0\n1 1', P.napisZPytaniami(r, r.word(12, '0123456789'), 20), P.napisZPytaniami(r, r.word(400, '0369'), 200), P.napisZPytaniami(r, r.word(10000, '0123456789'), 3000), P.napisZPytaniami(r, '9'.repeat(1000), 50)],
            solve: (inp) => { const t = toks(inp); const p = pre([...t[2]].map(Number)); const o = []; for (let j = 0; j < Number(t[1]); j++) o.push((p[Number(t[4 + 2 * j])] - p[Number(t[3 + 2 * j]) - 1]) % 9 === 0 ? 'TAK' : 'NIE'); return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<int> P(n + 1, 0);
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + (s[i - 1] - '0');
` + PETLA(R`        cout << ((P[r] - P[l - 1]) % 9 == 0 ? "TAK" : "NIE") << "\n";
`),
        },
        {
            id: 'sp-b-pod-kreska', krok: 9, level: 'latwe',
            title: 'Nigdy pod kreską',
            short: 'Ile pieniędzy trzeba mieć na początku, żeby konto nigdy nie zeszło poniżej zera?',
            tags: ['najmniejsza suma prefiksu', 'min', 'co najmniej 0'],
            statement: ['Na konto wpływają pieniądze (liczby dodatnie) i są z niego pobierane (ujemne) — w podanej kolejności, n operacji. Wypisz najmniejszą kwotę początkową (nieujemną), przy której stan konta po żadnej operacji nie będzie mniejszy od zera.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — kolejne operacje.'],
            output_format: ['Jedna liczba — najmniejsza kwota na początek.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [
                { input: '5\n3 -5 4 -6 10', note: 'Startując od 0, konto miałoby 3, −2, 2, −4, 6. Najniżej jest −4, więc trzeba zacząć od 4.' },
                { input: '2\n5 -5', note: 'Konto schodzi najniżej do 0, więc nic nie trzeba dokładać.' },
            ],
            hint: R`Licz sumę na bieżąco (start od zera) i pamiętaj najmniejszą wartość, zaczynając od 0. Jeśli najniższy punkt to m ≤ 0, kwota początkowa podnosi cały wykres o tyle samo, więc potrzeba dokładnie -m.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e9, hi: 1e9 }),
            tests: (r) => { const mk = (n, a, b) => `${n}\n${lin(r.arr(n, a, b))}`; return ['1\n0', '1\n-7', '3\n1 2 3', mk(20, -9, 9), mk(10000, -1e9, 1e9), mk(10000, -1e9, 9e8), `10000\n${lin(Array(10000).fill(-1e9))}`, mk(5000, 0, 5)]; },
            solve: (inp) => String(0 - Math.min(...pre(nums(inp).slice(1)))).replace('-0', '0'),
            cpp: H + R`int main() {
    int n;
    cin >> n;
    long long suma = 0, najmniej = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        suma += x;
        najmniej = min(najmniej, suma);
    }
    cout << -najmniej << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-polowa-drogi', krok: 9, level: 'latwe',
            title: 'Półmetek',
            short: 'Po którym etapie wędrówki masz za sobą co najmniej połowę całej trasy?',
            tags: ['2 · P[k] ≥ P[n]', 'mnożenie zamiast dzielenia'],
            statement: ['Wędrówka składa się z n etapów o długościach a₁, a₂, …, aₙ. Wypisz numer pierwszego etapu, po którym masz za sobą co najmniej połowę całej trasy, oraz liczbę metrów, które zostały jeszcze do końca.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — długości etapów w metrach.'],
            output_format: ['Dwie liczby: numer etapu i pozostałe metry.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '5\n4 3 6 5 3', note: 'Trasa ma 21 metrów, połowa to 10,5. Po etapie 2 jest 7, po etapie 3 — 13, czyli już ponad połowa. Zostaje 8.' }],
            hint: R`Połowa z liczby nieparzystej nie jest całkowita, więc nie dziel. Zamiast P[k] >= P[n] / 2 sprawdzaj 2 * P[k] >= P[n]. Całą sumę musisz znać wcześniej — dlatego przyda się tablica P. Po znalezieniu pierwszego takiego k przerwij pętlę (break).`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e9 }),
            tests: (r) => { const mk = (n, m) => `${n}\n${lin(r.arr(n, 1, m))}`; return ['1\n1', '2\n5 5', '2\n5 6', '3\n1 1 100', mk(15, 9), mk(10000, 1e9), `10000\n${lin(Array(10000).fill(1e9))}`, `9999\n${lin(Array(9999).fill(7))}`]; },
            solve: (inp) => { const [n, ...a] = nums(inp); const p = pre(a); const k = p.findIndex((x) => 2 * x >= p[n]); return `${k} ${p[n] - p[k]}`; },
            cpp: WCZYTAJ_P('int n; cin >> n;') + R`    for (int k = 1; k <= n; k++) {
        if (2 * P[k] >= P[n]) {
            cout << k << " " << P[n] - P[k] << "\n";
            break;
        }
    }
    return 0;
}`,
        },
        {
            id: 'sp-b-karuzela', krok: 9, level: 'latwe',
            title: 'Dookoła jeziora',
            short: 'Domki stoją na okręgu. Idziesz zgodnie z zegarem od l do r — czasem przez „koniec” numeracji.',
            tags: ['okrąg', 'l > r: dwa kawałki', 'P[n] − P[l − 1] + P[r]'],
            statement: ['Dookoła jeziora stoi n domków ponumerowanych od 1 do n zgodnie z ruchem wskazówek zegara; za domkiem n stoi znowu domek 1. W i-tym mieszka aᵢ osób. Listonosz idzie zawsze zgodnie z ruchem wskazówek zegara: zaczyna w domku l, kończy w domku r i odwiedza też wszystkie domki po drodze (każdy najwyżej raz). Dla każdej z q tras wypisz, ile osób mieszka w odwiedzonych domkach.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — liczby mieszkańców.', 'W każdym z następnych q wierszy dwie liczby: l i r (l może być większe od r).'],
            output_format: ['q wierszy — liczby osób.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '0 ≤ aᵢ ≤ 10⁶', '1 ≤ l, r ≤ n'],
            examples: [{ input: '5 3\n1 2 3 4 5\n2 4\n4 2\n3 3', note: 'Trasa 2 → 4: 2 + 3 + 4 = 9. Trasa 4 → 2: domki 4, 5, 1, 2, czyli 4 + 5 + 1 + 2 = 12. Trasa 3 → 3: jeden domek.' }],
            hint: R`Gdy l <= r, działa zwykły wzór. Gdy l > r, trasa składa się z dwóch kawałków: od l do n (P[n] - P[l - 1]) i od 1 do r (P[r]).`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: 0, hi: 1e6, pyt: ([l, r], n) => l >= 1 && l <= n && r >= 1 && r <= n }),
            tests: (r) => { const mk = (n, q, m) => `${n} ${q}\n${lin(r.arr(n, 0, m))}\n${Array.from({ length: q }, (_, i) => (i === 0 ? `${n} 1` : i === 1 ? `1 ${n}` : `${r.int(1, n)} ${r.int(1, n)}`)).join('\n')}`; return ['1 1\n4\n1 1', mk(6, 15, 9), mk(200, 200, 100), mk(5000, 2000, 1e6)]; },
            solve: (inp) => naPytania(inp, (p, l, r, n) => (l <= r ? p[r] - p[l - 1] : p[n] - p[l - 1] + p[r])),
            cpp: NQ + PETLA(R`        if (l <= r) cout << P[r] - P[l - 1] << "\n";
        else cout << P[n] - P[l - 1] + P[r] << "\n";
`),
        },

        // ------------------------------------------------------------ średnie
        {
            id: 'sp-b-mur', krok: 9, level: 'srednie',
            title: 'Czarny pas na murze',
            short: 'Mur z białych i czarnych cegieł. Ile najmniej przemalować, żeby k kolejnych było czarnych?',
            tags: ['okno długości k', 'liczba białych w oknie', 'min'],
            statement: ['Rząd cegieł zapisano literami: B — biała, C — czarna. Chcesz, żeby gdzieś w tym rzędzie było k kolejnych czarnych cegieł. Jednym ruchem przemalowujesz jedną białą cegłę na czarno. Wypisz najmniejszą potrzebną liczbę ruchów.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu napis z n liter B i C.'],
            output_format: ['Jedna liczba — najmniejsza liczba przemalowań.'],
            constraints: ['1 ≤ k ≤ n ≤ 60 000'],
            examples: [{ input: '10 5\nCBBCCBCBBC', note: 'Cegły 4–8 to C C B C B: trzeba przemalować dwie. Mniej się nie da.' }, { input: '4 2\nBCCB', note: 'Dwie czarne obok siebie już są — 0 ruchów.' }],
            hint: R`W oknie k kolejnych cegieł trzeba przemalować wszystkie białe, więc koszt okna to liczba liter B w środku. Policz białe prefiksowo, a potem przejdź po wszystkich oknach: B[i] - B[i - k] dla i od k do n. Szukasz minimum. Liczenie białych w każdym oknie osobną pętlą może nie zdążyć.`,
            check: (inp) => { const [n, k, s] = toks(inp); return s.length === Number(n) && Number(k) >= 1 && Number(k) <= Number(n) && s.length <= 60000 && /^[BC]+$/.test(s) ? null : 'napis'; },
            tests: (r) => { const w = (s, k) => `${s.length} ${k}\n${s}`; return [w('B', 1), w('C', 1), w(r.word(15, 'BC'), 6), w(r.word(3000, 'BBBC'), 40), w(r.word(60000, 'BC'), 30000), w('B'.repeat(60000), 30000), w(r.word(60000, 'BCCCCCC'), 25000)]; },
            solve: (inp) => { const [n, k, s] = toks(inp); const p = pre([...s].map((c) => (c === 'B' ? 1 : 0))); let best = Infinity; for (let i = Number(k); i <= Number(n); i++) best = Math.min(best, p[i] - p[i - Number(k)]); return String(best); },
            cpp: H + R`int main() {
    int n, k;
    string s;
    cin >> n >> k >> s;
    vector<int> B(n + 1, 0);
    for (int i = 1; i <= n; i++) B[i] = B[i - 1] + (s[i - 1] == 'B' ? 1 : 0);
    int naj = n;
    for (int i = k; i <= n; i++) naj = min(naj, B[i] - B[i - k]);
    cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-regal', krok: 9, level: 'srednie',
            title: 'Porządek na regale',
            short: 'Najpierw same niskie książki, potem same wysokie. Ile książek trzeba wymienić?',
            tags: ['każde miejsce podziału', 'prefiks jednych + sufiks drugich'],
            statement: ['Na regale stoi n książek: N — niska, W — wysoka. Bibliotekarz chce, żeby od lewej stały najpierw same niskie, a potem same wysokie (któraś z grup może być pusta). Jednym ruchem wymienia jedną książkę na książkę drugiego rodzaju, w tym samym miejscu. Wypisz najmniejszą liczbę ruchów.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu napis z n liter N i W.'],
            output_format: ['Jedna liczba — najmniejsza liczba wymian.'],
            constraints: ['1 ≤ n ≤ 60 000'],
            examples: [{ input: '7\nNWNNWWN', note: 'Najlepiej podzielić po czwartej książce: w lewej części jest jedna wysoka, w prawej jedna niska — razem 2 wymiany.' }, { input: '3\nWWW', note: 'Same wysokie też są w porządku — grupa niskich jest pusta.' }],
            hint: R`Wybierz miejsce podziału i (od 0 do n): pierwsze i książek ma być niskich, reszta wysokich. Trzeba wymienić wysokie z lewej części i niskie z prawej. Z prefiksów W (liczba wysokich) i N (liczba niskich) koszt to W[i] + (N[n] - N[i]). Sprawdź wszystkie n + 1 podziałów i weź minimum.`,
            check: (inp) => { const [n, s] = toks(inp); return s.length === Number(n) && s.length <= 60000 && /^[NW]+$/.test(s) ? null : 'napis'; },
            tests: (r) => { const w = (s) => `${s.length}\n${s}`; return [w('N'), w('WN'), w('NNNN'), w(r.word(15, 'NW')), w(r.word(3000, 'NNW')), w(r.word(60000, 'NW')), w('W'.repeat(30000) + 'N'.repeat(30000)), w(r.word(30000, 'NNNNNW') + r.word(30000, 'WWWWN'))]; },
            solve: (inp) => { const s = toks(inp)[1]; let nis = 0; for (const c of s) if (c === 'N') nis++; let best = nis, wys = 0; for (const c of s) { if (c === 'W') wys++; else nis--; best = Math.min(best, wys + nis); } return String(best); },
            cpp: H + R`int main() {
    int n;
    string s;
    cin >> n >> s;
    vector<int> W(n + 1, 0), N(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        W[i] = W[i - 1] + (s[i - 1] == 'W' ? 1 : 0);
        N[i] = N[i - 1] + (s[i - 1] == 'N' ? 1 : 0);
    }
    int naj = n;
    for (int i = 0; i <= n; i++) naj = min(naj, W[i] + (N[n] - N[i]));
    cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-skok-formy', krok: 9, level: 'srednie',
            title: 'Skok formy',
            short: 'Porównaj k dni przed treningiem z k dniami po nim. Kiedy poprawa była największa?',
            tags: ['dwa okna obok siebie', 'P[i + k] − 2·P[i] + P[i − k]', 'max'],
            statement: ['Biegaczka zapisała swoje wyniki punktowe z n dni. Trener chce znaleźć moment największej poprawy: dzień i, dla którego suma wyników z k dni po nim (dni i + 1, …, i + k) jest jak najbardziej większa od sumy z k dni kończących się dniem i (dni i − k + 1, …, i). Oba okresy muszą mieścić się w zapiskach. Wypisz największą różnicę (może być ujemna) i najwcześniejszy taki dzień i.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb — wyniki.'],
            output_format: ['Dwie liczby: największa różnica i dzień i.'],
            constraints: ['1 ≤ k', '2k ≤ n ≤ 10 000', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '7 2\n3 1 2 6 5 4 9', note: 'Możliwe i to 2, 3, 4, 5. Dla i = 3: dni po to 6 + 5 = 11, dni przed 1 + 2 = 3, różnica 8. To najwięcej (dla i = 2 jest 4, dla i = 4 jest 1, dla i = 5 jest 2).' }],
            hint: R`Suma po: P[i + k] - P[i]. Suma przed: P[i] - P[i - k]. Pętla po i od k do n - k. Wartość początkową rekordu ustaw na wynik dla i = k (różnica może być ujemna, więc 0 na starcie byłoby błędem) i zmieniaj tylko przy ostrej nierówności.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e6, hi: 1e6, k: 2, nagl: ([n, k]) => k >= 1 && 2 * k <= n }),
            tests: (r) => { const mk = (n, k, a, b) => `${n} ${k}\n${lin(r.arr(n, a, b))}`; return ['2 1\n5 3', '4 2\n1 1 1 1', '6 1\n9 7 5 3 1 -1', mk(20, 3, -9, 9), mk(500, 250, 0, 100), mk(10000, 1000, -1e6, 1e6), mk(10000, 5000, -1e6, 1e6), `10000 2500\n${lin(Array.from({ length: 10000 }, (_, i) => 1000000 - 200 * i))}`]; },
            solve: (inp) => { const [n, k, ...a] = nums(inp); const p = pre(a); let best = -Infinity, d = 0; for (let i = k; i + k <= n; i++) { const x = p[i + k] - 2 * p[i] + p[i - k]; if (x > best) { best = x; d = i; } } return `${best} ${d}`; },
            cpp: WCZYTAJ_P('int n, k; cin >> n >> k;') + R`    long long rekord = LLONG_MIN;
    int dzien = 0;
    for (int i = k; i + k <= n; i++) {
        long long roznica = (P[i + k] - P[i]) - (P[i] - P[i - k]);
        if (roznica > rekord) {
            rekord = roznica;
            dzien = i;
        }
    }
    cout << rekord << " " << dzien << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-szczesliwe', krok: 9, level: 'srednie',
            title: 'Szczęśliwe numery',
            short: 'Ile liczb od a do b ma sumę cyfr podzielną przez 7? Przygotuj odpowiedzi dla wszystkich liczb do miliona.',
            tags: ['prefiksy po wartościach', 'policz raz do 10⁶', 'suma cyfr'],
            statement: ['Numer losu jest szczęśliwy, gdy suma jego cyfr dzieli się przez 7. Na przykład 25 (2 + 5 = 7) i 7 są szczęśliwe, a 10 nie. Odpowiedz na q pytań: ile jest szczęśliwych numerów od a do b włącznie?'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['q wierszy — liczby szczęśliwych numerów.'],
            constraints: ['1 ≤ q ≤ 3000', '1 ≤ a ≤ b ≤ 10⁶'],
            examples: [{ input: '3\n1 20\n25 25\n1 1000000', note: 'Od 1 do 20 szczęśliwe są 7 i 16. Numer 25 jest szczęśliwy.' }],
            hint: R`Tu tablica prefiksowa dotyczy samych liczb, a nie danych z wejścia: C[x] mówi, ile szczęśliwych numerów jest wśród 1, 2, …, x. Policz ją raz dla x do 1 000 000 (suma cyfr to najwyżej 7 obrotów pętli), a każde pytanie to C[b] - C[a - 1].`,
            check: (inp) => { const v = nums(inp); if (v.length !== 1 + 2 * v[0] || v[0] > 3000) return 'q'; for (let i = 1; i < v.length; i += 2) if (!(v[i] >= 1 && v[i] <= v[i + 1] && v[i + 1] <= 1e6)) return 'a, b'; return null; },
            tests: (r) => { const mk = (q, m) => `${q}\n${Array.from({ length: q }, () => P.prz(r, m).join(' ')).join('\n')}`; return ['1\n1 1', '1\n7 7', mk(20, 100), mk(500, 10000), mk(3000, 1000000), `3000\n${Array.from({ length: 3000 }, () => `${r.int(1, 1000)} ${r.int(999000, 1000000)}`).join('\n')}`]; },
            solve: (inp) => { const C = new Int32Array(1000001); for (let x = 1; x <= 1000000; x++) { let s = 0, y = x; while (y) { s += y % 10; y = (y - (y % 10)) / 10; } C[x] = C[x - 1] + (s % 7 === 0 ? 1 : 0); } const v = nums(inp); const o = []; for (let i = 1; i < v.length; i += 2) o.push(C[v[i + 1]] - C[v[i] - 1]); return o.join('\n'); },
            cpp: H + R`int main() {
    const int M = 1000000;
    vector<int> C(M + 1, 0);
    for (int x = 1; x <= M; x++) {
        int s = 0;
        for (int y = x; y > 0; y /= 10) s += y % 10;
        C[x] = C[x - 1] + (s % 7 == 0 ? 1 : 0);
    }
    int q;
    cin >> q;
` + PETLA(R`        cout << C[r] - C[l - 1] << "\n";
`),
        },
        {
            id: 'sp-b-bilet', krok: 9, level: 'srednie',
            title: 'Jak daleko dojedziesz?',
            short: 'Masz b złotych i jedziesz od miasta do miasta. Tablica P nie maleje, więc koniec trasy znajdzie upper_bound.',
            tags: ['P rośnie', 'upper_bound', 'P[x] ≤ P[l] + b'],
            statement: ['Miasta 0, 1, 2, …, n leżą przy jednej drodze. Przejazd z miasta i − 1 do miasta i kosztuje cᵢ złotych. Każdy z q podróżnych zaczyna w mieście l, ma b złotych i jedzie w stronę większych numerów, dopóki stać go na następny odcinek. Dla każdego wypisz numer miasta, w którym zakończy podróż.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb: c₁, c₂, …, cₙ.', 'W każdym z następnych q wierszy dwie liczby: l i b.'],
            output_format: ['q wierszy — numery miast.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '0 ≤ cᵢ ≤ 10⁹', '0 ≤ l ≤ n', '0 ≤ b ≤ 10¹³'],
            examples: [{ input: '5 4\n3 2 0 4 1\n0 5\n1 6\n2 0\n5 100', note: 'Z miasta 0 za 5 zł: odcinki 3 + 2 + 0, dojeżdża do miasta 3. Z miasta 1 za 6 zł: 2 + 0 + 4, do miasta 4. Z miasta 2 za 0 zł: darmowy odcinek do miasta 3. Z miasta 5 nie ma już dokąd jechać.' }],
            hint: R`Dojazd z l do x kosztuje P[x] - P[l]. Szukasz największego x, dla którego P[x] <= P[l] + b. Koszty nie są ujemne, więc tablica P nigdy nie maleje — jest posortowana! upper_bound(P.begin(), P.end(), P[l] + b) wskazuje pierwszą sumę większą od limitu, czyli wynik to jej numer minus 1.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, lo: 0, hi: 1e9, pyt: ([l, b], n) => l >= 0 && l <= n && b >= 0 && b <= 1e13 }),
            tests: (r) => { const mk = (a, q) => { const p = pre(a), n = a.length; return `${n} ${q}\n${lin(a)}\n${Array.from({ length: q }, () => { const l = r.int(0, n); const x = r.int(l, n); return `${l} ${Math.max(0, p[x] - p[l] + r.int(-1, 1))}`; }).join('\n')}`; }; return ['1 2\n5\n0 4\n0 5', '3 2\n0 0 0\n0 0\n3 0', mk(r.arr(8, 0, 4), 25), mk(r.arr(500, 0, 2), 200), mk(r.arr(10000, 0, 1e9), 3000), mk(r.arr(10000, 0, 1), 3000)]; },
            solve: (inp) => naPytania(inp, (p, l, b, n) => { let x = l, y = n; while (x < y) { const s = (x + y + 1) >> 1; if (p[s] <= p[l] + b) x = s; else y = s - 1; } return x; }),
            cpp: NQ + R`    while (q--) {
        int l;
        long long b;
        cin >> l >> b;
        cout << (upper_bound(P.begin(), P.end(), P[l] + b) - P.begin()) - 1 << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-b-xor', krok: 9, level: 'srednie',
            title: 'Nie tylko dodawanie',
            short: 'Prefiksy działają też dla XOR. Ile wynosi XOR liczb od l do r? Dwa razy to samo się znosi.',
            tags: ['XOR prefiksowy', 'X[r] ^ X[l − 1]', 'a ^ a = 0'],
            statement: ['XOR (w C++ znak ^) poznałeś w lekcji o liczbach dwójkowych. Podany jest ciąg n liczb. Dla każdego z q pytań wypisz XOR wszystkich liczb od l-tej do r-tej: a[l] ^ a[l + 1] ^ … ^ a[r].'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — wyniki XOR.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 2500', '0 ≤ każda liczba < 2³⁰', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '5 3\n5 3 6 3 1\n1 2\n2 4\n1 5', note: '5 ^ 3 = 6. 3 ^ 6 ^ 3 = 6, bo dwie trójki się znoszą. Całość: 5 ^ 3 ^ 6 ^ 3 ^ 1 = 2.' }],
            hint: R`Zbuduj X[0] = 0 i X[i] = X[i - 1] ^ a[i]. W X[r] siedzą wszystkie liczby od 1 do r, a w X[l - 1] — te przed l. Zamiast odejmowania użyj jeszcze raz XOR: X[r] ^ X[l - 1]. Liczby sprzed l wystąpią dwa razy i się zniosą, bo a ^ a = 0.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 2500, lo: 0, hi: 2 ** 30 - 1 }),
            tests: (r) => ['1 1\n0\n1 1', P.zPytaniami(r, r.arr(8, 0, 15), 20), P.zPytaniami(r, r.arr(10000, 0, 2 ** 30 - 1), 2500), P.zPytaniami(r, Array(4000).fill(2 ** 30 - 1), 500), P.zPytaniami(r, r.arr(3000, 0, 1), 1000)],
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const x = [0]; for (let i = 0; i < n; i++) x.push(x[i] ^ v[2 + i]); const o = []; for (let j = 0; j < q; j++) o.push(x[v[3 + n + 2 * j]] ^ x[v[2 + n + 2 * j] - 1]); return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> X(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int a;
        cin >> a;
        X[i] = X[i - 1] ^ a;
    }
` + PETLA(R`        cout << (X[r] ^ X[l - 1]) << "\n";
`),
        },
        {
            id: 'sp-b-zera-iloczynu', krok: 9, level: 'srednie',
            title: 'Zera na końcu iloczynu',
            short: 'Iloczyn liczb od l do r jest gigantyczny. Ile ma zer na końcu? Wystarczy policzyć dwójki i piątki.',
            tags: ['10 = 2 · 5', 'dwie tablice prefiksowe', 'min(dwójki, piątki)'],
            statement: ['Podany jest ciąg n liczb dodatnich. Dla każdego z q pytań rozważamy iloczyn wszystkich liczb od l-tej do r-tej. Wypisz, iloma zerami kończy się jego zapis dziesiętny. (Sam iloczyn może mieć tysiące cyfr, więc nie da się go policzyć wprost).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — liczby zer na końcu iloczynu.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '1 ≤ każda liczba ≤ 10⁹', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '6 3\n4 25 3 50 7 8\n1 2\n2 4\n5 6', note: '4 · 25 = 100 — dwa zera. 25 · 3 · 50 = 3750 — jedno zero. 7 · 8 = 56 — żadnego.' }],
            hint: R`Jedno zero na końcu to jeden czynnik 10 = 2 · 5. Policz, ile razy każda liczba dzieli się przez 2 i ile razy przez 5 (pętla while z dzieleniem), a z tych liczb zrób dwie tablice prefiksowe D i C. W iloczynie od l do r jest D[r] - D[l - 1] dwójek i C[r] - C[l - 1] piątek. Każde zero zużywa po jednej z nich, więc wynik to mniejsza z tych liczb.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, lo: 1, hi: 1e9 }),
            tests: (r) => { const p25 = (n) => Array.from({ length: n }, () => { let x = 1; while (r.int(0, 5) && x < 1e8) x *= r.pick([2, 5]); return x; }); return ['1 1\n1\n1 1', '1 1\n1000000000\n1 1', P.zPytaniami(r, p25(9), 25), P.zPytaniami(r, r.arr(2000, 1, 100), 500), P.zPytaniami(r, p25(10000), 3000), P.zPytaniami(r, r.arr(9000, 1, 1e9), 3000), P.zPytaniami(r, Array(3000).fill(512), 100)]; },
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const ile = (x, d) => { let c = 0; while (x % d === 0) { x /= d; c++; } return c; }; const a = v.slice(2, 2 + n); const D = pre(a.map((x) => ile(x, 2))), C = pre(a.map((x) => ile(x, 5))); const o = []; for (let j = 0; j < q; j++) { const l = v[2 + n + 2 * j], r = v[3 + n + 2 * j]; o.push(Math.min(D[r] - D[l - 1], C[r] - C[l - 1])); } return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 1, 0), C(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        D[i] = D[i - 1];
        C[i] = C[i - 1];
        while (x % 2 == 0) { x /= 2; D[i]++; }
        while (x % 5 == 0) { x /= 5; C[i]++; }
    }
` + PETLA(R`        cout << min(D[r] - D[l - 1], C[r] - C[l - 1]) << "\n";
`),
        },
        {
            id: 'sp-b-studnia', krok: 9, level: 'srednie',
            title: 'Gdzie postawić studnię?',
            short: 'Suma odległości wszystkich domów od punktu y — dla tysięcy różnych y. Posortuj i użyj prefiksów.',
            tags: ['sort', 'lower_bound', 'lewi i prawi osobno'],
            statement: ['Przy prostej drodze stoi n domów w punktach x₁, x₂, …, xₙ (w dowolnej kolejności; kilka domów może stać w jednym punkcie). Rozważamy q miejsc na studnię. Dla każdego miejsca y wypisz sumę odległości od wszystkich domów, czyli |x₁ − y| + |x₂ − y| + … + |xₙ − y|.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — położenia domów.', 'W każdym z następnych q wierszy jedna liczba y.'],
            output_format: ['q wierszy — sumy odległości.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 1800', '0 ≤ xᵢ, y ≤ 10⁹'],
            examples: [{ input: '4 3\n10 2 7 2\n5\n2\n20', note: 'Dla y = 5: 5 + 3 + 2 + 3 = 13. Dla y = 2: 8 + 0 + 5 + 0 = 13. Dla y = 20: 10 + 18 + 13 + 18 = 59.' }],
            hint: R`Posortuj domy i zbuduj sumy prefiksowe położeń. Dla danego y niech k to liczba domów na lewo od y (lower_bound po posortowanych). Każdy z nich dokłada y - x, razem k · y - P[k]. Pozostałe n - k domów dokłada x - y, razem (P[n] - P[k]) - (n - k) · y. Wszystko w long long.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 1800, lo: 0, hi: 1e9, k: 1, pyt: ([y]) => y >= 0 && y <= 1e9 }),
            tests: (r) => { const mk = (n, q, m) => { const a = r.arr(n, 0, m); return `${n} ${q}\n${lin(a)}\n${Array.from({ length: q }, (_, i) => (i === 0 ? 0 : i === 1 ? m : r.int(0, 2) ? r.int(0, m) : r.pick(a))).join('\n')}`; }; return ['1 2\n5\n5\n0', mk(8, 15, 12), mk(500, 300, 1000), mk(10000, 1800, 1e9), `9000 3\n${lin(Array(9000).fill(1e9))}\n0\n1000000000\n500000000`]; },
            solve: (inp) => { const v = nums(inp); const n = v[0]; const a = v.slice(2, 2 + n).sort((x, y) => x - y); const p = pre(a); return v.slice(2 + n).map((y) => { let l = 0, r = n; while (l < r) { const s = (l + r) >> 1; if (a[s] < y) l = s + 1; else r = s; } return l * y - p[l] + (p[n] - p[l]) - (n - l) * y; }).join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> x(n), P(n + 1, 0);
    for (auto &e : x) cin >> e;
    sort(x.begin(), x.end());
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + x[i - 1];
    while (q--) {
        long long y;
        cin >> y;
        long long k = lower_bound(x.begin(), x.end(), y) - x.begin();
        cout << (k * y - P[k]) + (P[n] - P[k] - (n - k) * y) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-b-k-nieparzystych', krok: 9, level: 'srednie',
            title: 'Dokładnie k nieparzystych',
            short: 'Milion liczb. W ilu fragmentach jest dokładnie k liczb nieparzystych? Połącz zliczanie z równymi prefiksami.',
            tags: ['zera i jedynki', 'ile[C − k]', 'generator'],
            statement: ['Podany jest ciąg x₁, x₂, …, xₙ i liczba k. ' + P.GEN_OPIS, 'Wypisz, ile spójnych fragmentów ciągu zawiera dokładnie k liczb nieparzystych.'],
            input_format: ['Jeden wiersz z sześcioma liczbami: n, s, a, b, m, k.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m', '0 ≤ k ≤ n'],
            examples: [{ input: '5 3 7 1 10 2', note: 'Ciąg to 3, 2, 5, 6, 3. Dokładnie dwie nieparzyste mają fragmenty: 3 2 5; 3 2 5 6; 2 5 6 3 oraz 5 6 3.' }],
            hint: R`Zamień liczby nieparzyste na 1, a parzyste na 0. Fragment ma mieć sumę dokładnie k — to zadanie z części 7. Sumy prefiksowe leżą teraz między 0 a n, więc zamiast mapy wystarczy tablica zliczeń ile o rozmiarze n + 1 (z ile[0] = 1). Dla każdego końca, jeśli C >= k, dodaj ile[C - k], a potem zrób ile[C]++. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9, k: 1, dalej: ([k], n) => k >= 0 && k <= n }),
            tests: (r) => ['1 0 0 0 1 0', '1 1 0 1 2 1', '1 1 0 1 2 0', `${P.losGen(r, 25, 9)} 3`, `${P.losGen(r, 3000, 1001)} 20`, '1000000 5 21 7 1000003 1000', '1000000 7 5 4 1048575 0', '1000000 1 1 0 2 500000', '1000000 0 0 0 1 0', '1000000 123456789 69621 11 999999937 250000'],
            solve: (inp) => { const { x, d: [k] } = generator(inp); const c = new Float64Array(x.length + 1); c[0] = 1; let s = 0, w = 0; for (const v of x) { s += v % 2; if (s >= k) w += c[s - k]; c[s]++; } return String(w); },
            cpp: GEN + R`    int k;
    cin >> k;
    vector<long long> ile(n + 1, 0);
    ile[0] = 1;
    long long C = 0, wynik = 0;
    for (int i = 1; i <= n; i++) {
        C += x[i] % 2;
        if (C >= k) wynik += ile[C - k];
        ile[C]++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-suma-wszystkich', krok: 9, level: 'srednie',
            title: 'Suma sum wszystkich fragmentów',
            short: 'Dodaj do siebie sumy wszystkich fragmentów. Policz, w ilu z nich występuje każda liczba.',
            tags: ['ile razy liczba się liczy', 'i · (n − i + 1)', 'generator'],
            statement: ['Podany jest ciąg x₁, x₂, …, xₙ. ' + P.GEN_OPIS, 'Bierzemy każdy spójny fragment ciągu, liczymy jego sumę i dodajemy wszystkie te sumy do siebie. Wypisz wynik.'],
            input_format: ['Jeden wiersz z pięcioma liczbami: n, s, a, b, m.'],
            output_format: ['Jedna liczba.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 50', '0 ≤ s, a, b < m'],
            examples: [{ input: '3 3 7 1 10', note: 'Ciąg to 3, 2, 5. Fragmenty i ich sumy: 3 → 3, 2 → 2, 5 → 5, 3 2 → 5, 2 5 → 7, 3 2 5 → 10. Razem 32.' }],
            hint: R`Zamiast sumować fragmenty, zapytaj: w ilu fragmentach jest liczba numer i? Początek można wybrać na i sposobów (1…i), a koniec na n - i + 1 sposobów (i…n). Liczba xᵢ dokłada więc xᵢ · i · (n - i + 1). Drugi sposób: suma po r z (r · P[r] minus suma wcześniejszych prefiksów). Wynik mieści się w long long, ale tylko ledwo — licz w long long od początku. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 50, k: 0 }),
            tests: (r) => ['1 0 0 0 1', '1 9 0 0 10', '10 1 1 0 2', P.losGen(r, 40, 20), P.losGen(r, 2000, 47), '1000000 5 21 7 50', '1000000 49 1 0 50', '1000000 3 5 4 49', '1000000 0 0 0 1'],
            solve: (inp) => { const { x } = generator(inp); const n = x.length; const c = Array(50).fill(0n); let hi = 0n; const B = 2 ** 52; let lo = 0; for (let i = 0; i < n; i++) { lo += x[i] * (i + 1) * (n - i); if (lo >= B) { hi += BigInt(lo); lo = 0; } } return String(hi + BigInt(lo) + c[0]); },
            cpp: GEN + R`    long long wynik = 0;
    for (long long i = 1; i <= n; i++) wynik += x[i] * i * (n - i + 1);
    cout << wynik << "\n";
    return 0;
}`,
        },

        // ------------------------------------------------------------ trudne
        {
            id: 'sp-b-najkrotszy-s', krok: 9, level: 'trudne',
            title: 'Najkrótszy fragment o sumie co najmniej S',
            short: 'Milion liczb dodatnich. Dla każdego początku znajdź najbliższy koniec — wyszukiwaniem binarnym w tablicy P.',
            tags: ['P rosnące', 'lower_bound po P[l − 1] + S', 'O(n log n)'],
            statement: ['Podany jest ciąg n liczb dodatnich: yᵢ = xᵢ + 1. ' + P.GEN_OPIS, 'Wypisz długość najkrótszego spójnego fragmentu ciągu y, którego suma jest większa lub równa S. Jeśli takiego fragmentu nie ma, wypisz NIE.'],
            input_format: ['Jeden wiersz z sześcioma liczbami: n, s, a, b, m, S (mała litera s to początek generatora, a wielka S to wymagana suma).'],
            output_format: ['Długość fragmentu albo słowo NIE.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m', '1 ≤ S ≤ 10¹⁵'],
            examples: [{ input: '6 3 7 1 10 13', note: 'Generator daje 3, 2, 5, 6, 3, 2, więc y to 4, 3, 6, 7, 4, 3. Fragment 6 7 ma sumę 13, a pojedyncza liczba co najmniej 13 nie istnieje. Odpowiedź: 2.' }, { input: '3 0 0 0 1 4', note: 'Ciąg y to 1, 1, 1 — cała suma to tylko 3.' }],
            hint: R`Dla początku l szukasz najmniejszego r, dla którego P[r] >= P[l - 1] + S. Liczby są dodatnie, więc P jest posortowana rosnąco i możesz użyć lower_bound(P.begin(), P.end(), P[l - 1] + S). Jeśli znalazł coś przed P.end(), fragment ma długość r - l + 1. Milion razy około 20 kroków — zdąży. Generator: ${P.GEN_KOD} Nie zapomnij dodać 1 do każdej liczby.`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9, k: 1, dalej: ([S]) => S >= 1 && S <= 1e15 }),
            tests: (r) => ['1 0 0 0 1 1', '1 0 0 0 1 2', `${P.losGen(r, 20, 10)} 30`, `${P.losGen(r, 5000, 1000)} 100000`, '1000000 7 5 3 1048576 50000000000', '1000000 0 0 0 1 700000', '1000000 0 0 0 1 1000001', '1000000 123456789 69621 11 999999937 250000000000000', '1000000 999999999 1 0 1000000000 1000000000000000', '1000000 5 21 7 1000003 1000003'],
            solve: (inp) => { const { x, d: [S] } = generator(inp); const p = prefGen(x.map((v) => v + 1)); const n = x.length; let best = Infinity, r = 0; for (let l = 1; l <= n; l++) { while (r <= n && p[r] < p[l - 1] + S) r++; if (r > n) break; best = Math.min(best, r - l + 1); } return best === Infinity ? 'NIE' : String(best); },
            cpp: GEN + R`    long long S;
    cin >> S;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + x[i] + 1;
    int naj = n + 1;
    for (int l = 1; l <= n; l++) {
        int r = lower_bound(P.begin(), P.end(), P[l - 1] + S) - P.begin();
        if (r <= n) naj = min(naj, r - l + 1);
    }
    if (naj == n + 1) cout << "NIE\n";
    else cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-dwa-koncerty', krok: 9, level: 'trudne',
            title: 'Dwa koncerty',
            short: 'Wybierz dwa rozłączne okresy po k dni o jak największej łącznej sumie. Pamiętaj najlepszy poprzedni.',
            tags: ['dwa okna', 'najlepsze okno do tej pory', 'O(n)'],
            statement: ['Hala koncertowa ma prognozę zysków na n dni: x₁, x₂, …, xₙ. ' + P.GEN_OPIS, 'Trzeba zaplanować dwa festiwale, każdy trwa dokładnie k kolejnych dni, a ich dni nie mogą się pokrywać (drugi może zacząć się zaraz po pierwszym). Wypisz największy łączny zysk z obu festiwali.'],
            input_format: ['Jeden wiersz z sześcioma liczbami: n, s, a, b, m, k.'],
            output_format: ['Jedna liczba — największy łączny zysk.'],
            constraints: ['2 ≤ n ≤ 10⁶', '1 ≤ k', '2k ≤ n', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '6 3 7 1 10 2', note: 'Zyski to 3, 2, 5, 6, 3, 2. Sumy dwóch kolejnych dni: 5, 7, 11, 9, 5. Najlepsza rozłączna para to dni 3–4 (11) i dni 1–2 albo 5–6 (po 5), razem 16. Okna 2–3 i 4–5 też dają 7 + 9 = 16.' }],
            hint: R`Ustal, że drugi festiwal kończy się dnia i; jego zysk to P[i] - P[i - k]. Pierwszy musi skończyć się najpóźniej dnia i - k. Nie szukaj go od nowa: idąc z i w prawo, utrzymuj zmienną najlepszy — największą sumę okna kończącego się najpóźniej dnia i - k. Dla każdego i od 2k do n najpierw popraw najlepszy o okno kończące się dnia i - k, czyli P[i - k] - P[i - 2k], a potem sprawdź najlepszy + drugi festiwal. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9, k: 1, dalej: ([k], n) => k >= 1 && 2 * k <= n }),
            tests: (r) => ['2 4 1 1 6 1', '7 0 0 0 1 2', `${P.losGen(r, 20, 10)} 4`, `${P.losGen(r, 20, 10)} 10`, `${P.losGen(r, 3000, 1000)} 700`, '1000000 7 5 3 1048576 1000', '1000000 123456789 69621 11 999999937 500000', '1000000 999999999 1 0 1000000000 300000', '1000000 5 21 7 1000003 1', '1000000 1 1 1 1000000 250000'],
            solve: (inp) => { const { x, d: [k] } = generator(inp); const p = prefGen(x); let naj = -1, w = -1; for (let i = 2 * k; i <= x.length; i++) { naj = Math.max(naj, p[i - k] - p[i - 2 * k]); w = Math.max(w, naj + p[i] - p[i - k]); } return String(w); },
            cpp: GEN + R`    int k;
    cin >> k;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + x[i];
    long long najlepszy = -1, wynik = -1;
    for (int i = 2 * k; i <= n; i++) {
        najlepszy = max(najlepszy, P[i - k] - P[i - 2 * k]);
        wynik = max(wynik, najlepszy + P[i] - P[i - k]);
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-srednia-s', krok: 9, level: 'trudne',
            title: 'Fragmenty o średniej s',
            short: 'Ile fragmentów ma średnią dokładnie s? Jedno sprytne odejmowanie zamienia to w znane zadanie.',
            tags: ['odejmij s od każdej liczby', 'suma 0', 'map'],
            statement: ['Podany jest ciąg n liczb całkowitych i liczba s. Wypisz, ile spójnych fragmentów ciągu ma średnią arytmetyczną równą dokładnie s.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i s.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁶ ≤ s, każda liczba ≤ 10⁶'],
            examples: [{ input: '5 4\n3 5 4 1 7', note: 'Średnią 4 mają: 3 5; samo 4; 3 5 4; 1 7; 4 1 7 oraz cały ciąg (20 / 5). Razem 6.' }],
            hint: R`Średnia fragmentu to s, gdy jego suma jest równa s razy długość. Odejmij s od każdej liczby ciągu: teraz szukasz fragmentów o sumie 0, bo każda liczba „oddała” dokładnie s. Sumę 0 mają fragmenty między równymi sumami prefiksowymi — zliczaj je mapą, zaczynając od ile[0] = 1.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e6, hi: 1e6, k: 2, nagl: ([, s]) => Math.abs(s) <= 1e6 }),
            tests: (r) => { const mk = (n, s, a, b) => `${n} ${s}\n${lin(r.arr(n, a, b))}`; return ['1 0\n0', '1 3\n2', '4 -5\n-5 -5 -5 -5', mk(12, 2, 0, 4), mk(3000, 0, -3, 3), mk(10000, 5, 4, 6), mk(10000, 500, 0, 1000), `10000 1000000\n${lin(Array(10000).fill(1000000))}`, mk(10000, -1000, -1e6, 1e6), mk(10000, 7, 1, 14)]; },
            solve: (inp) => { const [, s, ...a] = nums(inp); const m = new Map(); let c = 0; for (const x of pre(a.map((v) => v - s))) { const y = m.get(x) || 0; c += y; m.set(x, y + 1); } return String(c); },
            cpp: H + R`int main() {
    int n;
    long long s;
    cin >> n >> s;
    map<long long, long long> ile;
    ile[0] = 1;
    long long suma = 0, wynik = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        suma += x - s;
        wynik += ile[suma];
        ile[suma]++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-trzy-czesci', krok: 9, level: 'trudne',
            title: 'Trzy równe części',
            short: 'Na ile sposobów da się pociąć ciąg na trzy części o równych sumach?',
            tags: ['P[i] = S / 3', 'P[j] = 2S / 3', 'zliczaj po drodze'],
            statement: ['Ciąg n liczb (mogą być ujemne) chcemy pociąć w dwóch miejscach na trzy niepuste części — lewą, środkową i prawą — tak, żeby wszystkie miały tę samą sumę. Wypisz, na ile sposobów można to zrobić.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — liczba sposobów.'],
            constraints: ['3 ≤ n ≤ 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '6\n2 1 0 3 1 2', note: 'Cała suma to 9, więc każda część ma mieć 3. Pierwsze cięcie: po 2. albo po 3. liczbie. Drugie: po 4. liczbie. To 2 sposoby.' }, { input: '4\n0 0 0 0', note: 'Każde dwa z trzech miejsc cięcia są dobre: 3 sposoby.' }],
            hint: R`Niech S = P[n]. Gdy S nie dzieli się przez 3, odpowiedź to 0. W przeciwnym razie pierwsze cięcie musi być po takim i, że P[i] = S / 3, a drugie po takim j > i, że P[j] = 2 · S / 3. Idź j od 1 do n - 1 i trzymaj licznik „ile dobrych pierwszych cięć już minąłem”. Uwaga na kolejność: gdy P[j] = 2S/3, najpierw dodaj licznik do wyniku, a dopiero potem sprawdź, czy P[j] = S/3 (przy S = 0 oba warunki są prawdziwe naraz).`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e9, hi: 1e9, nagl: ([n]) => n >= 3 }),
            tests: (r) => { const w = (a) => `${a.length}\n${lin(a)}`; const trzy = (k, m) => { const a = r.arr(k, -m, m); return [...a, ...r.shuffle(a), ...r.shuffle(a)]; }; return ['3\n1 1 1', '3\n1 2 3', '3\n0 0 0', w(trzy(4, 3)), w(trzy(3000, 2)), w(trzy(3333, 1e9)), w(Array(10000).fill(0)), w(r.arr(9999, -1, 1)), w([...r.arr(9999, -5, 5), 1000000000]), w(trzy(3000, 1))]; },
            solve: (inp) => { const [n, ...a] = nums(inp); const p = pre(a), S = p[n]; if (S % 3 !== 0) return '0'; let c = 0, w = 0; for (let j = 1; j < n; j++) { if (p[j] === (2 * S) / 3) w += c; if (p[j] === S / 3) c++; } return String(w); },
            cpp: WCZYTAJ_P('int n; cin >> n;') + R`    long long S = P[n], wynik = 0, pierwsze = 0;
    if (S % 3 == 0) {
        for (int j = 1; j < n; j++) {
            if (P[j] == 2 * (S / 3)) wynik += pierwsze;
            if (P[j] == S / 3) pierwsze++;
        }
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-abc', krok: 9, level: 'trudne',
            title: 'Tyle samo A, B i C',
            short: 'Najdłuższy fragment, w którym trzech różnych liter jest po równo. Pamiętaj parę różnic zamiast jednej sumy.',
            tags: ['map z kluczem pair', 'różnice A − B i B − C', 'pierwsze wystąpienie'],
            statement: ['W głosowaniu na trzy filmy — A, B i C — zapisano kolejno n głosów. Wypisz długość najdłuższego fragmentu kolejnych głosów, w którym każdy film dostał tyle samo głosów. Jeśli takiego fragmentu nie ma, wypisz 0.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu napis z n liter A, B i C.'],
            output_format: ['Jedna liczba — długość najdłuższego takiego fragmentu.'],
            constraints: ['1 ≤ n ≤ 60 000'],
            examples: [{ input: '9\nAACBBCACC', note: 'Fragment ACBBCA (głosy 2–7) ma po dwa głosy na każdy film. Dłuższego nie ma.' }, { input: '4\nABAB' }],
            hint: R`Przy dwóch literach wystarczała jedna suma: +1 i −1. Przy trzech pamiętaj dwie różnice: d1 = (ile A) − (ile B) oraz d2 = (ile B) − (ile C), liczone od początku. Fragment jest dobry dokładnie wtedy, gdy na obu jego końcach para (d1, d2) jest taka sama. Zapamiętuj pierwsze miejsce każdej pary: map<pair<int,int>, int> pierwszy, z pierwszy[{0, 0}] = 0.`,
            check: (inp) => { const [n, s] = toks(inp); return s.length === Number(n) && s.length <= 60000 && /^[ABC]+$/.test(s) ? null : 'napis'; },
            tests: (r) => { const w = (s) => `${s.length}\n${s}`; return [w('A'), w('CAB'), w('AABBCC'), w(r.word(30, 'ABC')), w(r.word(3000, 'AABC')), w(r.word(60000, 'ABC')), w('A'.repeat(20000) + 'B'.repeat(20000) + 'C'.repeat(20000)), w('AB'.repeat(30000)), w('A' + 'ABC'.repeat(19999) + 'BB')]; },
            solve: (inp) => { const m = new Map([['0 0', 0]]); let x = 0, y = 0, best = 0, i = 0; for (const c of toks(inp)[1]) { i++; if (c === 'A') x++; else if (c === 'B') { x--; y++; } else y--; const k = `${x} ${y}`; if (m.has(k)) best = Math.max(best, i - m.get(k)); else m.set(k, i); } return String(best); },
            cpp: H + R`int main() {
    int n;
    string s;
    cin >> n >> s;
    map<pair<int, int>, int> pierwszy;
    pierwszy[{0, 0}] = 0;
    int a = 0, b = 0, c = 0, naj = 0;
    for (int i = 1; i <= n; i++) {
        if (s[i - 1] == 'A') a++;
        else if (s[i - 1] == 'B') b++;
        else c++;
        pair<int, int> klucz = {a - b, b - c};
        if (pierwszy.count(klucz)) naj = max(naj, i - pierwszy[klucz]);
        else pierwszy[klucz] = i;
    }
    cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-naszyjnik', krok: 9, level: 'trudne',
            title: 'Naszyjnik dla dwóch sióstr',
            short: 'Przetnij okrągły naszyjnik w dwóch miejscach, żeby obie części były warte tyle samo. Na ile sposobów?',
            tags: ['okrąg', 'P[j] − P[i] = S / 2', 'zliczanie w mapie'],
            statement: ['Naszyjnik to n koralików nawleczonych w kółko; i-ty jest wart aᵢ złotych, a za ostatnim jest znowu pierwszy. Siostry chcą go przeciąć w dwóch różnych miejscach (między koralikami) na dwie niepuste części o równej wartości. Wypisz, na ile sposobów można wybrać parę miejsc cięcia.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wartości koralików.'],
            output_format: ['Jedna liczba — liczba par miejsc.'],
            constraints: ['2 ≤ n ≤ 10 000', '0 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '6\n1 2 3 1 2 3', note: 'Całość jest warta 12, więc każda część ma być warta 6. Dobre są cięcia: {przed 1, po 3}, {po 1, po 4}, {po 2, po 5} — 3 sposoby.' }, { input: '3\n1 1 1', note: 'Wartości 3 nie da się podzielić na dwie równe całkowite połowy.' }],
            hint: R`Rozetnij kółko w myślach przed koralikiem 1. Miejsca cięcia to 0, 1, …, n - 1 (miejsce i leży tuż za koralikiem i, a miejsce 0 — przed koralikiem 1, czyli zarazem za ostatnim). Jeśli tniesz w miejscach i < j, jedna część ma wartość P[j] - P[i], a druga resztę. Obie są równe, gdy P[j] - P[i] = S / 2. Idź j od 0 do n - 1 i zliczaj w mapie, ile razy była suma P[j] - S / 2. Gdy S jest nieparzyste — odpowiedź 0. Miejsca n nie licz, bo to to samo miejsce co 0.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e9, nagl: ([n]) => n >= 2 }),
            tests: (r) => { const w = (a) => `${a.length}\n${lin(a)}`; const dwa = (k, m) => { const a = r.arr(k, 0, m); return [...a, ...a]; }; return ['2\n5 5', '2\n5 7', '3\n0 0 0', w(dwa(5, 4)), w(dwa(5000, 1e9)), w(r.arr(9999, 0, 1)), w(Array(10000).fill(0)), w(Array(10000).fill(1e9)), w(r.arr(10000, 0, 3)), w([4, 0, 0, 1, 2, 0, 1])]; },
            solve: (inp) => { const [n, ...a] = nums(inp); const p = pre(a), S = p[n]; if (S % 2) return '0'; const m = new Map(); let c = 0; for (let j = 0; j < n; j++) { c += m.get(p[j] - S / 2) || 0; m.set(p[j], (m.get(p[j]) || 0) + 1); } return String(c); },
            cpp: WCZYTAJ_P('int n; cin >> n;') + R`    long long S = P[n], wynik = 0;
    if (S % 2 == 0) {
        map<long long, long long> ile;
        for (int j = 0; j < n; j++) {
            if (ile.count(P[j] - S / 2)) wynik += ile[P[j] - S / 2];
            ile[P[j]]++;
        }
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-mediana', krok: 9, level: 'trudne',
            title: 'Dokładnie w środku',
            short: 'W ilu fragmentach zawodnik m jest środkowy, gdy ustawić wszystkich według wyniku? Znowu +1 i −1.',
            tags: ['mediana', 'większe +1, mniejsze −1', 'lewa strona, potem prawa'],
            statement: ['W rzędzie stoi n zawodników o różnych wynikach. Bierzemy fragment rzędu o nieparzystej liczbie osób i ustawiamy je od najsłabszego do najlepszego wyniku. Osoba stojąca wtedy dokładnie na środku to mediana. Wypisz, w ilu fragmentach medianą jest zawodnik o wyniku m.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i m.', 'W drugim wierszu n różnych liczb — wyniki zawodników w kolejności, w jakiej stoją. Jedna z nich jest równa m.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ m, każda liczba ≤ 10⁹', 'wszystkie liczby są różne'],
            examples: [{ input: '5 4\n2 9 4 7 1', note: 'Medianą 4 mają fragmenty: samo 4; 4 7 1; 2 9 4 oraz cały rząd 2 9 4 7 1 (po ustawieniu 1 2 4 7 9). Fragment 9 4 7 odpada, bo środkowe jest 7. Razem 4.' }],
            hint: R`Zawodnik m jest środkowy, gdy we fragmencie, który go zawiera, jest tyle samo lepszych co gorszych. Zamień lepszych na +1, gorszych na −1, a samego m na 0 — szukasz fragmentów o sumie 0, które zawierają miejsce p, gdzie stoi m. Dlatego początek bierzesz tylko z lewej: wrzuć do mapy sumy C[0], …, C[p - 1]. Potem dla każdego końca r od p do n dodaj do wyniku ile[C[r]], ale nic już do mapy nie dopisuj.`,
            check: (inp) => { const [n, m, ...a] = nums(inp); return a.length === n && n <= 10000 && new Set(a).size === n && a.includes(m) && a.every((x) => x >= 1 && x <= 1e9) ? null : 'dane'; },
            tests: (r) => { const perm = (n) => r.shuffle(Array.from({ length: n }, (_, i) => i + 1)); const w = (a, m) => `${a.length} ${m}\n${lin(a)}`; const duze = (n) => perm(n).map((x) => x * 99991 + (x % 7)); const a4 = duze(10000); return ['1 7\n7', w([1, 2, 3], 2), w([1, 2, 3], 1), w(perm(11), 6), w(perm(2000), 1000), w(perm(10000), 5000), w(perm(9999), 5000), w(a4, a4[5000]), w(Array.from({ length: 10000 }, (_, i) => (i % 2 ? 10001 + i : i + 1)), 5001), w(perm(10000), 1)]; },
            solve: (inp) => { const [n, m, ...a] = nums(inp); const c = pre(a.map((x) => Math.sign(x - m))); const p = a.indexOf(m) + 1; const ile = new Map(); for (let i = 0; i < p; i++) ile.set(c[i], (ile.get(c[i]) || 0) + 1); let w = 0; for (let r = p; r <= n; r++) w += ile.get(c[r]) || 0; return String(w); },
            cpp: H + R`int main() {
    int n;
    long long m;
    cin >> n >> m;
    vector<int> C(n + 1, 0);
    int p = 0;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        C[i] = C[i - 1];
        if (x > m) C[i]++;
        else if (x < m) C[i]--;
        else p = i;
    }
    map<int, long long> ile;
    for (int i = 0; i < p; i++) ile[C[i]]++;
    long long wynik = 0;
    for (int r = p; r <= n; r++)
        if (ile.count(C[r])) wynik += ile[C[r]];
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-b-final', krok: 9, level: 'trudne',
            title: 'Wielki finał: pociąg z cukierkami',
            short: 'Milion wagonów, k przedszkoli i warunek „co najmniej d wagonów”. Reszty, zliczanie i spóźnione dopisywanie.',
            tags: ['reszty prefiksów', 'dopisywanie z opóźnieniem d', 'pierwsze wystąpienie', 'generator'],
            statement: ['Pociąg ma n wagonów, w i-tym jest xᵢ cukierków. ' + P.GEN_OPIS, 'Odczepiamy pewien spójny fragment pociągu, w którym jest co najmniej d wagonów, i rozdajemy wszystkie jego cukierki po równo k przedszkolom — bez reszty. Wypisz dwie liczby: ile jest takich fragmentów oraz ile wagonów ma najdłuższy z nich (0, jeśli nie ma żadnego).'],
            input_format: ['Jeden wiersz z siedmioma liczbami: n, s, a, b, m, k, d.'],
            output_format: ['Dwie liczby oddzielone spacją: liczba fragmentów i długość najdłuższego.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m', '1 ≤ k ≤ 10⁶', '1 ≤ d ≤ n'],
            examples: [{ input: '8 3 7 1 10 5 3', note: 'Cukierki: 3, 2, 5, 6, 3, 2, 5, 6. Sumy prefiksowe: 0, 3, 5, 10, 16, 19, 21, 26, 32, a ich reszty z dzielenia przez 5: 0, 3, 0, 0, 1, 4, 1, 1, 2. Pary równych reszt odległe o co najmniej 3 to miejsca 0 i 3 (reszta 0) oraz 4 i 7 (reszta 1). Są więc 2 fragmenty, najdłuższy ma 3 wagony.' }],
            hint: R`Zacznij od wersji bez warunku d: zliczasz równe reszty sum prefiksowych. Warunek „co najmniej d wagonów” znaczy, że początek l - 1 musi być najwyżej r - d. Dlatego dopisuj sumy do tablicy ile z opóźnieniem: gdy stoisz na końcu r (od d do n), najpierw dopisz resztę P[r - d], a dopiero potem dodaj do wyniku ile[P[r] % k]. Najdłuższy fragment znajdziesz osobno, tablicą pierwszych wystąpień reszt: jeśli r - pierwszy[reszta] >= d, to kandydat. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9, k: 2, dalej: ([k, d], n) => k >= 1 && k <= 1e6 && d >= 1 && d <= n }),
            tests: (r) => ['1 0 0 0 1 1 1', '1 5 0 0 6 3 1', '10 0 0 0 1 7 10', `${P.losGen(r, 30, 10)} 4 5`, `${P.losGen(r, 3000, 1000)} 13 1000`, '1000000 7 5 3 1048576 1000 1', '1000000 5 21 7 1000003 999983 500000', '1000000 123456789 69621 11 999999937 2 999999', '1000000 0 0 0 1 1 1', '1000000 1 1 0 2 1000000 1000000', '1000000 1 1 1 1000000 777777 123456'],
            solve: (inp) => { const { x, d: [k, d] } = generator(inp); const n = x.length; const w = new Int32Array(n + 1); let s = 0; for (let i = 1; i <= n; i++) { s = (s + x[i - 1]) % k; w[i] = s; } const ile = new Float64Array(k), pier = new Int32Array(k).fill(-1); let c = 0, naj = 0; for (let i = 0; i <= n; i++) if (pier[w[i]] < 0) pier[w[i]] = i; for (let r = d; r <= n; r++) { ile[w[r - d]]++; c += ile[w[r]]; if (r - pier[w[r]] >= d) naj = Math.max(naj, r - pier[w[r]]); } return `${c} ${naj}`; },
            cpp: GEN + R`    int k, d;
    cin >> k >> d;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + x[i];
    vector<int> pierwszy(k, -1);
    vector<long long> ile(k, 0);
    for (int i = 0; i <= n; i++)
        if (pierwszy[P[i] % k] == -1) pierwszy[P[i] % k] = i;
    long long wynik = 0;
    int naj = 0;
    for (int r = d; r <= n; r++) {
        ile[P[r - d] % k]++;
        int reszta = P[r] % k;
        wynik += ile[reszta];
        int dl = r - pierwszy[reszta];
        if (dl >= d) naj = max(naj, dl);
    }
    cout << wynik << " " << naj << "\n";
    return 0;
}`,
        },
    ];
};
