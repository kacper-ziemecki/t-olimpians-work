// Sumy prefiksowe — ćwiczenia do części 4–6 (szybkość i pułapki, zliczanie, podziały i fragmenty).
const P = require('./sumy-prefiksowe-pomoc');
const R = String.raw;
const { lin, pre, H, NQ, GEN } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    const naPytania = (inp, f) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) o.push(f(p, v[2 + n + 2 * j], v[3 + n + 2 * j], n)); return o.join('\n'); };
    // napis, prefiksy jednego warunku, pytania
    const napis = (inp, war, f) => { const t = toks(inp); const s = t[2], q = Number(t[1]); const p = pre([...s].map((c, i) => (war(c, i, s) ? 1 : 0))); const o = []; for (let j = 0; j < q; j++) o.push(f(p, Number(t[3 + 2 * j]), Number(t[4 + 2 * j]))); return o.join('\n'); };
    return [
        // ------------------------------------------------------------ 4 · szybkość i pułapki
        {
            id: 'sp-od-zera', krok: 4, level: 'latwe',
            title: 'Kolega numeruje od zera',
            short: 'W pytaniach liczby są ponumerowane od 0. Dopasuj wzór, żeby niczego nie zgubić.',
            tags: ['numeracja od 0', 'P[r + 1] − P[l]', 'błąd o jeden'],
            statement: ['Ciąg ma n liczb, ale tym razem są one ponumerowane od zera: a₀, a₁, …, aₙ₋₁. Odpowiedz na q pytań: ile wynosi suma liczb od numeru l do numeru r włącznie?'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb: a₀, a₁, …, aₙ₋₁.', 'W każdym z następnych q wierszy dwie liczby: l i r (numery od zera).'],
            output_format: ['q wierszy — sumy z kolejnych pytań.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 1500', '−10⁹ ≤ każda liczba ≤ 10⁹', '0 ≤ l ≤ r ≤ n − 1'],
            examples: [{ input: '5 3\n10 20 30 40 50\n0 0\n1 3\n0 4', note: 'Numer 0 to 10. Numery 1, 2, 3 to 20 + 30 + 40 = 90. Numery od 0 do 4 to cały ciąg: 150.' }],
            hint: R`Najprościej zamienić pytanie na numerację od 1: numer 0 staje się numerem 1, więc zrób l++ i r++, a potem użyj znanego wzoru P[r] - P[l - 1]. Drugi sposób to od razu P[r + 1] - P[l]. Oba dają to samo.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 1500, lo: -1e9, hi: 1e9, pyt: ([l, r], n) => l >= 0 && l <= r && r < n }),
            tests: (r) => {
                const mk = (a, q) => `${a.length} ${q}\n${lin(a)}\n${Array.from({ length: q }, (_, i) => (i === 0 ? [0, a.length - 1] : i === 1 ? [0, 0] : P.prz(r, a.length).map((x) => x - 1)).join(' ')).join('\n')}`;
                return ['1 1\n6\n0 0', mk(r.arr(6, -9, 9), 12), mk(r.arr(300, -100, 100), 300), mk(r.arr(5000, -1e9, 1e9), 1500)];
            },
            solve: (inp) => naPytania(inp, (p, l, r) => p[r + 1] - p[l]),
            cpp: NQ + R`    while (q--) {
        int l, r;
        cin >> l >> r;
        l++;
        r++;
        cout << P[r] - P[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-srednia', krok: 4, level: 'latwe',
            title: 'Średnia z okresu',
            short: 'Średnia liczba widzów od dnia l do dnia r, zaokrąglona w dół. Ile jest tych dni?',
            tags: ['r − l + 1 elementów', 'suma / długość', 'dzielenie całkowite'],
            statement: ['Kino zapisało, ilu widzów było w każdym z n dni. Odpowiedz na q pytań: ilu widzów dziennie przychodziło średnio od dnia l do dnia r włącznie? Średnią zaokrąglij w dół do liczby całkowitej.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — widzowie w kolejnych dniach.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — średnie zaokrąglone w dół.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '0 ≤ każda liczba ≤ 10⁹', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '5 3\n10 25 30 5 8\n1 3\n4 5\n2 2', note: 'Dni 1–3: 65 / 3 = 21 (w dół). Dni 4–5: 13 / 2 = 6. Dzień 2: 25 / 1 = 25.' }],
            hint: R`Suma to P[r] - P[l - 1], a dni od l do r jest r - l + 1 (nie r - l!). Dzielenie liczb całkowitych w C++ samo ucina część po przecinku: (P[r] - P[l - 1]) / (r - l + 1). Pamiętaj o nawiasach.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: 0, hi: 1e9 }),
            tests: (r) => ['1 1\n0\n1 1', P.zPytaniami(r, r.arr(7, 0, 20), 15), P.zPytaniami(r, r.arr(400, 0, 500), 300), P.zPytaniami(r, r.arr(5000, 0, 1e9), 2000), P.zPytaniami(r, Array(5000).fill(1e9), 1000)],
            solve: (inp) => naPytania(inp, (p, l, r) => { const s = p[r] - p[l - 1], d = r - l + 1; return (s - (s % d)) / d; }),
            cpp: NQ + R`    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << (P[r] - P[l - 1]) / (r - l + 1) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-czy-starczy', krok: 4, level: 'latwe',
            title: 'Czy starczy pieniędzy?',
            short: 'Masz b złotych i chcesz kupić wszystkie rzeczy od l do r. Starczy — ile zostanie? Nie starczy — ile brakuje?',
            tags: ['suma przedziału', 'porównanie z budżetem', 'TAK / NIE'],
            statement: ['Na półce leży w rzędzie n rzeczy, i-ta kosztuje aᵢ złotych. Każdy z q klientów ma b złotych i chce kupić wszystkie rzeczy od l-tej do r-tej (po każdym kliencie sprzedawca uzupełnia półkę). Jeśli klientowi starczy pieniędzy, wypisz TAK i ile złotych mu zostanie. Jeśli nie, wypisz NIE i ile złotych mu brakuje.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — ceny.', 'W każdym z następnych q wierszy trzy liczby: l, r i b.'],
            output_format: ['q wierszy: słowo TAK albo NIE, spacja i liczba złotych.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 1500', '1 ≤ aᵢ ≤ 10⁹', '0 ≤ b ≤ 10¹³', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '5 3\n5 12 7 3 20\n1 3 30\n2 5 40\n4 4 3', note: 'Rzeczy 1–3 kosztują 24, z 30 zostaje 6. Rzeczy 2–5 kosztują 42, z 40 brakuje 2. Rzecz 4 kosztuje 3 — starcza na styk, zostaje 0.' }],
            hint: R`Policz koszt = P[r] - P[l - 1]. Gdy koszt <= b, wypisz TAK i b - koszt, w przeciwnym razie NIE i koszt - b. Liczba b też musi być typu long long, bo może mieć 14 cyfr.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 1500, lo: 1, hi: 1e9, k: 3, pyt: ([l, r, b], n) => l >= 1 && l <= r && r <= n && b >= 0 && b <= 1e13 }),
            tests: (r) => {
                const mk = (a, q) => { const p = pre(a), n = a.length; return `${n} ${q}\n${lin(a)}\n${Array.from({ length: q }, () => { const [l, rr] = P.prz(r, n); const k = p[rr] - p[l - 1]; const b = r.int(0, 4) === 0 ? k : r.int(0, 2 * k); return `${l} ${rr} ${Math.min(b, 1e13)}`; }).join('\n')}`; };
                return ['1 2\n5\n1 1 0\n1 1 5', mk(r.arr(6, 1, 9), 12), mk(r.arr(300, 1, 100), 300), mk(r.arr(5000, 1, 1e9), 1500)];
            },
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) { const [l, r, b] = v.slice(2 + n + 3 * j, 5 + n + 3 * j); const k = p[r] - p[l - 1]; o.push(k <= b ? `TAK ${b - k}` : `NIE ${k - b}`); } return o.join('\n'); },
            cpp: NQ + R`    while (q--) {
        int l, r;
        long long b;
        cin >> l >> r >> b;
        long long koszt = P[r] - P[l - 1];
        if (koszt <= b) cout << "TAK " << b - koszt << "\n";
        else cout << "NIE " << koszt - b << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-licznik-pradu', krok: 4, level: 'srednie',
            title: 'Dwa miliony pomiarów',
            short: 'Tu zwykła pętla dla każdego pytania już nie zdąży — dostaniesz TLE. Tablica P zdąży bez trudu.',
            tags: ['O(n + q)', 'generator', 'TLE dla pętli w pętli'],
            statement: ['Licznik prądu zrobił n pomiarów: x₁, x₂, …, xₙ. ' + P.GEN_OPIS, 'Potem wczytaj q przedziałów. Dla każdego policz sumę pomiarów od l-tego do r-tego. Żeby wynik był krótki, wypisz tylko jedną liczbę: sumę wszystkich q odpowiedzi.'],
            input_format: ['W pierwszym wierszu pięć liczb: n, s, a, b, m.', 'W drugim wierszu liczba q.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jedna liczba — suma odpowiedzi na wszystkie pytania.'],
            constraints: ['1 ≤ n ≤ 2 000 000', '1 ≤ m ≤ 10⁶', '0 ≤ s, a, b < m', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '5 3 7 1 10\n2\n1 3\n2 5', note: 'Pomiary: 3, potem (3·7 + 1) mod 10 = 2, (2·7 + 1) mod 10 = 5, (5·7 + 1) mod 10 = 6, (6·7 + 1) mod 10 = 3. Sumy: 3 + 2 + 5 = 10 oraz 2 + 5 + 6 + 3 = 16. Razem 26.' }],
            hint: R`Generator do skopiowania: ${P.GEN_KOD} Potem policz P[i] = P[i - 1] + x[i] — jedno przejście, 2 miliony kroków. Każde pytanie to jedno odejmowanie. Liczenie każdej sumy pętlą to w najgorszym razie 3000 · 2 000 000 = 6 miliardów kroków, czyli przekroczony limit czasu.`,
            check: P.sprawdzGen({ maxN: 2e6, maxM: 1e6, k: -1, dalej: (v, n) => { const q = v[0]; if (!(q >= 1 && q <= 3000 && v.length === 1 + 2 * q)) return false; for (let j = 0; j < q; j++) if (!(v[1 + 2 * j] >= 1 && v[1 + 2 * j] <= v[2 + 2 * j] && v[2 + 2 * j] <= n)) return false; return true; } }),
            tests: (r) => {
                const mk = (gp, q, dl) => { const n = Number(gp.split(' ')[0]); return `${gp}\n${q}\n${Array.from({ length: q }, () => (dl ? `${r.int(1, Math.ceil(n / 50))} ${r.int(n - Math.floor(n / 50), n)}` : P.prz(r, n).join(' '))).join('\n')}`; };
                return ['1 0 0 0 1\n1\n1 1', mk(P.losGen(r, 10, 10), 8), mk(P.losGen(r, 1000, 1000), 500), mk('2000000 999999 1 0 1000000', 3000, true), mk('2000000 5 21 7 1000000', 3000, true), mk('2000000 17 1 12345 1000000', 3000, false)];
            },
            solve: (inp) => { const t = toks(inp); const { x } = P.czytajGen(t); const p = new Float64Array(x.length + 1); for (let i = 0; i < x.length; i++) p[i + 1] = p[i] + x[i]; const q = Number(t[5]); let s = 0; for (let j = 0; j < q; j++) s += p[Number(t[7 + 2 * j])] - p[Number(t[6 + 2 * j]) - 1]; if (s > 9e15) throw new Error('za duży wynik'); return String(s); },
            cpp: GEN + R`    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + x[i];
    int q;
    cin >> q;
    long long razem = 0;
    while (q--) {
        int l, r;
        cin >> l >> r;
        razem += P[r] - P[l - 1];
    }
    cout << razem << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-kurier', krok: 4, level: 'trudne',
            title: 'Kurier z ciężkimi paczkami',
            short: 'Im dalej od samochodu, tym ciężej nieść. Druga tablica prefiksowa policzy koszt w O(1).',
            tags: ['dwie tablice prefiksowe', 'suma i · a[i]', 'przekształcenie wzoru'],
            statement: ['Przy ulicy stoją domy o numerach od 1 do n. Do domu i trzeba zanieść aᵢ paczek. Kurier parkuje tuż przed domem l i obsługuje domy od l do r. Zaniesienie jednej paczki do domu l kosztuje go 1 punkt zmęczenia, do domu l + 1 — 2 punkty, do domu l + 2 — 3 punkty i tak dalej. Paczki nosi pojedynczo, droga powrotna nic nie kosztuje. Dla każdego z q kursów (l, r) wypisz łączne zmęczenie.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — paczki do kolejnych domów.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — zmęczenie w kolejnych kursach.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '0 ≤ aᵢ ≤ 1000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '5 2\n2 1 3 0 4\n1 3\n3 5', note: 'Kurs 1–3: 2·1 + 1·2 + 3·3 = 13. Kurs 3–5: 3·1 + 0·2 + 4·3 = 15.' }],
            hint: R`Paczka do domu i kosztuje i - l + 1, czyli i - (l - 1). Koszt kursu to suma a[i] · i minus (l - 1) razy suma a[i]. Zbuduj więc dwie tablice: P — zwykłe sumy prefiksowe a[i] oraz Q — sumy prefiksowe liczb i · a[i]. Odpowiedź: (Q[r] - Q[l - 1]) - (l - 1) * (P[r] - P[l - 1]).`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: 0, hi: 1000 }),
            tests: (r) => ['1 1\n7\n1 1', P.zPytaniami(r, r.arr(6, 0, 5), 12), P.zPytaniami(r, r.arr(300, 0, 50), 300), P.zPytaniami(r, r.arr(5000, 0, 1000), 2000), P.zPytaniami(r, Array(5000).fill(1000), 1500)],
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const a = v.slice(2, 2 + n); const p = pre(a), w = pre(a.map((x, i) => x * (i + 1))); const o = []; for (let j = 0; j < q; j++) { const l = v[2 + n + 2 * j], r = v[3 + n + 2 * j]; o.push(w[r] - w[l - 1] - (l - 1) * (p[r] - p[l - 1])); } return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> P(n + 1, 0), Q(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
        Q[i] = Q[i - 1] + x * i;
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << (Q[r] - Q[l - 1]) - (l - 1) * (P[r] - P[l - 1]) << "\n";
    }
    return 0;
}`,
        },

        // ------------------------------------------------------------ 5 · liczymy zamiast sumować
        {
            id: 'sp-dni-z-deszczem', krok: 5, level: 'latwe',
            title: 'Dni z deszczem',
            short: 'Nie „ile spadło deszczu”, tylko „ile razy padało”. Zamień dane na zera i jedynki.',
            tags: ['zera i jedynki', 'ile spełnia warunek'],
            statement: ['Stacja pogodowa zapisała, ile milimetrów deszczu spadło w każdym z n dni. Odpowiedz na q pytań: w ilu dniach od dnia l do dnia r padał deszcz (czyli spadło więcej niż 0 milimetrów)?'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — opady w kolejnych dniach.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — liczby deszczowych dni.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '0 ≤ każda liczba ≤ 100', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '7 3\n0 5 0 0 12 3 0\n1 7\n3 4\n2 5', note: 'Dni z deszczem to 2, 5 i 6. W całym tygodniu są trzy, w dniach 3–4 żaden, a w dniach 2–5 dwa.' }],
            hint: R`Zamień każdy dzień na 1 (padało) albo 0 (nie padało) i licz sumy prefiksowe tych jedynek: C[i] = C[i - 1] + (a[i] > 0 ? 1 : 0). C[i] mówi, ile było deszczowych dni wśród pierwszych i. Odpowiedź: C[r] - C[l - 1].`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, lo: 0, hi: 100 }),
            tests: (r) => { const a = (n, z) => Array.from({ length: n }, () => (r.int(0, 9) < z ? 0 : r.int(1, 100))); return ['1 1\n0\n1 1', P.zPytaniami(r, a(8, 5), 15), P.zPytaniami(r, a(10000, 5), 3000), P.zPytaniami(r, Array(5000).fill(0), 500), P.zPytaniami(r, a(10000, 9), 3000)]; },
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n).map((x) => (x > 0 ? 1 : 0))); const o = []; for (let j = 0; j < q; j++) o.push(p[v[3 + n + 2 * j]] - p[v[2 + n + 2 * j] - 1]); return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> C(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        C[i] = C[i - 1] + (x > 0 ? 1 : 0);
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << C[r] - C[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-samogloski', krok: 5, level: 'latwe',
            title: 'Samogłoski we fragmencie',
            short: 'Napis i pytania: ile samogłosek jest od litery l-tej do r-tej? Uwaga na numerację napisu od zera.',
            tags: ['string', 'warunek: a e i o u y', 's[i − 1]'],
            statement: ['Podany jest napis z n małych liter alfabetu angielskiego. Odpowiedz na q pytań: ile samogłosek jest wśród liter od l-tej do r-tej włącznie? Litery numerujemy od 1, a samogłoski to a, e, i, o, u oraz y.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis z n liter.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — liczby samogłosek.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '10 3\nolimpijczy\n1 10\n1 3\n4 6', note: 'Samogłoski to o, i, i, y — razem 4. W „oli” są dwie. Litery 4–6 to m, p, i — jedna samogłoska.' }],
            hint: R`Litera numer i to w C++ s[i - 1], bo napisy są numerowane od zera. Napisz funkcję bool samogloska(char c) i licz: C[i] = C[i - 1] + (samogloska(s[i - 1]) ? 1 : 0). Odpowiedź: C[r] - C[l - 1].`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, napis: true }),
            tests: (r) => ['1 1\nb\n1 1', P.napisZPytaniami(r, r.word(12), 20), P.napisZPytaniami(r, r.word(500, 'aeiouy'), 100), P.napisZPytaniami(r, r.word(10000), 3000), P.napisZPytaniami(r, r.word(10000, 'abyz'), 3000)],
            solve: (inp) => napis(inp, (c) => 'aeiouy'.includes(c), (p, l, r) => p[r] - p[l - 1]),
            cpp: H + R`bool samogloska(char c) { return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' || c == 'y'; }
int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<int> C(n + 1, 0);
    for (int i = 1; i <= n; i++) C[i] = C[i - 1] + (samogloska(s[i - 1]) ? 1 : 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << C[r] - C[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-trzy-kolory', krok: 5, level: 'srednie',
            title: 'Koraliki w trzech kolorach',
            short: 'Sznur koralików: czerwone, zielone i niebieskie. Ile jest każdego koloru od l do r?',
            tags: ['trzy tablice prefiksowe', 'ostatnia z odejmowania'],
            statement: ['Na sznurku nawleczono n koralików. Kolory zapisano literami: C — czerwony, Z — zielony, N — niebieski. Odpowiedz na q pytań: ile jest czerwonych, zielonych i niebieskich koralików od l-tego do r-tego włącznie?'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis z n liter C, Z, N.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy, w każdym trzy liczby oddzielone spacjami: czerwone, zielone, niebieskie.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 1500', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '8 2\nCZNNCCZN\n1 8\n3 6', note: 'W całym sznurku: 3 czerwone, 2 zielone, 3 niebieskie. Koraliki 3–6 to N N C C.' }],
            hint: R`Zrób trzy tablice prefiksowe — po jednej na kolor — i w jednej pętli uzupełniaj wszystkie: najpierw skopiuj poprzednie wartości, potem zwiększ o 1 tę, której kolor właśnie czytasz. Możesz też policzyć dwie, a trzecią dostać z odejmowania: r - l + 1 minus pozostałe.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 1500, napis: true }),
            tests: (r) => ['1 1\nN\n1 1', P.napisZPytaniami(r, r.word(10, 'CZN'), 15), P.napisZPytaniami(r, 'C'.repeat(300), 50), P.napisZPytaniami(r, r.word(10000, 'CZN'), 1500), P.napisZPytaniami(r, r.word(10000, 'CCCCZN'), 1500)],
            solve: (inp) => { const w = ['C', 'Z', 'N'].map((k) => napis(inp, (c) => c === k, (p, l, r) => p[r] - p[l - 1]).split('\n')); return w[0].map((x, i) => `${x} ${w[1][i]} ${w[2][i]}`).join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<int> C(n + 1, 0), Z(n + 1, 0), N(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        C[i] = C[i - 1];
        Z[i] = Z[i - 1];
        N[i] = N[i - 1];
        if (s[i - 1] == 'C') C[i]++;
        else if (s[i - 1] == 'Z') Z[i]++;
        else N[i]++;
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << C[r] - C[l - 1] << " " << Z[r] - Z[l - 1] << " " << N[r] - N[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-zmiany-pogody', krok: 5, level: 'srednie',
            title: 'Zmiany pogody',
            short: 'Ile razy między dniem l a dniem r pogoda się zmieniła? Pułapka czai się na lewym brzegu.',
            tags: ['pary sąsiadów', 'Z[r] − Z[l]', 'lewy brzeg'],
            statement: ['Pogodę w n kolejnych dniach zapisano literami: S — słońce, D — deszcz. Zmiana pogody to dwa kolejne dni o różnych literach. Odpowiedz na q pytań: ile zmian pogody widać, gdy patrzymy tylko na dni od l do r?'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis z n liter S i D.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — liczby zmian.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '8 3\nSSDSDDDS\n1 8\n2 4\n5 7', note: 'W całym napisie zmiany są między dniami 2–3, 3–4, 4–5 i 7–8, czyli 4. W dniach 2–4 (S D S) są dwie. W dniach 5–7 (D D D) nie ma żadnej.' }],
            hint: R`Niech Z[i] mówi, ile zmian było do dnia i: Z[1] = 0, a dla i ≥ 2 dodajesz 1, gdy s[i - 1] różni się od s[i - 2] (dzień i różni się od dnia i − 1). Zmiana „przypisana” do dnia l dotyczy pary (l − 1, l), a dnia l − 1 nie widzimy — dlatego odpowiedź to Z[r] - Z[l], a nie Z[r] - Z[l - 1].`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, napis: true }),
            tests: (r) => ['1 1\nS\n1 1', P.napisZPytaniami(r, r.word(12, 'SD'), 20), P.napisZPytaniami(r, 'SD'.repeat(2500), 1000), P.napisZPytaniami(r, 'D'.repeat(400), 60), P.napisZPytaniami(r, r.word(10000, 'SD'), 3000)],
            solve: (inp) => napis(inp, (c, i, s) => i > 0 && s[i - 1] !== c, (p, l, r) => p[r] - p[l]),
            cpp: H + R`int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<int> Z(n + 1, 0);
    for (int i = 2; i <= n; i++) Z[i] = Z[i - 1] + (s[i - 1] != s[i - 2] ? 1 : 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << Z[r] - Z[l] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-anagramy', krok: 5, level: 'trudne',
            title: 'Te same litery?',
            short: 'Czy z liter jednego fragmentu da się ułożyć drugi? 26 tablic prefiksowych — po jednej na literę.',
            tags: ['26 tablic prefiksowych', 'anagram', 'vector<vector<int>>'],
            statement: ['Podany jest napis z n małych liter. W każdym z q pytań porównujemy dwa jego fragmenty: od litery a do b oraz od litery c do d. Odpowiedz TAK, jeśli przestawiając litery pierwszego fragmentu, można ułożyć dokładnie drugi (każda litera występuje w obu tyle samo razy). W przeciwnym razie odpowiedz NIE.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu napis z n małych liter alfabetu angielskiego.', 'W każdym z następnych q wierszy cztery liczby: a, b, c, d.'],
            output_format: ['q wierszy — w każdym TAK albo NIE.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', '1 ≤ a ≤ b ≤ n', '1 ≤ c ≤ d ≤ n'],
            examples: [{ input: '9 3\nkotokazok\n1 3 3 5\n1 4 4 6\n2 2 4 4', note: 'Litery 1–3 to „kot”, a 3–5 to „tok” — te same litery. Litery 1–4 („koto”) i 4–6 („oka”) mają różną długość. Litera 2 i litera 4 to dwa razy „o”.' }],
            hint: R`Zrób 26 tablic prefiksowych, na przykład vector<vector<int>> C(26, vector<int>(n + 1, 0)). C[z][i] mówi, ile razy litera o numerze z wystąpiła wśród pierwszych i liter. W pytaniu przejdź pętlą po 26 literach i sprawdź, czy C[z][b] - C[z][a - 1] jest równe C[z][d] - C[z][c - 1]. To 26 kroków na pytanie, niezależnie od długości fragmentów.`,
            check: P.sprawdz({ maxN: 10000, maxQ: 3000, napis: true, k: 4, pyt: ([a, b, c, d], n) => a >= 1 && a <= b && b <= n && c >= 1 && c <= d && d <= n }),
            tests: (r) => {
                const mk = (s, q, dl) => { const n = s.length; return `${n} ${q}\n${s}\n${Array.from({ length: q }, () => { const len = r.int(1, Math.min(dl, n)); const a = r.int(1, n - len + 1), c = r.int(1, n - len + 1); return r.int(0, 9) ? `${a} ${a + len - 1} ${c} ${c + len - 1}` : `${P.prz(r, n).join(' ')} ${P.prz(r, n).join(' ')}`; }).join('\n')}`; };
                return ['1 1\nz\n1 1 1 1', mk(r.word(12, 'ab'), 20, 4), mk('abc'.repeat(3333), 1500, 9000), mk(r.word(10000, 'ab'), 1500, 6), mk(r.word(10000), 1000, 3), mk(`${'ab'.repeat(2500)}${'ba'.repeat(2499)}ac`, 3000, 9999)];
            },
            solve: (inp) => { const t = toks(inp); const n = Number(t[0]), q = Number(t[1]), s = t[2]; const C = Array.from({ length: 26 }, () => new Int32Array(n + 1)); for (let i = 1; i <= n; i++) for (let z = 0; z < 26; z++) C[z][i] = C[z][i - 1] + (s.charCodeAt(i - 1) - 97 === z ? 1 : 0); const o = []; for (let j = 0; j < q; j++) { const [a, b, c, d] = t.slice(3 + 4 * j, 7 + 4 * j).map(Number); o.push(C.every((p) => p[b] - p[a - 1] === p[d] - p[c - 1]) ? 'TAK' : 'NIE'); } return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    vector<vector<int>> C(26, vector<int>(n + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int z = 0; z < 26; z++) C[z][i] = C[z][i - 1];
        C[s[i - 1] - 'a'][i]++;
    }
    while (q--) {
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        bool ok = true;
        for (int z = 0; z < 26; z++)
            if (C[z][b] - C[z][a - 1] != C[z][d] - C[z][c - 1]) ok = false;
        cout << (ok ? "TAK" : "NIE") << "\n";
    }
    return 0;
}`,
        },

        // ------------------------------------------------------------ 6 · podziały i fragmenty
        {
            id: 'sp-suche-dni', krok: 6, level: 'latwe',
            title: 'Wyjazd bez deszczu',
            short: 'Jedziesz na k kolejnych dni. Od którego dnia zacząć, żeby spadło jak najmniej deszczu?',
            tags: ['okno długości k', 'P[i] − P[i − k]', 'min'],
            statement: ['Znasz prognozę opadów na n dni (w milimetrach). Chcesz wyjechać na dokładnie k kolejnych dni tak, żeby w sumie spadło jak najmniej deszczu. Wypisz tę najmniejszą sumę opadów i numer pierwszego dnia wyjazdu. Jeśli jest kilka tak samo dobrych terminów, wybierz najwcześniejszy.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb — opady.'],
            output_format: ['Dwie liczby: najmniejsza suma opadów i pierwszy dzień wyjazdu.'],
            constraints: ['1 ≤ k ≤ n ≤ 10 000', '0 ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '7 3\n4 0 2 5 1 1 0', note: 'Sumy trzech kolejnych dni: 6, 7, 8, 7, 2. Najmniejsza to 2 — wyjazd zaczyna się dnia 5.' }],
            hint: R`Okno, które kończy się dnia i, zaczyna się dnia i - k + 1, a jego suma to P[i] - P[i - k]. Przejdź pętlą po i od k do n, pamiętając najmniejszą sumę. Zmieniaj ją tylko przy ostrej nierówności (<), wtedy zostanie najwcześniejszy termin.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e6, k: 2, nagl: ([n, k]) => k >= 1 && k <= n }),
            tests: (r) => { const mk = (n, k, m) => `${n} ${k}\n${lin(r.arr(n, 0, m))}`; return ['1 1\n5', '5 5\n1 2 3 4 5', '6 2\n1 1 1 1 1 1', mk(30, 4, 5), mk(1000, 1, 1000), mk(10000, 3000, 1e6), mk(10000, 7, 1e6), `8000 4000\n${lin(Array(8000).fill(1e6))}`]; },
            solve: (inp) => { const [n, k, ...a] = nums(inp); const p = pre(a); let best = Infinity, d = 0; for (let i = k; i <= n; i++) if (p[i] - p[i - k] < best) { best = p[i] - p[i - k]; d = i - k + 1; } return `${best} ${d}`; },
            cpp: H + R`int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    long long naj = P[k];
    int dzien = 1;
    for (int i = k; i <= n; i++) {
        long long suma = P[i] - P[i - k];
        if (suma < naj) {
            naj = suma;
            dzien = i - k + 1;
        }
    }
    cout << naj << " " << dzien << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-przetnij', krok: 6, level: 'latwe',
            title: 'Przetnij taśmę',
            short: 'Rozetnij pasek z liczbami na dwie części tak, żeby ich sumy różniły się jak najmniej.',
            tags: ['lewa: P[i]', 'prawa: P[n] − P[i]', 'abs'],
            statement: ['Na taśmie zapisano obok siebie n liczb. Przecinasz ją w jednym miejscu między dwiema sąsiednimi liczbami, więc każda część ma co najmniej jedną liczbę. Wypisz najmniejszą możliwą różnicę (bez znaku) między sumą lewej a sumą prawej części.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — najmniejsza różnica.'],
            constraints: ['2 ≤ n ≤ 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '5\n3 1 2 4 3', note: 'Cięcia dają pary sum: 3 i 10, 4 i 9, 6 i 7, 10 i 3. Najmniejsza różnica to 7 − 6 = 1.' }],
            hint: R`Cięcie po liczbie numer i daje lewą sumę P[i] i prawą P[n] - P[i]. Sprawdź wszystkie i od 1 do n - 1 i weź najmniejszą wartość abs(lewa - prawa). Liczby mogą być ujemne, więc nie wolno przerwać pętli wcześniej. Za wartość początkową weź różnicę dla i = 1.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e9, hi: 1e9, nagl: ([n]) => n >= 2 }),
            tests: (r) => { const mk = (n, a, b) => `${n}\n${lin(r.arr(n, a, b))}`; return ['2\n5 -5', '2\n1000000000 -1000000000', '4\n1 1 1 1', mk(9, -9, 9), mk(500, 1, 100), mk(10000, -1e9, 1e9), mk(10000, 1, 1e9), `10000\n${lin(Array(10000).fill(1e9))}`]; },
            solve: (inp) => { const [n, ...a] = nums(inp); const p = pre(a); let best = Infinity; for (let i = 1; i < n; i++) best = Math.min(best, Math.abs(2 * p[i] - p[n])); return String(best); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    long long naj = llabs(P[1] - (P[n] - P[1]));
    for (int i = 1; i < n; i++) naj = min(naj, (long long)llabs(P[i] - (P[n] - P[i])));
    cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-rownowaga', krok: 6, level: 'srednie',
            title: 'Punkty równowagi',
            short: 'Ile jest takich miejsc, że suma wszystkiego po lewej równa się sumie wszystkiego po prawej?',
            tags: ['P[i − 1] = P[n] − P[i]', 'brzegi: suma 0'],
            statement: ['Pozycję i nazywamy punktem równowagi, gdy suma liczb stojących przed nią jest równa sumie liczb stojących za nią (sama liczba aᵢ nie należy do żadnej strony). Gdy po którejś stronie nic nie stoi, jej suma wynosi 0. Wypisz, ile punktów równowagi ma podany ciąg.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — liczba punktów równowagi.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [
                { input: '5\n1 3 5 2 2', note: 'Pozycja 3: po lewej 1 + 3 = 4, po prawej 2 + 2 = 4. Innych punktów równowagi nie ma.' },
                { input: '4\n0 0 7 0', note: 'Tylko pozycja 3 ma po obu stronach 0. Dla pozycji 1 po lewej jest 0, ale po prawej 7.' },
            ],
            hint: R`Przed pozycją i stoi P[i - 1], za nią P[n] - P[i]. Porównaj je dla każdego i od 1 do n i licz trafienia. Dzięki P[0] = 0 pierwsza pozycja nie wymaga osobnego przypadku.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e9, hi: 1e9 }),
            tests: (r) => {
                const lustro = (k, m) => { const a = r.arr(k, -m, m); return [...a, r.int(-m, m), ...r.shuffle(a)]; };
                const w = (a) => `${a.length}\n${lin(a)}`;
                return ['1\n5', '2\n3 0', w(Array(50).fill(0)), w(lustro(5, 9)), w(lustro(4999, 1e9)), w(r.arr(3000, -1, 1)), w(Array(9999).fill(1e9)), w([...Array(500).fill(0), 5, -5, ...Array(500).fill(0)])];
            },
            solve: (inp) => { const [n, ...a] = nums(inp); const p = pre(a); let c = 0; for (let i = 1; i <= n; i++) if (p[i - 1] === p[n] - p[i]) c++; return String(c); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    int ile = 0;
    for (int i = 1; i <= n; i++)
        if (P[i - 1] == P[n] - P[i]) ile++;
    cout << ile << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-karty-z-brzegow', krok: 6, level: 'srednie',
            title: 'Karty z brzegów',
            short: 'Bierzesz k kart, zawsze z lewego albo z prawego końca rzędu. Ile punktów da się zebrać?',
            tags: ['prefiks + sufiks', 'P[i] + P[n] − P[n − (k − i)]', 'max'],
            statement: ['Na stole leży w rzędzie n kart z liczbami. Bierzesz po kolei dokładnie k kart, za każdym razem z lewego albo z prawego końca tego, co zostało. Wypisz największą sumę liczb, jaką możesz zebrać.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb na kartach.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['1 ≤ k ≤ n ≤ 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '6 3\n2 9 -1 4 1 8', note: 'Możliwości: 3 z lewej (2 + 9 − 1 = 10), 2 z lewej i 1 z prawej (2 + 9 + 8 = 19), 1 z lewej i 2 z prawej (2 + 1 + 8 = 11), 3 z prawej (4 + 1 + 8 = 13). Najlepiej 19.' }],
            hint: R`Kolejność brania nie ma znaczenia — ważne tylko, ile kart weźmiesz z lewej. Jeśli i kart z lewej, to k - i z prawej. Suma lewych to P[i], a suma ostatnich j kart to P[n] - P[n - j]. Sprawdź wszystkie i od 0 do k i weź największy wynik (wartość początkowa: i = 0).`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e9, hi: 1e9, k: 2, nagl: ([n, k]) => k >= 1 && k <= n }),
            tests: (r) => { const mk = (n, k, m) => `${n} ${k}\n${lin(r.arr(n, -m, m))}`; return ['1 1\n-3', '4 4\n1 2 3 4', '3 1\n-5 9 -4', mk(20, 6, 9), mk(500, 250, 100), mk(10000, 5000, 1e9), mk(10000, 9999, 1e9), `10000 5000\n${lin(Array(10000).fill(-1e9))}`]; },
            solve: (inp) => { const [n, k, ...a] = nums(inp); const p = pre(a); let best = -Infinity; for (let i = 0; i <= k; i++) best = Math.max(best, p[i] + p[n] - p[n - (k - i)]); return String(best); },
            cpp: H + R`int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    long long naj = P[n] - P[n - k];
    for (int i = 0; i <= k; i++) naj = max(naj, P[i] + (P[n] - P[n - (k - i)]));
    cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-wieksze-od-s', krok: 6, level: 'srednie',
            title: 'Fragmenty większe od s',
            short: 'Ile spójnych fragmentów ma sumę większą od s? Sprawdź wszystkie — ale każdy w O(1).',
            tags: ['wszystkie pary (l, r)', 'O(n²) zamiast O(n³)', 'dwie pętle'],
            statement: ['Fragment to kilka kolejnych liczb ciągu: od l-tej do r-tej, gdzie l ≤ r. Wypisz, ile fragmentów podanego ciągu ma sumę większą od s.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i s.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 3000', '−10¹² ≤ s ≤ 10¹²', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '4 3\n2 -1 4 1', note: 'Jest 10 fragmentów. Sumę większą od 3 mają: 2 −1 4 (suma 5), 2 −1 4 1 (suma 6), −1 4 1 (suma 4), 4 oraz 4 1 (suma 5). Fragment −1 4 ma sumę 3, czyli nie większą.' }],
            hint: R`Dwie pętle: l od 1 do n, a w środku r od l do n. Sumę bierzesz z P[r] - P[l - 1]. Dla n = 3000 to około 4,5 miliona par — bez problemu. Trzecia pętla licząca sumę dałaby 4,5 miliarda kroków i TLE.`,
            check: P.sprawdzCiag({ maxN: 3000, lo: -1e9, hi: 1e9, k: 2, nagl: ([, s]) => Math.abs(s) <= 1e12 }),
            tests: (r) => { const mk = (n, s, m) => `${n} ${s}\n${lin(r.arr(n, -m, m))}`; return ['1 0\n0', '1 -1\n0', mk(10, 0, 5), mk(200, 50, 20), mk(3000, 0, 1e9), mk(3000, 1e10, 1e9), `3000 0\n${lin(Array(3000).fill(1))}`, `3000 1000000000000\n${lin(Array(3000).fill(1e9))}`]; },
            solve: (inp) => { const [n, s, ...a] = nums(inp); const p = pre(a); let c = 0; for (let l = 1; l <= n; l++) for (let r = l; r <= n; r++) if (p[r] - p[l - 1] > s) c++; return String(c); },
            cpp: H + R`int main() {
    int n;
    long long s;
    cin >> n >> s;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    int ile = 0;
    for (int l = 1; l <= n; l++)
        for (int r = l; r <= n; r++)
            if (P[r] - P[l - 1] > s) ile++;
    cout << ile << "\n";
    return 0;
}`,
        },
    ];
};
