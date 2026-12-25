// Minima i maksima prefiksowe — baza zadań: 10 łatwych, 11 średnich i 9 trudnych (od rozgrzewki do wielkiego finału).
const P = require('./minima-prefiksowe-pomoc');
const R = String.raw;
const { lin, pre, pmax, pmin, smax, smin, A1, AQ, KON, H } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    const perm = (r, n) => r.shuffle(Array.from({ length: n }, (_, i) => i + 1));
    // prawie posortowana permutacja: przetasowane kawałki po najwyżej d
    const kawalki = (r, n, d) => { const w = []; for (let i = 1; i <= n;) { const k = Math.min(n - i + 1, r.int(1, d)); w.push(...r.shuffle(Array.from({ length: k }, (_, j) => i + j))); i += k; } return w; };
    const pary = (z) => z.map((x) => x.join(' ')).join('\n');
    // ciąg z generatora i liczby podane po nim
    const zGen = (inp) => { const { x, reszta } = P.czytajGen(toks(inp)); return { gen: x, v: reszta.map(Number) }; };
    return [
        // ================================================================ łatwe
        {
            id: 'pm-b-lampki', krok: 10, level: 'latwe',
            title: 'Świąteczne lampki',
            short: 'Lampki zapalają się w dziwnej kolejności. Ile razy świecił równy kawałek od początku?',
            tags: ['pm[i] == i', 'permutacja'],
            statement: ['Na sznurze wisi n zgaszonych lampek o numerach od 1 do n. W każdej sekundzie zapala się jedna nowa: w i-tej sekundzie lampka o numerze pᵢ. Każda lampka pojawia się dokładnie raz. Chwila jest ładna, gdy świecące lampki tworzą równy kawałek od początku sznura, czyli świecą dokładnie lampki 1, 2, …, i. Policz ładne chwile.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n różnych liczb od 1 do n — kolejność zapalania.'],
            output_format: ['Jedna liczba — liczba ładnych chwil.'],
            constraints: ['1 ≤ n ≤ 10 000'],
            examples: [{ input: '6\n2 1 3 6 4 5', note: 'Ładnie jest po drugiej sekundzie (świecą 1, 2), po trzeciej (1, 2, 3) i po szóstej (wszystkie).' }],
            hint: R`Po i sekundach świeci dokładnie i lampek. Tworzą kawałek 1…i wtedy, gdy żadna nie ma numeru większego niż i, czyli gdy NAJWIĘKSZY numer do tej pory jest równy i. Trzymaj rekord i po każdej sekundzie sprawdź rekord == i.`,
            check: (inp) => { const [n, ...p] = nums(inp); return n >= 1 && n <= 10000 && p.length === n && new Set(p).size === n && P.w(p, 1, n) ? null : 'permutacja'; },
            tests: (r) => ['1\n1', '4\n1 2 3 4', '4\n4 3 2 1', `20\n${lin(kawalki(r, 20, 4))}`, `10000\n${lin(kawalki(r, 10000, 5))}`, `10000\n${lin(kawalki(r, 10000, 300))}`, `10000\n${lin(perm(r, 10000))}`],
            solve: (inp) => String(pmax(nums(inp).slice(1)).filter((x, i) => x === i + 1).length),
            cpp: H + R`int main() {
    int n;
    cin >> n;
    int rekord = 0, ladne = 0;
    for (int i = 1; i <= n; i++) {
        int p;
        cin >> p;
        rekord = max(rekord, p);
        if (rekord == i) ladne++;
    }
    cout << ladne << "\n";
` + KON,
        },
        {
            id: 'pm-b-goraco-zimno', krok: 10, level: 'latwe',
            title: 'Rekordy ciepła i zimna',
            short: 'Ile razy padł rekord ciepła, a ile razy rekord zimna? Pierwszy dzień się nie liczy.',
            tags: ['pm i pn w jednej pętli', 'ściśle większe, ściśle mniejsze'],
            statement: ['Meteorolog zaczął notować temperatury. Pierwszy dzień jest punktem odniesienia. Każdego następnego dnia może paść rekord ciepła (cieplej niż we wszystkich poprzednich dniach) albo rekord zimna (zimniej niż we wszystkich poprzednich dniach). Policz jedne i drugie.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — temperatury.'],
            output_format: ['Dwie liczby: liczba rekordów ciepła i liczba rekordów zimna.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '7\n10 12 9 12 15 9 3', note: 'Rekordy ciepła: 12 i 15. Rekordy zimna: 9 i 3. Drugie 12 i drugie 9 tylko wyrównują.' }],
            hint: R`Zacznij obie zmienne od pierwszej temperatury. Dla każdej następnej: jeśli x > maks, zwiększ licznik ciepła i popraw maks; jeśli x < mini, zwiększ licznik zimna i popraw mini.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e6, hi: 1e6 }),
            tests: (r) => ['1\n-7', '3\n5 5 5', '5\n1 2 3 4 5', '6\n0 1 -1 2 -2 3', `50\n${lin(r.arr(50, -30, 30))}`, `10000\n${lin(r.arr(10000, -1000000, 1000000))}`, `10000\n${lin(Array.from({ length: 10000 }, (_, i) => (i % 2 ? 1 : -1) * (i * 40 + r.int(0, 3000))))}`],
            solve: (inp) => { const a = nums(inp).slice(1); return `${new Set(pmax(a)).size - 1} ${new Set(pmin(a)).size - 1}`; },
            cpp: A1 + R`    long long maks = a[1], mini = a[1];
    int cieplo = 0, zimno = 0;
    for (int i = 2; i <= n; i++) {
        if (a[i] > maks) {
            maks = a[i];
            cieplo++;
        }
        if (a[i] < mini) {
            mini = a[i];
            zimno++;
        }
    }
    cout << cieplo << " " << zimno << "\n";
` + KON,
        },
        {
            id: 'pm-b-schody', krok: 10, level: 'latwe',
            title: 'Schody bez zejścia',
            short: 'Dokładaj cegły, aż schody nigdzie nie będą schodzić w dół. Ile cegieł wystarczy?',
            tags: ['suma pm[i] − a[i]', 'long long'],
            statement: ['Budowla składa się z n kolumn cegieł, i-ta ma aᵢ cegieł. Wolno tylko dokładać cegły na wierzch kolumn. Na końcu każda kolumna ma być co najmniej tak wysoka jak kolumna po jej lewej stronie. Ile najmniej cegieł trzeba dołożyć?'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wysokości kolumn.'],
            output_format: ['Jedna liczba — liczba dołożonych cegieł.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '6\n3 1 4 2 2 5', note: 'Po dołożeniu: 3, 3, 4, 4, 4, 5. Dołożono 2 + 2 + 2 = 6 cegieł.' }],
            hint: R`Kolumna i musi sięgnąć co najmniej tak wysoko, jak najwyższa z kolumn przed nią i ona sama, czyli pm[i]. Więcej nie trzeba. Odpowiedź to suma pm[i] - a[i]. Może wyjść nawet 10⁴ · 10⁹ = 10¹³, więc long long.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e9 }),
            tests: (r) => ['1\n5', '4\n1 2 3 4', '4\n4 3 2 1', '3\n1000000000 1 1', `40\n${lin(r.arr(40, 1, 20))}`, `7000\n${lin(r.arr(7000, 1, 1000000000))}`, `7000\n1000000000 ${lin(r.arr(6999, 1, 1000))}`, `10000\n${lin(P.trend(r, 10000, 9, 5000, 1))}`],
            solve: (inp) => { const a = nums(inp).slice(1); return String(P.suma(pmax(a).map((x, i) => x - a[i]))); },
            cpp: A1 + R`    long long rekord = 0, cegly = 0;
    for (int i = 1; i <= n; i++) {
        rekord = max(rekord, a[i]);
        cegly += rekord - a[i];
    }
    cout << cegly << "\n";
` + KON,
        },
        {
            id: 'pm-b-kontuzja', krok: 10, level: 'latwe',
            title: 'Przed kontuzją i po niej',
            short: 'Zawodnik opuścił mecz numer k. Czy lepszy wynik miał wcześniej, czy później?',
            tags: ['pm[k − 1] kontra sm[k + 1]', 'pusta strona = 0'],
            statement: ['Koszykarz w n meczach zdobył kolejno a₁, …, aₙ punktów. Dziennikarz zadaje q pytań o mecz k: czy najlepszy wynik sprzed tego meczu (mecze 1…k − 1) jest większy od najlepszego wyniku po nim (mecze k + 1…n)? Sam mecz k pomijamy. Jeśli po którejś stronie nie ma żadnego meczu, jej najlepszy wynik to 0.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — punkty.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy: PRZED, PO albo REMIS.'],
            constraints: ['1 ≤ n, q ≤ 4000', '0 ≤ aᵢ ≤ 100', '1 ≤ k ≤ n'],
            examples: [{ input: '6 4\n12 30 8 25 30 7\n1\n2\n3\n5', note: 'k = 3: przed nim najwięcej 30, po nim też 30 — remis. k = 5: przed nim 30, po nim tylko 7.' }],
            hint: R`Zbuduj pm od lewej i sm od prawej w tablicach o rozmiarze n + 2, z zerami w polach 0 i n + 1. Dla pytania k porównaj pm[k - 1] z sm[k + 1]. Dzięki zerom na brzegach nie potrzebujesz osobnego warunku dla k = 1 i k = n.`,
            check: P.sprawdzPytK({ maxN: 4000, maxQ: 4000, lo: 0, hi: 100 }),
            tests: (r) => ['1 1\n5\n1', '2 2\n0 0\n1\n2', '3 3\n1 2 3\n1\n2\n3', P.zPytK(r, r.arr(30, 0, 12), 30), P.zPytK(r, r.arr(4000, 0, 100), 4000), P.zPytK(r, P.trend(r, 2000, 0.03, 30).concat(P.trend(r, 2000, 0.03, 30).reverse()), 4000), P.zPytK(r, P.trend(r, 4000, 0.02, 20).reverse(), 4000)],
            solve: (inp) => { const [n, q, ...v] = nums(inp); const l = pmax([0, ...v.slice(0, n), 0]), p = smax([0, ...v.slice(0, n), 0]); return v.slice(n, n + q).map((k) => (l[k - 1] > p[k + 1] ? 'PRZED' : l[k - 1] < p[k + 1] ? 'PO' : 'REMIS')).join('\n'); },
            cpp: AQ + R`    vector<long long> pm(n + 2, 0), sm(n + 2, 0);
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    while (q--) {
        int k;
        cin >> k;
        if (pm[k - 1] > sm[k + 1]) cout << "PRZED\n";
        else if (pm[k - 1] < sm[k + 1]) cout << "PO\n";
        else cout << "REMIS\n";
    }
` + KON,
        },
        {
            id: 'pm-b-alarm', krok: 10, level: 'latwe',
            title: 'Alarm w szklarni',
            short: 'Alarm włącza się, gdy wahania od początku dnia dojdą do x stopni. O której?',
            tags: ['pm − pn ≥ x', 'pierwszy moment'],
            statement: ['Czujnik w szklarni zapisuje temperaturę co minutę. Alarm włącza się w pierwszej minucie, w której różnica między najwyższą a najniższą temperaturą od początku pomiarów wynosi co najmniej x. Wypisz numer tej minuty albo słowo NIE, jeśli alarm się nie włączy.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i x.', 'W drugim wierszu n liczb — temperatury (w dziesiątych częściach stopnia).'],
            output_format: ['Numer minuty albo słowo NIE.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ x ≤ 10⁶', '−10⁵ ≤ każda temperatura ≤ 10⁵'],
            examples: [{ input: '6 50\n210 230 200 245 251 190', note: 'Po czwartej minucie wahania to 245 − 200 = 45. Po piątej: 251 − 200 = 51.' }, { input: '3 100\n-20 -10 0', note: 'Największa różnica to 20.' }],
            hint: R`W jednej pętli poprawiaj maks i mini, a zaraz potem sprawdzaj maks - mini >= x. Po znalezieniu wypisz numer i zakończ program (return 0). Zacznij od pierwszej liczby — start od zera daje fałszywy alarm, gdy wszystkie temperatury są wysokie.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5, k: 2, nagl: ([, x]) => x >= 1 && x <= 1e6 }),
            tests: (r) => ['1 1\n900', '2 5\n0 5', '2 6\n0 5', '4 3\n100 101 102 101', `10000 19000\n${lin(P.trend(r, 10000, 2, 300))}`, `10000 19990\n${lin(P.trend(r, 10000, 2, 300, -50000).reverse())}`, `10000 1000\n${lin(r.arr(10000, 500, 1499))}`, `10000 199990\n${lin(r.arr(10000, -100000, 100000))}`],
            solve: (inp) => { const [, x, ...a] = nums(inp); const g = pmax(a), d = pmin(a); const i = g.findIndex((v, j) => v - d[j] >= x); return i < 0 ? 'NIE' : String(i + 1); },
            cpp: H + R`int main() {
    int n, x;
    cin >> n >> x;
    int maks = 0, mini = 0;
    for (int i = 1; i <= n; i++) {
        int t;
        cin >> t;
        if (i == 1) maks = mini = t;
        maks = max(maks, t);
        mini = min(mini, t);
        if (maks - mini >= x) {
            cout << i << "\n";
            return 0;
        }
    }
    cout << "NIE\n";
` + KON,
        },
        {
            id: 'pm-b-myjnia', krok: 10, level: 'latwe',
            title: 'Kolejka do myjni',
            short: 'Myjnia ma jedno stanowisko. Kiedy skończy ostatnie auto i kto czekał najdłużej?',
            tags: ['koniec = max(koniec, przyjazd) + czas', 'rekord czekania'],
            statement: ['Do myjni z jednym stanowiskiem przyjeżdża po kolei n aut. Auto i przyjeżdża w minucie bᵢ (minuty nie maleją) i jest myte tᵢ minut. Mycie zaczyna się od razu, gdy stanowisko jest wolne, a w przeciwnym razie auto czeka, aż skończy się mycie wszystkich poprzednich. Wypisz minutę, w której skończy się mycie ostatniego auta, i najdłuższy czas czekania.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z następnych n wierszy dwie liczby: bᵢ i tᵢ.'],
            output_format: ['Dwie liczby: koniec mycia ostatniego auta i najdłuższe czekanie.'],
            constraints: ['1 ≤ n ≤ 4000', '0 ≤ b₁ ≤ b₂ ≤ … ≤ bₙ ≤ 10⁹', '1 ≤ tᵢ ≤ 10⁹'],
            examples: [{ input: '4\n0 10\n4 5\n6 3\n30 7', note: 'Auto 1: 0–10. Auto 2 czeka 6 minut: 10–15. Auto 3 czeka 9 minut: 15–18. Auto 4 przyjeżdża w minucie 30 i nie czeka: 30–37.' }],
            hint: R`Auto może zacząć najwcześniej, gdy samo przyjedzie ORAZ gdy poprzednie skończy: start = max(koniec, b). Czekanie to start - b, a nowy koniec to start + t. Na początku koniec = 0. Czasy sumują się do 4 · 10¹², więc long long.`,
            check: (inp) => { const [n, ...v] = nums(inp); return n >= 1 && n <= 4000 && v.length === 2 * n && v.every((x, i) => (i % 2 ? x >= 1 && x <= 1e9 : x >= 0 && x <= 1e9 && (i < 2 || v[i - 2] <= x))) ? null : 'dane'; },
            tests: (r) => { const f = (n, mb, mt) => `${n}\n${pary(r.arr(n, 0, mb).sort((a, b) => a - b).map((b) => [b, r.int(1, mt)]))}`; return ['1\n5 3', '3\n0 1\n1 1\n2 1', '3\n7 5\n7 5\n7 5', f(20, 100, 12), f(4000, 1000000, 390), f(4000, 1000000000, 1000000000), f(4000, 1000000000, 1000)]; },
            solve: (inp) => { const [n, ...v] = nums(inp); let k = 0, c = 0; for (let i = 0; i < n; i++) { const s = Math.max(k, v[2 * i]); c = Math.max(c, s - v[2 * i]); k = s + v[2 * i + 1]; } return `${k} ${c}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    long long koniec = 0, czekanie = 0;
    for (int i = 0; i < n; i++) {
        long long b, t;
        cin >> b >> t;
        long long start = max(koniec, b);
        czekanie = max(czekanie, start - b);
        koniec = start + t;
    }
    cout << koniec << " " << czekanie << "\n";
` + KON,
        },
        {
            id: 'pm-b-literki', krok: 10, level: 'latwe',
            title: 'Wcześniejsza literka',
            short: 'Czy na lewo od danej litery stoi jakaś wcześniejsza w alfabecie? Minimum działa też dla znaków.',
            tags: ['min na znakach char', 'minimum przed i'],
            statement: ['W rzędzie leżą karty z literami i tworzą napis s. Przy każdej karcie zadajemy pytanie: czy gdzieś na lewo od niej leży karta z literą wcześniejszą w alfabecie? Wypisz napis tej samej długości: T w miejscach, gdzie odpowiedź brzmi „tak”, i N tam, gdzie „nie”.'],
            input_format: ['Jeden wiersz z napisem s złożonym z małych liter od a do z.'],
            output_format: ['Jeden wiersz — napis z liter T i N.'],
            constraints: ['1 ≤ długość s ≤ 25 000'],
            examples: [{ input: 'kotek', note: 'k: nic nie ma z lewej — N. o: jest k — T. t: T. e: wcześniejsze litery to k, o, t, żadna nie jest przed e — N. k: jest e — T.' }],
            hint: R`Znaki porównuje się jak liczby: 'a' < 'b'. Trzymaj najmniejszą literę do tej pory: char mini = 'z'. Dla każdej litery c najpierw sprawdź mini < c (wtedy T), a potem mini = min(mini, c). Start od 'z' jest bezpieczny, bo nic nie jest większe od 'z'.`,
            check: (inp) => (/^[a-z]{1,25000}$/.test(inp) ? null : 'napis'),
            tests: (r) => ['a', 'z', 'zz', 'abc', 'cba', 'zyxabcaz', r.word(60), r.word(25000), 'z'.repeat(12000) + 'y'.repeat(500) + r.word(12500, 'yz')],
            solve: (inp) => { const s = [...inp.trim()]; const d = smin(s.map((c) => c.charCodeAt(0)).reverse()).reverse(); return s.map((c, i) => (i && d[i - 1] < c.charCodeAt(0) ? 'T' : 'N')).join(''); },
            cpp: H + R`int main() {
    string s;
    cin >> s;
    char mini = 'z';
    for (char c : s) {
        if (mini < c) cout << 'T';
        else cout << 'N';
        mini = min(mini, c);
    }
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-b-kangur', krok: 10, level: 'latwe',
            title: 'Skoki kangura',
            short: 'Z kamienia i kangur skacze najwyżej o a[i] do przodu. Dokąd najdalej dotrze?',
            tags: ['zasięg = max(zasięg, i + a[i])', 'stop, gdy i > zasięg'],
            statement: ['W rzece leży n kamieni o numerach od 1 do n. Kangur stoi na kamieniu 1. Z kamienia i może skoczyć na dowolny z następnych aᵢ kamieni (dla aᵢ = 0 nie może skoczyć wcale). Wypisz TAK, jeśli kangur może dotrzeć do kamienia n. W przeciwnym razie wypisz numer najdalszego kamienia, do którego da się dotrzeć.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — a₁, …, aₙ.'],
            output_format: ['Słowo TAK albo numer kamienia.'],
            constraints: ['1 ≤ n ≤ 10 000', '0 ≤ aᵢ ≤ n'],
            examples: [{ input: '6\n2 0 1 2 0 0', note: 'Z 1 na 3, z 3 na 4, z 4 na 6.' }, { input: '6\n2 1 0 0 5 1', note: 'Z kamieni 1 i 2 sięga się najdalej do 3, a z 3 nie da się skoczyć. Piątka na kamieniu 5 nic nie pomoże.' }],
            hint: R`Zasięg to najdalszy kamień, na który można skoczyć z kamieni obejrzanych do tej pory — maksimum prefiksowe liczb i + a[i]. Idź po i od 1 do n. Jeśli i > zasięg, kamień i jest nieosiągalny i trzeba przerwać. W przeciwnym razie zasieg = max(zasieg, i + a[i]). Na początku zasięg to 1.`,
            check: (inp) => { const [n, ...a] = nums(inp); return n >= 1 && n <= 10000 && a.length === n && P.w(a, 0, n) ? null : 'dane'; },
            tests: (r) => { const f = (a) => `${a.length}\n${lin(a)}`; return ['1\n0', '2\n0 2', '2\n1 0', f([1, 1, 1, 1, 0]), f([4, 0, 0, 0, 0]), f([3, 0, 0, 0, 9, 1, 1, 1, 1]), f(r.arr(40, 0, 3)), f(r.arr(10000, 1, 5)), f(r.arr(10000, 0, 9)), f([...r.arr(7000, 3, 8), ...Array(20).fill(0), ...r.arr(2980, 1, 9)]), f([...Array(9999).fill(1), 0])]; },
            solve: (inp) => { const [n, ...a] = nums(inp); const d = Array(n).fill(false); d[0] = true; let k = 0; for (let i = 0; i < n; i++) if (d[i]) { k = i; for (let j = 1; j <= a[i] && i + j < n; j++) d[i + j] = true; } return k === n - 1 ? 'TAK' : String(k + 1); },
            cpp: A1 + R`    long long zasieg = 1;
    for (int i = 1; i <= n && i <= zasieg; i++) {
        zasieg = max(zasieg, i + a[i]);
    }
    if (zasieg >= n) cout << "TAK\n";
    else cout << zasieg << "\n";
` + KON,
        },
        {
            id: 'pm-b-remont', krok: 10, level: 'latwe',
            title: 'Remont k domów',
            short: 'Ekipa wyciszy k sąsiednich domów. Który kawałek wybrać, żeby reszta była jak najcichsza?',
            tags: ['max(pm[i − 1], sm[i + k])', 'wycięte okno'],
            statement: ['Przy ulicy stoi n domów, z i-tego dobiega hałas aᵢ. Ekipa może całkowicie wyciszyć dokładnie k sąsiednich domów. Hałas na ulicy to potem największy hałas spośród pozostałych domów. Wypisz najmniejszy możliwy hałas i numer pierwszego wyciszonego domu (najmniejszy, jeśli możliwości jest kilka).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb — hałas.'],
            output_format: ['Dwie liczby: hałas i numer pierwszego domu.'],
            constraints: ['2 ≤ n ≤ 10 000', '1 ≤ k < n', '0 ≤ aᵢ ≤ 10⁵'],
            examples: [{ input: '7 3\n5 9 2 8 4 6 3', note: 'Wyciszamy domy 2, 3 i 4 (hałas 9, 2, 8). Zostają 5, 4, 6, 3, więc hałas to 6.' }],
            hint: R`Gdy wyciszone są domy od i do i + k - 1, zostaje prefiks 1…i - 1 i sufiks i + k…n. Największy hałas to max(pm[i - 1], sm[i + k]). Sprawdź każde i od 1 do n - k + 1. Pola pm[0] i sm[n + 1] mają być zerami.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e5, k: 2, nagl: ([n, k]) => n >= 2 && k >= 1 && k < n }),
            tests: (r) => ['2 1\n5 5', '2 1\n3 9', '5 4\n1 2 3 4 5', '5 1\n7 1 1 1 7', `40 6\n${lin(r.arr(40, 0, 50))}`, `10000 100\n${lin(r.arr(10000, 0, 100000))}`, `10000 100\n${lin(r.arr(4000, 0, 50000).concat(r.arr(80, 50000, 100000), r.arr(5920, 0, 50000)))}`, `10000 9999\n${lin(r.arr(10000, 0, 100000))}`],
            solve: (inp) => { const [n, k, ...a] = nums(inp); const l = pmax([0, ...a, 0]), p = smax([0, ...a, 0]); let b = Infinity, g = 0; for (let i = 1; i + k - 1 <= n; i++) { const x = Math.max(l[i - 1], p[i + k]); if (x < b) { b = x; g = i; } } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int n, k;
    cin >> n >> k;
    vector<int> a(n + 2, 0), pm(n + 2, 0), sm(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    int naj = INT_MAX, gdzie = 0;
    for (int i = 1; i + k - 1 <= n; i++) {
        int halas = max(pm[i - 1], sm[i + k]);
        if (halas < naj) {
            naj = halas;
            gdzie = i;
        }
    }
    cout << naj << " " << gdzie << "\n";
` + KON,
        },
        {
            id: 'pm-b-dwa-pudelka', krok: 10, level: 'latwe',
            title: 'Dwa pudełka kredek',
            short: 'Przetnij rząd kredek na dwie części, żeby w każdej kredki były jak najbardziej podobne.',
            tags: ['pm − pn z lewej', 'sm − sn z prawej', 'najlepsze cięcie'],
            statement: ['W rzędzie leży n kredek o długościach aᵢ. Pierwsze kilka (co najmniej jedna) trafi do lewego pudełka, a reszta (też co najmniej jedna) do prawego. Nieporządek w pudełku to różnica między najdłuższą a najkrótszą kredką. Wypisz najmniejszą możliwą sumę nieporządków w obu pudełkach.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — długości kredek.'],
            output_format: ['Jedna liczba — najmniejsza suma.'],
            constraints: ['2 ≤ n ≤ 10 000', '1 ≤ aᵢ ≤ 10⁵'],
            examples: [{ input: '6\n10 12 11 30 33 31', note: 'Po trzeciej kredce: (12 − 10) + (33 − 30) = 5.' }, { input: '2\n1 100', note: 'W każdym pudełku jedna kredka, więc nie ma żadnego nieporządku.' }],
            hint: R`Potrzebujesz czterech tablic: pm i pn od lewej oraz sm i sn od prawej. Dla cięcia po i (od 1 do n - 1) koszt to (pm[i] - pn[i]) + (sm[i + 1] - sn[i + 1]). Weź najmniejszy.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e5, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['3\n5 5 5', '3\n1 9 1', '4\n1 2 3 4', `40\n${lin(r.arr(40, 1, 60))}`, `10000\n${lin(r.arr(3000, 1000, 20000).concat(r.arr(7000, 60000, 80000)))}`, `10000\n${lin(r.arr(10000, 1, 100000))}`, `10000\n${lin([1, ...r.arr(9999, 50000, 60000)])}`],
            solve: (inp) => { const a = nums(inp).slice(1); const A = pmax(a), B = pmin(a), C = smax(a), D = smin(a); let b = Infinity; for (let i = 0; i + 1 < a.length; i++) b = Math.min(b, A[i] - B[i] + C[i + 1] - D[i + 1]); return String(b); },
            cpp: A1 + R`    vector<long long> pm(n + 2), pn(n + 2), sm(n + 2), sn(n + 2);
    pm[1] = pn[1] = a[1];
    for (int i = 2; i <= n; i++) {
        pm[i] = max(pm[i - 1], a[i]);
        pn[i] = min(pn[i - 1], a[i]);
    }
    sm[n] = sn[n] = a[n];
    for (int i = n - 1; i >= 1; i--) {
        sm[i] = max(sm[i + 1], a[i]);
        sn[i] = min(sn[i + 1], a[i]);
    }
    long long naj = 1000000000;
    for (int i = 1; i < n; i++) naj = min(naj, (pm[i] - pn[i]) + (sm[i + 1] - sn[i + 1]));
    cout << naj << "\n";
` + KON,
        },
        // ================================================================ średnie
        {
            id: 'pm-b-trzy-drzewa', krok: 10, level: 'srednie',
            title: 'Trzy coraz wyższe drzewa',
            short: 'Ile drzew może stać w środku trójki: niższe — ono — wyższe?',
            tags: ['pn[j − 1] < a[j] < sm[j + 1]', 'wystarczy jeden świadek'],
            statement: ['W alei rośnie n drzew. Drzewo j jest dobrym środkiem, jeśli gdzieś na lewo od niego rośnie drzewo ściśle niższe, a gdzieś na prawo — ściśle wyższe. Wypisz, ile jest dobrych środków, a w drugim wierszu ich numery.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wysokości drzew.'],
            output_format: ['W pierwszym wierszu liczba dobrych środków.', 'W drugim wierszu ich numery, rosnąco. Jeśli nie ma żadnego, drugiego wiersza nie wypisuj.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ każda wysokość ≤ 10⁶'],
            examples: [{ input: '7\n5 3 4 8 6 7 2', note: 'Drzewo 3 (4): z lewej jest 3, z prawej 8. Drzewo 5 (6): z lewej 5, z prawej 7. Drzewo 4 (8) nie ma wyższego z prawej.' }],
            hint: R`Pytanie „czy istnieje niższe na lewo” to pytanie o NAJNIŻSZE na lewo: jeśli nawet ono nie jest niższe, to żadne nie jest. Warunek: pn[j - 1] < a[j] oraz a[j] < sm[j + 1]. Wartownicy: pn[0] = bardzo duża liczba, sm[n + 1] = 0.`,
            check: P.sprawdzCiag({ maxN: 5000, lo: 1, hi: 1e6 }),
            tests: (r) => ['1\n5', '3\n1 2 3', '3\n3 2 1', '4\n2 2 2 2', '5\n1 1 2 2 3', `40\n${lin(r.arr(40, 1, 30))}`, `5000\n${lin(r.arr(5000, 1, 1000000))}`, `5000\n${lin(P.trend(r, 5000, 150, 30000, 1).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1), n = a.length, l = pmin(a), p = smax(a); const g = a.map((x, i) => i).filter((i) => i > 0 && i < n - 1 && l[i - 1] < a[i] && a[i] < p[i + 1]).map((i) => i + 1); return g.length + (g.length ? '\n' + lin(g) : ''); },
            cpp: A1 + R`    vector<long long> pn(n + 2, 2000000000), sm(n + 2, 0);
    for (int i = 1; i <= n; i++) pn[i] = min(pn[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    vector<int> dobre;
    for (int j = 1; j <= n; j++) {
        if (pn[j - 1] < a[j] && a[j] < sm[j + 1]) dobre.push_back(j);
    }
    cout << dobre.size() << "\n";
    for (int x : dobre) cout << x << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-b-sortowanie-kawalkami', krok: 10, level: 'srednie',
            title: 'Sortowanie po kawałkach',
            short: 'Potnij ciąg na jak najwięcej części, posortuj każdą osobno — i niech całość wyjdzie posortowana.',
            tags: ['cięcie, gdy pm[i] ≤ sn[i + 1]', 'długości części'],
            statement: ['Podany jest ciąg n liczb. Tniemy go na spójne części, każdą część sortujemy osobno (rosnąco) i ustawiamy je z powrotem w tej samej kolejności. Cały ciąg ma być wtedy posortowany niemalejąco. Na ile najwięcej części można go pociąć? Wypisz też długości tych części.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['W pierwszym wierszu liczba części.', 'W drugim wierszu długości kolejnych części.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '8\n2 1 3 3 7 5 6 9', note: 'Części: 2 1, 3, 3, 7 5 6, 9. Po posortowaniu każdej wychodzi 1 2 3 3 5 6 7 9.' }],
            hint: R`Po miejscu i wolno ciąć, gdy nic z lewej części nie musi przejść na prawo: każda liczba z lewej jest mniejsza lub równa każdej z prawej. To warunek pm[i] <= sn[i + 1] (tu równość jest dozwolona). Każde takie miejsce możesz wykorzystać, bo cięcia sobie nie przeszkadzają. Długość części to odległość między sąsiednimi cięciami.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e6 }),
            tests: (r) => ['1\n5', '4\n4 3 2 1', '4\n1 2 3 4', '5\n2 2 2 2 2', '6\n1 3 2 2 5 4', `40\n${lin(kawalki(r, 40, 6))}`, `10000\n${lin(kawalki(r, 10000, 9))}`, `10000\n${lin(P.trend(r, 10000, 90, 500, 1))}`, `9000\n${lin(r.arr(9000, 1, 1000000))}`],
            solve: (inp) => { const a = nums(inp).slice(1), m = pmax(a), d = smin(a); const w = []; let o = 0; for (let i = 0; i < a.length; i++) if (i === a.length - 1 || m[i] <= d[i + 1]) { w.push(i + 1 - o); o = i + 1; } return w.length + '\n' + lin(w); },
            cpp: A1 + R`    vector<long long> sn(n + 2, 2000000000);
    for (int i = n; i >= 1; i--) sn[i] = min(sn[i + 1], a[i]);
    vector<int> dl;
    long long pm = 0;
    int ostatnie = 0;
    for (int i = 1; i <= n; i++) {
        pm = max(pm, a[i]);
        if (pm <= sn[i + 1]) {
            dl.push_back(i - ostatnie);
            ostatnie = i;
        }
    }
    cout << dl.size() << "\n";
    for (int x : dl) cout << x << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-b-mnozenie-trojki', krok: 10, level: 'srednie',
            title: 'Gra w trzy karty',
            short: 'Wybierz trzy karty po kolei: różnica dwóch pierwszych razy trzecia. Która trójka najlepsza?',
            tags: ['ustal środek j', '(pm[j − 1] − a[j]) · sm[j + 1]', 'long long'],
            statement: ['Na stole leży w rzędzie n kart z liczbami dodatnimi. Gracz wybiera trzy karty i < j < k i dostaje (aᵢ − aⱼ) · aₖ punktów. Wypisz największy możliwy wynik. Jeśli każda trójka daje wynik ujemny, gracz rezygnuje i dostaje 0.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — największy wynik.'],
            constraints: ['3 ≤ n ≤ 10 000', '1 ≤ aᵢ ≤ 10⁶'],
            examples: [{ input: '6\n6 9 2 5 1 7', note: 'Karty 9, 1, 7: (9 − 1) · 7 = 56. Karty 9, 2, 7 dają tylko 49.' }, { input: '3\n1 2 3', note: '(1 − 2) · 3 jest ujemne.' }],
            hint: R`Ustal środkową kartę j. Karta aₖ jest dodatnia, więc im większa różnica, tym lepiej: aᵢ ma być największe z lewej, a aₖ — największe z prawej. Policz (pm[j - 1] - a[j]) * sm[j + 1] dla każdego j od 2 do n - 1. Wynik sięga 10¹², więc long long.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e6, nagl: ([n]) => n >= 3 }),
            tests: (r) => ['3\n9 1 9', '3\n5 5 5', '5\n5 4 3 2 1', `40\n${lin(r.arr(40, 1, 30))}`, `10000\n${lin(r.arr(10000, 1, 1000000))}`, `10000\n${lin(P.trend(r, 10000, 90, 3000, 1))}`, `10000\n${lin(P.trend(r, 10000, 90, 3000, 1).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1), l = pmax(a), p = smax(a); let b = 0; for (let j = 1; j + 1 < a.length; j++) b = Math.max(b, (l[j - 1] - a[j]) * p[j + 1]); return String(b); },
            cpp: A1 + R`    vector<long long> pm(n + 2, 0), sm(n + 2, 0);
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    long long naj = 0;
    for (int j = 2; j <= n - 1; j++) naj = max(naj, (pm[j - 1] - a[j]) * sm[j + 1]);
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-b-ogrodzenie-bez-jednego', krok: 10, level: 'srednie',
            title: 'Płot bez jednej owcy',
            short: 'Jedną owcę oddajesz sąsiadowi. Jaki najmniejszy prostokątny płot otoczy resztę?',
            tags: ['osiem tablic albo jedna funkcja', 'min i max dla x i dla y'],
            statement: ['Na pastwisku stoi n owiec, i-ta w punkcie (xᵢ, yᵢ). Gospodarz odda dokładnie jedną owcę, a resztę otoczy najmniejszym prostokątnym płotem o bokach równoległych do osi (owce mogą stać na płocie, prostokąt może mieć pole 0). Wypisz najmniejsze możliwe pole.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z następnych n wierszy dwie liczby: xᵢ i yᵢ.'],
            output_format: ['Jedna liczba — najmniejsze pole.'],
            constraints: ['2 ≤ n ≤ 5000', '−10⁶ ≤ xᵢ, yᵢ ≤ 10⁶'],
            examples: [{ input: '4\n1 1\n4 2\n2 5\n20 9', note: 'Bez owcy (20, 9) zostaje prostokąt o bokach 3 i 4, pole 12.' }],
            hint: R`Po usunięciu owcy i najmniejszy x to min(najmniejszy z lewej, najmniejszy z prawej), tak samo trzy pozostałe wartości. Napisz jedną funkcję, która dla ciągu liczb i dla każdego i oddaje rozstęp bez i, czyli max(pm[i - 1], sm[i + 1]) - min(pn[i - 1], sn[i + 1]). Wywołaj ją dla x i dla y, a potem pomnóż wyniki i weź najmniejszy iloczyn. Pole sięga 4 · 10¹².`,
            check: (inp) => { const [n, ...v] = nums(inp); return n >= 2 && n <= 5000 && v.length === 2 * n && P.w(v, -1e6, 1e6) ? null : 'dane'; },
            tests: (r) => { const f = (z) => `${z.length}\n${pary(z)}`; const l = (n, a, b) => Array.from({ length: n }, () => [r.int(a, b), r.int(a, b)]); return ['2\n0 0\n5 5', '3\n0 0\n0 0\n9 9', '4\n0 0\n10 10\n0 10\n10 0', '4\n1 1\n4 2\n2 5\n20 -9', f(l(30, -20, 20)), f(l(5000, -1000000, 1000000)), f(r.shuffle([...l(4999, -1000, 1000), [900000, -800000]])), f([[-1000000, 5], ...l(4998, 0, 9000), [3, 1000000]])]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const f = (a) => { const s = a.slice().sort((x, y) => x - y); return a.map((x) => (x === s[n - 1] ? s[n - 2] : s[n - 1]) - (x === s[0] ? s[1] : s[0])); }; const X = f(v.filter((_, i) => i % 2 === 0)), Y = f(v.filter((_, i) => i % 2)); return String(P.mini(X.map((x, i) => Math.max(0, x) * Math.max(0, Y[i])))); },
            cpp: H + R`int n;

// w[i] = największa minus najmniejsza liczba, gdy pominiemy numer i
vector<long long> rozstepBez(const vector<long long> &a) {
    const long long INF = 1000000000;
    vector<long long> pm(n + 2, -INF), pn(n + 2, INF), sm(n + 2, -INF), sn(n + 2, INF), w(n + 2);
    for (int i = 1; i <= n; i++) {
        pm[i] = max(pm[i - 1], a[i]);
        pn[i] = min(pn[i - 1], a[i]);
    }
    for (int i = n; i >= 1; i--) {
        sm[i] = max(sm[i + 1], a[i]);
        sn[i] = min(sn[i + 1], a[i]);
    }
    for (int i = 1; i <= n; i++) w[i] = max(pm[i - 1], sm[i + 1]) - min(pn[i - 1], sn[i + 1]);
    return w;
}

int main() {
    cin >> n;
    vector<long long> x(n + 1), y(n + 1);
    for (int i = 1; i <= n; i++) cin >> x[i] >> y[i];
    vector<long long> wx = rozstepBez(x), wy = rozstepBez(y);
    long long naj = wx[1] * wy[1];
    for (int i = 2; i <= n; i++) naj = min(naj, wx[i] * wy[i]);
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-b-dwa-festiwale', krok: 10, level: 'srednie',
            title: 'Dwa festiwale',
            short: 'Możesz pojechać na najwyżej dwa festiwale, byle się nie pokrywały. Które wybrać?',
            tags: ['najlepszy do dnia d', 'pm na osi dni', 'w + naj[l − 1]'],
            statement: ['Latem odbywa się n festiwali. Festiwal i trwa od dnia lᵢ do dnia rᵢ (włącznie) i oceniasz go na wᵢ punktów. Możesz pojechać na najwyżej dwa festiwale, ale drugi musi zacząć się w dniu późniejszym niż ostatni dzień pierwszego. Wypisz największą możliwą sumę punktów.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z następnych n wierszy trzy liczby: lᵢ, rᵢ i wᵢ.'],
            output_format: ['Jedna liczba — największa suma.'],
            constraints: ['1 ≤ n ≤ 4000', '1 ≤ lᵢ ≤ rᵢ ≤ 10⁵', '1 ≤ wᵢ ≤ 10⁶'],
            examples: [{ input: '4\n1 4 10\n3 6 25\n5 7 12\n7 9 8', note: 'Festiwale 2 i 4: 25 + 8 = 33. Festiwale 1 i 3 dają 22. Festiwali 2 i 3 nie da się połączyć, bo dni 5 i 6 są wspólne.' }],
            hint: R`Na osi dni zapisz naj[r] = największa ocena festiwalu, który kończy się dokładnie w dniu r, i zrób z tego maksimum prefiksowe. Teraz naj[d] to najlepszy festiwal zakończony najpóźniej w dniu d. Dla każdego festiwalu jako drugiego policz w + naj[l - 1]. Gdy naj[l - 1] = 0, wychodzi po prostu jeden festiwal.`,
            check: (inp) => { const [n, ...v] = nums(inp); if (!(n >= 1 && n <= 4000 && v.length === 3 * n)) return 'rozmiar'; for (let i = 0; i < v.length; i += 3) if (!(v[i] >= 1 && v[i] <= v[i + 1] && v[i + 1] <= 1e5 && v[i + 2] >= 1 && v[i + 2] <= 1e6)) return 'festiwal'; return null; },
            tests: (r) => { const f = (n, m, d, w) => `${n}\n${pary(Array.from({ length: n }, () => { const l = r.int(1, m); return [l, Math.min(m, l + r.int(0, d)), r.int(1, w)]; }))}`; return ['1\n5 5 7', '2\n1 3 5\n3 4 6', '2\n1 3 5\n4 4 6', '3\n1 100000 1000000\n1 1 1\n2 2 1', f(20, 30, 8, 40), f(4000, 100000, 500, 1000000), f(4000, 100000, 90000, 1000000), f(4000, 100000, 100000, 1000)]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const z = Array.from({ length: n }, (_, i) => v.slice(3 * i, 3 * i + 3)); const a = z.slice().sort((x, y) => x[0] - y[0]), k = z.slice().sort((x, y) => x[1] - y[1]); let j = 0, m = 0, b = 0; for (const [l, , w] of a) { while (j < n && k[j][1] < l) m = Math.max(m, k[j++][2]); b = Math.max(b, m + w); } return String(b); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    const int M = 100000;
    vector<int> l(n), r(n), w(n), naj(M + 1, 0);
    for (int i = 0; i < n; i++) {
        cin >> l[i] >> r[i] >> w[i];
        naj[r[i]] = max(naj[r[i]], w[i]);
    }
    for (int d = 1; d <= M; d++) naj[d] = max(naj[d], naj[d - 1]);
    int wynik = 0;
    for (int i = 0; i < n; i++) wynik = max(wynik, w[i] + naj[l[i] - 1]);
    cout << wynik << "\n";
` + KON,
        },
        {
            id: 'pm-b-niepokonani', krok: 10, level: 'srednie',
            title: 'Niepokonani',
            short: 'Zawodnik odpada, gdy ktoś jest od niego i silniejszy, i szybszy. Kto zostaje?',
            tags: ['jedna cecha na osi', 'maksimum sufiksowe drugiej'],
            statement: ['Każdy z n zawodników ma siłę sᵢ i szybkość vᵢ. Zawodnik jest pokonany, jeśli istnieje ktoś, kto ma jednocześnie ściśle większą siłę i ściśle większą szybkość. Wypisz, ilu jest niepokonanych, a potem ich numery.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z następnych n wierszy dwie liczby: sᵢ i vᵢ.'],
            output_format: ['W pierwszym wierszu liczba niepokonanych.', 'W drugim wierszu ich numery, rosnąco.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ sᵢ, vᵢ ≤ 10⁶'],
            examples: [{ input: '5\n10 3\n7 8\n4 9\n7 2\n6 7', note: 'Zawodnika 4 (7, 2) pokonuje zawodnik 1 (10, 3). Zawodnika 5 (6, 7) pokonuje zawodnik 2 (7, 8). Pozostałych nikt.' }],
            hint: R`Ustaw siłę na osi: naj[s] = największa szybkość wśród osób o sile dokładnie s. Potem policz maksimum SUFIKSOWE: naj[s] = max(naj[s], naj[s + 1]) od końca. Teraz naj[s + 1] to największa szybkość wśród ściśle silniejszych. Zawodnik jest pokonany, gdy naj[s + 1] > v. Tablica potrzebuje 1 000 002 pól.`,
            check: (inp) => { const [n, ...v] = nums(inp); return n >= 1 && n <= 5000 && v.length === 2 * n && P.w(v, 1, 1e6) ? null : 'dane'; },
            tests: (r) => { const f = (z) => `${z.length}\n${pary(z)}`; return ['1\n1 1', '3\n5 5\n5 5\n5 5', '3\n5 1\n5 9\n6 9', '2\n1000000 1000000\n999999 999999', f(Array.from({ length: 30 }, () => [r.int(1, 15), r.int(1, 15)])), f(Array.from({ length: 5000 }, () => [r.int(1, 1000000), r.int(1, 1000000)])), f(Array.from({ length: 5000 }, () => { const s = r.int(1, 1000000); return [s, Math.max(1, Math.min(1000000, 1000001 - s - r.int(0, 300)))]; })), f(Array.from({ length: 5000 }, () => [r.int(1, 100), r.int(1, 100)]))]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const k = Array.from({ length: n }, (_, i) => i).sort((a, b) => v[2 * b] - v[2 * a]); let m = 0; const g = []; for (let i = 0; i < n;) { let j = i, t = m; while (j < n && v[2 * k[j]] === v[2 * k[i]]) { if (v[2 * k[j] + 1] >= m) g.push(k[j] + 1); t = Math.max(t, v[2 * k[j] + 1]); j++; } m = t; i = j; } return g.length + '\n' + lin(g.sort((a, b) => a - b)); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    const int M = 1000000;
    vector<int> s(n), v(n), naj(M + 2, 0);
    for (int i = 0; i < n; i++) {
        cin >> s[i] >> v[i];
        naj[s[i]] = max(naj[s[i]], v[i]);
    }
    for (int x = M; x >= 1; x--) naj[x] = max(naj[x], naj[x + 1]);
    vector<int> dobrzy;
    for (int i = 0; i < n; i++) {
        if (naj[s[i] + 1] <= v[i]) dobrzy.push_back(i + 1);
    }
    cout << dobrzy.size() << "\n";
    for (int x : dobrzy) cout << x << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-b-zaginiony-dziennik', krok: 10, level: 'srednie',
            title: 'Zaginiony dziennik',
            short: 'Zostały tylko rekordy, a wyniki zginęły. Ile różnych ciągów wyników pasuje?',
            tags: ['co wiadomo z pm', 'mnożenie możliwości', 'modulo'],
            statement: ['Trener zapisywał po każdym treningu rekord do tej pory: r₁, r₂, …, rₙ. Dziennik z samymi wynikami zaginął. Wiadomo tylko, że każdy wynik był liczbą całkowitą nie mniejszą niż 1. Ile różnych ciągów wyników daje dokładnie takie rekordy? Podaj resztę z dzielenia tej liczby przez 1 000 000 007. Jeśli trener się pomylił i żaden ciąg nie pasuje, wypisz 0.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — zapisane rekordy.'],
            output_format: ['Jedna liczba — liczba ciągów modulo 1 000 000 007.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ rᵢ ≤ 10⁹'],
            examples: [{ input: '4\n3 3 5 5', note: 'Pierwszy wynik to 3. Drugi: 1, 2 albo 3. Trzeci to dokładnie 5. Czwarty: od 1 do 5. Razem 1 · 3 · 1 · 5 = 15.' }, { input: '3\n4 2 6', note: 'Rekord nie może się zmniejszyć.' }],
            hint: R`Popatrz na dwa sąsiednie rekordy. Gdy r[i] > r[i - 1], rekord padł właśnie teraz, więc wynik to dokładnie r[i] — jedna możliwość. Gdy r[i] == r[i - 1], wynik mógł być dowolny od 1 do r[i] — r[i] możliwości. Gdy r[i] < r[i - 1], to błąd i odpowiedź to 0. Możliwości mnożysz, po każdym mnożeniu biorąc resztę: wynik = wynik * r[i] % MOD w long long.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e9 }),
            tests: (r) => ['1\n7', '3\n1 1 1', '3\n1 2 3', '2\n2 1', '5\n1000000000 1000000000 1000000000 1000000000 1000000000', '3\n5 5 4', `30\n${lin(pmax(r.arr(30, 1, 50)))}`, `7000\n${lin(pmax(P.trend(r, 7000, 100000, 3000000, 1)))}`, `7000\n${lin(pmax(r.arr(7000, 1, 1000000000)))}`],
            solve: (inp) => { const a = nums(inp).slice(1); let w = 1n; for (let i = 1; i < a.length; i++) { if (a[i] < a[i - 1]) return '0'; if (a[i] === a[i - 1]) w = w * BigInt(a[i]) % 1000000007n; } return String(w); },
            cpp: A1 + R`    const long long MOD = 1000000007;
    long long wynik = 1;
    for (int i = 2; i <= n; i++) {
        if (a[i] < a[i - 1]) wynik = 0;
        else if (a[i] == a[i - 1]) wynik = wynik * a[i] % MOD;
    }
    cout << wynik << "\n";
` + KON,
        },
        {
            id: 'pm-b-eliksir', krok: 10, level: 'srednie',
            title: 'Eliksir z trzech składników',
            short: 'Największa wartość p · a[i] + q · a[j] + r · a[k], gdy i ≤ j ≤ k. Współczynniki bywają ujemne!',
            tags: ['pm z liczb p · a[i]', 'trzy kolejne rekordy', 'ujemne mnożniki'],
            statement: ['Czarownica ma n fiolek ustawionych w rzędzie, i-ta ma moc aᵢ. Wybiera trzy fiolki o numerach i ≤ j ≤ k (mogą się powtarzać) i warzy eliksir o mocy p · aᵢ + q · aⱼ + r · aₖ. Liczby p, q i r są podane w przepisie. Wypisz największą możliwą moc eliksiru.'],
            input_format: ['W pierwszym wierszu cztery liczby: n, p, q i r.', 'W drugim wierszu n liczb — moce fiolek.'],
            output_format: ['Jedna liczba — największa moc.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁶ ≤ p, q, r, aᵢ ≤ 10⁶'],
            examples: [{ input: '5 2 -1 3\n4 -2 5 1 3', note: 'i = 1 (4), j = 2 (−2), k = 3 (5): 8 + 2 + 15 = 25.' }, { input: '3 1 1 1\n-5 -7 -6', note: 'Trzy razy ta sama fiolka: −15.' }],
            hint: R`Nie szukaj największego a[i], tylko największego iloczynu p * a[i] — przy ujemnym p najlepsza jest najmniejsza fiolka, ale max z iloczynów załatwi to sam. Idź od lewej i trzymaj trzy rekordy: A = max(A, p * x), B = max(B, A + q * x), C = max(C, B + r * x), w tej kolejności. Kolejność pozwala użyć tej samej fiolki kilka razy. Wszystkie zacznij od bardzo małej liczby, np. -4 · 10¹⁸, ale uważaj na przepełnienie: bezpieczniej ustawić je pierwszą fiolką.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e6, hi: 1e6, k: 4, nagl: ([, ...v]) => P.w(v, -1e6, 1e6) }),
            tests: (r) => ['1 -1 -2 -3\n5', '1 0 0 0\n-9', '3 1 -1 1\n1 2 3', '4 -1 1 -1\n3 1 4 2', `40 3 -2 5\n${lin(r.arr(40, -9, 9))}`, `8000 1000000 -1000000 1000000\n${lin(r.arr(8000, -1000000, 1000000))}`, `8000 -999999 -1000000 -7\n${lin(r.arr(8000, 1, 1000000))}`, `10000 -5 9 -8\n${lin(P.trend(r, 10000, 90, 3000, 1))}`],
            solve: (inp) => { const [, p, q, z, ...a] = nums(inp); const l = pmax(a.map((x) => p * x)), s = smax(a.map((x) => z * x)); let b = -Infinity; a.forEach((x, j) => { b = Math.max(b, l[j] + q * x + s[j]); }); return String(b); },
            cpp: H + R`int main() {
    int n;
    long long p, q, r;
    cin >> n >> p >> q >> r;
    long long A = 0, B = 0, C = 0;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        if (i == 1) {
            A = p * x;
            B = A + q * x;
            C = B + r * x;
        }
        A = max(A, p * x);
        B = max(B, A + q * x);
        C = max(C, B + r * x);
    }
    cout << C << "\n";
` + KON,
        },
        {
            id: 'pm-b-zalana-ulica', krok: 10, level: 'srednie',
            title: 'Zalana ulica: ile wody na odcinku?',
            short: 'Woda między słupkami i tysiące pytań o kawałki. Trzy tematy roadmapy w jednym zadaniu.',
            tags: ['min(pm, sm) − a', 'suma prefiksowa wody'],
            statement: ['Rząd n słupków ma wysokości a₁, …, aₙ. Po ulewie nad każdym słupkiem stoi woda aż do poziomu niższego z dwóch rekordów: najwyższego słupka od początku i najwyższego słupka od końca. Odpowiedz na q pytań: ile jednostek wody stoi łącznie nad słupkami od l do r?'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — wysokości słupków.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['q wierszy — odpowiedzi.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '0 ≤ każda wysokość ≤ 10⁹', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '8 3\n2 5 1 3 0 4 1 2\n1 8\n3 5\n6 7', note: 'Woda nad słupkami: 0, 0, 3, 1, 4, 0, 1, 0. Od 3 do 5 jest 3 + 1 + 4 = 8.' }],
            hint: R`Trzy etapy. (1) pm od lewej i sm od prawej. (2) woda[i] = min(pm[i], sm[i]) - a[i]. (3) Sumy prefiksowe wody: S[i] = S[i - 1] + woda[i]. Odpowiedź na pytanie to S[r] - S[l - 1]. Suma sięga 5 · 10¹², więc long long.`,
            check: P.sprawdz({ maxN: 5000, maxQ: 2000, lo: 0, hi: 1e9 }),
            tests: (r) => ['1 1\n5\n1 1', '3 2\n5 0 5\n1 3\n2 2', '4 1\n1 2 3 4\n1 4', P.zPytaniami(r, r.arr(30, 0, 12), 20), P.zPytaniami(r, r.arr(5000, 0, 1000000000), 2000), P.zPytaniami(r, [1000000000, ...r.arr(4998, 0, 9), 1000000000], 2000), P.zPytaniami(r, P.trend(r, 2500, 40, 50000).concat(P.trend(r, 2500, 40, 50000).reverse()), 2000)],
            solve: (inp) => { const [n, q, ...v] = nums(inp); const a = v.slice(0, n), l = pmax(a), p = smax(a); const s = pre(a.map((x, i) => Math.min(l[i], p[i]) - x)); return Array.from({ length: q }, (_, i) => s[v[n + 2 * i + 1]] - s[v[n + 2 * i] - 1]).join('\n'); },
            cpp: AQ + R`    vector<long long> pm(n + 2, 0), sm(n + 2, 0), S(n + 1, 0);
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    for (int i = 1; i <= n; i++) S[i] = S[i - 1] + min(pm[i], sm[i]) - a[i];
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << S[r] - S[l - 1] << "\n";
    }
` + KON,
        },
        {
            id: 'pm-b-krol-stolu', krok: 10, level: 'srednie',
            title: 'Król stołu do ping-ponga',
            short: 'Zwycięzca zostaje, przegrany idzie na koniec kolejki. Kto zagra w meczu numer k — nawet miliardowym?',
            tags: ['numer rekordzisty', 'po n − 1 meczach rządzi mistrz', 'modulo'],
            statement: ['W kolejce do stołu stoi n osób o różnych umiejętnościach a₁, …, aₙ. Mecz 1 rozgrywają osoby 1 i 2. Zawsze wygrywa lepsza. Zwycięzca zostaje przy stole, przegrany idzie na koniec kolejki, a do stołu podchodzi pierwsza osoba z kolejki. Odpowiedz na q pytań: kto gra w meczu numer k? Podaj najpierw numer osoby, która została przy stole (w meczu 1 jest to osoba 1), a potem tej, która podchodzi.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n różnych liczb — umiejętności.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy, w każdym dwa numery osób.'],
            constraints: ['2 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', '1 ≤ aᵢ ≤ 10⁶', '1 ≤ k ≤ 10¹⁸'],
            examples: [{ input: '4 5\n3 1 5 2\n1\n2\n3\n4\n7', note: 'Mecz 1: osoby 1 i 2, wygrywa 1. Mecz 2: osoby 1 i 3, wygrywa 3. Mecz 3: osoby 3 i 4, wygrywa 3. Przegrywali kolejno 2, 1, 4 i w tej kolejności wracają: mecz 4 to 3 i 2, mecz 5 to 3 i 1, mecz 6 to 3 i 4, mecz 7 to 3 i 2.' }],
            hint: R`W meczu k ≤ n - 1 przy stole jest najlepsza z osób 1…k (numer rekordzisty prefiksu), a podchodzi osoba k + 1. Zapisuj przegranych do vectora w kolejności porażek. Po n - 1 meczach mistrz całego ciągu zostaje już na zawsze, a w kolejce stoją przegrani w kolejności porażek. Mecz k ≥ n to mistrz i osoba przegrani[(k - n) % (n - 1)]. Liczba k musi być long long.`,
            check: (inp) => { const t = toks(inp), n = +t[0], q = +t[1]; if (!(n >= 2 && n <= 5000 && q >= 1 && q <= 2000 && t.length === 2 + n + q)) return 'rozmiar'; const a = t.slice(2, 2 + n).map(Number); if (new Set(a).size !== n || !P.w(a, 1, 1e6)) return 'umiejętności'; return t.slice(2 + n).every((x) => BigInt(x) >= 1n && BigInt(x) <= 10n ** 18n) ? null : 'k'; },
            tests: (r) => { const f = (a, k) => `${a.length} ${k.length}\n${lin(a)}\n${k.join('\n')}`; const w = (n, m) => { const s = new Set(); while (s.size < n) s.add(r.int(1, m)); return r.shuffle([...s]); }; return [f([1, 2], [1, 2, 3, 1000000000000000000n]), f([2, 1], [1, 2]), f([1, 2, 3, 4], [1, 2, 3, 4, 5, 6, 7]), f([4, 3, 2, 1], [1, 2, 3, 4, 5, 6, 7]), f(w(20, 100), Array.from({ length: 60 }, (_, i) => i + 1)), f(w(5000, 1000000), Array.from({ length: 2000 }, () => r.int(1, 5100))), f(w(5000, 1000000), Array.from({ length: 2000 }, () => r.big(1n, 10n ** 18n))), f(P.trend(r, 5000, 100, 90, 1), Array.from({ length: 2000 }, () => r.int(4000, 20000)))]; },
            solve: (inp) => { const t = toks(inp), n = +t[0], q = +t[1], a = t.slice(2, 2 + n).map(Number); const m = [], p = []; let g = 0; for (let k = 1; k < n; k++) { m.push(`${g + 1} ${k + 1}`); if (a[k] > a[g]) { p.push(g); g = k; } else p.push(k); } return t.slice(2 + n, 2 + n + q).map((x) => { const k = BigInt(x); return k < BigInt(n) ? m[Number(k) - 1] : `${g + 1} ${p[Number((k - BigInt(n)) % BigInt(n - 1))] + 1}`; }).join('\n'); },
            cpp: AQ + R`    vector<int> krol(n + 1);
    vector<int> przegrani;
    krol[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (a[i] > a[krol[i - 1]]) {
            krol[i] = i;
            przegrani.push_back(krol[i - 1]);
        } else {
            krol[i] = krol[i - 1];
            przegrani.push_back(i);
        }
    }
    while (q--) {
        long long k;
        cin >> k;
        if (k <= n - 1) cout << krol[k] << " " << k + 1 << "\n";
        else cout << krol[n] << " " << przegrani[(k - n) % (n - 1)] << "\n";
    }
` + KON,
        },
        {
            id: 'pm-b-waska-droga', krok: 10, level: 'srednie',
            title: 'Wąska droga',
            short: 'Nie ma wyprzedzania: szybkie auta utkną za wolnymi. W ilu grupach dojadą?',
            tags: ['sortowanie po miejscu', 'rekord czasu dojazdu', 'porównanie ułamków'],
            statement: ['Drogą o długości D kilometrów jedzie w tę samą stronę n aut. Auto i jest teraz na kilometrze xᵢ (każde na innym) i jedzie z prędkością vᵢ. Na drodze nie wolno wyprzedzać: gdy szybsze auto dogoni wolniejsze, jedzie dalej tuż za nim, jego prędkością. Auta, które dojeżdżają do kilometra D w tej samej chwili, tworzą grupę. Wypisz, ile będzie grup i ile aut ma największa z nich.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i D.', 'W każdym z następnych n wierszy dwie liczby: xᵢ i vᵢ.'],
            output_format: ['Dwie liczby: liczba grup i wielkość największej grupy.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ D ≤ 10⁹', '0 ≤ xᵢ < D', '1 ≤ vᵢ ≤ 10⁶'],
            examples: [{ input: '5 100\n90 5\n80 20\n70 10\n40 60\n0 25', note: 'Czasy samodzielnej jazdy, zaczynając od auta najbliżej celu: 2, 1, 3, 1, 4. Auto z kilometra 80 utknie za autem z 90 (grupa 2 aut), auto z 40 za autem z 70 (grupa 2 aut), a ostatnie jedzie samo.' }],
            hint: R`Posortuj auta od najbliższego celu. Auto dojedzie w chwili max(własny czas, czas auta przed nim), czyli czasy przyjazdu to maksima prefiksowe własnych czasów. Nowa grupa zaczyna się tylko wtedy, gdy własny czas jest ŚCIŚLE większy od rekordu. Czas to ułamek (D - x) / v. Żeby uniknąć liczb double, porównuj na krzyż: d1 / v1 > d2 / v2 znaczy d1 * v2 > d2 * v1 (w long long, bo wychodzi do 10¹⁵).`,
            check: (inp) => { const [n, D, ...v] = nums(inp); const x = v.filter((_, i) => i % 2 === 0); return n >= 1 && n <= 5000 && D >= 1 && D <= 1e9 && v.length === 2 * n && new Set(x).size === n && P.w(x, 0, D - 1) && P.w(v.filter((_, i) => i % 2), 1, 1e6) ? null : 'dane'; },
            tests: (r) => { const f = (n, D, mv, k = 0) => { const s = new Set(); while (s.size < n) s.add(r.int(0, D - 1)); return `${n} ${D}\n${pary([...s].map((x) => [x, k ? Math.max(1, Math.ceil((D - x) / k)) : r.int(1, mv)]))}`; }; return ['1 1\n0 1', '3 10\n0 10\n5 5\n9 1', '3 10\n9 1\n5 1\n0 1', f(30, 100, 9), f(5000, 1000000000, 1000000), f(5000, 6000, 3), f(5000, 1000000, 1000000, 10), f(4000, 1000000000, 2)]; },
            solve: (inp) => { const [n, D, ...v] = nums(inp); const z = Array.from({ length: n }, (_, i) => [D - v[2 * i], v[2 * i + 1]]).sort((a, b) => a[0] - b[0]); let r = null, g = 0, k = 0, b = 0; for (const c of z) { if (!r || c[0] * r[1] > r[0] * c[1]) { r = c; g++; k = 1; } else k++; b = Math.max(b, k); } return `${g} ${b}`; },
            cpp: H + R`int main() {
    int n;
    long long D;
    cin >> n >> D;
    vector<pair<long long, long long>> auta(n);     // (droga do celu, prędkość)
    for (auto &p : auta) {
        long long x, v;
        cin >> x >> v;
        p = {D - x, v};
    }
    sort(auta.begin(), auta.end());
    int grupy = 0, wGrupie = 0, naj = 0;
    long long rd = 0, rv = 1;                       // rekord czasu jako ułamek rd / rv
    for (auto [d, v] : auta) {
        if (d * rv > rd * v) {
            rd = d;
            rv = v;
            grupy++;
            wGrupie = 1;
        } else {
            wGrupie++;
        }
        naj = max(naj, wGrupie);
    }
    cout << grupy << " " << naj << "\n";
` + KON,
        },
        // ================================================================ trudne
        {
            id: 'pm-b-najdluzsza-wycieczka', krok: 10, level: 'trudne',
            title: 'Najdłuższa wycieczka pod górę',
            short: 'Milion punktów. Znajdź najbardziej odległą parę, w której koniec nie leży niżej niż początek.',
            tags: ['pn maleje, sm też maleje', 'dwa palce', 'generator'],
            statement: ['Szlak ma n punktów o wysokościach x₁, …, xₙ. ' + P.GEN_OPIS, 'Wycieczka zaczyna się w punkcie i, a kończy w punkcie j, gdzie i ≤ j oraz xᵢ ≤ xⱼ. Po drodze może być dowolnie: w górę i w dół. Wypisz największą możliwą długość wycieczki, czyli j − i.'],
            input_format: ['Jeden wiersz z pięcioma liczbami: n, s, a, b, m.'],
            output_format: ['Jedna liczba — największa długość.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '7 8 4 7 17', note: 'Wysokości: 8, 5, 10, 13, 8, 5, 10. Z punktu 1 (8) do punktu 7 (10) jest 6 kroków.' }, { input: '5 9 1 8 10', note: 'Wysokości: 9, 7, 5, 3, 1. Tylko w dół, więc zostaje wycieczka długości 0.' }],
            hint: R`Na start opłacają się tylko minima prefiksowe, a na koniec — maksima sufiksowe. Dla startu bierz pn[i], dla końca sm[j]. Obie tablice, czytane od lewej, nigdy nie rosną. Trzymaj dwa palce, i = 1 oraz j = 1. Jeśli pn[i] <= sm[j], to wycieczka od i (lub wcześniej) do j (lub dalej) istnieje: zapisz j - i i przesuń j. Jeśli nie, start jest za wysoko, więc przesuń i. Każdy palec idzie tylko w prawo, razem 2n kroków. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9 }),
            tests: (r) => ['1 0 0 0 1', '2 5 1 1 10', '2 5 1 9 10', P.losGen(r, 30, 100), P.losGen(r, 3000, 1000000), '1000000 999999999 1 999999000 1000000000', '1000000 999999930 1 999999930 999999937', '1000000 123456789 69621 11 999999937', '1000000 5 1 999999 1000000'],
            solve: (inp) => { const { gen: x } = zGen(inp); const d = pmin(x), g = smax(x); let i = 0, b = 0; for (let j = 0; j < x.length; j++) { while (d[i] > g[j]) i++; b = Math.max(b, j - i); } return String(b); },
            cpp: P.GEN + R`    vector<long long> pn(n + 2), sm(n + 2);
    pn[1] = x[1];
    for (int i = 2; i <= n; i++) pn[i] = min(pn[i - 1], x[i]);
    sm[n] = x[n];
    for (int i = n - 1; i >= 1; i--) sm[i] = max(sm[i + 1], x[i]);
    int i = 1, j = 1, naj = 0;
    while (j <= n) {
        if (pn[i] <= sm[j]) {
            naj = max(naj, j - i);
            j++;
        } else {
            i++;
        }
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-b-okres-na-plusie', krok: 10, level: 'trudne',
            title: 'Najdłuższy okres na plusie',
            short: 'Najdłuższy fragment o sumie co najmniej S, a liczby bywają ujemne. Prefiksy plus poprzednie zadanie.',
            tags: ['P[r] − P[l − 1] ≥ S', 'pn i sm na sumach', 'dwa palce'],
            statement: ['Firma działa n dni, a wynik dnia i to dᵢ = xᵢ − c (może być ujemny). ' + P.GEN_OPIS, 'Znajdź najdłuższy okres kolejnych dni, w którym suma wyników wynosi co najmniej S. Wypisz jego długość albo 0, jeśli takiego okresu nie ma.'],
            input_format: ['Jeden wiersz z siedmioma liczbami: n, s, a, b, m, c, S.'],
            output_format: ['Jedna liczba — długość najdłuższego okresu.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m', '0 ≤ c ≤ 10⁹', '1 ≤ S ≤ 10¹⁵'],
            examples: [{ input: '6 3 5 4 11 5 4', note: 'Ciąg x to 3, 8, 0, 4, 2, 3, a wyniki to −2, 3, −5, −1, −3, −2. Żaden okres nie daje 4.' }, { input: '6 9 7 1 10 4 5', note: 'Ciąg x to 9, 4, 9, 4, 9, 4, a wyniki to 5, 0, 5, 0, 5, 0. Wszystkie 6 dni daje 15.' }],
            hint: R`Policz sumy prefiksowe T[0…n] wyników. Szukasz najbardziej odległej pary u < r z T[r] - T[u] >= S. To poprzednie zadanie, tylko że na tablicy T i z zapasem S: potrzebujesz minimum prefiksowego T (dla u) i maksimum sufiksowego T (dla r). Dwa palce: jeśli sm[r] - pn[u] >= S, zapisz r - u i przesuń r, w przeciwnym razie przesuń u. Pilnuj, żeby u nie wyprzedziło r. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9, k: 2, dalej: ([c, S]) => c >= 0 && c <= 1e9 && S >= 1 && S <= 1e15 }),
            tests: (r) => ['1 5 0 0 9 4 1', '1 5 0 0 9 5 1', '1 5 0 0 9 9 1', `${P.losGen(r, 40, 20)} 10 5`, `${P.losGen(r, 40, 20)} 12 1`, `${P.losGen(r, 3000, 1000)} 500 2000`, '1000000 123456789 69621 11 999999937 500000000 1', '1000000 123456789 69621 11 999999937 500300000 100000000000', '1000000 0 0 1 2 0 1', '1000000 5 48271 3 999999937 1000000000 1', '1000000 77 16807 13 999999937 499000000 900000000000000'],
            solve: (inp) => { const { gen, v: [c, S] } = zGen(inp); const n = gen.length, t = new Float64Array(n + 1); for (let i = 0; i < n; i++) t[i + 1] = t[i] + gen[i] - c; const d = pmin(t), g = smax(t); let u = 0, b = 0; for (let r = 0; r <= n; r++) { while (u <= r && g[r] - d[u] < S) u++; if (u <= r) b = Math.max(b, r - u); else u = r; } return String(b); },
            cpp: H + R`int main() {
    int n;
    long long s, a, b, m, c, S;
    cin >> n >> s >> a >> b >> m >> c >> S;
    vector<long long> T(n + 1, 0);
    long long x = s;
    for (int i = 1; i <= n; i++) {
        T[i] = T[i - 1] + x - c;
        x = (x * a + b) % m;
    }
    vector<long long> pn(n + 1), sm(n + 1);
    pn[0] = T[0];
    for (int i = 1; i <= n; i++) pn[i] = min(pn[i - 1], T[i]);
    sm[n] = T[n];
    for (int i = n - 1; i >= 0; i--) sm[i] = max(sm[i + 1], T[i]);
    int u = 0, r = 0, naj = 0;
    while (r <= n) {
        if (sm[r] - pn[u] >= S) {
            naj = max(naj, r - u);
            r++;
        } else if (u < r) {
            u++;
        } else {
            r++;
        }
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-b-kogo-poprosic', krok: 10, level: 'trudne',
            title: 'Kogo poprosić o wyjście?',
            short: 'Jedna osoba wychodzi z rzędu. Kto ma to być, żeby najwięcej osób było widać z przodu?',
            tags: ['dwa największe do tej pory', 'kto kogo zasłania', 'licznik zysków'],
            statement: ['W rzędzie, jedna za drugą, stoi n osób o różnych wzrostach. Z przodu widać osobę wtedy, gdy jest wyższa od wszystkich, którzy stoją przed nią (pierwszą widać zawsze). Jedna osoba musi wyjść z rzędu. Wybierz ją tak, żeby potem było widać jak najwięcej osób. Wypisz jej numer (najmniejszy, jeśli jest kilka możliwości) i liczbę widocznych osób po jej wyjściu.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n różnych liczb — wzrosty, zaczynając od przodu.'],
            output_format: ['Dwie liczby: numer osoby i liczba widocznych.'],
            constraints: ['2 ≤ n ≤ 10 000', '1 ≤ wzrost ≤ 10⁶', 'wszystkie wzrosty są różne'],
            examples: [{ input: '6\n3 9 4 5 7 10', note: 'Teraz widać 3, 9 i 10. Gdy wyjdzie 9, widać 3, 4, 5, 7, 10 — pięć osób.' }, { input: '3\n1 2 3', note: 'Każdy, kto wyjdzie, był widoczny. Zostają dwie osoby.' }],
            hint: R`Osoba i jest niewidoczna tylko z powodu JEDNEJ osoby wtedy, gdy dokładnie jedna przed nią jest wyższa. Idź od przodu i pamiętaj dwa największe wzrosty do tej pory: m1 (z numerem g1) i m2. Jeśli a[i] > m1, osoba i jest widoczna i jej wyjście kosztuje: zysk[i] = -1. Jeśli m2 < a[i] < m1, to osobę i zasłania tylko g1: zysk[g1]++. W pozostałych przypadkach nic nie rób. Na końcu wybierz osobę o największym zysku i dodaj go do liczby widocznych.`,
            check: (inp) => { const [n, ...a] = nums(inp); return n >= 2 && n <= 10000 && a.length === n && new Set(a).size === n && P.w(a, 1, 1e6) ? null : 'dane'; },
            tests: (r) => { const f = (a) => `${a.length}\n${lin(a)}`; return ['2\n1 2', '2\n2 1', '5\n5 4 3 2 1', '5\n5 1 2 3 4', '6\n1 6 5 2 3 4', f(perm(r, 30)), f(kawalki(r, 10000, 12)), f(perm(r, 10000)), f([3000, ...Array.from({ length: 2999 }, (_, i) => i + 1), ...kawalki(r, 7000, 40).map((x) => x + 3000)])]; },
            solve: (inp) => { const a = nums(inp).slice(1), n = a.length; const z = Array(n).fill(0); let k = 0; const po = a.slice(); for (let i = 0, m1 = -1, m2 = -1, g = -1; i < n; i++) { const x = po[i]; if (x > m1) { k++; z[i]--; m2 = m1; m1 = x; g = i; } else if (x > m2) { z[g]++; m2 = x; } } let b = 0; for (let i = 1; i < n; i++) if (z[i] > z[b]) b = i; return `${b + 1} ${k + z[b]}`; },
            cpp: A1 + R`    vector<int> zysk(n + 1, 0);
    long long m1 = 0, m2 = 0;           // dwa największe wzrosty do tej pory
    int g1 = 0, widoczni = 0;
    for (int i = 1; i <= n; i++) {
        if (a[i] > m1) {
            widoczni++;
            zysk[i]--;
            m2 = m1;
            m1 = a[i];
            g1 = i;
        } else if (a[i] > m2) {
            zysk[g1]++;
            m2 = a[i];
        }
    }
    int kto = 1;
    for (int i = 2; i <= n; i++) {
        if (zysk[i] > zysk[kto]) kto = i;
    }
    cout << kto << " " << widoczni + zysk[kto] << "\n";
` + KON,
        },
        {
            id: 'pm-b-myjnia-bez-jednego', krok: 10, level: 'trudne',
            title: 'Myjnia: jeden klient mniej',
            short: 'Z którego auta zrezygnować, żeby myjnia skończyła pracę jak najwcześniej?',
            tags: ['koniec = max(bₖ + tₖ + … + tₙ)', 'pm i sm z C', 'odejmij t[i]'],
            statement: ['Myjnia ma jedno stanowisko i n zapisanych aut. Auto i przyjeżdża w minucie bᵢ (minuty nie maleją) i jest myte tᵢ minut. Auta myje się w kolejności zapisów: mycie zaczyna się, gdy auto już jest i gdy poprzednie skończono. Właściciel może skreślić z listy dokładnie jedno auto. Które skreślić, żeby mycie ostatniego auta skończyło się jak najwcześniej? Wypisz numer auta (najmniejszy, jeśli możliwości jest kilka) i minutę zakończenia pracy.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z następnych n wierszy dwie liczby: bᵢ i tᵢ.'],
            output_format: ['Dwie liczby: numer skreślonego auta i minuta zakończenia.'],
            constraints: ['2 ≤ n ≤ 4000', '0 ≤ b₁ ≤ b₂ ≤ … ≤ bₙ ≤ 10⁹', '1 ≤ tᵢ ≤ 10⁹'],
            examples: [{ input: '4\n0 10\n4 5\n6 3\n12 7', note: 'Z wszystkimi autami praca kończy się w minucie 25. Bez auta 1: 4–9, 9–12, 12–19. Bez auta 4 byłoby 18, i to jest najlepsze.' }, { input: '3\n0 5\n1 20\n30 2', note: 'Bez auta 3 praca kończy się w minucie 25. Bez auta 1 albo 2 dopiero w 32, bo trzeba czekać na auto 3.' }],
            hint: R`Rozwiń wzór koniec = max(koniec, b) + t. Dla trzech aut wychodzi największa z liczb: b₁ + t₁ + t₂ + t₃, b₂ + t₂ + t₃ oraz b₃ + t₃. Ogólnie koniec pracy to największe C[k] = b[k] + (suma t od k do n). Co się dzieje po skreśleniu auta i? Liczby C[k] dla k > i się nie zmieniają, a dla k < i maleją o t[i]. Koniec bez auta i to więc max(sm[i + 1], pm[i - 1] - t[i]), gdzie pm i sm to maksima prefiksowe i sufiksowe tablicy C. Wartownik na pustej stronie: bardzo mała liczba.`,
            check: (inp) => { const [n, ...v] = nums(inp); return n >= 2 && n <= 4000 && v.length === 2 * n && v.every((x, i) => (i % 2 ? x >= 1 && x <= 1e9 : x >= 0 && x <= 1e9 && (i < 2 || v[i - 2] <= x))) ? null : 'dane'; },
            tests: (r) => { const f = (n, mb, mt) => `${n}\n${pary(r.arr(n, 0, mb).sort((a, b) => a - b).map((b) => [b, r.int(1, mt)]))}`; return ['2\n0 1\n5 1', '2\n0 9\n0 4', '3\n0 1\n10 1\n20 1', f(12, 60, 10), f(30, 500, 30), f(4000, 1000000, 400), f(4000, 1000000000, 1000000000), f(4000, 1000000000, 210000), `4000\n${pary(Array.from({ length: 4000 }, (_, i) => [i * 100, i === 2000 ? 900000 : r.int(1, 99)]))}`]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const b = v.filter((_, i) => i % 2 === 0), t = v.filter((_, i) => i % 2); if (n <= 400) { let w = Infinity, g = 0; for (let i = 0; i < n; i++) { let k = 0; for (let j = 0; j < n; j++) if (j !== i) k = Math.max(k, b[j]) + t[j]; if (k < w) { w = k; g = i + 1; } } return `${g} ${w}`; } let s = 0; const C = Array(n); for (let i = n - 1; i >= 0; i--) { s += t[i]; C[i] = b[i] + s; } const l = pmax(C), p = smax(C); let w = Infinity, g = 0; for (let i = 0; i < n; i++) { const k = Math.max(i ? l[i - 1] - t[i] : -Infinity, i < n - 1 ? p[i + 1] : -Infinity); if (k < w) { w = k; g = i + 1; } } return `${g} ${w}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<long long> b(n + 2), t(n + 2), C(n + 2);
    for (int i = 1; i <= n; i++) cin >> b[i] >> t[i];
    const long long INF = 1000000000000000000LL;
    long long suma = 0;
    for (int i = n; i >= 1; i--) {
        suma += t[i];
        C[i] = b[i] + suma;
    }
    vector<long long> pm(n + 2, -INF), sm(n + 2, -INF);
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], C[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], C[i]);
    long long naj = INF;
    int ktore = 0;
    for (int i = 1; i <= n; i++) {
        long long koniec = max(pm[i - 1] - t[i], sm[i + 1]);
        if (koniec < naj) {
            naj = koniec;
            ktore = i;
        }
    }
    cout << ktore << " " << naj << "\n";
` + KON,
        },
        {
            id: 'pm-b-dobre-starty', krok: 10, level: 'trudne',
            title: 'Dobre miejsca startu',
            short: 'Trasa w kółko, energia raz przybywa, raz ubywa. Skąd ruszyć, żeby nigdy nie spaść poniżej zera?',
            tags: ['sumy prefiksowe na kółku', 'minimum z obu stron cięcia'],
            statement: ['Robot jeździ po okrągłym torze z n polami. Na polu i jego energia zmienia się o dᵢ (liczba dodatnia to ładowanie, ujemna — zużycie). Robot zaczyna z energią 0 na wybranym polu, najpierw dolicza jego zmianę, potem jedzie na następne pole (po polu n jest pole 1) i tak przez całe okrążenie, czyli n pól. Pole startu jest dobre, jeśli energia ani razu nie spadnie poniżej zera. Wypisz, ile jest dobrych pól startu, oraz numer najmniejszego z nich (0, jeśli nie ma żadnego).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb d₁, …, dₙ.'],
            output_format: ['Dwie liczby: liczba dobrych pól i najmniejszy numer dobrego pola.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁵ ≤ dᵢ ≤ 10⁵'],
            examples: [{ input: '5\n-2 3 -1 1 1', note: 'Start na polu 2: 3, 2, 3, 4, 2 — dobrze. Start na polu 4: 1, 2, 0, 3, 2 — dobrze. Start na polu 5: 1, −1 — źle. Start na polach 1 i 3 od razu daje minus.' }, { input: '3\n5 -9 1', note: 'Całe okrążenie zabiera energię, więc żaden start nie jest dobry.' }],
            hint: R`Niech S to sumy prefiksowe, S[0] = 0. Start na polu i. Do końca ciągu energia po polu j (j ≥ i) to S[j] - S[i - 1], więc wszystkie są nieujemne, gdy najmniejsze z S[i…n] jest >= S[i - 1] — to minimum sufiksowe. Po przejściu przez koniec energia na polu j (j < i) to S[n] - S[i - 1] + S[j], więc potrzeba, żeby najmniejsze z S[1…i - 1] plus S[n] było >= S[i - 1] — to minimum prefiksowe. Dla i = 1 druga część jest pusta.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e5, hi: 1e5 }),
            tests: (r) => { const zero = (n, m) => { const a = r.arr(n - 1, -m, m); const s = P.suma(a); let k = -s; const w = [...a, 0]; for (let i = 0; k !== 0; i = (i + 1) % n) { const nowe = Math.max(-m, Math.min(m, w[i] + k)); k -= nowe - w[i]; w[i] = nowe; } return w; }; return ['1\n0', '1\n-1', '1\n7', '4\n0 0 0 0', '4\n1 -1 1 -1', `40\n${lin(zero(40, 5))}`, `10000\n${lin(zero(10000, 1))}`, `10000\n${lin(zero(10000, 100000))}`, `10000\n${lin(r.arr(10000, -1000, 1100))}`, `10000\n${lin(r.arr(10000, 0, 100000))}`]; },
            solve: (inp) => { const [n, ...d] = nums(inp); const g = []; for (let i = 0; i < n; i++) { let e = 0, ok = true; for (let j = 0; j < n && ok; j++) { e += d[(i + j) % n]; if (e < 0) ok = false; } if (ok) g.push(i + 1); } return `${g.length} ${g[0] || 0}`; },
            cpp: A1 + R`    const long long INF = 1000000000000000LL;
    vector<long long> S(n + 2, 0), pn(n + 2, INF), sn(n + 2, INF);
    for (int i = 1; i <= n; i++) {
        S[i] = S[i - 1] + a[i];
        pn[i] = min(pn[i - 1], S[i]);
    }
    for (int i = n; i >= 1; i--) sn[i] = min(sn[i + 1], S[i]);
    int ile = 0, pierwszy = 0;
    for (int i = 1; i <= n; i++) {
        bool doKonca = sn[i] >= S[i - 1];
        bool odPoczatku = pn[i - 1] + S[n] >= S[i - 1];
        if (doKonca && odPoczatku) {
            ile++;
            if (pierwszy == 0) pierwszy = i;
        }
    }
    cout << ile << " " << pierwszy << "\n";
` + KON,
        },
        {
            id: 'pm-b-okna-z-blokow', krok: 10, level: 'trudne',
            title: 'Najwyższy w każdym oknie',
            short: 'Dwa miliony liczb i maksimum każdego okna długości k. Pocięcie na bloki daje O(n) bez żadnej kolejki.',
            tags: ['bloki po k', 'prefiks jednego bloku i sufiks drugiego', 'generator'],
            statement: ['Podany jest ciąg x₁, …, xₙ. ' + P.GEN_OPIS, 'Dla każdego okna złożonego z k kolejnych liczb znajdź największą liczbę. Wypisz sumę tych maksimów po wszystkich n − k + 1 oknach.'],
            input_format: ['Jeden wiersz z sześcioma liczbami: n, s, a, b, m, k.'],
            output_format: ['Jedna liczba — suma maksimów.'],
            constraints: ['1 ≤ n ≤ 2 · 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m', '1 ≤ k ≤ n'],
            examples: [{ input: '6 3 5 1 11 3', note: 'Ciąg to 3, 5, 4, 10, 7, 3. Okna: 3 5 4 (5), 5 4 10 (10), 4 10 7 (10), 10 7 3 (10). Razem 35.' }],
            hint: R`Potnij ciąg na bloki po k liczb: 1…k, k + 1…2k i tak dalej. Policz L[i] — maksimum od początku bloku, w którym jest i, do i (gdy i zaczyna blok, L[i] = x[i]). Policz też R[i] — maksimum od i do końca jego bloku, idąc od prawej. Okno od l do r = l + k - 1 ma długość k, więc zahacza najwyżej o dwa bloki: kończy pierwszy i zaczyna drugi. Jego maksimum to max(R[l], L[r]). Koniec bloku to i % k == 0 albo i == n, a początek to i % k == 1 (dla k = 1 każde pole; wygodniej sprawdzać (i - 1) % k == 0). Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 2e6, maxM: 1e9, k: 1, dalej: ([k], n) => k >= 1 && k <= n }),
            time_limit: '2 s',
            tests: (r) => ['1 5 0 0 9 1', '5 1 1 1 10 1', '5 1 1 1 10 5', `${P.losGen(r, 10, 20)} 4`, `${P.losGen(r, 30, 100)} 7`, `${P.losGen(r, 3000, 100000)} 100`, '2000000 123456789 69621 11 999999937 1000', '2000000 123456789 69621 11 999999937 1000000', '2000000 123456789 48271 17 999999937 1999999', '2000000 999999930 1 999999930 999999937 3', '2000000 0 1 7 999999937 700001'],
            solve: (inp) => { const { gen: x, v: [k] } = zGen(inp); const n = x.length, q = new Int32Array(n); let a = 0, b = 0, s = 0; for (let i = 0; i < n; i++) { while (b > a && x[q[b - 1]] <= x[i]) b--; q[b++] = i; if (q[a] <= i - k) a++; if (i >= k - 1) s += x[q[a]]; } return String(s); },
            cpp: P.GEN + R`    int k;
    cin >> k;
    vector<long long> L(n + 2), Pr(n + 2);
    for (int i = 1; i <= n; i++) {
        if ((i - 1) % k == 0) L[i] = x[i];
        else L[i] = max(L[i - 1], x[i]);
    }
    for (int i = n; i >= 1; i--) {
        if (i == n || i % k == 0) Pr[i] = x[i];
        else Pr[i] = max(Pr[i + 1], x[i]);
    }
    long long suma = 0;
    for (int l = 1; l + k - 1 <= n; l++) suma += max(Pr[l], L[l + k - 1]);
    cout << suma << "\n";
` + KON,
        },
        {
            id: 'pm-b-bez-najlepszej-karty', krok: 10, level: 'trudne',
            title: 'Rywal zabiera najlepszą kartę',
            short: 'Bierzesz fragment kart, a rywal zabiera z niego największą. Ile najwięcej Ci zostanie?',
            tags: ['zgadnij największą kartę', '30 razy najlepszy fragment', 'generator'],
            statement: ['W rzędzie leży n kart. Karta i ma wartość aᵢ = (xᵢ mod 61) − 30, czyli od −30 do 30. ' + P.GEN_OPIS, 'Wybierasz spójny fragment co najmniej jednej karty. Rywal zabiera z niego kartę o największej wartości (jedną, jeśli takich jest kilka). Twój wynik to suma pozostałych kart (0, jeśli nic nie zostało). Wypisz największy możliwy wynik.'],
            input_format: ['Jeden wiersz z pięcioma liczbami: n, s, a, b, m.'],
            output_format: ['Jedna liczba — największy wynik.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '5 40 1 2 61', note: 'Ciąg x to 40, 42, 44, 46, 48, a karty to 10, 12, 14, 16, 18. Bierzesz wszystkie, rywal zabiera 18, zostaje 52.' }, { input: '6 35 3 10 100', note: 'Ciąg x to 35, 15, 55, 75, 35, 15, a karty to 5, −15, 25, −16, 5, −15. Każdy fragment z dwóch lub więcej kart daje wynik ujemny, więc najlepiej wziąć jedną kartę i zostać z zerem.' }],
            hint: R`Karty mają tylko 30 dodatnich wartości. Zgadnij największą: dla każdego M od 1 do 30 szukaj fragmentu o największej sumie, w którym nie ma karty większej niż M, i odejmij M. Jeśli naprawdę największa karta jest mniejsza niż M, odejmiesz za dużo — wynik wyjdzie za mały, a to niczego nie psuje, bo właściwy wynik znajdziesz przy mniejszym M. Fragment bez kart większych niż M: gdy trafisz na taką kartę, zacznij wszystko od nowa. Najlepszą sumę licz jak zwykle: suma minus najmniejsza wcześniejsza suma. Razem 30 · n kroków. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9 }),
            time_limit: '2 s',
            tests: (r) => ['1 0 0 0 1', '1 50 0 0 61', '2 50 0 50 61', P.losGen(r, 20, 1000), P.losGen(r, 200, 100000), P.losGen(r, 5000, 1000000), '1000000 123456789 69621 11 999999937', '1000000 60 0 60 61', '1000000 0 1 1 61', '1000000 987654321 16807 5 1000000000', '1000000 5 48271 1 999999937'],
            solve: (inp) => { const x = zGen(inp).gen; const a = Int32Array.from(x, (v) => (v % 61) - 30); let b = 0; for (let M = 1; M <= 30; M++) { let k = 0; for (let i = 0; i < a.length; i++) { if (a[i] > M) k = 0; else { k = Math.max(k, 0) + a[i]; if (k - M > b) b = k - M; } } } return String(b); },
            cpp: P.GEN + R`    long long naj = 0;
    for (int M = 1; M <= 30; M++) {
        long long suma = 0, mini = 0;
        for (int i = 1; i <= n; i++) {
            long long karta = x[i] % 61 - 30;
            if (karta > M) {            // tej karty nie wolno wziąć
                suma = 0;
                mini = 0;
                continue;
            }
            suma += karta;
            naj = max(naj, suma - mini - M);
            mini = min(mini, suma);
        }
    }
    cout << naj << "\n";
` + KON,
        },
        {
            id: 'pm-b-dwa-ogrodzenia', krok: 10, level: 'trudne',
            title: 'Dwa ogrodzenia',
            short: 'Podziel owce na dwie grupy pionową albo poziomą linią. Ile najmniej zajmą dwa prostokąty?',
            tags: ['sortowanie po x, potem po y', 'prostokąt prefiksu i sufiksu'],
            statement: ['Na pastwisku stoi n owiec, każda w innym punkcie. Gospodarz dzieli je na dwie niepuste grupy jedną prostą pionową albo poziomą (żadna owca nie może stać na tej prostej), a potem każdą grupę otacza najmniejszym prostokątnym płotem o bokach równoległych do osi. Prostokąt może mieć pole 0. Wypisz najmniejszą możliwą sumę pól obu prostokątów.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z następnych n wierszy dwie liczby: xᵢ i yᵢ.'],
            output_format: ['Jedna liczba — najmniejsza suma pól.'],
            constraints: ['2 ≤ n ≤ 5000', '0 ≤ xᵢ, yᵢ ≤ 10⁶', 'wszystkie punkty są różne'],
            examples: [{ input: '6\n1 1\n3 4\n2 2\n10 1\n12 6\n11 3', note: 'Pionowa prosta między x = 3 a x = 10: lewa grupa mieści się w prostokącie 2 × 3, prawa w 2 × 5. Razem 6 + 10 = 16.' }],
            hint: R`Posortuj punkty po x. Pionowe cięcie między punktami i oraz i + 1 (tylko gdy x[i] < x[i + 1]) daje lewą grupę 1…i i prawą i + 1…n. Szerokość lewej to x[i] - x[1], a wysokość to pm - pn liczone dla y na prefiksie. Prawa tak samo, z maksimów i minimów sufiksowych. Zapisz to jako funkcję przyjmującą punkty, a cięcia poziome policz tą samą funkcją po zamianie x z y.`,
            check: (inp) => { const [n, ...v] = nums(inp); const s = new Set(); for (let i = 0; i < v.length; i += 2) s.add(v[i] * 2e6 + v[i + 1]); return n >= 2 && n <= 5000 && v.length === 2 * n && s.size === n && P.w(v, 0, 1e6) ? null : 'dane'; },
            tests: (r) => { const f = (z) => { const s = new Map(z.map((p) => [p.join(' '), p])); const w = [...s.values()]; return `${w.length}\n${pary(r.shuffle(w))}`; }; const l = (n, a, b, c, d) => Array.from({ length: n }, () => [r.int(a, b), r.int(c, d)]); return ['2\n0 0\n5 5', '3\n4 0\n4 7\n4 9', '4\n0 0\n0 9\n9 0\n9 9', f(l(12, 0, 15, 0, 15)), f([...l(2500, 0, 400000, 0, 1000000), ...l(2500, 600000, 1000000, 0, 1000000)]), f([...l(2000, 0, 1000000, 0, 100000), ...l(2990, 0, 1000000, 700000, 1000000)]), f(l(5000, 0, 1000000, 0, 1000000)), f(l(5000, 0, 90, 0, 90))]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const z = Array.from({ length: n }, (_, i) => [v[2 * i], v[2 * i + 1]]); const f = (t) => { const s = t.slice().sort((a, b) => a[0] - b[0]); const y = s.map((p) => p[1]); const A = pmax(y), B = pmin(y), C = smax(y), D = smin(y); let b = Infinity; for (let i = 0; i + 1 < n; i++) if (s[i][0] < s[i + 1][0]) b = Math.min(b, (s[i][0] - s[0][0]) * (A[i] - B[i]) + (s[n - 1][0] - s[i + 1][0]) * (C[i + 1] - D[i + 1])); return b; }; return String(Math.min(f(z), f(z.map(([a, b]) => [b, a])))); },
            cpp: H + R`const long long INF = 4000000000000000000LL;

// najlepsze cięcie pionowe
long long najlepiej(vector<pair<long long, long long>> p) {
    int n = p.size();
    sort(p.begin(), p.end());
    vector<long long> pm(n), pn(n), sm(n), sn(n);
    pm[0] = pn[0] = p[0].second;
    for (int i = 1; i < n; i++) {
        pm[i] = max(pm[i - 1], p[i].second);
        pn[i] = min(pn[i - 1], p[i].second);
    }
    sm[n - 1] = sn[n - 1] = p[n - 1].second;
    for (int i = n - 2; i >= 0; i--) {
        sm[i] = max(sm[i + 1], p[i].second);
        sn[i] = min(sn[i + 1], p[i].second);
    }
    long long naj = INF;
    for (int i = 0; i + 1 < n; i++) {
        if (p[i].first == p[i + 1].first) continue;     // tu nie da się przeciąć
        long long lewe = (p[i].first - p[0].first) * (pm[i] - pn[i]);
        long long prawe = (p[n - 1].first - p[i + 1].first) * (sm[i + 1] - sn[i + 1]);
        naj = min(naj, lewe + prawe);
    }
    return naj;
}

int main() {
    int n;
    cin >> n;
    vector<pair<long long, long long>> p(n), q(n);
    for (int i = 0; i < n; i++) {
        cin >> p[i].first >> p[i].second;
        q[i] = {p[i].second, p[i].first};
    }
    cout << min(najlepiej(p), najlepiej(q)) << "\n";
` + KON,
        },
        {
            id: 'pm-b-final', krok: 10, level: 'trudne',
            title: 'Wielki finał: dwie wyprawy',
            short: 'Dwie wyprawy po co najmniej k dni, między nimi co najmniej g dni przerwy. Milion dni do wyboru.',
            tags: ['wszystko naraz', 'sumy + minimum + rekord wyników + sufiksy', 'generator'],
            statement: ['Himalaistka planuje dwie wyprawy w ciągu n dni. Dzień i jest wart dᵢ = xᵢ − c punktów (może być ujemny: zła pogoda). ' + P.GEN_OPIS, 'Każda wyprawa to co najmniej k kolejnych dni. Pomiędzy ostatnim dniem pierwszej a pierwszym dniem drugiej wyprawy musi być co najmniej g dni przerwy. Obie wyprawy muszą się odbyć. Wypisz największą możliwą sumę punktów z obu wypraw.'],
            input_format: ['Jeden wiersz z ośmioma liczbami: n, s, a, b, m, c, k, g.'],
            output_format: ['Jedna liczba — największa suma punktów.'],
            constraints: ['2 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m', '0 ≤ c ≤ 10⁹', '1 ≤ k', '0 ≤ g', '2k + g ≤ n'],
            examples: [{ input: '9 4 6 5 13 5 2 1', note: 'Ciąg x to 4, 3, 10, 0, 5, 9, 7, 8, 1, a dni są warte −1, −2, 5, −5, 0, 4, 2, 3, −4. Najlepiej: dni 2–3 (3 punkty) i dni 6–8 (9 punktów). Razem 12.' }],
            hint: R`Złóż rozwiązanie z klocków. (1) Sumy prefiksowe T. (2) Najlepsza wyprawa kończąca się dokładnie w dniu i: T[i] - min(T[0], …, T[i - k]). (3) L[i] = najlepsza wyprawa zakończona najpóźniej w dniu i: L[i] = max(L[i - 1], punkt 2). (4) Od prawej tak samo: najlepsza zaczynająca się dokładnie w dniu i to max(T[i + k - 1], …, T[n]) - T[i - 1], a R[i] to najlepsza zaczynająca się w dniu i albo później. (5) Odpowiedź: największe L[i] + R[i + g + 1]. Rekordy zacznij od bardzo małej liczby, np. -10¹⁷. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9, k: 3, dalej: ([c, k, g], n) => c >= 0 && c <= 1e9 && k >= 1 && g >= 0 && 2 * k + g <= n }),
            time_limit: '2 s',
            tests: (r) => ['2 5 1 2 9 6 1 0', '3 5 1 2 9 6 1 1', '4 1 1 1 9 9 2 0', `${P.losGen(r, 12, 20)} 10 2 3`, `${P.losGen(r, 40, 50)} 25 4 6`, `${P.losGen(r, 3000, 1000)} 520 30 200`, '1000000 123456789 69621 11 999999937 500000000 1 0', '1000000 123456789 69621 11 999999937 500400000 1000 5000', '1000000 987654321 16807 5 1000000000 0 300000 400000', '1000000 5 48271 1 999999937 1000000000 77777 1', '1000000 77 40692 9 999999937 499900000 250000 100'],
            solve: (inp) => { const { gen: x, v: [c, k, g] } = zGen(inp); const n = x.length, t = new Float64Array(n + 1); for (let i = 0; i < n; i++) t[i + 1] = t[i] + x[i] - c; const L = new Float64Array(n + 2).fill(-Infinity); let m = Infinity; for (let i = k; i <= n; i++) { m = Math.min(m, t[i - k]); L[i] = Math.max(L[i - 1], t[i] - m); } let M = -Infinity, naj = -Infinity, w = -Infinity; for (let p = n - k + 1; p >= 1; p--) { M = Math.max(M, t[p + k - 1]); naj = Math.max(naj, M - t[p - 1]); if (p - g - 1 >= k) w = Math.max(w, naj + L[p - g - 1]); } return String(w); },
            cpp: H + R`int main() {
    int n;
    long long s, a, b, m, c;
    int k, g;
    cin >> n >> s >> a >> b >> m >> c >> k >> g;
    vector<long long> T(n + 1, 0);
    long long x = s;
    for (int i = 1; i <= n; i++) {
        T[i] = T[i - 1] + x - c;
        x = (x * a + b) % m;
    }
    const long long INF = 100000000000000000LL;
    vector<long long> L(n + 2, -INF), Pr(n + 2, -INF);
    long long mini = INF;
    for (int i = k; i <= n; i++) {              // wyprawa kończy się w dniu i
        mini = min(mini, T[i - k]);
        L[i] = max(L[i - 1], T[i] - mini);
    }
    long long maks = -INF;
    for (int i = n - k + 1; i >= 1; i--) {      // wyprawa zaczyna się w dniu i
        maks = max(maks, T[i + k - 1]);
        Pr[i] = max(Pr[i + 1], maks - T[i - 1]);
    }
    long long naj = -4 * INF;
    for (int i = k; i + g + 1 <= n - k + 1; i++) naj = max(naj, L[i] + Pr[i + g + 1]);
    cout << naj << "\n";
` + KON,
        },
    ];
};
