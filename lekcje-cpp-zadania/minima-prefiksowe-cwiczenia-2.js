// Minima i maksima prefiksowe — ćwiczenia do części 4–6 (dwie strony naraz, para i < j, rozbijanie wyrażeń).
const P = require('./minima-prefiksowe-pomoc');
const R = String.raw;
const { lin, pmax, pmin, smax, smin, A1, KON, H } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    return [
        // ------------------------------------------------------------ 4 · dwie strony naraz
        {
            id: 'pm-pomiar-do-kosza', krok: 4, level: 'srednie',
            title: 'Jeden pomiar do kosza',
            short: 'Wyrzuć jeden pomiar tak, żeby pozostałe różniły się od siebie jak najmniej.',
            tags: ['max(pm[i − 1], sm[i + 1])', 'min(pn[i − 1], sn[i + 1])'],
            statement: ['Uczeń zmierzył n razy długość stołu. Nauczyciel pozwala skreślić dokładnie jeden pomiar. Rozstęp to różnica między największym a najmniejszym z pozostałych pomiarów. Który pomiar skreślić, żeby rozstęp był jak najmniejszy? Jeśli jest kilka dobrych, wybierz ten o najmniejszym numerze.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — pomiary w milimetrach.'],
            output_format: ['Dwie liczby: numer skreślonego pomiaru i rozstęp pozostałych.'],
            constraints: ['2 ≤ n ≤ 5000', '0 ≤ każdy pomiar ≤ 10⁶'],
            examples: [{ input: '5\n804 799 950 802 801', note: 'Bez pomiaru 950 zostają 804, 799, 802, 801, a ich rozstęp to 804 − 799 = 5.' }, { input: '3\n10 20 30', note: 'Skreślenie 10 daje rozstęp 10, skreślenie 30 też. Wybieramy mniejszy numer.' }],
            hint: R`Policz cztery tablice: pm i pn od lewej, sm i sn od prawej. Po skreśleniu pomiaru i największy z pozostałych to max(pm[i - 1], sm[i + 1]), a najmniejszy to min(pn[i - 1], sn[i + 1]). Na brzegach postaw wartownika: pm[0] = sm[n + 1] = -INF oraz pn[0] = sn[n + 1] = INF, gdzie INF to na przykład 2 miliardy w long long.`,
            check: P.sprawdzCiag({ maxN: 5000, lo: 0, hi: 1e6, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n1 9', '3\n5 5 5', '4\n0 100 100 100', '5\n1 2 3 4 5', `6\n9 9 1 1 9 1`, `50\n${lin(r.arr(50, 0, 60))}`, `5000\n${lin(r.arr(5000, 0, 1000000))}`, `5000\n${lin(r.arr(2499, 500000, 510000).concat([1000000], r.arr(2500, 500000, 510000)))}`, `5000\n${lin(r.arr(4999, 500, 600).concat([0]))}`],
            solve: (inp) => { const a = nums(inp).slice(1); const s = a.slice().sort((x, y) => x - y), n = a.length; const mi = s[0], ma = s[n - 1]; let b = Infinity, g = 0; a.forEach((x, i) => { const lo = x === mi ? s[1] : mi, hi = x === ma ? s[n - 2] : ma; if (hi - lo < b) { b = hi - lo; g = i + 1; } }); return `${g} ${b}`; },
            cpp: A1 + R`    const long long INF = 2000000000;
    vector<long long> pm(n + 2, -INF), pn(n + 2, INF), sm(n + 2, -INF), sn(n + 2, INF);
    for (int i = 1; i <= n; i++) {
        pm[i] = max(pm[i - 1], a[i]);
        pn[i] = min(pn[i - 1], a[i]);
    }
    for (int i = n; i >= 1; i--) {
        sm[i] = max(sm[i + 1], a[i]);
        sn[i] = min(sn[i + 1], a[i]);
    }
    long long naj = INF;
    int ktory = 0;
    for (int i = 1; i <= n; i++) {
        long long rozstep = max(pm[i - 1], sm[i + 1]) - min(pn[i - 1], sn[i + 1]);
        if (rozstep < naj) {
            naj = rozstep;
            ktory = i;
        }
    }
    cout << ktory << " " << naj << "\n";
` + KON,
        },
        {
            id: 'pm-granica-wzrostu', krok: 4, level: 'latwe',
            title: 'Gdzie postawić kreskę?',
            short: 'Kreska ma oddzielić samych niższych od samych wyższych. W ilu miejscach można ją narysować?',
            tags: ['pm[i] < sn[i + 1]', 'cięcie po i'],
            statement: ['Dzieci stoją w rzędzie, i-te ma wzrost aᵢ. Nauczycielka chce narysować kreskę między dwoma sąsiednimi dziećmi tak, żeby każde dziecko na lewo od kreski było ściśle niższe od każdego dziecka na prawo. Wypisz, w ilu miejscach może to zrobić.'],
            input_format: ['W pierwszym wierszu liczba dzieci n.', 'W drugim wierszu n liczb — wzrosty w centymetrach.'],
            output_format: ['Jedna liczba — liczba dobrych miejsc.'],
            constraints: ['2 ≤ n ≤ 10 000', '1 ≤ wzrost ≤ 10⁵'],
            examples: [{ input: '7\n110 105 120 118 119 140 150', note: 'Dobre są trzy miejsca: po drugim dziecku (110 < 118), po piątym (120 < 140) i po szóstym (140 < 150).' }],
            hint: R`„Każde z lewej niższe od każdego z prawej” znaczy: NAJWYŻSZE z lewej jest niższe od NAJNIŻSZEGO z prawej. Dla kreski po dziecku i to warunek pm[i] < sn[i + 1]. Sprawdź wszystkie i od 1 do n - 1.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e5, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n1 2', '2\n2 1', '2\n5 5', '5\n1 2 3 4 5', '6\n1 2 2 3 3 4', `40\n${lin(P.trend(r, 40, 5, 12, 1))}`, `10000\n${lin(P.trend(r, 10000, 9, 40, 1))}`, `10000\n${lin(r.arr(10000, 1, 100000))}`, `10000\n${lin(P.trend(r, 10000, 9, 5, 1))}`],
            solve: (inp) => { const a = nums(inp).slice(1), m = pmax(a), d = smin(a); let k = 0; for (let i = 0; i + 1 < a.length; i++) if (m[i] < d[i + 1]) k++; return String(k); },
            cpp: A1 + R`    vector<long long> sn(n + 2);
    sn[n] = a[n];
    for (int i = n - 1; i >= 1; i--) sn[i] = min(sn[i + 1], a[i]);
    long long pm = a[1];
    int ile = 0;
    for (int i = 1; i < n; i++) {
        pm = max(pm, a[i]);
        if (pm < sn[i + 1]) ile++;
    }
    cout << ile << "\n";
` + KON,
        },
        {
            id: 'pm-na-swoim-miejscu', krok: 4, level: 'latwe',
            title: 'Stoi na swoim miejscu',
            short: 'Po lewej sami mniejsi, po prawej sami więksi. Które karty nie ruszą się przy sortowaniu?',
            tags: ['pm[i − 1] < a[i] < sn[i + 1]', 'wartownik na brzegach'],
            statement: ['Na stole leży n kart z liczbami. Karta stoi na swoim miejscu, gdy wszystkie karty na lewo od niej mają ściśle mniejsze liczby, a wszystkie na prawo — ściśle większe. (Dla pierwszej karty lewa strona jest pusta, dla ostatniej — prawa.) Wypisz, ile jest takich kart, a potem ich numery.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb na kartach.'],
            output_format: ['W pierwszym wierszu liczba takich kart.', 'W drugim wierszu ich numery, rosnąco. Jeśli nie ma żadnej, drugiego wiersza nie wypisuj.'],
            constraints: ['1 ≤ n ≤ 5000', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '7\n3 1 4 9 6 5 12', note: 'Karta 3 (liczba 4): z lewej 3 i 1, z prawej 9, 6, 5, 12. Karta 7 (liczba 12) też pasuje. Pozostałe nie.' }, { input: '3\n3 2 1', note: 'Żadna karta nie stoi na swoim miejscu.' }],
            hint: R`Karta i pasuje, gdy pm[i - 1] < a[i] i a[i] < sn[i + 1]. Liczby mogą być ujemne, więc wartownicy to pm[0] = -INF i sn[n + 1] = INF (np. INF = 2 000 000 000). Z zerem jako wartownikiem ujemna pierwsza karta dostałaby zły wynik.`,
            check: P.sprawdzCiag({ maxN: 5000, lo: -1e6, hi: 1e6 }),
            tests: (r) => ['1\n-5', '4\n1 2 3 4', '4\n-4 -3 -2 -1', '4\n2 2 2 2', `40\n${lin(P.trend(r, 40, 6, 12, -100))}`, `5000\n${lin(P.trend(r, 5000, 100, 350, -300000))}`, `5000\n${lin(r.arr(5000, -1000000, 1000000))}`, `5000\n${lin(P.trend(r, 5000, 100, 60, -500000))}`],
            solve: (inp) => { const a = nums(inp).slice(1), m = pmax(a), d = smin(a), n = a.length; const g = a.map((x, i) => i).filter((i) => (i === 0 || m[i - 1] < a[i]) && (i === n - 1 || a[i] < d[i + 1])).map((i) => i + 1); return g.length + (g.length ? '\n' + lin(g) : ''); },
            cpp: A1 + R`    const long long INF = 2000000000;
    vector<long long> pm(n + 2, -INF), sn(n + 2, INF);
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sn[i] = min(sn[i + 1], a[i]);
    vector<int> dobre;
    for (int i = 1; i <= n; i++) {
        if (pm[i - 1] < a[i] && a[i] < sn[i + 1]) dobre.push_back(i);
    }
    cout << dobre.size() << "\n";
    for (int x : dobre) cout << x << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-wybitna-gora', krok: 4, level: 'srednie',
            title: 'Dolina, szczyt, dolina',
            short: 'Zejdź z tyłu góry jak najniżej, wejdź na szczyt i zejdź jak najniżej z drugiej strony. Ile metrów?',
            tags: ['ustal środek', 'a[j] − pn[j − 1] + a[j] − sn[j + 1]'],
            statement: ['Szlak ma n punktów o wysokościach a₁, …, aₙ. Wybierz trzy różne punkty i < j < k. Atrakcyjność wycieczki to (aⱼ − aᵢ) + (aⱼ − aₖ), czyli ile wchodzisz na punkt j i ile z niego schodzisz. Wypisz największą możliwą atrakcyjność. Uwaga: może wyjść ujemna!'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wysokości.'],
            output_format: ['Jedna liczba — największa atrakcyjność.'],
            constraints: ['3 ≤ n ≤ 10 000', '0 ≤ każda wysokość ≤ 10⁵'],
            examples: [{ input: '7\n50 20 60 90 40 70 30', note: 'Najlepiej i = 2 (20), j = 4 (90), k = 7 (30): (90 − 20) + (90 − 30) = 130.' }, { input: '3\n9 1 5', note: 'Jest tylko jedna możliwość: (1 − 9) + (1 − 5) = −12.' }],
            hint: R`Trójek jest bardzo dużo, ale gdy ustalisz środek j, reszta wybiera się sama: z lewej bierzesz najniższy punkt, pn[j - 1], z prawej też najniższy, sn[j + 1]. Dla każdego j od 2 do n - 1 policz 2 * a[j] - pn[j - 1] - sn[j + 1] i weź największy wynik. Rekord zacznij od bardzo małej liczby, nie od zera.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e5, nagl: ([n]) => n >= 3 }),
            tests: (r) => ['3\n1 9 1', '3\n0 0 0', '5\n5 4 3 2 1', '5\n1 2 3 4 5', '5\n9 1 1 1 9', `40\n${lin(r.arr(40, 0, 30))}`, `10000\n${lin(r.arr(10000, 0, 100000))}`, `10000\n${lin(P.trend(r, 10000, 9, 2000).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1), l = pmin(a), p = smin(a); let b = -Infinity; for (let j = 1; j + 1 < a.length; j++) b = Math.max(b, 2 * a[j] - l[j - 1] - p[j + 1]); return String(b); },
            cpp: A1 + R`    vector<long long> pn(n + 2), sn(n + 2);
    pn[1] = a[1];
    for (int i = 2; i <= n; i++) pn[i] = min(pn[i - 1], a[i]);
    sn[n] = a[n];
    for (int i = n - 1; i >= 1; i--) sn[i] = min(sn[i + 1], a[i]);
    long long naj = -1000000000000LL;
    for (int j = 2; j <= n - 1; j++) {
        naj = max(naj, (a[j] - pn[j - 1]) + (a[j] - sn[j + 1]));
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-gleboka-kaluza', krok: 4, level: 'srednie',
            title: 'Najgłębsza kałuża',
            short: 'Po ulewie woda stoi między słupkami. Gdzie jest najgłębiej?',
            tags: ['poziom wody = min(pm[i], sm[i])', 'głębokość = poziom − a[i]'],
            statement: ['Rząd n słupków ma wysokości a₁, …, aₙ. Spadł wielki deszcz, a woda została wszędzie tam, gdzie nie miała którędy odpłynąć: nad słupkiem i lustro wody sięga niższego z dwóch najwyższych słupków — najwyższego od początku do i oraz najwyższego od i do końca. Wypisz największą głębokość wody i numer słupka, nad którym ona jest (pierwszy taki). Jeśli nigdzie nie ma wody, wypisz SUCHO.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wysokości słupków.'],
            output_format: ['Dwie liczby: głębokość i numer słupka, albo słowo SUCHO.'],
            constraints: ['1 ≤ n ≤ 10 000', '0 ≤ każda wysokość ≤ 10⁵'],
            examples: [{ input: '8\n2 5 1 3 0 4 1 2', note: 'Nad słupkiem 5: z lewej najwyższy ma 5, z prawej 4, więc lustro jest na 4, a głębokość to 4 − 0 = 4. Nad słupkiem 3 jest 4 − 1 = 3.' }, { input: '4\n1 3 3 2', note: 'Każda kropla spływa na którąś stronę.' }],
            hint: R`Zbuduj pm od lewej i sm od prawej (obie razem z samym słupkiem i). Głębokość nad i to min(pm[i], sm[i]) - a[i]; nigdy nie jest ujemna, bo i pm[i], i sm[i] są co najmniej równe a[i]. Szukaj maksimum znakiem >, zaczynając od 0 — jeśli zostanie 0, wypisz SUCHO.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e5 }),
            tests: (r) => ['1\n5', '2\n3 9', '3\n5 0 5', '5\n5 0 3 0 5', '4\n4 3 2 1', `40\n${lin(r.arr(40, 0, 20))}`, `10000\n${lin(r.arr(10000, 0, 100000))}`, `10000\n${lin(P.trend(r, 5000, 18, 3000).concat(P.trend(r, 5000, 18, 3000).reverse()))}`, `9000\n${lin(P.trend(r, 9000, 10, 0))}`],
            solve: (inp) => { const a = nums(inp).slice(1), l = pmax(a), p = smax(a); let b = 0, g = 0; a.forEach((x, i) => { const d = Math.min(l[i], p[i]) - x; if (d > b) { b = d; g = i + 1; } }); return b ? `${b} ${g}` : 'SUCHO'; },
            cpp: A1 + R`    vector<long long> pm(n + 2, 0), sm(n + 2, 0);
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    long long naj = 0;
    int gdzie = 0;
    for (int i = 1; i <= n; i++) {
        long long glebokosc = min(pm[i], sm[i]) - a[i];
        if (glebokosc > naj) {
            naj = glebokosc;
            gdzie = i;
        }
    }
    if (naj == 0) cout << "SUCHO\n";
    else cout << naj << " " << gdzie << "\n";
` + KON,
        },
        // ------------------------------------------------------------ 5 · para i < j
        {
            id: 'pm-zysk-kazdego-dnia', krok: 5, level: 'latwe',
            title: 'Ile zarobisz, sprzedając dziś?',
            short: 'Dla każdego dnia sprzedaży policz najlepszy zysk. Kupić trzeba było wcześniej.',
            tags: ['a[j] − pn[j − 1]', 'najpierw pytaj, potem dopisz'],
            statement: ['Znasz ceny klocków kolekcjonerskich z n kolejnych dni. Dla każdego dnia j od 2 do n odpowiedz: jaki największy zysk możesz mieć, jeśli sprzedasz zestaw właśnie w dniu j, a kupisz go w którymś z wcześniejszych dni? Zysk to cena sprzedaży minus cena kupna. Może być ujemny.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — ceny.'],
            output_format: ['Jeden wiersz z n − 1 liczbami — największy zysk dla dni 2, 3, …, n.'],
            constraints: ['2 ≤ n ≤ 3000', '1 ≤ każda cena ≤ 10⁶'],
            examples: [{ input: '6\n70 40 60 30 90 50', note: 'Dzień 2: 40 − 70 = −30. Dzień 3: 60 − 40 = 20. Dzień 4: 30 − 40 = −10. Dzień 5: 90 − 30 = 60. Dzień 6: 50 − 30 = 20.' }],
            hint: R`Dla dnia j najtańsze wcześniejsze kupno to pn[j - 1]. Wystarczy jedna zmienna: mini = a[1], a potem dla j od 2: NAJPIERW wypisz a[j] - mini, POTEM zrób mini = min(mini, a[j]). W odwrotnej kolejności kupiłbyś i sprzedał tego samego dnia.`,
            check: P.sprawdzCiag({ maxN: 3000, lo: 1, hi: 1e6, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n5 5', '2\n9 1', '5\n1 2 3 4 5', '5\n5 4 3 2 1', `40\n${lin(r.arr(40, 1, 50))}`, `3000\n${lin(r.arr(3000, 1, 1000000))}`, `3000\n${lin(P.trend(r, 3000, 300, 50000, 1).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1); return lin(a.slice(1).map((x, i) => x - P.mini(a.slice(0, i + 1)))); },
            cpp: A1 + R`    long long mini = a[1];
    for (int j = 2; j <= n; j++) {
        cout << a[j] - mini << " ";
        mini = min(mini, a[j]);
    }
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-zakupy-na-zapas', krok: 5, level: 'latwe',
            title: 'Zakupy na zapas',
            short: 'Co dzień potrzeba trochę karmy. Możesz kupić ją wcześniej, kiedy była tańsza.',
            tags: ['minimum prefiksowe cen', 'suma ilość · najniższa cena'],
            statement: ['Schronisko potrzebuje w dniu i dokładnie kᵢ kilogramów karmy. W dniu i kilogram kosztuje cᵢ złotych. Karma się nie psuje, a magazyn jest ogromny, więc karmę na dzień i można kupić tego dnia albo dowolnego wcześniejszego. Ile najmniej złotych trzeba wydać na wszystkie n dni?'],
            input_format: ['W pierwszym wierszu liczba dni n.', 'W każdym z następnych n wierszy dwie liczby: kᵢ i cᵢ.'],
            output_format: ['Jedna liczba — najmniejszy koszt.'],
            constraints: ['1 ≤ n ≤ 5000', '0 ≤ kᵢ ≤ 10⁶', '1 ≤ cᵢ ≤ 10⁶'],
            examples: [{ input: '4\n10 5\n20 3\n5 8\n10 2', note: 'Dzień 1: 10 · 5. Dzień 2: 20 · 3. Karmę na dzień 3 kupujemy dzień wcześniej, po 3: 5 · 3. Dzień 4: 10 · 2. Razem 50 + 60 + 15 + 20 = 145.' }],
            hint: R`Karmę na dzień i opłaca się kupić w najtańszym dniu od 1 do i. Ta cena to minimum prefiksowe. W pętli: mini = min(mini, c), koszt += k * mini. Jeden dzień to nawet 10⁶ · 10⁶ = 10¹², więc wszystko w long long.`,
            check: P.liczby(([n, ...v]) => n >= 1 && n <= 5000 && v.length === 2 * n && v.every((x, i) => (i % 2 ? x >= 1 : x >= 0) && x <= 1e6)),
            tests: (r) => { const f = (k, c) => `${k.length}\n${k.map((x, i) => `${x} ${c[i]}`).join('\n')}`; return ['1\n0 5', '1\n1000000 1000000', f([1, 1, 1], [3, 2, 1]), f([1, 1, 1], [1, 2, 3]), f(r.arr(30, 0, 9), r.arr(30, 1, 20)), f(r.arr(5000, 0, 1000000), P.trend(r, 5000, 100, 300000, 1).reverse()), f(r.arr(5000, 0, 1000000), r.arr(5000, 500000, 1000000)), f(Array(5000).fill(1000000), Array(5000).fill(1000000))]; },
            solve: (inp) => { const [, ...v] = nums(inp); const c = pmin(v.filter((_, i) => i % 2)); return String(v.filter((_, i) => i % 2 === 0).reduce((s, k, i) => s + BigInt(k) * BigInt(c[i]), 0n)); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    long long mini = 1000000000, koszt = 0;
    for (int i = 0; i < n; i++) {
        long long k, c;
        cin >> k >> c;
        mini = min(mini, c);
        koszt += k * mini;
    }
    cout << koszt << "\n";
` + KON,
        },
        {
            id: 'pm-najwiekszy-zjazd', krok: 5, level: 'srednie',
            title: 'Najdłuższy zjazd',
            short: 'Milion punktów trasy. O ile metrów najwięcej można zjechać od jednego punktu do późniejszego?',
            tags: ['maksimum z lewej', 'pm − a[j]', 'generator'],
            statement: ['Trasa narciarska ma n punktów o wysokościach x₁, …, xₙ. ' + P.GEN_OPIS, 'Narciarz wsiada w punkcie i, a zatrzymuje się w punkcie j, gdzie i < j. Po drodze może być też trochę pod górę — liczy się tylko różnica xᵢ − xⱼ. Wypisz największą taką różnicę oraz numery i oraz j. Jeśli jest kilka możliwości, wybierz najmniejsze j, a dla niego najmniejsze i.'],
            input_format: ['Jeden wiersz z pięcioma liczbami: n, s, a, b, m.'],
            output_format: ['Trzy liczby: największa różnica, i oraz j.'],
            constraints: ['2 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '5 9 3 5 11', note: 'Wysokości: 9, 10, 2, 0, 5. Najlepiej z punktu 2 (10) do punktu 4 (0).' }, { input: '6 4 7 2 13', note: 'Wysokości: 4, 4, 4, 4, 4, 4 — wszędzie równo, więc różnica 0, a pierwsza para to 1 i 2.' }],
            hint: R`Dla ustalonego j najlepszy start to najwyższy punkt przed nim. Pamiętaj jego numer: gdzie = 1, a dla j od 2: policz x[gdzie] - x[j], porównaj z rekordem znakiem >, a potem, jeśli x[j] > x[gdzie], ustaw gdzie = j. Rekord zacznij od różnicy dla pary 1, 2 albo od bardzo małej liczby — wynik może być ujemny, gdy trasa tylko rośnie. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9 }),
            tests: (r) => ['2 0 1 5 10', '2 9 1 9 10', '9 0 1 1 10', P.losGen(r, 30, 50), P.losGen(r, 5000, 100000), '1000000 0 1 7 999999937', '1000000 999999930 1 999999900 999999937', '1000000 123456789 69621 11 999999937', '1000000 77 621 9 1000'],
            solve: (inp) => { const { x } = P.czytajGen(toks(inp)); let g = 0, b = -Infinity, w = ''; for (let j = 1; j < x.length; j++) { const d = x[g] - x[j]; if (d > b) { b = d; w = `${d} ${g + 1} ${j + 1}`; } if (x[j] > x[g]) g = j; } return w; },
            cpp: P.GEN + R`    int gdzie = 1, odkad = 0, dokad = 0;
    long long naj = -4000000000LL;
    for (int j = 2; j <= n; j++) {
        if (x[gdzie] - x[j] > naj) {
            naj = x[gdzie] - x[j];
            odkad = gdzie;
            dokad = j;
        }
        if (x[j] > x[gdzie]) gdzie = j;
    }
    cout << naj << " " << odkad << " " << dokad << "\n";
` + KON,
        },
        {
            id: 'pm-ser-dojrzewa', krok: 5, level: 'srednie',
            title: 'Ser musi dojrzeć',
            short: 'Kupujesz ser, ale sprzedać możesz go najwcześniej po k dniach. Jaki największy zysk?',
            tags: ['j − i ≥ k', 'a[j] − pn[j − k]'],
            statement: ['Ceny kręgu sera w n kolejnych dniach to a₁, …, aₙ. Kupujesz jeden krąg w dniu i, a sprzedajesz w dniu j. Ser musi leżeć w piwnicy co najmniej k dni, czyli j − i ≥ k. Umowa z piwnicą jest już podpisana, więc musisz przeprowadzić dokładnie jedną taką transakcję. Wypisz największy możliwy zysk (może być ujemny).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb — ceny.'],
            output_format: ['Jedna liczba — największy zysk.'],
            constraints: ['2 ≤ n ≤ 10 000', '1 ≤ k < n', '1 ≤ każda cena ≤ 10⁵'],
            examples: [{ input: '7 3\n50 20 60 90 40 70 30', note: 'Sprzedaż w dniu 4 (cena 90) pozwala kupić tylko w dniu 1 (50): zysk 40. Sprzedaż w dniu 6 (70) pozwala kupić w dniu 2 (20): zysk 50.' }, { input: '3 2\n9 8 5', note: 'Jedyna możliwość to dni 1 i 3: 5 − 9 = −4.' }],
            hint: R`Gdy sprzedajesz w dniu j, kupić można najpóźniej w dniu j - k. Najtańszy z dni od 1 do j - k to pn[j - k]. Sprawdź każde j od k + 1 do n. Można też bez tablicy: w pętli po j najpierw dopisz cenę z dnia j - k do zmiennej mini, a potem policz a[j] - mini.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e5, k: 2, nagl: ([n, k]) => n >= 2 && k >= 1 && k < n }),
            tests: (r) => ['2 1\n1 9', '2 1\n9 1', '5 4\n1 2 3 4 5', '6 1\n6 5 4 3 2 1', `40 7\n${lin(r.arr(40, 1, 60))}`, `10000 1\n${lin(r.arr(10000, 1, 100000))}`, `10000 5000\n${lin(P.trend(r, 10000, 7, 25000, 1).reverse())}`, `10000 9990\n${lin(r.arr(10000, 1, 100000))}`],
            solve: (inp) => { const [n, k, ...a] = nums(inp); const m = pmin(a); let b = -Infinity; for (let j = k; j < n; j++) b = Math.max(b, a[j] - m[j - k]); return String(b); },
            cpp: H + R`int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> a(n + 1), pn(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    pn[1] = a[1];
    for (int i = 2; i <= n; i++) pn[i] = min(pn[i - 1], a[i]);
    long long naj = -1000000000;
    for (int j = k + 1; j <= n; j++) naj = max(naj, a[j] - pn[j - k]);
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-dwa-starty', krok: 5, level: 'srednie',
            title: 'Dwa starty z odpoczynkiem',
            short: 'Biegacz wybiera dwa zawody, ale między nimi musi odpocząć co najmniej d dni.',
            tags: ['największa suma pary', 'pm[j − d − 1]'],
            statement: ['W każdym z n kolejnych dni są jedne zawody; za start w dniu i biegacz dostaje aᵢ punktów. Biegacz wystartuje dokładnie dwa razy, a między startami musi być co najmniej d pełnych dni odpoczynku. Na przykład dla d = 2 po starcie w dniu 3 następny może być najwcześniej w dniu 6. Wypisz największą możliwą sumę punktów.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i d.', 'W drugim wierszu n liczb — punkty za kolejne zawody.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['2 ≤ n ≤ 10 000', '0 ≤ d ≤ n − 2', '0 ≤ aᵢ ≤ 10⁵'],
            examples: [{ input: '7 2\n10 40 90 80 20 30 50', note: 'Dni 3 i 4 dałyby 170, ale nie ma między nimi odpoczynku. Dni 3 i 7 dają 90 + 50 = 140, a między nimi są trzy dni przerwy.' }],
            hint: R`Ustal drugi start j. Między i a j ma być co najmniej d dni, czyli i ≤ j - d - 1. Najlepszy pierwszy start to pm[j - d - 1]. Sprawdź małym przykładem: d = 0, to i ≤ j - 1, zgadza się. Pętla po j zaczyna się od d + 2.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e5, k: 2, nagl: ([n, d]) => n >= 2 && d >= 0 && d <= n - 2 }),
            tests: (r) => ['2 0\n1 2', '3 1\n5 9 7', '3 0\n5 9 7', '6 4\n1 9 9 9 9 2', `40 5\n${lin(r.arr(40, 0, 50))}`, `10000 0\n${lin(r.arr(10000, 0, 100000))}`, `10000 6000\n${lin(r.arr(10000, 0, 100000))}`, `10000 9998\n${lin(r.arr(10000, 0, 100000))}`],
            solve: (inp) => { const [n, d, ...a] = nums(inp); const m = pmax(a); let b = -Infinity; for (let j = d + 1; j < n; j++) b = Math.max(b, a[j] + m[j - d - 1]); return String(b); },
            cpp: H + R`int main() {
    int n, d;
    cin >> n >> d;
    vector<long long> a(n + 1), pm(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cin >> a[i];
        pm[i] = max(pm[i - 1], a[i]);
    }
    long long naj = 0;
    for (int j = d + 2; j <= n; j++) naj = max(naj, a[j] + pm[j - d - 1]);
    cout << naj << "\n";
` + KON,
        },
        // ------------------------------------------------------------ 6 · rozbij wyrażenie
        {
            id: 'pm-zupa-i-deser', krok: 6, level: 'latwe',
            title: 'Zupa, a potem deser',
            short: 'Idziesz ulicą w jedną stronę: najpierw gdzieś zupa, potem gdzieś deser. Jak zjeść najtaniej?',
            tags: ['dwa ciągi', 'minimum z a do miejsca j', 'i ≤ j'],
            statement: ['Przy ulicy stoi n barów. W i-tym zupa kosztuje aᵢ, a deser bᵢ złotych. Idziesz od baru 1 do baru n i nie zawracasz. Chcesz zjeść jedną zupę, a potem jeden deser — w tym samym barze albo w którymś dalszym. Ile najmniej zapłacisz?'],
            input_format: ['W pierwszym wierszu liczba barów n.', 'W drugim wierszu n liczb — ceny zup.', 'W trzecim wierszu n liczb — ceny deserów.'],
            output_format: ['Jedna liczba — najniższy koszt.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ każda cena ≤ 10⁵'],
            examples: [{ input: '5\n12 9 15 7 20\n3 10 6 11 8', note: 'Najtańszy deser jest w barze 1, ale tam zupa kosztuje 12: razem 15. Zupa w barze 2 (9) i deser w barze 3 (6) też dają 15. Zupa w barze 4 (7) i deser w barze 5 (8) — znowu 15.' }],
            hint: R`Ustal bar z deserem j. Zupę mogłeś zjeść w dowolnym barze od 1 do j, najtaniej za pn[j] (minimum prefiksowe tablicy a, razem z barem j). Odpowiedź to najmniejsza z sum pn[j] + b[j]. Tutaj najpierw poprawiasz minimum, a potem liczysz sumę, bo ten sam bar jest dozwolony.`,
            check: P.liczby(([n, ...v]) => n >= 1 && n <= 5000 && v.length === 2 * n && P.w(v, 1, 1e5)),
            tests: (r) => { const f = (a, b) => `${a.length}\n${lin(a)}\n${lin(b)}`; return ['1\n5\n6', f([9, 1], [1, 9]), f([1, 9], [9, 1]), f([3, 2, 1], [1, 2, 3]), f(r.arr(30, 1, 40), r.arr(30, 1, 40)), f(r.arr(5000, 100, 100000), r.arr(5000, 100, 100000)), f(P.trend(r, 5000, 10, 5000, 1).reverse(), P.trend(r, 5000, 10, 5000, 1))]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const a = v.slice(0, n), b = v.slice(n); const m = pmin(a); return String(P.mini(b.map((x, i) => x + m[i]))); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> a(n + 1), b(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    for (int i = 1; i <= n; i++) cin >> b[i];
    long long mini = a[1], naj = a[1] + b[1];
    for (int j = 1; j <= n; j++) {
        mini = min(mini, a[j]);
        naj = min(naj, mini + b[j]);
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-punkty-widokowe', krok: 6, level: 'srednie',
            title: 'Dwa punkty widokowe',
            short: 'Piękne widoki dodają punkty, a długi spacer między nimi je zabiera. Które dwa wybrać?',
            tags: ['(a[i] + i) + (a[j] − j)', 'maksimum prefiksowe z a[i] + i'],
            statement: ['Wzdłuż drogi jest n punktów widokowych, i-ty ma ocenę aᵢ. Punkty i oraz j leżą |j − i| kilometrów od siebie. Turysta wybiera dwa różne punkty, a jego zadowolenie to suma obu ocen minus odległość między nimi. Wypisz największe możliwe zadowolenie.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — oceny.'],
            output_format: ['Jedna liczba — największe zadowolenie.'],
            constraints: ['2 ≤ n ≤ 10 000', '1 ≤ aᵢ ≤ 10⁵'],
            examples: [{ input: '6\n8 1 5 2 6 7', note: 'Punkty 1 i 3: 8 + 5 − 2 = 11. Punkty 5 i 6: 6 + 7 − 1 = 12. Punkty 1 i 6: 8 + 7 − 5 = 10. Najlepiej 12.' }],
            hint: R`Dla i < j zadowolenie to a[i] + a[j] - (j - i). Otwórz nawias i poprzestawiaj: (a[i] + i) + (a[j] - j). Pierwsza część zależy tylko od i, więc trzymaj największą dotychczasową wartość a[i] + i. Dla każdego j policz ją plus a[j] - j, a dopiero potem dopisz a[j] + j.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e5, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n1 1', '3\n9 1 9', '12\n9 1 1 1 1 1 1 1 1 1 1 9', `40\n${lin(r.arr(40, 1, 40))}`, `10000\n${lin(r.arr(10000, 1, 12000))}`, `10000\n${lin(r.arr(10000, 1, 100000))}`, `10000\n${lin([5000, ...Array(9998).fill(1), 5000])}`],
            solve: (inp) => { const a = nums(inp).slice(1), n = a.length; let b = -Infinity; if (n <= 3000) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) b = Math.max(b, a[i] + a[j] - (j - i)); } else { let m = a[0]; for (let j = 1; j < n; j++) { b = Math.max(b, m + a[j] - j); m = Math.max(m, a[j] + j); } } return String(b); },
            cpp: A1 + R`    long long lewy = a[1] + 1, naj = -1000000000;
    for (int j = 2; j <= n; j++) {
        naj = max(naj, lewy + a[j] - j);
        lewy = max(lewy, a[j] + j);
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-magazyn-za-oplata', krok: 6, level: 'srednie',
            title: 'Magazyn za opłatą',
            short: 'Kup, przetrzymaj w magazynie i sprzedaj. Każda doba kosztuje c złotych.',
            tags: ['a[j] − c · j − (a[i] − c · i)', 'można nic nie robić'],
            statement: ['Cena skrzyni jabłek w dniu i to aᵢ złotych. Możesz kupić jedną skrzynię w dniu i i sprzedać ją w późniejszym dniu j. Magazyn kosztuje c złotych za każdą dobę, czyli razem c · (j − i). Wypisz największy możliwy zysk. Jeśli żadna transakcja się nie opłaca, wypisz 0.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i c.', 'W drugim wierszu n liczb — ceny.'],
            output_format: ['Jedna liczba — największy zysk albo 0.'],
            constraints: ['1 ≤ n ≤ 10 000', '0 ≤ c ≤ 10⁶', '1 ≤ aᵢ ≤ 10⁵'],
            examples: [{ input: '6 5\n40 30 50 45 80 60', note: 'Kupno w dniu 2 za 30, sprzedaż w dniu 5 za 80, trzy doby magazynu: 80 − 30 − 15 = 35.' }, { input: '4 100\n10 20 30 40', note: 'Magazyn jest za drogi, lepiej nic nie robić.' }],
            hint: R`Zysk to a[j] - a[i] - c * (j - i). Zbierz osobno to, co zależy od j, i to, co zależy od i: (a[j] - c * j) - (a[i] - c * i). To zwykłe „kup i sprzedaj” dla nowych cen b[i] = a[i] - c * i. Pamiętaj najmniejsze dotąd b[i]. Liczba c * j dochodzi do 10¹⁰, więc long long. Rekord zaczyna się od 0, bo wolno nic nie robić.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e5, k: 2, nagl: ([, c]) => c >= 0 && c <= 1e6 }),
            tests: (r) => ['1 0\n5', '2 1\n1 2', '2 1\n1 3', '5 0\n5 4 3 2 1', `40 2\n${lin(r.arr(40, 1, 60))}`, `10000 1\n${lin(P.trend(r, 10000, 3, 40000, 1))}`, `10000 1000000\n${lin(r.arr(10000, 1, 100000))}`, `10000 7\n${lin(P.trend(r, 10000, 9, 5000, 1))}`],
            solve: (inp) => { const [n, c, ...a] = nums(inp); let b = 0, m = Infinity; for (let j = 0; j < n; j++) { const v = a[j] - c * j; b = Math.max(b, v - m); m = Math.min(m, v); } return String(b); },
            cpp: H + R`int main() {
    int n;
    long long c;
    cin >> n >> c;
    long long mini = 0, naj = 0;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        long long b = x - c * i;
        if (i > 1) naj = max(naj, b - mini);
        if (i == 1 || b < mini) mini = b;
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-najbardziej-rozne', krok: 6, level: 'srednie',
            title: 'Najbardziej różne domy',
            short: 'Liczy się i różnica wysokości, i odległość na ulicy. Co zrobić z wartością bezwzględną?',
            tags: ['|x| = max(x, −x)', 'dwa przypadki, dwa minima'],
            statement: ['Przy ulicy stoi n domów, i-ty ma wysokość aᵢ. Różność domów i oraz j to |aᵢ − aⱼ| + |i − j|. Wypisz największą różność spośród wszystkich par domów.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wysokości.'],
            output_format: ['Jedna liczba — największa różność.'],
            constraints: ['2 ≤ n ≤ 10 000', '0 ≤ aᵢ ≤ 10⁵'],
            examples: [{ input: '6\n4 9 3 5 5 1', note: 'Domy 2 i 6: |9 − 1| + 4 = 12. Domy 1 i 6 dają tylko 3 + 5 = 8.' }],
            hint: R`Niech i < j, wtedy |i - j| = j - i. Wartość bezwzględna |a[i] - a[j]| to większa z liczb a[j] - a[i] i a[i] - a[j], więc rozpatrz oba przypadki i weź większy wynik. Przypadek 1: (a[j] + j) - (a[i] + i). Przypadek 2: (j - a[j]) - (i - a[i]). W każdym trzymaj osobne minimum części z i.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e5, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n5 5', '2\n0 9', '2\n9 0', '5\n3 3 3 3 3', `40\n${lin(r.arr(40, 0, 30))}`, `10000\n${lin(r.arr(10000, 0, 3000))}`, `10000\n${lin(P.trend(r, 10000, 1, 6000).reverse())}`, `10000\n${lin(r.arr(10000, 0, 100000))}`],
            solve: (inp) => { const a = nums(inp).slice(1), n = a.length; let b = 0; if (n <= 3000) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) b = Math.max(b, Math.abs(a[i] - a[j]) + j - i); return String(b); } const x = a.map((v, i) => v + i), y = a.map((v, i) => i - v); return String(Math.max(P.maks(x) - P.mini(x), P.maks(y) - P.mini(y))); },
            cpp: A1 + R`    long long mini1 = a[1] + 1, mini2 = 1 - a[1], naj = 0;
    for (int j = 2; j <= n; j++) {
        naj = max(naj, (a[j] + j) - mini1);
        naj = max(naj, (j - a[j]) - mini2);
        mini1 = min(mini1, a[j] + j);
        mini2 = min(mini2, j - a[j]);
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-trzy-atrakcje', krok: 6, level: 'srednie',
            title: 'Rano, w południe, wieczorem',
            short: 'Trzy atrakcje w trzech coraz dalszych miastach. Ustal środkową, a reszta wybierze się sama.',
            tags: ['i < j < k', 'pm z lewej, sm z prawej', 'trzy tablice'],
            statement: ['Autokar mija po kolei n miast. Poranna atrakcja w mieście i jest warta aᵢ punktów, południowa bᵢ, a wieczorna cᵢ. Wycieczka zalicza dokładnie jedną poranną, jedną południową i jedną wieczorną — w trzech różnych miastach, w tej kolejności na trasie (i < j < k). Wypisz największą sumę aᵢ + bⱼ + cₖ.'],
            input_format: ['W pierwszym wierszu liczba miast n.', 'W drugim wierszu n liczb a.', 'W trzecim wierszu n liczb b.', 'W czwartym wierszu n liczb c.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['3 ≤ n ≤ 3000', '−10⁶ ≤ każda wartość ≤ 10⁶'],
            examples: [{ input: '5\n3 8 1 9 9\n9 2 6 5 9\n9 9 4 1 7', note: 'Rano miasto 2 (8), w południe miasto 3 (6), wieczorem miasto 5 (7): razem 21. Dziewiątka w mieście 4 byłaby lepsza rano, ale potem brakuje miejsca na dwie kolejne atrakcje.' }],
            hint: R`Dla środkowego miasta j najlepszy poranek to największe a z miast 1…j - 1, a najlepszy wieczór to największe c z miast j + 1…n. Zbuduj pm dla tablicy a i sm dla tablicy c, a potem sprawdź pm[j - 1] + b[j] + sm[j + 1] dla j od 2 do n - 1. Wartości bywają ujemne, więc rekord zacznij od bardzo małej liczby.`,
            check: P.liczby(([n, ...v]) => n >= 3 && n <= 3000 && v.length === 3 * n && P.w(v, -1e6, 1e6)),
            tests: (r) => { const f = (n, lo, hi) => `${n}\n${[0, 1, 2].map(() => lin(r.arr(n, lo, hi))).join('\n')}`; return ['3\n1 9 9\n9 2 9\n9 9 3', '3\n-1 0 0\n0 -2 0\n0 0 -3', f(5, 0, 9), f(40, -20, 20), f(200, -100, -1), f(3000, -1000000, 1000000), f(3000, 0, 100)]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const m = pmax(v.slice(0, n)), b = v.slice(n, 2 * n), s = smax(v.slice(2 * n)); let w = -Infinity; for (let j = 1; j < n - 1; j++) w = Math.max(w, m[j - 1] + b[j] + s[j + 1]); return String(w); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> a(n + 2), b(n + 2), c(n + 2);
    for (int i = 1; i <= n; i++) cin >> a[i];
    for (int i = 1; i <= n; i++) cin >> b[i];
    for (int i = 1; i <= n; i++) cin >> c[i];
    vector<long long> pm(n + 2), sm(n + 2);
    pm[1] = a[1];
    for (int i = 2; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    sm[n] = c[n];
    for (int i = n - 1; i >= 1; i--) sm[i] = max(sm[i + 1], c[i]);
    long long naj = -1000000000000LL;
    for (int j = 2; j <= n - 1; j++) naj = max(naj, pm[j - 1] + b[j] + sm[j + 1]);
    cout << naj << "\n";
` + KON,
        },
    ];
};
