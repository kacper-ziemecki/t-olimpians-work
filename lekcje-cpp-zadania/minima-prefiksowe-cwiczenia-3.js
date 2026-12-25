// Minima i maksima prefiksowe — ćwiczenia do części 7–9 (minimum sum prefiksowych, najlepszy wynik na prefiksie, nie tylko liczby w rzędzie).
const P = require('./minima-prefiksowe-pomoc');
const R = String.raw;
const { lin, pre, pmax, pmin, smax, A1, KON, H } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    // największa (z = 1) albo najmniejsza (z = −1) suma fragmentu: kończącego się w i oraz w całym prefiksie
    const konczySie = (a) => { const w = []; for (const x of a) w.push(x + Math.max(0, w.length ? w[w.length - 1] : 0)); return w; };
    const naPrefiksie = (a) => pmax(konczySie(a));
    const naSufiksie = (a) => naPrefiksie(a.slice().reverse()).reverse();
    const minus = (a) => a.map((x) => -x);
    const nwd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
    return [
        // ------------------------------------------------------------ 7 · minimum sum prefiksowych
        {
            id: 'pm-najlepszy-okres', krok: 7, level: 'srednie',
            title: 'Najlepszy okres sklepu',
            short: 'Zyski i straty dzień po dniu. Wskaż okres, w którym sklep zarobił najwięcej — razem z datami.',
            tags: ['P[r] − min P[l − 1]', 'miejsce minimum'],
            statement: ['Sklep zapisał wynik każdego z n dni: liczba dodatnia to zysk, ujemna to strata. Znajdź okres kolejnych dni (co najmniej jeden dzień) o największej sumie. Wypisz tę sumę oraz numer pierwszego i ostatniego dnia. Jeśli najlepszych okresów jest kilka, wybierz ten, który najwcześniej się kończy, a spośród nich ten, który najwcześniej się zaczyna.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wyniki kolejnych dni.'],
            output_format: ['Trzy liczby: suma, pierwszy dzień i ostatni dzień okresu.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁵ ≤ każda liczba ≤ 10⁵'],
            examples: [{ input: '7\n2 -5 4 -1 6 -8 3', note: 'Sumy prefiksowe: 0, 2, −3, 1, 0, 6, −2, 1. Dla końca r = 5 najmniejsza wcześniejsza suma to −3 (po dniu 2), więc okres trwa od 3 do 5 i daje 6 − (−3) = 9.' }, { input: '3\n-4 -2 -7', note: 'Jeden dzień trzeba wybrać, więc najlepsza jest najmniejsza strata.' }],
            hint: R`Suma dni od l do r to P[r] - P[l - 1]. Dla ustalonego r chcesz odjąć jak najmniej, czyli najmniejszą z liczb P[0], …, P[r - 1]. Trzymaj jej wartość mini (na początku P[0] = 0) i miejsce gdzie (na początku 0). W pętli: najpierw porównaj P[r] - mini z rekordem (znak >), potem popraw minimum (znak <). Okres zaczyna się w dniu gdzie + 1.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5 }),
            tests: (r) => ['1\n-5', '1\n5', '4\n0 0 0 0', '5\n1 -1 1 -1 1', '6\n3 3 -6 6 -1 1', `40\n${lin(r.arr(40, -9, 9))}`, `10000\n${lin(r.arr(10000, -100000, 100000))}`, `10000\n${lin(r.arr(10000, -100000, -1))}`, `10000\n${lin(r.arr(10000, -900, 1000))}`],
            solve: (inp) => { const p = pre(nums(inp).slice(1)); let g = 0, b = -Infinity, w = ''; for (let r = 1; r < p.length; r++) { if (p[r] - p[g] > b) { b = p[r] - p[g]; w = `${b} ${g + 1} ${r}`; } if (p[r] < p[g]) g = r; } return w; },
            cpp: A1 + R`    long long suma = 0, mini = 0, naj = -1000000000;
    int gdzie = 0, l = 0, p = 0;
    for (int r = 1; r <= n; r++) {
        suma += a[r];
        if (suma - mini > naj) {
            naj = suma - mini;
            l = gdzie + 1;
            p = r;
        }
        if (suma < mini) {
            mini = suma;
            gdzie = r;
        }
    }
    cout << naj << " " << l << " " << p << "\n";
` + KON,
        },
        {
            id: 'pm-czarna-seria', krok: 7, level: 'srednie',
            title: 'Czarna seria',
            short: 'Tym razem szukasz najgorszego okresu. Co trzeba odjąć, żeby wynik był jak najmniejszy?',
            tags: ['P[r] − max P[l − 1]', 'maksimum prefiksowe z P'],
            statement: ['Gracz zapisał wyniki n kolejnych partii: liczba dodatnia to zdobyte punkty, ujemna — stracone. Znajdź spójny fragment (co najmniej jedna partia) o najmniejszej sumie i wypisz tę sumę.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wyniki partii.'],
            output_format: ['Jedna liczba — najmniejsza suma fragmentu.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁵ ≤ każda liczba ≤ 10⁵'],
            examples: [{ input: '6\n5 -3 -4 2 -6 9', note: 'Najgorszy jest fragment −3 −4 2 −6: razem −11. Dwójki w środku nie da się ominąć, bo fragment musi być spójny.' }],
            hint: R`Żeby P[r] - P[l - 1] było jak najmniejsze, odejmij jak NAJWIĘCEJ. Trzymaj więc największą z sum P[0], …, P[r - 1], zaczynając od P[0] = 0, i szukaj najmniejszej różnicy. Rekord zacznij od bardzo dużej liczby.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5 }),
            tests: (r) => ['1\n5', '1\n-5', '3\n4 2 7', '4\n0 0 0 0', '5\n-1 1 -1 1 -1', `40\n${lin(r.arr(40, -9, 9))}`, `10000\n${lin(r.arr(10000, -100000, 100000))}`, `10000\n${lin(r.arr(10000, 1, 100000))}`, `10000\n${lin(r.arr(10000, -1000, 900))}`],
            solve: (inp) => String(-P.maks(konczySie(minus(nums(inp).slice(1))))),
            cpp: A1 + R`    long long suma = 0, maks = 0, naj = 1000000000;
    for (int r = 1; r <= n; r++) {
        suma += a[r];
        naj = min(naj, suma - maks);
        maks = max(maks, suma);
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-dlugi-urlop', krok: 7, level: 'srednie',
            title: 'Urlop: co najmniej k dni',
            short: 'Fragment o największej sumie, ale nie krótszy niż k. Które prefiksy wolno odejmować?',
            tags: ['r − l + 1 ≥ k', 'min z P[0], …, P[r − k]'],
            statement: ['Prognoza podaje, ile przyjemności da każdy z n kolejnych dni (liczba ujemna to deszczowy dzień). Urlop to co najmniej k kolejnych dni. Wypisz największą sumę przyjemności, jaką może dać urlop.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['1 ≤ k ≤ n ≤ 10 000', '−10⁵ ≤ każda liczba ≤ 10⁵'],
            examples: [{ input: '7 3\n1 -6 8 -2 -3 7 -5', note: 'Fragment 8 −2 −3 7 ma cztery dni i sumę 10. Sam dzień z ósemką jest za krótki.' }, { input: '4 4\n-1 5 5 -20', note: 'Trzeba wziąć wszystkie dni.' }],
            hint: R`Urlop od l do r ma r - l + 1 dni. Warunek r - l + 1 >= k znaczy l - 1 <= r - k. Dla końca r wolno więc odejmować tylko P[0], …, P[r - k]. Zbuduj P, a potem dla r od k do n: najpierw mini = min(mini, P[r - k]), potem naj = max(naj, P[r] - mini).`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5, k: 2, nagl: ([n, k]) => k >= 1 && k <= n }),
            tests: (r) => ['1 1\n-7', '3 1\n-3 -1 -2', '3 2\n-3 -1 -2', '5 5\n1 2 3 4 5', `40 6\n${lin(r.arr(40, -9, 9))}`, `10000 1\n${lin(r.arr(10000, -100000, 100000))}`, `10000 4000\n${lin(r.arr(10000, -100000, 100000))}`, `10000 9999\n${lin(r.arr(10000, -100000, 100000))}`, `10000 50\n${lin(r.arr(10000, -100000, -1))}`],
            solve: (inp) => { const [n, k, ...a] = nums(inp); const p = pre(a), m = pmin(p); let b = -Infinity; for (let r = k; r <= n; r++) b = Math.max(b, p[r] - m[r - k]); return String(b); },
            cpp: H + R`int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> S(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        S[i] = S[i - 1] + x;
    }
    long long mini = S[0], naj = S[k] - S[0];
    for (int r = k; r <= n; r++) {
        mini = min(mini, S[r - k]);
        naj = max(naj, S[r] - mini);
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-zaklecie', krok: 7, level: 'srednie',
            title: 'Zaklęcie odwrócenia znaku',
            short: 'Raz możesz zmienić znaki na wybranym fragmencie. Jaka największa suma wyjdzie?',
            tags: ['suma − 2 · najmniejszy fragment', 'można nic nie robić'],
            statement: ['Czarodziej ma ciąg n liczb. Raz może rzucić zaklęcie na wybrany spójny fragment: każda liczba w nim zmienia znak na przeciwny. Może też nie rzucać zaklęcia. Wypisz największą możliwą sumę całego ciągu.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁵ ≤ każda liczba ≤ 10⁵'],
            examples: [{ input: '6\n3 -5 2 -4 6 -1', note: 'Suma to 1. Fragment −5 2 −4 ma sumę −7. Po zmianie znaków daje +7, czyli cała suma rośnie o 14 i wynosi 15.' }, { input: '3\n1 2 3', note: 'Lepiej nie rzucać zaklęcia.' }],
            hint: R`Gdy fragment o sumie s zmienia znak, cała suma zmienia się z S na S - 2 · s. Najbardziej opłaca się fragment o NAJMNIEJSZEJ sumie. Znajdź ją jak w zadaniu „Czarna seria”, ale rekord zacznij od 0 — to przypadek „nic nie robię”. Odpowiedź: S - 2 * najmniejsza.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5 }),
            tests: (r) => ['1\n-5', '1\n5', '4\n-1 -2 -3 -4', '5\n-9 1 1 1 -9', `40\n${lin(r.arr(40, -9, 9))}`, `10000\n${lin(r.arr(10000, -100000, 100000))}`, `10000\n${lin(r.arr(10000, -100000, 0))}`, `10000\n${lin(r.arr(10000, 0, 100000))}`],
            solve: (inp) => { const a = nums(inp).slice(1); return String(P.suma(a) + 2 * Math.max(0, P.maks(konczySie(minus(a))))); },
            cpp: A1 + R`    long long suma = 0, maks = 0, naj = 0;
    for (int r = 1; r <= n; r++) {
        suma += a[r];
        naj = min(naj, suma - maks);
        maks = max(maks, suma);
    }
    cout << suma - 2 * naj << "\n";
` + KON,
        },
        {
            id: 'pm-jedno-przelaczenie', krok: 7, level: 'srednie',
            title: 'Jeden wyłącznik na wiele lamp',
            short: 'Lampy świecą albo nie. Jednym ruchem przełączasz cały fragment. Ile lamp może świecić?',
            tags: ['zgaszona +1, świecąca −1', 'największy fragment'],
            statement: ['W korytarzu jest n lamp. Napis s mówi, które świecą (1), a które nie (0). Elektryk może najwyżej raz wybrać spójny fragment i przełączyć w nim wszystkie lampy: świecące zgasną, a zgaszone się zapalą. Ile najwięcej lamp może świecić na końcu?'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu napis s złożony z n znaków 0 i 1.'],
            output_format: ['Jedna liczba — największa liczba świecących lamp.'],
            constraints: ['1 ≤ n ≤ 50 000'],
            examples: [{ input: '10\n1001000111', note: 'Świeci 5 lamp. Przełączamy fragment od 2 do 7 (001000): pięć lamp się zapala, jedna gaśnie. Razem 5 + 5 − 1 = 9.' }, { input: '4\n1111', note: 'Nic nie trzeba przełączać.' }],
            hint: R`Policz świecące lampy. Potem zamień napis na liczby: zgaszona lampa to +1 (zysk po przełączeniu), świecąca to -1 (strata). Największa suma fragmentu tych liczb mówi, ile lamp przybędzie. Fragment może być pusty, więc rekord zaczyna się od 0.`,
            check: (inp) => { const [n, s] = toks(inp); return +n >= 1 && +n <= 50000 && s.length === +n && /^[01]+$/.test(s) ? null : 'napis'; },
            tests: (r) => ['1\n0', '1\n1', '5\n00000', '6\n010101', '6\n011110', `60\n${r.word(60, '01')}`, `50000\n${r.word(50000, '01')}`, `50000\n${r.word(50000, '0111')}`, `50000\n${r.word(20000, '011')}${r.word(10000, '001')}${r.word(20000, '011')}`],
            solve: (inp) => { const s = [...toks(inp)[1]]; return String(s.filter((c) => c === '1').length + Math.max(0, P.maks(konczySie(s.map((c) => (c === '0' ? 1 : -1)))))); },
            cpp: H + R`int main() {
    int n;
    string s;
    cin >> n >> s;
    int swieci = 0, suma = 0, mini = 0, naj = 0;
    for (char c : s) {
        if (c == '1') {
            swieci++;
            suma--;
        } else {
            suma++;
        }
        naj = max(naj, suma - mini);
        mini = min(mini, suma);
    }
    cout << swieci + naj << "\n";
` + KON,
        },
        // ------------------------------------------------------------ 8 · najlepszy wynik na prefiksie
        {
            id: 'pm-zysk-do-dnia', krok: 8, level: 'srednie',
            title: 'Najlepszy zysk do dnia i',
            short: 'Jaki największy zysk z jednej transakcji można było mieć, gdyby wszystko skończyło się w dniu i?',
            tags: ['rekord z wyników', 'L[i] = max(L[i − 1], a[i] − mini)'],
            statement: ['Znasz ceny z n kolejnych dni. Dla każdego i od 1 do n wypisz największy zysk z najwyżej jednej transakcji (kup, a potem sprzedaj w późniejszym dniu) przeprowadzonej w całości w dniach od 1 do i. Jeśli nic się nie opłaca, zysk to 0.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — ceny.'],
            output_format: ['Jeden wiersz z n liczbami: L₁, L₂, …, Lₙ.'],
            constraints: ['1 ≤ n ≤ 3000', '1 ≤ każda cena ≤ 10⁶'],
            examples: [{ input: '7\n50 70 30 45 90 20 60', note: 'Do dnia 2: 70 − 50 = 20. Do dnia 4 nic lepszego: 45 − 30 = 15. W dniu 5: 90 − 30 = 60 i tak już zostaje.' }],
            hint: R`Najlepszy zysk do dnia i to albo najlepszy zysk do dnia i - 1, albo sprzedaż właśnie w dniu i: a[i] - (najniższa cena wcześniej). Trzymaj więc dwie rzeczy: mini (rekord cen) i naj (rekord zysków). Po każdym dniu wypisz naj.`,
            check: P.sprawdzCiag({ maxN: 3000, lo: 1, hi: 1e6 }),
            tests: (r) => ['1\n5', '4\n4 3 2 1', '4\n1 2 3 4', '5\n5 5 5 5 5', `40\n${lin(r.arr(40, 1, 60))}`, `3000\n${lin(P.trend(r, 3000, 300, 80000, 1))}`, `3000\n${lin(r.arr(3000, 1, 1000000))}`, `3000\n${lin(P.trend(r, 3000, 300, 80000, 1).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1), m = pmin(a); return lin(pmax(a.map((x, i) => x - m[i]))); },
            cpp: A1 + R`    long long mini = a[1], naj = 0;
    for (int i = 1; i <= n; i++) {
        naj = max(naj, a[i] - mini);
        mini = min(mini, a[i]);
        cout << naj << " ";
    }
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-dwa-okresy', krok: 8, level: 'srednie',
            title: 'Dwa dobre okresy',
            short: 'Wybierz dwa rozłączne fragmenty o jak największej łącznej sumie. Gdzie przeciąć ciąg?',
            tags: ['L[i] + R[i + 1]', 'najlepszy fragment w prefiksie i w sufiksie'],
            statement: ['Podany jest ciąg n liczb. Wybierz dwa rozłączne, niepuste, spójne fragmenty (mogą się stykać) tak, żeby suma wszystkich liczb w obu była jak największa. Wypisz tę sumę.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — największa łączna suma.'],
            constraints: ['2 ≤ n ≤ 10 000', '−10⁵ ≤ każda liczba ≤ 10⁵'],
            examples: [{ input: '8\n4 -1 3 -9 5 -7 6 2', note: 'Fragmenty 4 −1 3 (suma 6) i 6 2 (suma 8) dają razem 14. Piątka zostaje sama, bo dwa fragmenty to już komplet.' }, { input: '2\n-3 -4', note: 'Oba fragmenty muszą być niepuste.' }],
            hint: R`Gdzieś między fragmentami jest cięcie. L[i] to największa suma fragmentu zawartego w dniach 1…i, a R[i] — zawartego w dniach i…n. L policz jak „najlepszy zysk do dnia i”: L[i] = max(L[i - 1], najlepszy fragment kończący się w i). R tak samo, tylko od prawej. Odpowiedź to największe L[i] + R[i + 1] dla i od 1 do n - 1.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n5 6', '3\n1 -5 1', '4\n1 2 3 4', '4\n-4 -3 -2 -1', `40\n${lin(r.arr(40, -9, 9))}`, `10000\n${lin(r.arr(10000, -100000, 100000))}`, `10000\n${lin(r.arr(10000, -100000, -1))}`, `10000\n${lin(r.arr(10000, -900, 1000))}`],
            solve: (inp) => { const a = nums(inp).slice(1), l = naPrefiksie(a), p = naSufiksie(a); let b = -Infinity; for (let i = 0; i + 1 < a.length; i++) b = Math.max(b, l[i] + p[i + 1]); return String(b); },
            cpp: A1 + R`    const long long INF = 1000000000000000LL;
    vector<long long> L(n + 2, -INF), Pr(n + 2, -INF);
    long long suma = 0, mini = 0;
    for (int i = 1; i <= n; i++) {
        suma += a[i];
        L[i] = max(L[i - 1], suma - mini);
        mini = min(mini, suma);
    }
    suma = 0;
    mini = 0;
    for (int i = n; i >= 1; i--) {
        suma += a[i];
        Pr[i] = max(Pr[i + 1], suma - mini);
        mini = min(mini, suma);
    }
    long long naj = -INF;
    for (int i = 1; i < n; i++) naj = max(naj, L[i] + Pr[i + 1]);
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-dwie-ekipy', krok: 8, level: 'srednie',
            title: 'Dwie ekipy filmowe',
            short: 'Jedna ekipa kręci A dni z rzędu, druga B dni. Nie mogą się spotkać. Jak ustawić terminy?',
            tags: ['okna różnej długości', 'dwie kolejności'],
            statement: ['Studio wynajmuje plan filmowy na n dni. Dzień i jest wart aᵢ widoków. Pierwsza ekipa potrzebuje dokładnie A kolejnych dni, a druga dokładnie B kolejnych dni. Terminy nie mogą na siebie nachodzić, ale kolejność ekip jest dowolna. Wypisz największą łączną liczbę widoków.'],
            input_format: ['W pierwszym wierszu trzy liczby: n, A i B.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['2 ≤ n ≤ 10 000', '1 ≤ A, B', 'A + B ≤ n', '0 ≤ aᵢ ≤ 10⁵'],
            examples: [{ input: '9 1 2\n0 6 5 2 2 5 1 9 4', note: 'Gdy A bierze 6, a B dni 9 4, wychodzi 19. Lepiej odwrotnie: B bierze 6 5 (razem 11), a A bierze 9 — to 20.' }, { input: '5 2 3\n1 2 3 4 5', note: 'Wszystkie dni są zajęte, więc wynik to 15.' }],
            hint: R`Najpierw załóż, że ekipa A jest pierwsza. Niech okno B kończy się w dniu r: jego suma to P[r] - P[r - B]. Okno A musi skończyć się najpóźniej w dniu r - B, więc pamiętaj najlepsze dotychczasowe okno A (rekord prefiksowy z sum okien). Zrób z tego funkcję i wywołaj ją drugi raz z zamienionymi długościami. Odpowiedź to większy z dwóch wyników.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e5, k: 3, nagl: ([n, a, b]) => a >= 1 && b >= 1 && a + b <= n }),
            tests: (r) => ['2 1 1\n3 4', '4 1 3\n9 1 1 1', '4 1 3\n1 1 1 9', '7 3 2\n5 5 0 0 0 9 9', `40 5 9\n${lin(r.arr(40, 0, 30))}`, `10000 1 1\n${lin(r.arr(10000, 0, 100000))}`, `10000 4000 100\n${lin(r.arr(10000, 0, 100000))}`, `10000 37 2500\n${lin(r.arr(10000, 0, 100000))}`, `10000 5000 5000\n${lin(r.arr(10000, 0, 100000))}`],
            solve: (inp) => { const [n, A, B, ...a] = nums(inp); const p = pre(a); const f = (x, y) => { let m = -Infinity, b = -Infinity; for (let r = x + y; r <= n; r++) { const e = r - y; m = Math.max(m, p[e] - p[e - x]); b = Math.max(b, m + p[r] - p[r - y]); } return b; }; return String(Math.max(f(A, B), f(B, A))); },
            cpp: H + R`int n;
vector<long long> S;

long long najlepiej(int x, int y) {     // okno x przed oknem y
    long long pierwsze = -1, naj = -1;
    for (int r = x + y; r <= n; r++) {
        int k = r - y;                  // tu najpóźniej kończy się okno x
        pierwsze = max(pierwsze, S[k] - S[k - x]);
        naj = max(naj, pierwsze + S[r] - S[r - y]);
    }
    return naj;
}

int main() {
    int A, B;
    cin >> n >> A >> B;
    S.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        S[i] = S[i - 1] + x;
    }
    cout << max(najlepiej(A, B), najlepiej(B, A)) << "\n";
` + KON,
        },
        {
            id: 'pm-skasuj-dzien', krok: 8, level: 'srednie',
            title: 'Skasuj jeden dzień',
            short: 'Fragment o największej sumie, z którego wolno wyrzucić jedną liczbę w środku.',
            tags: ['najlepszy kończący się w i − 1', 'najlepszy zaczynający się w i + 1'],
            statement: ['Podany jest ciąg n liczb. Wybierz spójny fragment i — jeśli chcesz — skreśl z niego jedną liczbę. Po skreśleniu musi zostać co najmniej jedna liczba. Wypisz największą możliwą sumę tego, co zostało.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁵ ≤ każda liczba ≤ 10⁵'],
            examples: [{ input: '7\n1 4 -8 3 2 -5 1', note: 'Bierzemy fragment 1 4 −8 3 2 i skreślamy −8. Zostaje 1 + 4 + 3 + 2 = 10.' }, { input: '1\n-3', note: 'Nie można skreślić jedynej liczby.' }],
            hint: R`Zrób dwie tablice: kon[i] — największa suma fragmentu, który kończy się DOKŁADNIE w i, czyli a[i] + max(0, kon[i - 1]), oraz pocz[i] — zaczynającego się dokładnie w i, liczona od prawej. Bez skreślania najlepsze jest największe kon[i]. Ze skreśleniem liczby i (gdy ma sąsiadów z obu stron): kon[i - 1] + pocz[i + 1]. Skreślanie skrajnej liczby daje po prostu krótszy fragment, więc nie trzeba go sprawdzać.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5 }),
            tests: (r) => ['1\n7', '2\n-1 -2', '3\n5 -100 5', '4\n1 2 3 4', '5\n-1 -1 -1 -1 -1', `40\n${lin(r.arr(40, -9, 9))}`, `10000\n${lin(r.arr(10000, -100000, 100000))}`, `10000\n${lin(r.arr(10000, -100000, -1))}`, `10000\n${lin(r.arr(10000, -10, 9).map((x, i) => (i % 500 === 0 ? -100000 : x)))}`],
            solve: (inp) => { const a = nums(inp).slice(1), k = konczySie(a), p = konczySie(a.slice().reverse()).reverse(); let b = P.maks(k); for (let i = 1; i + 1 < a.length; i++) b = Math.max(b, k[i - 1] + p[i + 1]); return String(b); },
            cpp: A1 + R`    vector<long long> kon(n + 2, 0), pocz(n + 2, 0);
    for (int i = 1; i <= n; i++) kon[i] = a[i] + max(0LL, kon[i - 1]);
    for (int i = n; i >= 1; i--) pocz[i] = a[i] + max(0LL, pocz[i + 1]);
    long long naj = kon[1];
    for (int i = 1; i <= n; i++) naj = max(naj, kon[i]);
    for (int i = 2; i <= n - 1; i++) naj = max(naj, kon[i - 1] + pocz[i + 1]);
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-najwiekszy-kontrast', krok: 8, level: 'trudne',
            title: 'Największy kontrast',
            short: 'Dwa rozłączne fragmenty, których sumy różnią się najbardziej. Raz lepsza jest lewa strona, raz prawa.',
            tags: ['cztery tablice wyników', 'max z lewej − min z prawej i odwrotnie'],
            statement: ['Podany jest ciąg n liczb. Wybierz dwa rozłączne, niepuste, spójne fragmenty tak, żeby wartość bezwzględna różnicy ich sum była jak największa. Wypisz tę wartość.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — największa różnica.'],
            constraints: ['2 ≤ n ≤ 10 000', '−10⁵ ≤ każda liczba ≤ 10⁵'],
            examples: [{ input: '6\n2 -3 -1 4 5 -6', note: 'Fragment −3 −1 ma sumę −4, a fragment 4 5 sumę 9. Różnica to 13. Fragmenty 4 5 (9) i −6 dają 15 — to więcej.' }, { input: '2\n5 5', note: 'Jedyny podział: dwa fragmenty po jednej liczbie.' }],
            hint: R`Różnica jest największa, gdy jeden fragment ma sumę jak największą, a drugi jak najmniejszą. Dla każdego cięcia po i masz dwie możliwości: (największy z lewej) - (najmniejszy z prawej) oraz (największy z prawej) - (najmniejszy z lewej). Potrzebujesz czterech tablic: maxL, minL, maxP, minP. Najmniejszy fragment to minus największy fragment ciągu z odwróconymi znakami — możesz więc napisać jedną funkcję i wywołać ją cztery razy.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n-1 1', '3\n0 0 0', '4\n1 2 3 4', '4\n-1 -2 -3 -4', `40\n${lin(r.arr(40, -9, 9))}`, `10000\n${lin(r.arr(10000, -100000, 100000))}`, `10000\n${lin(r.arr(10000, 1, 100000))}`, `10000\n${lin(r.arr(5000, -1000, 200).concat(r.arr(5000, -200, 1000)))}`, `10000\n${lin(r.arr(5000, -200, 1000).concat(r.arr(5000, -1000, 200)))}`],
            solve: (inp) => { const a = nums(inp).slice(1), b = minus(a); const L = naPrefiksie(a), l = naPrefiksie(b), S = naSufiksie(a), s = naSufiksie(b); let w = 0; for (let i = 0; i + 1 < a.length; i++) w = Math.max(w, L[i] + s[i + 1], l[i] + S[i + 1]); return String(w); },
            cpp: H + R`int n;

// w[i] = największa suma fragmentu zawartego w a[1..i]
vector<long long> naPrefiksie(const vector<long long> &a) {
    vector<long long> w(n + 2, -1000000000000000LL);
    long long suma = 0, mini = 0;
    for (int i = 1; i <= n; i++) {
        suma += a[i];
        w[i] = max(w[i - 1], suma - mini);
        mini = min(mini, suma);
    }
    return w;
}

int main() {
    cin >> n;
    vector<long long> a(n + 2, 0), b(n + 2, 0), ra(n + 2, 0), rb(n + 2, 0);
    for (int i = 1; i <= n; i++) {
        cin >> a[i];
        b[i] = -a[i];
        ra[n + 1 - i] = a[i];
        rb[n + 1 - i] = -a[i];
    }
    vector<long long> maxL = naPrefiksie(a), minL = naPrefiksie(b);
    vector<long long> maxP = naPrefiksie(ra), minP = naPrefiksie(rb);
    long long naj = 0;
    for (int i = 1; i < n; i++) {       // z prawej zostaje n - i liczb
        naj = max(naj, maxL[i] + minP[n - i]);
        naj = max(naj, minL[i] + maxP[n - i]);
    }
    cout << naj << "\n";
` + KON,
        },
        // ------------------------------------------------------------ 9 · nie tylko liczby w rzędzie
        {
            id: 'pm-rower-za-x', krok: 9, level: 'srednie',
            title: 'Najlepszy rower za najwyżej x złotych',
            short: 'Tysiące klientów, każdy ma inny budżet. Ustaw rowery na osi cen i policz rekord.',
            tags: ['cena jako numer pola', 'pm na osi wartości'],
            statement: ['W sklepie jest n rowerów. Rower i kosztuje cᵢ złotych i ma jakość wᵢ. Przychodzi q klientów; klient z budżetem x kupuje najlepszy rower, który kosztuje najwyżej x. Dla każdego klienta wypisz jakość kupionego roweru albo 0, jeśli na żaden go nie stać.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych n wierszy dwie liczby: cᵢ i wᵢ.', 'W każdym z następnych q wierszy jedna liczba x.'],
            output_format: ['q wierszy — jakości.'],
            constraints: ['1 ≤ n, q ≤ 4000', '1 ≤ cᵢ, x ≤ 10⁶', '1 ≤ wᵢ ≤ 10⁵'],
            examples: [{ input: '4 4\n900 5\n1500 9\n1200 4\n900 6\n1000\n1500\n899\n1300', note: 'Za 1000 zł można mieć rower za 900 o jakości 6. Za 1300 zł jest też rower za 1200, ale ma jakość tylko 4, więc klient i tak weźmie szóstkę.' }],
            hint: R`Zrób tablicę naj o rozmiarze 1 000 001, której numery to ceny. Dla każdego roweru: naj[c] = max(naj[c], w), bo jedną cenę może mieć kilka rowerów. Potem przejdź po wszystkich cenach: naj[x] = max(naj[x], naj[x - 1]). Teraz naj[x] to najlepszy rower za najwyżej x i każda odpowiedź to jeden odczyt.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 1 && n <= 4000 && q >= 1 && q <= 4000 && v.length === 2 * n + q && v.every((x, i) => x >= 1 && x <= (i < 2 * n && i % 2 ? 1e5 : 1e6)) ? null : 'dane'; },
            tests: (r) => { const f = (n, q, mc, mw) => `${n} ${q}\n${Array.from({ length: n }, () => `${r.int(1, mc)} ${r.int(1, mw)}`).join('\n')}\n${Array.from({ length: q }, () => r.int(1, mc)).join('\n')}`; return ['1 2\n5 7\n4\n5', '1 1\n1000000 1\n1000000', f(10, 10, 20, 9), f(300, 300, 1000, 100), f(4000, 4000, 1000000, 100000), `4000 4000\n${Array.from({ length: 4000 }, (_, i) => `${1 + i * 250} ${1 + i * 20 + r.int(0, 19)}`).join('\n')}\n${Array.from({ length: 4000 }, () => r.int(1, 1000000)).join('\n')}`]; },
            solve: (inp) => { const [n, q, ...v] = nums(inp); const z = Array.from({ length: n }, (_, i) => [v[2 * i], v[2 * i + 1]]).sort((a, b) => a[0] - b[0]); const p = v.slice(2 * n).map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const o = Array(q); let j = 0, m = 0; for (const [x, i] of p) { while (j < n && z[j][0] <= x) m = Math.max(m, z[j++][1]); o[i] = m; } return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    const int M = 1000000;
    vector<int> naj(M + 1, 0);
    for (int i = 0; i < n; i++) {
        int c, w;
        cin >> c >> w;
        naj[c] = max(naj[c], w);
    }
    for (int x = 1; x <= M; x++) naj[x] = max(naj[x], naj[x - 1]);
    while (q--) {
        int x;
        cin >> x;
        cout << naj[x] << "\n";
    }
` + KON,
        },
        {
            id: 'pm-nwd-bez-jednej', krok: 9, level: 'srednie',
            title: 'NWD bez jednej liczby',
            short: 'Skreśl jedną liczbę tak, żeby największy wspólny dzielnik pozostałych był jak największy.',
            tags: ['NWD prefiksowe i sufiksowe', 'NWD(0, x) = x'],
            statement: ['Podany jest ciąg n liczb. Skreśl dokładnie jedną tak, żeby największy wspólny dzielnik pozostałych liczb był jak największy. Wypisz ten dzielnik oraz numer skreślonej liczby (najmniejszy, jeśli jest kilka możliwości).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Dwie liczby: największy NWD i numer skreślonej liczby.'],
            constraints: ['2 ≤ n ≤ 5000', '1 ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '5\n12 18 7 24 30', note: 'Bez siódemki NWD(12, 18, 24, 30) = 6. Każde inne skreślenie zostawia 7 i daje 1.' }, { input: '3\n4 4 4', note: 'Wszystko jedno, co skreślisz, więc wybierz numer 1.' }],
            hint: R`Zbuduj L[i] = NWD(L[i - 1], a[i]) od lewej i R[i] = NWD(R[i + 1], a[i]) od prawej. Po skreśleniu i zostaje NWD(L[i - 1], R[i + 1]). Pusta strona to 0, bo NWD(0, x) = x — zero niczego nie psuje. W C++17 jest gotowa funkcja gcd(a, b) (a w starszych __gcd).`,
            check: P.sprawdzCiag({ maxN: 5000, lo: 1, hi: 1e9, nagl: ([n]) => n >= 2 }),
            tests: (r) => { const f = (n, d, m, zle) => { const a = Array.from({ length: n }, () => d * r.int(1, m)); if (zle >= 0) a[zle] = d * r.int(1, m) + 1; return `${n}\n${lin(a)}`; }; return ['2\n6 9', '2\n9 6', '4\n1 1 1 1', f(10, 12, 50, 4), f(10, 12, 50, 9), f(200, 30, 1000, -1), f(5000, 1234, 800000, 0), f(5000, 9973, 100000, 4999), f(5000, 1, 1000000000, -1), f(5000, 720720, 1387, 2500)]; },
            solve: (inp) => { const a = nums(inp).slice(1), n = a.length; const L = [0], Q = Array(n + 1).fill(0); a.forEach((x, i) => L.push(nwd(L[i], x))); for (let i = n - 1; i >= 0; i--) Q[i] = nwd(Q[i + 1], a[i]); let b = 0, g = 0; for (let i = 0; i < n; i++) { const d = nwd(L[i], Q[i + 1]); if (d > b) { b = d; g = i + 1; } } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<int> a(n + 2), L(n + 2, 0), Pr(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    for (int i = 1; i <= n; i++) L[i] = __gcd(L[i - 1], a[i]);
    for (int i = n; i >= 1; i--) Pr[i] = __gcd(Pr[i + 1], a[i]);
    int naj = 0, ktora = 0;
    for (int i = 1; i <= n; i++) {
        int d = __gcd(L[i - 1], Pr[i + 1]);
        if (d > naj) {
            naj = d;
            ktora = i;
        }
    }
    cout << naj << " " << ktora << "\n";
` + KON,
        },
        {
            id: 'pm-spotkanie-bez-jednego', krok: 9, level: 'srednie',
            title: 'Spotkanie bez jednej osoby',
            short: 'Każdy ma wolne od dnia l do r. Z kogo zrezygnować, żeby reszta miała najwięcej wspólnych dni?',
            tags: ['wspólna część: max l, min r', 'prefiks i sufiks przedziałów'],
            statement: ['Grupa n osób planuje wyjazd. Osoba i ma wolne od dnia lᵢ do dnia rᵢ (włącznie). Wyjazd odbędzie się bez dokładnie jednej osoby — wybierzcie ją tak, żeby pozostali mieli jak najwięcej wspólnych wolnych dni. Wypisz tę liczbę dni i numer osoby, która zostaje w domu (najmniejszy, jeśli jest kilka możliwości).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z następnych n wierszy dwie liczby: lᵢ i rᵢ.'],
            output_format: ['Dwie liczby: największa liczba wspólnych dni i numer osoby.'],
            constraints: ['2 ≤ n ≤ 4000', '1 ≤ lᵢ ≤ rᵢ ≤ 10⁹'],
            examples: [{ input: '4\n1 10\n3 12\n9 20\n2 8', note: 'Wszyscy razem nie mają żadnego wspólnego dnia. Bez osoby 3 zostają dni od 3 do 8, czyli 6 dni.' }, { input: '3\n1 2\n5 6\n9 9', note: 'Bez względu na wybór wspólnych dni nie ma, więc 0 i numer 1.' }],
            hint: R`Wspólna część przedziałów zaczyna się w największym l, a kończy w najmniejszym r. Bez osoby i największe l to max(pm[i - 1], sm[i + 1]) liczone po l, a najmniejsze r to min(pn[i - 1], sn[i + 1]) liczone po r. Liczba dni to koniec - początek + 1, ale nie mniej niż 0. Wartownicy: 0 dla maksimów i 2 000 000 000 dla minimów. Rekord zacznij od -1, żeby przy samych zerach wypisać osobę 1.`,
            check: (inp) => { const [n, ...v] = nums(inp); return n >= 2 && n <= 4000 && v.length === 2 * n && v.every((x, i) => x >= 1 && x <= 1e9 && (i % 2 === 0 || v[i - 1] <= x)) ? null : 'dane'; },
            tests: (r) => { const f = (z) => `${z.length}\n${z.map((x) => x.join(' ')).join('\n')}`; const l = (n, m, s) => Array.from({ length: n }, () => [r.int(1, m), r.int(m + s, 2 * m + s)]); const zle = (z, i, p) => { z[i] = p; return z; }; return ['2\n1 5\n2 9', '2\n4 4\n4 4', f(l(8, 10, -3)), f(zle(l(50, 20, 5), 30, [38, 60])), f(zle(l(4000, 1000000, 100), 3999, [1, 2])), f(zle(l(4000, 400000000, 10), 0, [900000000, 1000000000])), f(l(4000, 300000000, 1)), f(Array.from({ length: 4000 }, () => { const a = r.int(1, 1e9); return [a, Math.min(1e9, a + r.int(0, 1e8))]; }))]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const l = v.filter((_, i) => i % 2 === 0), q = v.filter((_, i) => i % 2); const sl = l.slice().sort((a, b) => b - a), sr = q.slice().sort((a, b) => a - b); let b = -1, g = 0; for (let i = 0; i < n; i++) { const p = l[i] === sl[0] ? sl[1] : sl[0], k = q[i] === sr[0] ? sr[1] : sr[0]; const d = Math.max(0, k - p + 1); if (d > b) { b = d; g = i + 1; } } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    const int INF = 2000000000;
    vector<int> l(n + 2), r(n + 2);
    for (int i = 1; i <= n; i++) cin >> l[i] >> r[i];
    vector<int> pm(n + 2, 0), sm(n + 2, 0), pn(n + 2, INF), sn(n + 2, INF);
    for (int i = 1; i <= n; i++) {
        pm[i] = max(pm[i - 1], l[i]);
        pn[i] = min(pn[i - 1], r[i]);
    }
    for (int i = n; i >= 1; i--) {
        sm[i] = max(sm[i + 1], l[i]);
        sn[i] = min(sn[i + 1], r[i]);
    }
    int naj = -1, kto = 0;
    for (int i = 1; i <= n; i++) {
        int pocz = max(pm[i - 1], sm[i + 1]);
        int kon = min(pn[i - 1], sn[i + 1]);
        int dni = max(0, kon - pocz + 1);
        if (dni > naj) {
            naj = dni;
            kto = i;
        }
    }
    cout << naj << " " << kto << "\n";
` + KON,
        },
        {
            id: 'pm-dwa-prezenty', krok: 9, level: 'trudne',
            title: 'Prezent dla babci i dla dziadka',
            short: 'Jedna książka i jeden kubek, razem najwyżej x złotych, a radości jak najwięcej.',
            tags: ['pm na osi cen', 'reszta budżetu x − c'],
            statement: ['Sklep ma n książek i m kubków. Każda rzecz ma cenę i radość, jaką sprawi. Chcesz kupić dokładnie jedną książkę (dla babci) i dokładnie jeden kubek (dla dziadka), wydając razem najwyżej x złotych. Wypisz największą możliwą sumę radości albo słowo BRAK, jeśli nie da się kupić obu prezentów.'],
            input_format: ['W pierwszym wierszu trzy liczby: n, m i x.', 'W każdym z następnych n wierszy cena i radość kolejnej książki.', 'W każdym z następnych m wierszy cena i radość kolejnego kubka.'],
            output_format: ['Jedna liczba albo słowo BRAK.'],
            constraints: ['1 ≤ n, m ≤ 5000', '1 ≤ x ≤ 10⁶', '1 ≤ każda cena ≤ 10⁶', '1 ≤ każda radość ≤ 10⁹'],
            examples: [{ input: '3 3 50\n20 7\n40 15\n45 30\n10 4\n30 9\n5 1', note: 'Książka za 45 i kubek za 5: radość 31. Książka za 20 i kubek za 30: radość 16. Książka za 40 i kubek za 10: 19.' }, { input: '1 1 10\n6 5\n5 5', note: 'Razem kosztują 11 złotych.' }],
            hint: R`Na osi cen zapisz kubki: naj[c] = największa radość kubka za dokładnie c, a potem zrób z tego maksimum prefiksowe — naj[y] to najlepszy kubek za najwyżej y złotych. Dla każdej książki o cenie c < x zostaje y = x - c złotych i najlepszy wynik to radość książki + naj[x - c]. Pilnuj dwóch rzeczy: c >= x pomiń, a naj[y] = 0 znaczy „nie ma takiego kubka”, więc też pomiń. Suma radości przekracza zakres int? 2 · 10⁹ jeszcze się mieści, ale bezpieczniej użyj long long.`,
            check: (inp) => { const [n, m, x, ...v] = nums(inp); return n >= 1 && n <= 5000 && m >= 1 && m <= 5000 && x >= 1 && x <= 1e6 && v.length === 2 * (n + m) && v.every((y, i) => y >= 1 && y <= (i % 2 ? 1e9 : 1e6)) ? null : 'dane'; },
            tests: (r) => { const f = (n, m, x, mc, mw) => `${n} ${m} ${x}\n${Array.from({ length: n + m }, () => `${r.int(1, mc)} ${r.int(1, mw)}`).join('\n')}`; const g = (n, m, x) => `${n} ${m} ${x}\n${Array.from({ length: n + m }, () => { const c = r.int(1, 1e6); return `${c} ${c * 900 + r.int(1, 1e7)}`; }).join('\n')}`; return ['1 1 2\n1 1\n1 1', '1 1 1\n1 1\n1 1', '1 1 1000000\n999999 1000000000\n1 1000000000', f(5, 5, 12, 10, 20), f(50, 50, 100, 100, 1000), f(2500, 2500, 3, 1000000, 9), g(2500, 2500, 1000000), g(2500, 2500, 400000), f(2500, 2500, 1000000, 1000000, 1000000000)]; },
            solve: (inp) => { const [n, m, x, ...v] = nums(inp); const z = (a, b) => Array.from({ length: b - a }, (_, i) => [v[2 * (a + i)], v[2 * (a + i) + 1]]); const A = z(0, n).sort((a, b) => b[0] - a[0]), B = z(n, n + m).sort((a, b) => a[0] - b[0]); let j = 0, t = 0, w = 0; for (const [c, d] of A) { while (j < m && B[j][0] + c <= x) t = Math.max(t, B[j++][1]); if (t) w = Math.max(w, d + t); } return w ? String(w) : 'BRAK'; },
            cpp: H + R`int main() {
    int n, m, x;
    cin >> n >> m >> x;
    vector<pair<int, long long>> ksiazki(n);
    for (auto &k : ksiazki) cin >> k.first >> k.second;
    vector<long long> naj(x + 1, 0);
    for (int i = 0; i < m; i++) {
        int c;
        long long w;
        cin >> c >> w;
        if (c <= x) naj[c] = max(naj[c], w);
    }
    for (int y = 1; y <= x; y++) naj[y] = max(naj[y], naj[y - 1]);
    long long wynik = 0;
    for (auto [c, w] : ksiazki) {
        if (c >= x) continue;
        long long kubek = naj[x - c];
        if (kubek > 0) wynik = max(wynik, w + kubek);
    }
    if (wynik == 0) cout << "BRAK\n";
    else cout << wynik << "\n";
` + KON,
        },
        {
            id: 'pm-rog-planszy', krok: 9, level: 'srednie',
            title: 'Najwyższe drzewo w rogu lasu',
            short: 'Maksimum prefiksowe na planszy: największa liczba w prostokącie od lewego górnego rogu.',
            tags: ['pm[i][j]', 'max z góry, z lewej i z siebie'],
            statement: ['Las to plansza o w wierszach i k kolumnach; na każdym polu rośnie drzewo o znanej wysokości. Turysta zawsze zaczyna w lewym górnym rogu i kupuje bilet do pola (i, j): może wtedy chodzić po prostokącie od wiersza 1 do i oraz od kolumny 1 do j. Dla każdego z q biletów wypisz wysokość najwyższego drzewa w tym prostokącie.'],
            input_format: ['W pierwszym wierszu trzy liczby: w, k i q.', 'W każdym z następnych w wierszy k liczb — wysokości drzew.', 'W każdym z następnych q wierszy dwie liczby: i oraz j.'],
            output_format: ['q wierszy — odpowiedzi.'],
            constraints: ['1 ≤ w, k ≤ 100', '1 ≤ q ≤ 3000', '1 ≤ każda wysokość ≤ 10⁵', '1 ≤ i ≤ w', '1 ≤ j ≤ k'],
            examples: [{ input: '3 4 3\n5 2 8 1\n3 6 4 9\n7 1 2 3\n2 2\n3 3\n1 2', note: 'Prostokąt do (2, 2) to 5, 2, 3, 6 — największe 6. Do (3, 3) największe jest 8. Do (1, 2): 5.' }],
            hint: R`Zrób tablicę pm o wymiarach (w + 1) × (k + 1) z zerami na brzegu. Prostokąt do (i, j) składa się z prostokąta kończącego się wiersz wyżej, prostokąta kończącego się kolumnę wcześniej i samego pola: pm[i][j] = max(max(pm[i - 1][j], pm[i][j - 1]), a[i][j]). Te dwa prostokąty na siebie nachodzą, ale przy maksimum to nie szkodzi.`,
            check: (inp) => { const [a, b, q, ...v] = nums(inp); if (!(a >= 1 && a <= 100 && b >= 1 && b <= 100 && q >= 1 && q <= 3000 && v.length === a * b + 2 * q)) return 'rozmiar'; return v.every((x, i) => (i < a * b ? x >= 1 && x <= 1e5 : x >= 1 && x <= ((i - a * b) % 2 ? b : a))) ? null : 'liczba'; },
            tests: (r) => { const f = (a, b, q, g) => `${a} ${b} ${q}\n${Array.from({ length: a }, (_, i) => Array.from({ length: b }, (_, j) => g(i, j)).join(' ')).join('\n')}\n${Array.from({ length: q }, (_, i) => (i ? `${r.int(1, a)} ${r.int(1, b)}` : `${a} ${b}`)).join('\n')}`; return ['1 1 1\n7\n1 1', f(1, 6, 6, () => r.int(1, 20)), f(6, 1, 6, () => r.int(1, 20)), f(5, 7, 20, () => r.int(1, 50)), f(100, 100, 3000, () => r.int(1, 100000)), f(100, 100, 3000, (i, j) => (i + 1) * (j + 1) + r.int(0, 900)), f(80, 100, 3000, (i, j) => 60000 - (i + j) * 300 + r.int(0, 20000))]; },
            solve: (inp) => { const [a, b, q, ...v] = nums(inp); const w = []; for (let i = 0; i < a; i++) { const rz = pmax(v.slice(i * b, (i + 1) * b)); w.push(i ? rz.map((x, j) => Math.max(x, w[i - 1][j])) : rz); } return Array.from({ length: q }, (_, i) => w[v[a * b + 2 * i] - 1][v[a * b + 2 * i + 1] - 1]).join('\n'); },
            cpp: H + R`int main() {
    int w, k, q;
    cin >> w >> k >> q;
    vector<vector<int>> pm(w + 1, vector<int>(k + 1, 0));
    for (int i = 1; i <= w; i++) {
        for (int j = 1; j <= k; j++) {
            int a;
            cin >> a;
            pm[i][j] = max(max(pm[i - 1][j], pm[i][j - 1]), a);
        }
    }
    while (q--) {
        int i, j;
        cin >> i >> j;
        cout << pm[i][j] << "\n";
    }
` + KON,
        },
    ];
};
