// Tablice różnicowe — ćwiczenia do części 7–9 (ogromna oś i mapa, najmniej ruchów, schodki).
const P = require('./tablice-roznicowe-pomoc');
const R = String.raw;
const { lin, pre, H } = P;

module.exports = (h) => {
    const { nums } = h;
    const powtorz = (n, w) => Array(n).fill(w).join('\n');
    // odcinki [a, b) o współrzędnych do m i długości do dl
    const odcinki = (r, q, m, dl) => Array.from({ length: q }, () => { const a = r.int(0, m - 1); return `${a} ${Math.min(m, a + r.int(1, dl))}`; }).join('\n');
    // zdarzenia: posortowane pary [miejsce, zmiana] (po jednej na miejsce)
    const zdarzenia = (pary) => { const m = new Map(); for (const [x, v] of pary) m.set(x, (m.get(x) || 0) + v); return [...m].sort((a, b) => a[0] - b[0]); };
    const spr = ({ maxQ, k = 1, nagl, rowne = false, lo = 0 }) => (inp) => {
        const v = nums(inp), q = v[0], d = v.slice(k);
        if (!(q >= 1 && q <= maxQ) || d.length !== 2 * q) return 'q albo liczba danych';
        if (nagl && !nagl(v.slice(0, k))) return 'nagłówek';
        return d.every((x, i) => x >= lo && x <= 1e9 && (i % 2 === 0 || (rowne ? d[i - 1] <= x : d[i - 1] < x))) ? null : 'odcinek';
    };
    const pary = (d) => { const o = []; for (let i = 0; i < d.length; i += 2) o.push([d[i], d[i + 1]]); return o; };
    return [
        // ------------------------------------------------------------ 7 · ogromna oś i mapa
        {
            id: 'rz-samoloty', krok: 7, level: 'latwe',
            title: 'Samoloty nad miastem',
            short: 'Sekundy sięgają miliarda, więc tablica się nie zmieści. Zapisz zmiany w mapie i znajdź największy tłok.',
            tags: ['map zamiast tablicy', 'D[a]++, D[b + 1]−−'],
            statement: ['Radar zapisał przeloty q samolotów. Samolot i był nad miastem od sekundy aᵢ do sekundy bᵢ włącznie. Wypisz, ile najwięcej samolotów było nad miastem w jednej sekundzie, i pierwszą sekundę, w której tyle ich było.'],
            input_format: ['W pierwszym wierszu liczba samolotów q.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['Dwie liczby: największa liczba samolotów i pierwsza taka sekunda.'],
            constraints: ['1 ≤ q ≤ 3000', '0 ≤ a ≤ b ≤ 10⁹'],
            examples: [{ input: '3\n100 500\n300 900000000\n500 700', note: 'W sekundzie 500 nad miastem są wszystkie trzy: pierwszy odlatuje dopiero po niej.' }],
            hint: R`map<long long, int> D; dla każdego samolotu D[a]++ i D[b + 1]-- (sekunda b jeszcze się liczy). Mapa trzyma klucze rosnąco, więc pętla for (auto [czas, zmiana] : D) idzie po kolei przez wszystkie chwile, w których coś się zmienia. Dodawaj zmianę do sumy i pamiętaj rekord oraz jego czas.`,
            check: spr({ maxQ: 3000, rowne: true }),
            tests: (r) => { const w = (q, m, dl) => `${q}\n${Array.from({ length: q }, () => { const a = r.int(0, m); return `${a} ${Math.min(1e9, a + r.int(0, dl))}`; }).join('\n')}`; return ['1\n0 0', '1\n1000000000 1000000000', '2\n1 5\n6 9', '2\n1 5\n5 9', w(10, 20, 8), w(500, 1000, 40), w(3000, 1000000000, 1000000000), w(3000, 1000000000, 1000000), `3000\n${powtorz(3000, '0 1000000000')}`]; },
            solve: (inp) => { const z = zdarzenia(pary(nums(inp).slice(1)).flatMap(([a, b]) => [[a, 1], [b + 1, -1]])); let s = 0, best = 0, g = 0; for (const [x, v] of z) { s += v; if (s > best) { best = s; g = x; } } return `${best} ${g}`; },
            cpp: H + R`int main() {
    int q;
    cin >> q;
    map<long long, int> D;
    while (q--) {
        long long a, b;
        cin >> a >> b;
        D[a]++;
        D[b + 1]--;
    }
    int ile = 0, rekord = 0;
    long long kiedy = 0;
    for (auto [czas, zmiana] : D) {
        ile += zmiana;
        if (ile > rekord) {
            rekord = ile;
            kiedy = czas;
        }
    }
    cout << rekord << " " << kiedy << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-odsniezona-droga', krok: 7, level: 'srednie',
            title: 'Odśnieżona droga',
            short: 'Pługi odśnieżają kawałki drogi, niektóre po dwa razy. Ile metrów jest odśnieżonych choć raz?',
            tags: ['długość między zdarzeniami', 'suma mnogościowa odcinków'],
            statement: ['Droga ma miliard metrów. Wyjechało q pługów: pług i odśnieżył drogę od punktu aᵢ do punktu bᵢ (to odcinek o długości bᵢ − aᵢ metrów). Niektóre kawałki odśnieżono kilka razy. Wypisz łączną długość drogi odśnieżonej co najmniej raz.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['Jedna liczba — długość odśnieżonej drogi w metrach.'],
            constraints: ['1 ≤ q ≤ 3000', '0 ≤ a < b ≤ 10⁹'],
            examples: [{ input: '3\n10 30\n20 50\n70 75', note: 'Dwa pierwsze odcinki łączą się w kawałek od 10 do 50, czyli 40 metrów. Trzeci ma 5 metrów. Razem 45.' }],
            hint: R`Tu a i b to punkty na osi, więc zapisujesz D[a]++ i D[b]-- (bez + 1). Idąc po mapie, pamiętaj poprzedni punkt. Między poprzednim a bieżącym punktem nic się nie zmieniało, więc jeśli ile > 0, dodaj do wyniku x - poprzedni. Dopiero POTEM dolicz zmianę w punkcie x i ustaw poprzedni = x.`,
            check: spr({ maxQ: 3000 }),
            tests: (r) => ['1\n0 1000000000', '1\n5 6', '2\n1 5\n5 9', '2\n1 3\n7 9', `10\n${odcinki(r, 10, 50, 10)}`, `500\n${odcinki(r, 500, 1000000, 3000)}`, `3000\n${odcinki(r, 3000, 1000000000, 300000)}`, `3000\n${odcinki(r, 3000, 1000000000, 1000000000)}`],
            solve: (inp) => { const p = pary(nums(inp).slice(1)).sort((x, y) => x[0] - y[0]); let w = 0, kon = -1; for (const [a, b] of p) { if (b > kon) { w += b - Math.max(a, kon); kon = b; } } return String(w); },
            cpp: H + R`int main() {
    int q;
    cin >> q;
    map<int, int> D;
    while (q--) {
        int a, b;
        cin >> a >> b;
        D[a]++;
        D[b]--;
    }
    long long wynik = 0;
    int ile = 0, poprzedni = 0;
    for (auto [x, zmiana] : D) {
        if (ile > 0) wynik += x - poprzedni;
        ile += zmiana;
        poprzedni = x;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-cien-na-plazy', krok: 7, level: 'srednie',
            title: 'Półcień na plaży',
            short: 'Kawałek plaży pod dokładnie k parasolami jest idealny. Ile centymetrów ma razem taki półcień?',
            tags: ['dokładnie k', 'suma długości'],
            statement: ['Na plaży o długości miliarda centymetrów stoi q parasoli. Parasol i rzuca cień od punktu aᵢ do punktu bᵢ. Tam, gdzie nakłada się dokładnie k cieni, panuje idealny półcień. Wypisz łączną długość miejsc z idealnym półcieniem.'],
            input_format: ['W pierwszym wierszu dwie liczby: q i k.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['Jedna liczba — łączna długość.'],
            constraints: ['1 ≤ k ≤ q ≤ 3000', '0 ≤ a < b ≤ 10⁹'],
            examples: [{ input: '3 2\n0 10\n4 20\n8 12', note: 'Dwa cienie są od 4 do 8 i od 10 do 12, a od 8 do 10 są aż trzy. Razem 4 + 2 = 6.' }],
            hint: R`Program jest prawie taki sam jak w zadaniu o odśnieżonej drodze. Zmienia się tylko warunek: długość kawałka x - poprzedni dodajesz, gdy ile == k.`,
            check: spr({ maxQ: 3000, k: 2, nagl: ([q, k]) => k >= 1 && k <= q }),
            tests: (r) => ['1 1\n3 8', '2 2\n0 5\n5 10', '3 3\n0 9\n0 9\n0 9', `10 2\n${odcinki(r, 10, 40, 15)}`, `400 3\n${odcinki(r, 400, 100000, 1500)}`, `3000 1000\n${odcinki(r, 3000, 1000000000, 1000000000)}`, `3000 2\n${odcinki(r, 3000, 1000000000, 700000)}`, `3000 3000\n${powtorz(3000, '1 1000000000')}`],
            solve: (inp) => { const [, k, ...d] = nums(inp); const p = pary(d); const pkt = [...new Set(d)].sort((a, b) => a - b); const start = p.map((x) => x[0]).sort((a, b) => a - b), kon = p.map((x) => x[1]).sort((a, b) => a - b); let i = 0, j = 0, w = 0; for (let t = 0; t + 1 < pkt.length; t++) { while (i < start.length && start[i] <= pkt[t]) i++; while (j < kon.length && kon[j] <= pkt[t]) j++; if (i - j === k) w += pkt[t + 1] - pkt[t]; } return String(w); },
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
    long long wynik = 0;
    int ile = 0, poprzedni = 0;
    for (auto [x, zmiana] : D) {
        if (ile == k) wynik += x - poprzedni;
        ile += zmiana;
        poprzedni = x;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-poziomy-w-punktach', krok: 7, level: 'srednie',
            title: 'Czujniki wzdłuż rzeki',
            short: 'Rzeka jest ogromna, ale pytania dotyczą tylko kilku punktów podanych rosnąco. Idź po mapie i po pytaniach naraz.',
            tags: ['mapa + pytania rosnąco', 'v ujemne', 'dwa wskaźniki'],
            statement: ['Rzekę podzielono na miliard odcinków ponumerowanych od 1. Na początku poziom wody wszędzie wynosi 0. Potem q razy poziom zmienił się o v na odcinkach od l do r (v może być ujemne). Wzdłuż rzeki stoi p czujników, a ich numery odcinków podano rosnąco. Wypisz poziom wody przy każdym czujniku.'],
            input_format: ['W pierwszym wierszu dwie liczby: q i p.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.', 'W ostatnim wierszu p liczb podanych rosnąco — odcinki, przy których stoją czujniki.'],
            output_format: ['p wierszy — poziom wody przy kolejnych czujnikach.'],
            constraints: ['1 ≤ q, p ≤ 2000', '1 ≤ l ≤ r ≤ 10⁹', '−10⁶ ≤ v ≤ 10⁶', '1 ≤ numer czujnika ≤ 10⁹'],
            examples: [{ input: '2 4\n5 1000 7\n900 2000 -3\n4 5 950 1001', note: 'Odcinek 4 jest przed wszystkimi zmianami, na 5 jest 7, na 950 działają obie zmiany (4), a na 1001 już tylko druga (−3).' }],
            hint: R`Zbuduj mapę zmian: D[l] += v, D[r + 1] -= v. Potem ustaw auto it = D.begin() i suma = 0. Dla każdego czujnika x (idą rosnąco!): dopóki it != D.end() i it->first <= x, dodaj it->second do sumy i zrób ++it. Wtedy suma to poziom wody w miejscu x. Wskaźnik it nigdy się nie cofa, więc całość jest szybka.`,
            check: (inp) => { const [q, p, ...v] = nums(inp); if (!(q >= 1 && q <= 2000 && p >= 1 && p <= 2000 && v.length === 3 * q + p)) return 'liczba danych'; for (let i = 0; i < 3 * q; i += 3) if (!(v[i] >= 1 && v[i] <= v[i + 1] && v[i + 1] <= 1e9 && Math.abs(v[i + 2]) <= 1e6)) return 'zmiana'; const c = v.slice(3 * q); return c.every((x, i) => x >= 1 && x <= 1e9 && (!i || c[i - 1] <= x)) ? null : 'czujniki'; },
            tests: (r) => { const w = (q, p, m, v) => `${q} ${p}\n${Array.from({ length: q }, () => `${lin(P.prz(r, m))} ${r.int(-v, v)}`).join('\n')}\n${lin(r.arr(p, 1, m).sort((a, b) => a - b))}`; return ['1 1\n1 1 5\n1', '1 3\n1 1000000000 -7\n1 500 1000000000', w(5, 10, 20, 5), w(300, 300, 1000, 100), w(2000, 2000, 1000000000, 1000000), w(2000, 2000, 3000, 1000000)]; },
            solve: (inp) => { const [q, , ...v] = nums(inp); const c = v.slice(3 * q); const z = zdarzenia(Array.from({ length: q }, (_, i) => [[v[3 * i], v[3 * i + 2]], [v[3 * i + 1] + 1, -v[3 * i + 2]]]).flat()); let i = 0, s = 0; return c.map((x) => { while (i < z.length && z[i][0] <= x) s += z[i++][1]; return s + 0; }).join('\n'); },
            cpp: H + R`int main() {
    int q, p;
    cin >> q >> p;
    map<int, long long> D;
    while (q--) {
        int l, r;
        long long v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    auto it = D.begin();
    long long suma = 0;
    while (p--) {
        int x;
        cin >> x;
        while (it != D.end() && it->first <= x) {
            suma += it->second;
            ++it;
        }
        cout << suma << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'rz-przerwa-w-nadawaniu', krok: 7, level: 'srednie',
            title: 'Cisza w eterze',
            short: 'Stacje radiowe nadają w różnych godzinach. Kiedy była najdłuższa chwila ciszy między audycjami?',
            tags: ['przerwa między odcinkami', 'ile == 0'],
            statement: ['W ciągu miliarda sekund nadano q audycji, i-ta trwała od chwili aᵢ do chwili bᵢ. Audycje różnych stacji mogą się nakładać. Szukamy najdłuższej ciszy: przedziału czasu między początkiem pierwszej audycji a końcem ostatniej, w którym nikt nie nadaje. Wypisz długość najdłuższej ciszy i chwilę, w której się zaczyna. Przy remisie wybierz wcześniejszą. Jeśli ciszy nie było ani przez chwilę, wypisz 0 0.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['Dwie liczby: długość najdłuższej ciszy i jej początek (albo 0 0).'],
            constraints: ['1 ≤ q ≤ 3000', '0 ≤ a < b ≤ 10⁹'],
            examples: [{ input: '4\n5 10\n30 40\n8 15\n45 60', note: 'Cisza trwa od 15 do 30 i od 40 do 45. Dłuższa ma 15 sekund.' }, { input: '2\n1 5\n5 9', note: 'Druga audycja zaczyna się dokładnie w chwili końca pierwszej, więc ciszy nie ma.' }],
            hint: R`Idź po mapie zmian D[a]++, D[b]--. Gdy po doliczeniu zmiany w punkcie x wyszło ile == 0, właśnie zaczyna się cisza: zapamiętaj ją jako start. W następnym punkcie mapy cisza się kończy, a jej długość to x - start. Prostsza wersja: w punkcie x sprawdź najpierw, czy ile == 0 i czy to nie jest pierwszy punkt mapy. Jeśli tak, przerwa ma długość x - poprzedni.`,
            check: spr({ maxQ: 3000 }),
            tests: (r) => ['1\n0 1000000000', '2\n0 1\n999999999 1000000000', '3\n1 2\n4 5\n7 8', '3\n1 2\n1 9\n5 6', `12\n${odcinki(r, 12, 100, 8)}`, `500\n${odcinki(r, 500, 1000000, 2000)}`, `3000\n${odcinki(r, 3000, 1000000000, 100000)}`, `3000\n${odcinki(r, 3000, 1000000000, 20000000)}`],
            solve: (inp) => { const p = pary(nums(inp).slice(1)).sort((x, y) => x[0] - y[0]); let kon = p[0][1], best = 0, g = 0; for (const [a, b] of p) { if (a - kon > best) { best = a - kon; g = kon; } kon = Math.max(kon, b); } return `${best} ${g}`; },
            cpp: H + R`int main() {
    int q;
    cin >> q;
    map<int, int> D;
    while (q--) {
        int a, b;
        cin >> a >> b;
        D[a]++;
        D[b]--;
    }
    int ile = 0, poprzedni = 0, rekord = 0, start = 0;
    bool pierwszy = true;
    for (auto [x, zmiana] : D) {
        if (!pierwszy && ile == 0 && x - poprzedni > rekord) {
            rekord = x - poprzedni;
            start = poprzedni;
        }
        ile += zmiana;
        poprzedni = x;
        pierwszy = false;
    }
    cout << rekord << " " << start << "\n";
    return 0;
}`,
        },
        // ------------------------------------------------------------ 8 · przełączniki i najmniej ruchów
        {
            id: 'rz-dlugi-korytarz', krok: 8, level: 'latwe',
            title: 'Długi korytarz',
            short: 'Każdy przechodzień przełącza lampy od l do r. Ile lamp świeci się na końcu?',
            tags: ['parzystość przełączeń', 'suma % 2'],
            statement: ['W korytarzu jest n lamp i na początku wszystkie są zgaszone. Przeszło nim q osób. Osoba i przełączyła wszystkie lampy od lᵢ do rᵢ: zgaszone zapaliła, a zapalone zgasiła. Wypisz, ile lamp świeci się na końcu.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jedna liczba — ile lamp się świeci.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '6 3\n1 4\n3 6\n4 4', note: 'Lampy przełączono kolejno 1, 1, 2, 3, 1, 1 razy. Zgaszona jest tylko lampa 3.' }],
            hint: R`Lampa świeci się, gdy przełączono ją nieparzystą liczbę razy. Policz tablicą różnic, ile razy przełączono każdą lampę, i sprawdzaj suma % 2 == 1.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 4000 }),
            tests: (r) => ['1 1\n1 1', '1 2\n1 1\n1 1', '5 1\n1 5', P.zOperacjami(r, 12, 7), P.zOperacjami(r, 1000, 301), P.zOperacjami(r, 100000, 4000), P.zOperacjami(r, 100000, 3999, undefined, undefined, 40)],
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); return String(P.poOperacjach(n, ops).slice(1, n + 1).filter((x) => x % 2 === 1).length); },
            cpp: P.D1 + R`    int suma = 0, wynik = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (suma % 2 == 1) wynik++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-mur-z-klockow', krok: 8, level: 'srednie',
            title: 'Mur z klocków',
            short: 'Jednym ruchem dokładasz warstwę na dowolnym kawałku muru. Ile ruchów wystarczy, żeby zbudować podany kształt?',
            tags: ['najmniej ruchów', 'suma dodatnich różnic'],
            statement: ['Mur ma n kolumn i na początku każda ma wysokość 0. W jednym ruchu wybierasz spójny kawałek kolumn od l do r i dokładasz na każdą z nich jeden klocek. Chcesz otrzymać mur o wysokościach a₁, a₂, …, aₙ. Wypisz najmniejszą liczbę ruchów.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — docelowe wysokości.'],
            output_format: ['Jedna liczba — najmniejsza liczba ruchów.'],
            constraints: ['1 ≤ n ≤ 10⁴', '0 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '5\n1 3 2 0 2', note: 'Na przykład: 1–3, 2–3, 2–2, a potem dwa razy 5–5. Różnice to 1, 2, −1, −2, 2, a dodatnie dają razem 5.' }],
            hint: R`Każdy ruch zaczyna się w jednym miejscu, więc podnosi tylko jedną różnicę o 1. Żeby otrzymać dodatnią różnicę D[i] = a[i] - a[i - 1], w miejscu i musi zacząć się co najmniej D[i] ruchów. Odpowiedź to suma max(0, a[i] - a[i - 1]) dla i od 1 do n, gdzie a[0] = 0. Suma może dojść do około 5 · 10¹², więc long long.`,
            check: P.sprawdzCiag({ maxN: 1e4, lo: 0, hi: 1e9 }),
            tests: (r) => { const w = (a) => `${a.length}\n${lin(a)}`; return [w([0]), w([7]), w([1, 2, 3, 4]), w([4, 3, 2, 1]), w([5, 5, 5, 5]), w(r.arr(30, 0, 5)), w(r.arr(10000, 0, 1000000000)), w(Array.from({ length: 10000 }, (_, i) => (i % 2 ? 1000000000 : 0))), w(r.arr(10000, 0, 1))]; },
            solve: (inp) => { const a = nums(inp).slice(1); let p = 0, w = 0; for (const x of a) { if (x > p) w += x - p; p = x; } return String(w); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    long long poprzedni = 0, wynik = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        wynik += max(0LL, x - poprzedni);
        poprzedni = x;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-zgas-swiatla', krok: 8, level: 'srednie',
            title: 'Zgaś wszystkie światła',
            short: 'Jednym przełącznikiem zmieniasz dowolny spójny kawałek lamp. Ile przełączeń wystarczy, żeby zrobiło się ciemno?',
            tags: ['różnice zer i jedynek', 'dwie granice na ruch'],
            statement: ['W rzędzie wisi n lamp; ich stan opisuje napis z zer (zgaszona) i jedynek (zapalona). W jednym ruchu wybierasz spójny kawałek lamp i przełączasz wszystkie lampy w tym kawałku. Wypisz najmniejszą liczbę ruchów, po której wszystkie lampy będą zgaszone.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu napis z n znaków 0 i 1.'],
            output_format: ['Jedna liczba — najmniejsza liczba ruchów.'],
            constraints: ['1 ≤ n ≤ 60 000'],
            examples: [{ input: '9\n110010111', note: 'Są trzy grupy jedynek: 11, 1 i 111. Każdą gasi jeden ruch.' }, { input: '4\n0000' }],
            hint: R`Popatrz na granice, czyli miejsca, w których sąsiednie lampy mają różny stan (dopisz w myślach zgaszoną lampę przed pierwszą i za ostatnią). Ruch od l do r zmienia tylko dwie granice: przed l i za r. Granic trzeba się pozbyć wszystkich, więc ruchów jest co najmniej tyle, ile granic podzielone przez 2. To dokładnie liczba grup jedynek — wystarczy policzyć miejsca, w których grupa się zaczyna.`,
            check: (inp) => { const [n, s] = h.toks(inp); return s.length === Number(n) && s.length <= 60000 && /^[01]+$/.test(s) ? null : 'napis'; },
            tests: (r) => { const w = (s) => `${s.length}\n${s}`; return [w('1'), w('0'), w('111111'), w('10101'), w(r.word(40, '01')), w(r.word(60000, '01')), w('01'.repeat(30000)), w('0'.repeat(30000) + '1'.repeat(30000)), w(r.word(50000, '01111111'))]; },
            solve: (inp) => String((h.toks(inp)[1].match(/1+/g) || []).length),
            cpp: H + R`int main() {
    int n;
    string s;
    cin >> n >> s;
    int granice = 0;
    char poprzednia = '0';
    for (char c : s) {
        if (c != poprzednia) granice++;
        poprzednia = c;
    }
    if (poprzednia != '0') granice++;
    cout << granice / 2 << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-wyrownaj-do-zera', krok: 8, level: 'srednie',
            title: 'Wyrównaj do zera',
            short: 'Teraz ruch może dodać 1 albo odjąć 1 na kawałku. Ile ruchów zamieni wszystkie liczby na zera?',
            tags: ['+1 albo −1 na kawałku', 'suma dodatnich różnic z D[n + 1]'],
            statement: ['Podany jest ciąg n liczb całkowitych, także ujemnych. W jednym ruchu wybierasz spójny kawałek i albo do wszystkich jego liczb dodajesz 1, albo od wszystkich odejmujesz 1. Wypisz najmniejszą liczbę ruchów, po której cały ciąg składa się z zer.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — najmniejsza liczba ruchów.'],
            constraints: ['1 ≤ n ≤ 10⁴', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '5\n2 3 -1 -1 0', note: 'Różnice, razem z ostatnią do zera za końcem: 2, 1, −4, 0, 1, 0. Dodatnie dają 4 i ujemne też 4. Cztery ruchy: odejmij 1 na 1–2 (dwa razy), odejmij 1 na 2–2, dodaj 1 na 3–4.' }],
            hint: R`Dopisz zera z obu stron: a[0] = 0 i a[n + 1] = 0. Policz różnice D[1], …, D[n + 1]. Razem dają zero, więc suma dodatnich jest równa sumie ujemnych (bez minusa). Każdy ruch zmniejsza jedną różnicę o 1 i zwiększa inną o 1, czyli jednym ruchem naprawiasz jedną jedynkę po stronie dodatniej i jedną po ujemnej. Odpowiedź: suma dodatnich różnic (long long).`,
            check: P.sprawdzCiag({ maxN: 1e4, lo: -1e9, hi: 1e9 }),
            tests: (r) => { const w = (a) => `${a.length}\n${lin(a)}`; return [w([0]), w([-5]), w([5]), w([1, -1, 1, -1]), w([-3, -3, -3]), w(r.arr(30, -5, 5)), w(r.arr(10000, -1000000000, 1000000000)), w(Array.from({ length: 10000 }, (_, i) => (i % 2 ? 1000000000 : -1000000000))), w(r.arr(10000, -1, 1))]; },
            solve: (inp) => { const a = [0, ...nums(inp).slice(1), 0]; let w = 0; for (let i = 1; i < a.length; i++) w += Math.abs(a[i] - a[i - 1]); return String(w / 2); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> a(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    long long wynik = 0;
    for (int i = 1; i <= n + 1; i++) {
        long long d = a[i] - a[i - 1];
        if (d > 0) wynik += d;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-wszyscy-rowni', krok: 8, level: 'trudne',
            title: 'Wszyscy tego samego wzrostu',
            short: 'Liczby nie muszą być zerami, mają być tylko równe. Skoro wolno wybrać poziom, ile ruchów wystarczy?',
            tags: ['różnice od D[2]', 'max(dodatnie, ujemne)'],
            statement: ['Podany jest ciąg n liczb. W jednym ruchu wybierasz spójny kawałek i dodajesz 1 do wszystkich jego liczb albo odejmujesz 1 od wszystkich. Wypisz najmniejszą liczbę ruchów, po której wszystkie liczby w ciągu będą równe. Nieważne, jaka to będzie wartość.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — najmniejsza liczba ruchów.'],
            constraints: ['1 ≤ n ≤ 10⁴', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [
                { input: '5\n3 5 5 1 2', note: 'Różnice między sąsiadami: 2, 0, −4, 1. Dodatnie dają 3, ujemne 4. Potrzeba max(3, 4) = 4 ruchów.' },
                { input: '4\n1 2 3 4', note: 'Trzy ruchy, na przykład: odejmij 1 na kawałkach 2–4, 3–4 i 4–4.' },
            ],
            hint: R`Wszystkie liczby są równe, gdy różnice D[2], …, D[n] są zerami. D[1] może być dowolne, bo poziom jest obojętny. Niech plus to suma dodatnich różnic, a minus — suma ujemnych bez znaku. Ruch wewnątrz ciągu naprawia naraz jedną jedynkę z plusa i jedną z minusa. Gdy jedna strona się skończy, resztę naprawiasz ruchami sięgającymi do brzegu ciągu, po jednej jedynce na ruch. Razem max(plus, minus).`,
            check: P.sprawdzCiag({ maxN: 1e4, lo: -1e9, hi: 1e9 }),
            tests: (r) => { const w = (a) => `${a.length}\n${lin(a)}`; return [w([7]), w([7, 7]), w([1, 5]), w([5, 1]), w([0, 3, 0]), w(r.arr(25, -4, 4)), w(r.arr(10000, -1000000000, 1000000000)), w(Array.from({ length: 10000 }, (_, i) => i * 1000)), w(Array.from({ length: 9999 }, (_, i) => (i % 2 ? 1000000000 : -1000000000))), w(r.arr(10000, 0, 1))]; },
            solve: (inp) => { const a = nums(inp).slice(1); let p = 0, m = 0; for (let i = 1; i < a.length; i++) { const d = a[i] - a[i - 1]; if (d > 0) p += d; else m -= d; } return String(Math.max(p, m)); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    long long plus_ = 0, minus_ = 0;
    for (int i = 2; i <= n; i++) {
        long long d = a[i] - a[i - 1];
        if (d > 0) plus_ += d;
        else minus_ += -d;
    }
    cout << max(plus_, minus_) << "\n";
    return 0;
}`,
        },
        // ------------------------------------------------------------ 9 · schodki
        {
            id: 'rz-jeden-schodek', krok: 9, level: 'latwe',
            title: 'Jedne schody',
            short: 'Na kawałku od l do r stają schody 1, 2, 3, … Jak wyglądają różnice, a jak sama tablica?',
            tags: ['różnice schodków to jedynki', 'zejście o długość'],
            statement: ['Tablica a ma n zer. Do pola l dodajemy 1, do pola l + 1 dodajemy 2, do następnego 3 i tak dalej aż do pola r. Wypisz tablicę różnic D z numerami od 1 do n + 1, a pod nią tablicę a.'],
            input_format: ['Jeden wiersz z trzema liczbami: n, l i r.'],
            output_format: ['W pierwszym wierszu n + 1 liczb: D[1], …, D[n + 1].', 'W drugim wierszu n liczb: a[1], …, a[n].'],
            constraints: ['1 ≤ l ≤ r ≤ n ≤ 1000'],
            examples: [{ input: '8 3 6', note: 'Schody mają 4 stopnie. Każdy stopień jest wyższy od poprzedniego o 1, a za polem 6 spadamy z wysokości 4 na zero.' }],
            hint: R`Policz najpierw a albo najpierw D — jak wolisz. Różnice to jedynki na polach od l do r oraz -(r - l + 1) na polu r + 1, bo ostatni stopień ma wysokość r - l + 1.`,
            check: (inp) => { const [n, l, r] = nums(inp); return l >= 1 && l <= r && r <= n && n <= 1000 ? null : 'dane'; },
            tests: () => ['1 1 1', '5 1 5', '5 5 5', '6 2 2', '30 11 25', '1000 1 1000', '1000 300 999'],
            solve: (inp) => { const [n, l, r] = nums(inp); const a = Array(n + 2).fill(0); for (let i = l; i <= r; i++) a[i] = i - l + 1; return lin(a.slice(1).map((x, i) => x - a[i])) + '\n' + lin(a.slice(1, n + 1)); },
            cpp: H + R`int main() {
    int n, l, r;
    cin >> n >> l >> r;
    vector<int> D(n + 2, 0);
    for (int i = l; i <= r; i++) D[i] = 1;
    D[r + 1] = -(r - l + 1);
    for (int i = 1; i <= n + 1; i++) cout << D[i] << " ";
    cout << "\n";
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
            id: 'rz-duzo-schodow', krok: 9, level: 'srednie',
            title: 'Coraz głębszy śnieg',
            short: 'q zamieci, każda sypie coraz mocniej: 1, 2, 3, … Tablica różnic od tablicy różnic załatwia sprawę.',
            tags: ['dwa piętra różnic', 'E → D → a'],
            statement: ['Droga ma n metrów i na początku nie ma na niej śniegu. Przeszło q zamieci. Zamieć od l do r dosypała 1 centymetr na metrze l, 2 centymetry na metrze l + 1, 3 na następnym i tak dalej, aż do metra r. Wypisz grubość śniegu na każdym metrze.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jeden wiersz z n liczbami — grubość śniegu na kolejnych metrach.'],
            constraints: ['1 ≤ n, q ≤ 2000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '6 2\n2 5\n4 6', note: 'Pierwsza zamieć: 0, 1, 2, 3, 4, 0. Druga: 0, 0, 0, 1, 2, 3. Razem: 0, 1, 2, 4, 6, 3.' }],
            hint: R`Różnice jednej zamieci to: jedynki od l do r oraz -(r - l + 1) na polu r + 1. „Jedynki od l do r” to znowu operacja na kawałku, więc zapisz je w drugiej tablicy: E[l]++, E[r + 1]--. Drugą część wpisz od razu: D[r + 1] -= r - l + 1. Na końcu jedna pętla: jedynki += E[i]; roznica = D[i] + jedynki; snieg += roznica; wypisz snieg.`,
            check: P.sprawdz({ maxN: 2000, maxQ: 2000 }),
            tests: (r) => ['1 1\n1 1', '5 1\n1 5', '5 2\n5 5\n1 1', P.zOperacjami(r, 10, 6), P.zOperacjami(r, 200, 100), P.zOperacjami(r, 2000, 2000), `2000 2000\n${powtorz(2000, '1 2000')}`, P.zOperacjami(r, 2000, 2000, undefined, undefined, 15)],
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); const a = Array(n).fill(0); for (const [l, r] of ops) for (let i = l; i <= r; i++) a[i - 1] += i - l + 1; return lin(a); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> E(n + 2, 0), D(n + 2, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        E[l]++;
        E[r + 1]--;
        D[r + 1] -= r - l + 1;
    }
    long long jedynki = 0, snieg = 0;
    for (int i = 1; i <= n; i++) {
        jedynki += E[i];
        snieg += D[i] + jedynki;
        cout << snieg << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-cichnace-echo', krok: 9, level: 'srednie',
            title: 'Cichnące echo',
            short: 'Schody w drugą stronę: najgłośniej na początku, coraz ciszej dalej. Które różnice teraz wpisać?',
            tags: ['schody malejące', 'różnice −1'],
            statement: ['W długiej jaskini jest n komór. q razy ktoś krzyknął. Krzyk o sile s w komorze x dodaje s decybeli w komorze x, s − 1 w komorze x + 1, s − 2 w następnej i tak dalej, aż w komorze x + s − 1 dodaje 1 decybel. (Dalej już go nie słychać, a wstecz głos się nie niesie). Wypisz, ile decybeli zebrało się w każdej komorze.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: x i s.'],
            output_format: ['Jeden wiersz z n liczbami.'],
            constraints: ['1 ≤ n, q ≤ 2000', '1 ≤ x ≤ n', 's ≥ 1, x + s − 1 ≤ n — echo zawsze mieści się w jaskini'],
            examples: [{ input: '7 2\n2 4\n4 2', note: 'Pierwszy krzyk: 0, 4, 3, 2, 1, 0, 0. Drugi: 0, 0, 0, 2, 1, 0, 0.' }],
            hint: R`Różnice jednego krzyku: +s na polu x, a potem -1 na każdym z pól od x + 1 do x + s (ostatnie zejście, z 1 na 0, też jest równe -1). Czyli D[x] += s, a „minus jeden od x + 1 do x + s” to operacja na kawałku: E[x + 1]--, E[x + s + 1]++. Pole x + s + 1 może mieć numer n + 2, więc zrób tablice o rozmiarze n + 3.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 1 && n <= 2000 && q >= 1 && q <= 2000 && v.length === 2 * q && v.every((x, i) => x >= 1 && x <= n && (i % 2 === 0 || v[i - 1] + x - 1 <= n)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q, m) => `${n} ${q}\n${Array.from({ length: q }, () => { const x = r.int(1, n); return `${x} ${r.int(1, Math.min(m, n - x + 1))}`; }).join('\n')}`; return ['1 1\n1 1', '4 1\n1 4', '4 1\n4 1', w(12, 6, 6), w(300, 100, 40), w(2000, 2000, 2000), w(2000, 2000, 20), `2000 2000\n${powtorz(2000, '1 2000')}`]; },
            solve: (inp) => { const [n, q, ...v] = nums(inp); const a = Array(n).fill(0); for (let j = 0; j < q; j++) for (let i = 0; i < v[2 * j + 1]; i++) a[v[2 * j] - 1 + i] += v[2 * j + 1] - i; return lin(a); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> E(n + 3, 0), D(n + 3, 0);
    while (q--) {
        int x, s;
        cin >> x >> s;
        D[x] += s;
        E[x + 1]--;
        E[x + s + 1]++;
    }
    long long kawalki = 0, glos = 0;
    for (int i = 1; i <= n; i++) {
        kawalki += E[i];
        glos += D[i] + kawalki;
        cout << glos << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-rosnace-stawki', krok: 9, level: 'srednie',
            title: 'Rosnące stawki',
            short: 'Schody o różnej wysokości stopnia: k, 2k, 3k, … Kto zarobi najwięcej?',
            tags: ['schody o stopniu k', 'long long', 'maksimum'],
            statement: ['W kolejce stoi n osób. Przyszło q sponsorów. Sponsor ze stawką k daje osobie l dokładnie k złotych, osobie l + 1 — 2k złotych, następnej 3k i tak dalej, aż do osoby r. Wypisz największą kwotę, jaką ktoś dostał, i numer pierwszej osoby z taką kwotą.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i k.'],
            output_format: ['Dwie liczby: największa kwota i numer osoby.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n', '1 ≤ k ≤ 10⁶'],
            examples: [{ input: '6 2\n1 4 10\n3 6 5', note: 'Pierwszy sponsor: 10, 20, 30, 40. Drugi: osoby 3–6 dostają 5, 10, 15, 20. Osoba 4 ma razem 50.' }],
            hint: R`Każda różnica w schodach to teraz k zamiast 1: E[l] += k, E[r + 1] -= k. Za ostatnim stopniem spadamy z wysokości (r - l + 1) * k, więc D[r + 1] -= (r - l + 1) * k — ten iloczyn może mieć 10¹¹, licz go w long long. Potem jedna pętla z dwiema sumami i rekordem.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 3000, lo: 1, hi: 1e6 }),
            tests: (r) => ['1 1\n1 1 5', '5 1\n1 5 1', '5 2\n1 5 1\n1 5 1', P.zOperacjami(r, 10, 5, 1, 9), P.zOperacjami(r, 1000, 300, 1, 1000), P.zOperacjami(r, 100000, 3000, 1, 1000000), P.zOperacjami(r, 100000, 3000, 1, 1000000, 200), `100000 3000\n${powtorz(3000, '1 100000 1000000')}`],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); const e = new Float64Array(n + 2), d = new Float64Array(n + 2); for (const [l, r, k] of ops) { e[l] += k; e[r + 1] -= k; d[r + 1] -= (r - l + 1) * k; } let s = 0, a = 0, b = -1, g = 0; for (let i = 1; i <= n; i++) { s += e[i]; a += d[i] + s; if (a > b) { b = a; g = i; } } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> E(n + 2, 0), D(n + 2, 0);
    while (q--) {
        long long l, r, k;
        cin >> l >> r >> k;
        E[l] += k;
        E[r + 1] -= k;
        D[r + 1] -= (r - l + 1) * k;
    }
    long long stopnie = 0, kwota = 0, rekord = -1;
    int kto = 0;
    for (int i = 1; i <= n; i++) {
        stopnie += E[i];
        kwota += D[i] + stopnie;
        if (kwota > rekord) {
            rekord = kwota;
            kto = i;
        }
    }
    cout << rekord << " " << kto << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-schody-i-pytania', krok: 9, level: 'trudne',
            title: 'Schody i pytania o sumę',
            short: 'Najpierw q schodów, potem p pytań o sumę od l do r. Cztery tablice, każda z poprzedniej.',
            tags: ['E → D → a → P', 'cztery piętra'],
            statement: ['Na placu budowy jest n pól. q razy zbudowano schody: na polu l przybyła 1 cegła, na polu l + 1 — 2 cegły, dalej 3 i tak dalej, aż do pola r. Potem kierownik zadaje p pytań: ile cegieł leży razem na polach od l do r?'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i p.', 'W każdym z następnych q wierszy dwie liczby: l i r — kolejne schody.', 'W każdym z następnych p wierszy dwie liczby: l i r — kolejne pytania.'],
            output_format: ['p wierszy — odpowiedzi na pytania.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q, p ≤ 1500', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '6 2 3\n2 5\n4 6\n1 6\n4 5\n1 1', note: 'Na polach leży 0, 1, 2, 4, 6, 3. Sumy: 16, 4 + 6 = 10 i 0.' }],
            hint: R`Złóż dwa znane programy: najpierw schody (E i D, potem w pętli grubość a na polu i), a w tej samej pętli zbuduj P[i] = P[i - 1] + a. Odpowiedź: P[r] - P[l - 1]. Największa suma to około 1500 · 5 · 10⁹ = 7,5 · 10¹², więc long long.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 1500, k: 3, nagl: ([, , p]) => p >= 1 && p <= 1500, dalej: (v, [n, , p]) => v.length === 2 * p && v.every((x, i) => x >= 1 && x <= n && (i % 2 === 0 || v[i - 1] <= x)) }),
            tests: (r) => { const w = (n, q, p, dl) => `${n} ${q} ${p}\n${P.operacje(r, n, q, undefined, undefined, dl)}\n${P.pytania(r, n, p)}`; return ['1 1 1\n1 1\n1 1', w(8, 4, 10), w(300, 100, 100), w(100000, 1500, 1500), w(100000, 1500, 1500, 500), `100000 1500 2\n${powtorz(1500, '1 100000')}\n1 100000\n99999 100000`]; },
            solve: (inp) => { const { n, ops, reszta } = P.czytaj(inp, { k: 3, v: false }); const e = new Float64Array(n + 2), d = new Float64Array(n + 2), p = [0]; for (const [l, r] of ops) { e[l]++; e[r + 1]--; d[r + 1] -= r - l + 1; } let s = 0, a = 0; for (let i = 1; i <= n; i++) { s += e[i]; a += d[i] + s; p.push(p[i - 1] + a); } const o = []; for (let i = 0; i < reszta.length; i += 2) o.push(p[reszta[i + 1]] - p[reszta[i] - 1]); return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q, p;
    cin >> n >> q >> p;
    vector<long long> E(n + 2, 0), D(n + 2, 0), P(n + 1, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        E[l]++;
        E[r + 1]--;
        D[r + 1] -= r - l + 1;
    }
    long long stopnie = 0, cegly = 0;
    for (int i = 1; i <= n; i++) {
        stopnie += E[i];
        cegly += D[i] + stopnie;
        P[i] = P[i - 1] + cegly;
    }
    while (p--) {
        int l, r;
        cin >> l >> r;
        cout << P[r] - P[l - 1] << "\n";
    }
    return 0;
}`,
        },
    ];
};
