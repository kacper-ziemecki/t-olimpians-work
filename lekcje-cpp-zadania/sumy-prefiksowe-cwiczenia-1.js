// Sumy prefiksowe — ćwiczenia do części 1–3 (co to jest prefiks, tablica P, suma od l do r).
const P = require('./sumy-prefiksowe-pomoc');
const R = String.raw;
const { lin, pre, H, NQ } = P;

module.exports = (h) => {
    const { nums } = h;
    return [
        // ------------------------------------------------------------ 1 · co to jest prefiks
        {
            id: 'sp-skarbonka', krok: 1, level: 'latwe',
            title: 'Skarbonka',
            short: 'Każdego dnia wrzucasz do skarbonki kilka monet. Ile jest w środku po każdym dniu?',
            tags: ['suma na bieżąco', 'jedna zmienna'],
            statement: ['Skarbonka jest na początku pusta. Przez n dni codziennie coś do niej wrzucasz: i-tego dnia wpada aᵢ monet. Wypisz, ile monet jest w skarbonce po pierwszym dniu, po drugim dniu i tak dalej, aż do dnia n.'],
            input_format: ['W pierwszym wierszu liczba dni n.', 'W drugim wierszu n liczb: ile monet wpadło w kolejnych dniach.'],
            output_format: ['Jeden wiersz z n liczbami oddzielonymi spacjami — stan skarbonki po kolejnych dniach.'],
            constraints: ['1 ≤ n ≤ 1000', '0 ≤ aᵢ ≤ 1000'],
            examples: [{ input: '5\n3 1 4 1 5', note: 'Po dniu 1 są 3 monety, po dniu 2: 3 + 1 = 4, po dniu 3: 4 + 4 = 8, po dniu 4: 8 + 1 = 9, po dniu 5: 9 + 5 = 14.' }],
            hint: R`Nie licz za każdym razem wszystkiego od początku. Trzymaj jedną zmienną suma (na początku 0). W pętli: wczytaj x, dodaj go (suma += x) i od razu wypisz sumę oraz spację.`,
            check: P.sprawdzCiag({ maxN: 1000, lo: 0, hi: 1000 }),
            tests: (r) => ['1\n0', '1\n7', '4\n0 0 5 0', `20\n${lin(r.arr(20, 0, 9))}`, `1000\n${lin(r.arr(1000, 0, 1000))}`, `1000\n${lin(Array(1000).fill(1000))}`],
            solve: (inp) => lin(pre(nums(inp).slice(1)).slice(1)),
            cpp: H + R`int main() {
    int n;
    cin >> n;
    int suma = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        suma += x;
        cout << suma << " ";
    }
    return 0;
}`,
        },
        {
            id: 'sp-pierwsze-k', krok: 1, level: 'latwe',
            title: 'Suma pierwszych k',
            short: 'Podano n liczb i jedno k. Ile wynosi suma pierwszych k liczb, czyli suma prefiksu długości k?',
            tags: ['prefiks długości k', 'pętla do k'],
            statement: ['Prefiks długości k to pierwsze k liczb z ciągu. Wczytaj ciąg i wypisz sumę jego prefiksu długości k.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — suma pierwszych k liczb.'],
            constraints: ['1 ≤ k ≤ n ≤ 1000', '−1000 ≤ każda liczba ≤ 1000'],
            examples: [
                { input: '6 4\n2 7 1 8 2 8', note: 'Pierwsze 4 liczby to 2, 7, 1, 8. Ich suma to 18.' },
                { input: '3 1\n-5 10 10', note: 'Prefiks długości 1 to sama pierwsza liczba: −5.' },
            ],
            hint: R`Wczytuj liczby po kolei i dodawaj do sumy tylko te, których numer i (licząc od 1) spełnia i <= k. Możesz też wczytać tylko k liczb i skończyć program.`,
            check: P.sprawdzCiag({ maxN: 1000, lo: -1000, hi: 1000, k: 2, nagl: ([n, k]) => k >= 1 && k <= n }),
            tests: (r) => ['1 1\n0', '5 5\n1 2 3 4 5', '5 2\n-3 -4 100 100 100', `50 17\n${lin(r.arr(50, -20, 20))}`, `1000 999\n${lin(r.arr(1000, -1000, 1000))}`, `1000 500\n${lin(Array(1000).fill(1000))}`],
            solve: (inp) => { const [, k, ...a] = nums(inp); return String(pre(a)[k]); },
            cpp: H + R`int main() {
    int n, k;
    cin >> n >> k;
    int suma = 0;
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        if (i <= k) suma += x;
    }
    cout << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-kiedy-uzbierasz', krok: 1, level: 'latwe',
            title: 'Kiedy uzbierasz?',
            short: 'Rower kosztuje c złotych. Którego dnia oszczędności po raz pierwszy wystarczą na zakup?',
            tags: ['suma na bieżąco', 'pierwszy taki dzień', 'suma ≥ c'],
            statement: ['Zbierasz na rower, który kosztuje c złotych. Przez n dni codziennie odkładasz trochę pieniędzy. Wypisz numer pierwszego dnia, po którym masz co najmniej c złotych. Jeśli po n dniach nadal brakuje pieniędzy, wypisz NIE.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i c.', 'W drugim wierszu n liczb — ile złotych odkładasz w kolejnych dniach.'],
            output_format: ['Numer dnia (licząc od 1) albo słowo NIE.'],
            constraints: ['1 ≤ n ≤ 1000', '1 ≤ c ≤ 10⁶', '0 ≤ każda liczba ≤ 1000'],
            examples: [
                { input: '5 10\n3 4 2 6 1', note: 'Oszczędności po kolejnych dniach: 3, 7, 9, 15, 16. Pierwszy raz co najmniej 10 jest po dniu 4.' },
                { input: '3 100\n20 20 20', note: 'Po trzech dniach jest tylko 60 złotych.' },
            ],
            hint: R`Trzymaj sumę na bieżąco i zmienną dzien = 0, która znaczy „jeszcze się nie udało”. Po dodaniu kolejnej kwoty sprawdź: jeśli suma >= c i dzien jest nadal równy 0, zapisz dzien = i. Na końcu, jeśli dzien to wciąż 0, wypisz NIE.`,
            check: P.sprawdzCiag({ maxN: 1000, lo: 0, hi: 1000, k: 2, nagl: ([, c]) => c >= 1 && c <= 1e6 }),
            tests: (r) => ['1 5\n5', '1 6\n5', '4 3\n0 0 3 9', '3 60\n20 20 20', `100 700\n${lin(r.arr(100, 0, 30))}`, `1000 1000000\n${lin(Array(1000).fill(1000))}`, `1000 999999\n${lin(r.arr(1000, 0, 1000))}`],
            solve: (inp) => { const [, c, ...a] = nums(inp); const i = pre(a).findIndex((x) => x >= c); return i < 0 ? 'NIE' : String(i); },
            cpp: H + R`int main() {
    int n, c;
    cin >> n >> c;
    int suma = 0, dzien = 0;
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        suma += x;
        if (suma >= c && dzien == 0) dzien = i;
    }
    if (dzien == 0) cout << "NIE\n";
    else cout << dzien << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-goscie', krok: 1, level: 'latwe',
            title: 'Goście na przyjęciu',
            short: 'Goście wchodzą i wychodzą. Ilu ich było najwięcej w jednym momencie?',
            tags: ['liczby ujemne', 'największa suma prefiksu', 'max'],
            statement: ['Na początku przyjęcia sala jest pusta. Kamera zapisała n zdarzeń: liczba dodatnia x znaczy, że weszło x osób, a ujemna −x — że wyszło x osób. Wypisz, ile najwięcej osób było w sali w jednym momencie. (Zapis jest poprawny: nigdy nie wychodzi więcej osób, niż jest w środku).'],
            input_format: ['W pierwszym wierszu liczba zdarzeń n.', 'W drugim wierszu n liczb całkowitych.'],
            output_format: ['Jedna liczba — największa liczba osób w sali.'],
            constraints: ['1 ≤ n ≤ 1000', '−1000 ≤ każda liczba ≤ 1000'],
            examples: [{ input: '6\n5 3 -4 2 6 -10', note: 'Liczba osób po kolejnych zdarzeniach: 5, 8, 4, 6, 12, 2. Najwięcej było 12.' }],
            hint: R`Liczba osób w sali po i zdarzeniach to suma pierwszych i liczb. Licz ją na bieżąco, a po każdym dodaniu porównaj z rekordem: rekord = max(rekord, suma).`,
            check: (inp) => { const [n, ...a] = nums(inp); return a.length === n && pre(a).every((x) => x >= 0) && a.every((x) => Math.abs(x) <= 1000) ? null : 'zły zapis'; },
            tests: (r) => {
                const mk = (n, m) => { let s = 0; const a = []; for (let i = 0; i < n; i++) { const x = r.int(-Math.min(s, m), m); a.push(x); s += x; } return `${n}\n${lin(a)}`; };
                return ['1\n0', '1\n9', '4\n1 -1 1 -1', '3\n10 -10 9', mk(30, 10), mk(1000, 20), mk(1000, 1000), `1000\n${lin(Array(1000).fill(1000))}`];
            },
            solve: (inp) => String(Math.max(...pre(nums(inp).slice(1)))),
            cpp: H + R`int main() {
    int n;
    cin >> n;
    int suma = 0, rekord = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        suma += x;
        rekord = max(rekord, suma);
    }
    cout << rekord << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-pytania-o-poczatek', krok: 1, level: 'latwe',
            title: 'Pytania o początek',
            short: 'Tym razem pytań „ile wynosi suma pierwszych k liczb?” jest wiele. Zapamiętaj wszystkie sumy w tablicy.',
            tags: ['tablica sum', 'k = 0 daje 0', 'wiele pytań'],
            statement: ['Wczytaj n liczb, a potem q pytań. W każdym pytaniu podana jest jedna liczba k, a odpowiedzią jest suma pierwszych k liczb. Gdy k = 0, nie bierzemy żadnej liczby, więc suma wynosi 0.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '−1000 ≤ każda liczba ≤ 1000', '0 ≤ k ≤ n'],
            examples: [{ input: '5 4\n3 1 4 1 5\n2\n5\n0\n3', note: 'Pierwsze 2 liczby: 3 + 1 = 4. Pierwsze 5: 14. Zero liczb: 0. Pierwsze 3: 3 + 1 + 4 = 8.' }],
            hint: R`Zanim zaczniesz odpowiadać, przygotuj tablicę P, w której P[k] to suma pierwszych k liczb: P[0] = 0, a dalej P[i] = P[i - 1] + x. Odpowiedź na pytanie to po prostu P[k] — bez żadnej pętli.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: -1000, hi: 1000, k: 1, pyt: ([k], n) => k >= 0 && k <= n }),
            tests: (r) => {
                const mk = (n, q, m) => `${n} ${q}\n${lin(r.arr(n, -m, m))}\n${Array.from({ length: q }, (_, i) => (i === 0 ? 0 : i === 1 ? n : r.int(0, n))).join('\n')}`;
                return ['1 2\n-7\n0\n1', mk(6, 8, 9), mk(100, 50, 100), mk(5000, 2000, 1000), `5000 3\n${lin(Array(5000).fill(1000))}\n5000\n4999\n0`];
            },
            solve: (inp) => { const v = nums(inp); const n = v[0]; const p = pre(v.slice(2, 2 + n)); return v.slice(2 + n).map((k) => p[k]).join('\n'); },
            cpp: NQ + R`    while (q--) {
        int k;
        cin >> k;
        cout << P[k] << "\n";
    }
    return 0;
}`,
        },

        // ------------------------------------------------------------ 2 · budujemy tablicę P
        {
            id: 'sp-tablica-p', krok: 2, level: 'latwe',
            title: 'Tablica P',
            short: 'Zbuduj tablicę sum prefiksowych i wypisz ją całą — razem z zerem na początku.',
            tags: ['P[0] = 0', 'P[i] = P[i − 1] + a[i]'],
            statement: ['Wczytaj n liczb a₁, a₂, …, aₙ i zbuduj tablicę sum prefiksowych: P₀ = 0, a dalej Pᵢ = Pᵢ₋₁ + aᵢ. Wypisz całą tablicę od P₀ do Pₙ.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jeden wiersz z n + 1 liczbami oddzielonymi spacjami: P₀, P₁, …, Pₙ.'],
            constraints: ['1 ≤ n ≤ 2000', '−1000 ≤ każda liczba ≤ 1000'],
            examples: [{ input: '6\n2 -1 3 0 -4 5', note: 'P₀ = 0, potem 0 + 2 = 2, 2 − 1 = 1, 1 + 3 = 4, 4 + 0 = 4, 4 − 4 = 0, 0 + 5 = 5. Zwróć uwagę, że liczb jest o jedną więcej niż na wejściu.' }],
            hint: R`Tablica musi mieć n + 1 pudełek: od P[0] do P[n]. Pętla dla i od 1 do n: wczytaj a[i] i policz P[i] = P[i - 1] + a[i]. Druga pętla wypisuje od i = 0 do i = n włącznie.`,
            check: P.sprawdzCiag({ maxN: 2000, lo: -1000, hi: 1000 }),
            tests: (r) => ['1\n5', '1\n-5', '5\n0 0 0 0 0', '4\n1 1 1 1', `40\n${lin(r.arr(40, -9, 9))}`, `2000\n${lin(r.arr(2000, -1000, 1000))}`, `2000\n${lin(Array(2000).fill(-1000))}`],
            solve: (inp) => lin(pre(nums(inp).slice(1))),
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1), P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cin >> a[i];
        P[i] = P[i - 1] + a[i];
    }
    for (int i = 0; i <= n; i++) cout << P[i] << " ";
    return 0;
}`,
        },
        {
            id: 'sp-odtworz-liczby', krok: 2, level: 'latwe',
            title: 'Odtwórz liczby',
            short: 'Ktoś zgubił ciąg, ale została tablica jego sum prefiksowych. Odzyskaj liczby.',
            tags: ['a[i] = P[i] − P[i − 1]', 'działanie odwrotne'],
            statement: ['Licznik na stacji zapisuje tylko sumy: P₁ to ile osób przeszło pierwszego dnia, P₂ — ile przeszło przez pierwsze dwa dni razem, P₃ — przez pierwsze trzy dni, i tak dalej. Wypisz, ile osób przeszło każdego dnia z osobna.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb: P₁, P₂, …, Pₙ (P₀ = 0 nie jest podane).'],
            output_format: ['Jeden wiersz z n liczbami — ile osób przeszło w kolejnych dniach.'],
            constraints: ['1 ≤ n ≤ 2000', '0 ≤ P₁ ≤ P₂ ≤ … ≤ Pₙ ≤ 10⁹'],
            examples: [{ input: '5\n4 4 9 15 16', note: 'Dzień 1: 4 − 0 = 4, dzień 2: 4 − 4 = 0, dzień 3: 9 − 4 = 5, dzień 4: 15 − 9 = 6, dzień 5: 16 − 15 = 1.' }],
            hint: R`Suma do dnia i różni się od sumy do dnia i − 1 dokładnie o dzień i. Dlatego a[i] = P[i] - P[i - 1]. Dla i = 1 potrzebujesz P[0], a ono jest równe 0. Wystarczy pamiętać poprzednią sumę w jednej zmiennej.`,
            check: (inp) => { const [n, ...p] = nums(inp); return n >= 1 && n <= 2000 && p.length === n && p.every((x, i) => x >= (i ? p[i - 1] : 0) && x <= 1e9) ? null : 'nie rośnie'; },
            tests: (r) => {
                const mk = (n, m) => `${n}\n${lin(pre(r.arr(n, 0, m)).slice(1))}`;
                return ['1\n0', '1\n1000000000', '4\n5 5 5 5', mk(20, 10), mk(2000, 3), mk(2000, 500000)];
            },
            solve: (inp) => { const [, ...p] = nums(inp); return lin(p.map((x, i) => x - (i ? p[i - 1] : 0))); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    long long poprzednia = 0;
    for (int i = 1; i <= n; i++) {
        long long p;
        cin >> p;
        cout << p - poprzednia << " ";
        poprzednia = p;
    }
    return 0;
}`,
        },
        {
            id: 'sp-ile-zostalo', krok: 2, level: 'latwe',
            title: 'Ile jeszcze zostało?',
            short: 'Rajd ma n etapów. Po każdym etapie wypisz, ile metrów zostało do mety.',
            tags: ['P[n] − P[i]', 'suma końcówki (sufiks)', 'long long'],
            statement: ['Trasa rajdu składa się z n etapów, i-ty etap ma aᵢ metrów. Po każdym etapie kierowca chce wiedzieć, ile metrów zostało do mety. Wypisz te liczby po kolei — po etapie 1, po etapie 2, …, po etapie n.'],
            input_format: ['W pierwszym wierszu liczba etapów n.', 'W drugim wierszu n liczb — długości etapów.'],
            output_format: ['Jeden wiersz z n liczbami oddzielonymi spacjami.'],
            constraints: ['1 ≤ n ≤ 1500', '1 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '4\n10 20 5 15', note: 'Cała trasa ma 50 metrów. Po etapie 1 zostaje 50 − 10 = 40, po etapie 2: 50 − 30 = 20, po etapie 3: 50 − 35 = 15, a po ostatnim 0.' }],
            hint: R`P[i] mówi, ile już przejechano, a P[n] — jak długa jest cała trasa. Zostało P[n] - P[i]. Najpierw musisz policzyć całą tablicę P, a dopiero potem wypisywać. Uwaga na typ: 1500 etapów po miliard metrów nie zmieści się w int, użyj long long.`,
            check: P.sprawdzCiag({ maxN: 1500, lo: 1, hi: 1e9 }),
            tests: (r) => ['1\n7', '3\n1000000000 1000000000 1000000000', `30\n${lin(r.arr(30, 1, 100))}`, `1500\n${lin(r.arr(1500, 1, 1e9))}`, `1500\n${lin(Array(1500).fill(1e9))}`],
            solve: (inp) => { const p = pre(nums(inp).slice(1)); const all = p[p.length - 1]; return lin(p.slice(1).map((x) => all - x)); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    for (int i = 1; i <= n; i++) cout << P[n] - P[i] << " ";
    return 0;
}`,
        },
        {
            id: 'sp-pasek-postepu', krok: 2, level: 'latwe',
            title: 'Pasek postępu',
            short: 'Komputer pobiera n plików. Jaki procent wszystkich danych jest pobrany po każdym pliku?',
            tags: ['P[i] · 100 / P[n]', 'dzielenie całkowite', 'long long'],
            statement: ['Komputer pobiera po kolei n plików, i-ty ma aᵢ bajtów. Po pobraniu każdego pliku pasek postępu pokazuje, jaki procent wszystkich bajtów już jest na dysku — zaokrąglony w dół do liczby całkowitej. Wypisz wszystkie wskazania paska.'],
            input_format: ['W pierwszym wierszu liczba plików n.', 'W drugim wierszu n liczb — rozmiary plików w bajtach.'],
            output_format: ['Jeden wiersz z n liczbami — procent po kolejnych plikach.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '4\n10 20 50 70', note: 'Razem jest 150 bajtów. Po pierwszym pliku 10 · 100 / 150 = 6 (bo 6,66… w dół), po drugim 30 · 100 / 150 = 20, po trzecim 80 · 100 / 150 = 53, po czwartym 100.' }],
            hint: R`Potrzebujesz całej sumy, zanim wypiszesz pierwszy procent — dlatego zapisz sumy w tablicy P. Procent to P[i] * 100 / P[n]. Najpierw mnożenie, potem dzielenie: P[i] / P[n] * 100 dałoby prawie zawsze 0. I koniecznie long long.`,
            check: P.sprawdzCiag({ maxN: 5000, lo: 1, hi: 1e9 }),
            tests: (r) => ['1\n1', '3\n1 1 1', '2\n1 1000000000', `40\n${lin(r.arr(40, 1, 50))}`, `5000\n${lin(r.arr(5000, 1, 1e9))}`, `5000\n${lin(Array(5000).fill(1e9))}`],
            solve: (inp) => { const p = pre(nums(inp).slice(1)); const all = p[p.length - 1]; return lin(p.slice(1).map((x) => Math.floor((x * 100 - ((x * 100) % all)) / all))); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    for (int i = 1; i <= n; i++) cout << P[i] * 100 / P[n] << " ";
    return 0;
}`,
        },
        {
            id: 'sp-suma-sum', krok: 2, level: 'srednie',
            title: 'Punkty za wytrwałość',
            short: 'Aplikacja po każdym dniu dolicza tyle punktów, ile kilometrów przeszedłeś od początku. Ile punktów uzbierasz?',
            tags: ['suma prefiksów', 'P[1] + … + P[n]', 'long long'],
            statement: ['Aplikacja sportowa liczy punkty w nietypowy sposób. Po każdym dniu dodaje do Twojego konta tyle punktów, ile kilometrów przeszedłeś łącznie od pierwszego dnia. Znasz liczbę kilometrów z każdego z n dni. Wypisz, ile punktów będzie na koncie na końcu.'],
            input_format: ['W pierwszym wierszu liczba dni n.', 'W drugim wierszu n liczb — kilometry z kolejnych dni.'],
            output_format: ['Jedna liczba — wszystkie punkty.'],
            constraints: ['1 ≤ n ≤ 10 000', '0 ≤ każda liczba ≤ 1000'],
            examples: [{ input: '4\n2 3 1 4', note: 'Kilometry od początku: 2, 5, 6, 10. Punkty: 2 + 5 + 6 + 10 = 23.' }],
            hint: R`Po dniu i dostajesz P[i] punktów, więc wynik to P[1] + P[2] + … + P[n]. Wystarczą dwie zmienne: suma (kilometry od początku) i punkty (do których co obrót dodajesz sumę). Wynik może sięgać 5 · 10¹⁰ — long long.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1000 }),
            tests: (r) => ['1\n0', '1\n1000', '5\n1 0 0 0 0', `50\n${lin(r.arr(50, 0, 10))}`, `10000\n${lin(r.arr(10000, 0, 1000))}`, `10000\n${lin(Array(10000).fill(1000))}`],
            solve: (inp) => String(pre(nums(inp).slice(1)).reduce((a, b) => a + b, 0)),
            cpp: H + R`int main() {
    int n;
    cin >> n;
    long long suma = 0, punkty = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        suma += x;
        punkty += suma;
    }
    cout << punkty << "\n";
    return 0;
}`,
        },

        // ------------------------------------------------------------ 3 · suma od l do r
        {
            id: 'sp-od-l-do-r', krok: 3, level: 'latwe',
            title: 'Suma od l do r',
            short: 'Pierwsze użycie wzoru P[r] − P[l − 1]: jeden ciąg i kilka pytań o sumę środkowego kawałka.',
            tags: ['P[r] − P[l − 1]', 'numeracja od 1'],
            statement: ['Wczytaj n liczb i q pytań. W każdym pytaniu są dwie liczby l i r, a odpowiedzią jest suma liczb od l-tej do r-tej włącznie. Liczby numerujemy od 1.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — sumy z kolejnych pytań.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 1500', '−10⁹ ≤ każda liczba ≤ 10⁹', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '6 3\n3 1 4 1 5 9\n2 4\n1 6\n5 5', note: 'Od 2 do 4: 1 + 4 + 1 = 6. Od 1 do 6: wszystko, czyli 23. Od 5 do 5: jedna liczba, 5.' }],
            hint: R`Zbuduj P (P[0] = 0, P[i] = P[i - 1] + a[i]) jako vector<long long>. Odpowiedź to P[r] - P[l - 1]: od sumy wszystkiego do r odejmujesz to, co stoi przed l.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 1500, lo: -1e9, hi: 1e9 }),
            tests: (r) => ['1 1\n-4\n1 1', P.zPytaniami(r, r.arr(8, -9, 9), 15), P.zPytaniami(r, r.arr(200, -100, 100), 200), P.zPytaniami(r, r.arr(5000, -1e9, 1e9), 1500), P.zPytaniami(r, Array(5000).fill(1e9), 1500)],
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) o.push(p[v[3 + n + 2 * j]] - p[v[2 + n + 2 * j] - 1]); return o.join('\n'); },
            cpp: NQ + R`    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << P[r] - P[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-przystanki', krok: 3, level: 'latwe',
            title: 'Od przystanku do przystanku',
            short: 'Znasz czasy przejazdu między sąsiednimi przystankami. Ile trwa jazda z A do B? Uważaj, czy tu też jest „minus jeden”.',
            tags: ['P[b] − P[a]', 'przystanki i odcinki', 'płot i słupki'],
            statement: ['Na linii autobusowej są przystanki o numerach 0, 1, 2, …, n. Przejazd z przystanku i − 1 do przystanku i trwa tᵢ minut. Odpowiedz na q pytań: ile minut trwa jazda z przystanku a do przystanku b? (Postoje pomijamy).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb: t₁, t₂, …, tₙ.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['q wierszy — czasy w minutach.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '1 ≤ tᵢ ≤ 1000', '0 ≤ a < b ≤ n'],
            examples: [{ input: '5 3\n4 2 7 3 5\n0 2\n1 4\n4 5', note: 'Z 0 do 2: odcinki t₁ i t₂, czyli 4 + 2 = 6. Z 1 do 4: t₂ + t₃ + t₄ = 2 + 7 + 3 = 12. Z 4 do 5: tylko t₅ = 5.' }],
            hint: R`P[i] to czas dojazdu z przystanku 0 na przystanek i. Jazda z a do b to P[b] - P[a] — tym razem bez „minus jeden”, bo pierwszy potrzebny odcinek to t[a + 1]. Narysuj sobie przystanki i odcinki między nimi.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: 1, hi: 1000, pyt: ([a, b], n) => a >= 0 && a < b && b <= n }),
            tests: (r) => {
                const mk = (n, q, m) => `${n} ${q}\n${lin(r.arr(n, 1, m))}\n${Array.from({ length: q }, (_, i) => { if (i === 0) return `0 ${n}`; const a = r.int(0, n - 1); return `${a} ${r.int(a + 1, n)}`; }).join('\n')}`;
                return ['1 1\n9\n0 1', mk(6, 10, 9), mk(300, 200, 60), mk(5000, 2000, 1000)];
            },
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) o.push(p[v[3 + n + 2 * j]] - p[v[2 + n + 2 * j]]); return o.join('\n'); },
            cpp: NQ + R`    while (q--) {
        int a, b;
        cin >> a >> b;
        cout << P[b] - P[a] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-bez-kawalka', krok: 3, level: 'latwe',
            title: 'Zamknięty odcinek',
            short: 'Fragment szlaku od l do r jest zamknięty. Ile metrów szlaku zostało otwartych?',
            tags: ['całość minus kawałek', 'P[n] − (P[r] − P[l − 1])'],
            statement: ['Szlak składa się z n odcinków, i-ty ma aᵢ metrów. Każdego roku na czas remontu zamyka się odcinki od l do r włącznie, a pozostałe są otwarte. Dla każdego z q planów remontu wypisz, ile metrów szlaku pozostanie otwartych.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — długości odcinków.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — liczba otwartych metrów w kolejnych planach.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 1500', '1 ≤ aᵢ ≤ 10⁹', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '5 2\n10 20 30 40 50\n2 3\n1 5', note: 'Bez odcinków 2 i 3 zostaje 10 + 40 + 50 = 100. W drugim planie zamknięte jest wszystko, więc 0.' }],
            hint: R`Zamknięte metry to P[r] - P[l - 1]. Otwarte to cała długość P[n] minus zamknięte. Można też dodać dwa kawałki: P[l - 1] (przed remontem) i P[n] - P[r] (za remontem) — wyjdzie to samo.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 1500, lo: 1, hi: 1e9 }),
            tests: (r) => ['1 1\n5\n1 1', P.zPytaniami(r, r.arr(7, 1, 9), 12), P.zPytaniami(r, r.arr(5000, 1, 1e9), 1500), P.zPytaniami(r, Array(5000).fill(1e9), 1500)],
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) o.push(p[n] - p[v[3 + n + 2 * j]] + p[v[2 + n + 2 * j] - 1]); return o.join('\n'); },
            cpp: NQ + R`    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << P[l - 1] + (P[n] - P[r]) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-wokol', krok: 3, level: 'srednie',
            title: 'Zasięg głośnika',
            short: 'Głośnik stoi przy domu i, a słychać go w k domach w każdą stronę. Ilu mieszkańców go słyszy?',
            tags: ['max(1, i − k)', 'min(n, i + k)', 'przycinanie do tablicy'],
            statement: ['Przy ulicy stoi n domów, w i-tym mieszka aᵢ osób. Głośnik ustawiony przy domu i słychać w tym domu oraz w k najbliższych domach po lewej i k najbliższych po prawej (o ile tyle ich jest — ulica gdzieś się kończy). Dla każdego z q ustawień wypisz, ile osób usłyszy głośnik.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — liczby mieszkańców.', 'W każdym z następnych q wierszy dwie liczby: i oraz k.'],
            output_format: ['q wierszy — liczba osób słyszących głośnik.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '0 ≤ aᵢ ≤ 1000', '1 ≤ i ≤ n', '0 ≤ k ≤ 10⁹'],
            examples: [{ input: '6 4\n2 5 1 4 3 7\n3 1\n1 2\n5 0\n4 100', note: 'Dom 3 i k = 1: domy 2–4, czyli 5 + 1 + 4 = 10. Dom 1 i k = 2: na lewo nic nie ma, więc domy 1–3: 8. Dom 5 i k = 0: tylko 3 osoby. Dom 4 i k = 100: cała ulica, 22 osoby.' }],
            hint: R`Głośnik słychać od domu l = max(1, i - k) do domu r = min(n, i + k). Bez max i min program sięgałby poza tablicę. Potem zwykłe P[r] - P[l - 1]. (i + k ≤ 10⁹ + 5000, mieści się w int).`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: 0, hi: 1000, pyt: ([i, k], n) => i >= 1 && i <= n && k >= 0 && k <= 1e9 }),
            tests: (r) => {
                const mk = (n, q, maxk) => `${n} ${q}\n${lin(r.arr(n, 0, 1000))}\n${Array.from({ length: q }, (_, j) => (j === 0 ? `1 1000000000` : j === 1 ? `${n} 0` : `${r.int(1, n)} ${r.int(0, maxk)}`)).join('\n')}`;
                return ['1 2\n5\n1 0\n1 1000000000', mk(10, 20, 6), mk(500, 300, 100), mk(5000, 2000, 3000)];
            },
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) { const i = v[2 + n + 2 * j], k = v[3 + n + 2 * j]; o.push(p[Math.min(n, i + k)] - p[Math.max(1, i - k) - 1]); } return o.join('\n'); },
            cpp: NQ + R`    while (q--) {
        int i, k;
        cin >> i >> k;
        int l = max(1, i - k), r = min(n, i + k);
        cout << P[r] - P[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'sp-dwa-kawalki', krok: 3, level: 'srednie',
            title: 'Która drużyna lepsza?',
            short: 'Drużyna A to zawodnicy od a do b, drużyna B — od c do d. Która zdobyła więcej punktów?',
            tags: ['dwie sumy przedziałów', 'porównanie', 'REMIS'],
            statement: ['Zawodnicy stoją w rzędzie i mają numery od 1 do n; zawodnik i zdobył aᵢ punktów (punkty karne są ujemne). W każdym z q porównań drużynę A tworzą zawodnicy od a do b, a drużynę B — zawodnicy od c do d. Kto ma więcej punktów? Ten sam zawodnik może wystąpić w obu drużynach.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — punkty zawodników.', 'W każdym z następnych q wierszy cztery liczby: a, b, c, d.'],
            output_format: ['q wierszy — w każdym litera A, litera B albo słowo REMIS.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '−10⁹ ≤ aᵢ ≤ 10⁹', '1 ≤ a ≤ b ≤ n', '1 ≤ c ≤ d ≤ n'],
            examples: [{ input: '6 3\n4 -1 3 6 2 5\n1 3 4 4\n5 6 1 2\n1 2 3 3', note: 'Pierwsze porównanie: 4 − 1 + 3 = 6 oraz 6 — remis. Drugie: 2 + 5 = 7 oraz 4 − 1 = 3 — wygrywa A. Trzecie: 3 oraz 3 — remis.' }],
            hint: R`Policz dwie liczby: sA = P[b] - P[a - 1] i sB = P[d] - P[c - 1], a potem porównaj je trzema warunkami (if, else if, else). Obie w long long.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: -1e9, hi: 1e9, k: 4, pyt: ([a, b, c, d], n) => a >= 1 && a <= b && b <= n && c >= 1 && c <= d && d <= n }),
            tests: (r) => {
                const mk = (n, q, m) => `${n} ${q}\n${lin(r.arr(n, -m, m))}\n${Array.from({ length: q }, () => { const x = P.prz(r, n); return `${x.join(' ')} ${(r.int(0, 9) ? P.prz(r, n) : x).join(' ')}`; }).join('\n')}`;
                return ['1 1\n0\n1 1 1 1', mk(8, 20, 2), mk(300, 300, 1), mk(5000, 2000, 1e9)];
            },
            solve: (inp) => { const v = nums(inp); const n = v[0], q = v[1]; const p = pre(v.slice(2, 2 + n)); const o = []; for (let j = 0; j < q; j++) { const [a, b, c, d] = v.slice(2 + n + 4 * j, 6 + n + 4 * j); const x = p[b] - p[a - 1], y = p[d] - p[c - 1]; o.push(x > y ? 'A' : y > x ? 'B' : 'REMIS'); } return o.join('\n'); },
            cpp: NQ + R`    while (q--) {
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        long long sA = P[b] - P[a - 1], sB = P[d] - P[c - 1];
        if (sA > sB) cout << "A\n";
        else if (sB > sA) cout << "B\n";
        else cout << "REMIS\n";
    }
    return 0;
}`,
        },
    ];
};
