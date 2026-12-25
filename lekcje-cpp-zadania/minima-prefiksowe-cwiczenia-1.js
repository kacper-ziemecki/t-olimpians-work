// Minima i maksima prefiksowe — ćwiczenia do części 1–3 (rekord do tej pory, minimum i miejsce rekordu, sufiksy).
const P = require('./minima-prefiksowe-pomoc');
const R = String.raw;
const { lin, pmax, pmin, smax, smin, A1, AQ, KON, H } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    const IMIONA = ['Ala', 'Bartek', 'Celina', 'Darek', 'Ewa', 'Filip', 'Gosia', 'Hubert', 'Iga', 'Janek', 'Kasia', 'Leon', 'Maja', 'Norbert', 'Ola', 'Piotr'];
    return [
        // ------------------------------------------------------------ 1 · rekord do tej pory
        {
            id: 'pm-kreska-na-palu', krok: 1, level: 'latwe',
            title: 'Kreska na palu',
            short: 'Rzeka zostawia na palu ślad tam, dokąd kiedykolwiek sięgnęła. Jak wysoko jest ślad każdego dnia?',
            tags: ['pm[i] = max(pm[i − 1], a[i])', 'rekord do tej pory'],
            statement: ['W rzece stoi drewniany pal. Gdy woda się podnosi, zostawia na nim mokry ślad, a gdy opada — ślad zostaje. Ślad sięga więc tak wysoko, jak najwyższy poziom wody do tej pory. Podano poziomy wody z n kolejnych dni. Dla każdego dnia wypisz, jak wysoko sięga ślad.'],
            input_format: ['W pierwszym wierszu liczba dni n.', 'W drugim wierszu n liczb — poziomy wody w centymetrach.'],
            output_format: ['Jeden wiersz z n liczbami — wysokość śladu po każdym dniu.'],
            constraints: ['1 ≤ n ≤ 2000', '0 ≤ każdy poziom ≤ 10⁶'],
            examples: [{ input: '7\n30 50 20 50 70 10 60', note: 'Pierwszego dnia ślad jest na 30. Drugiego woda sięga 50, więc ślad się podnosi. Trzeciego woda opada do 20, ale ślad zostaje na 50.' }],
            hint: R`Trzymaj zmienną slad. Po wczytaniu poziomu x zrób slad = max(slad, x) i od razu wypisz slad. Możesz też zbudować całą tablicę: pm[1] = a[1], a potem pm[i] = max(pm[i - 1], a[i]).`,
            check: P.sprawdzCiag({ maxN: 2000, lo: 0, hi: 1e6 }),
            tests: (r) => ['1\n0', '1\n5', '5\n1 2 3 4 5', '5\n5 4 3 2 1', '4\n7 7 7 7', `30\n${lin(r.arr(30, 0, 50))}`, `2000\n${lin(P.trend(r, 2000, 300, 100000))}`, `2000\n${lin(r.arr(2000, 0, 1000000))}`],
            solve: (inp) => { const a = nums(inp).slice(1); return lin(a.map((_, i) => P.maks(a.slice(0, i + 1)))); },
            cpp: A1 + R`    vector<long long> pm(n + 1);
    pm[1] = a[1];
    for (int i = 2; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = 1; i <= n; i++) cout << pm[i] << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-rekord-po-k', krok: 1, level: 'latwe',
            title: 'Jaki był rekord po k próbach?',
            short: 'Tysiące pytań: jaki był najlepszy wynik po pierwszych k próbach? Zbuduj tablicę raz, odpowiadaj od ręki.',
            tags: ['tablica pm', 'odpowiedź pm[k]'],
            statement: ['Zawodnik rzucił oszczepem n razy. Dziennikarze zadają q pytań. Każde pytanie to liczba k: „jaki był najdłuższy rzut wśród pierwszych k rzutów?”. Odpowiedz na wszystkie pytania.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — długości rzutów w centymetrach.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 4000', '0 ≤ długość rzutu ≤ 10 000', '1 ≤ k ≤ n'],
            examples: [{ input: '6 3\n4000 5200 4800 5100 6000 5900\n1\n4\n6', note: 'Po jednym rzucie rekord to 4000. Wśród pierwszych czterech najdłuższy jest drugi: 5200. Wśród wszystkich — piąty: 6000.' }],
            hint: R`Najpierw jedna pętla buduje pm: pm[i] = max(pm[i - 1], a[i]). Potem dla każdego pytania wypisz po prostu pm[k]. Gdybyś przy każdym pytaniu szukał największej liczby od nowa, wyszłoby 5000 · 4000 = 20 milionów kroków, a przy większych danych — miliardy.`,
            check: P.sprawdzPytK({ maxN: 5000, maxQ: 4000, lo: 0, hi: 10000 }),
            tests: (r) => ['1 1\n7\n1', P.zPytK(r, r.arr(10, 0, 20), 10), P.zPytK(r, r.arr(100, 0, 10000), 50), P.zPytK(r, P.trend(r, 5000, 1, 4000), 4000), P.zPytK(r, r.arr(5000, 0, 10000), 4000), P.zPytK(r, P.trend(r, 5000, 1, 4000).reverse(), 4000)],
            solve: (inp) => { const [n, q, ...v] = nums(inp); const m = pmax(v.slice(0, n)); return v.slice(n, n + q).map((k) => m[k - 1]).join('\n'); },
            cpp: AQ + R`    vector<long long> pm(n + 1);
    pm[1] = a[1];
    for (int i = 2; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    while (q--) {
        int k;
        cin >> k;
        cout << pm[k] << "\n";
    }
` + KON,
        },
        {
            id: 'pm-ile-do-rekordu', krok: 1, level: 'latwe',
            title: 'Ile zabrakło do szczytu?',
            short: 'Balon raz się wznosi, raz opada. O ile jest niżej niż w najwyższym dotąd punkcie?',
            tags: ['pm[i] − a[i]', 'rekord z wyników po drodze'],
            statement: ['Balon wysyła swoją wysokość co minutę. Dla każdej minuty policz, o ile metrów balon jest poniżej najwyższego punktu, w którym był do tej pory (razem z tą minutą). W drugim wierszu wypisz największą z tych liczb.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wysokości w kolejnych minutach.'],
            output_format: ['W pierwszym wierszu n liczb — ile brakuje do najwyższego dotąd punktu.', 'W drugim wierszu największa z nich.'],
            constraints: ['1 ≤ n ≤ 2000', '0 ≤ wysokość ≤ 10⁶'],
            examples: [{ input: '6\n100 300 250 120 400 390', note: 'W czwartej minucie balon jest na 120, a wcześniej był na 300, więc brakuje 180. W piątej padł nowy rekord, więc brakuje 0.' }],
            hint: R`Dla każdego i odpowiedź to pm[i] - a[i]. Ponieważ pm[i] uwzględnia także a[i], wynik nigdy nie jest ujemny. Największą z tych liczb zbieraj po drodze w drugiej zmiennej.`,
            check: P.sprawdzCiag({ maxN: 2000, lo: 0, hi: 1e6 }),
            tests: (r) => ['1\n5', '4\n1 2 3 4', '4\n4 3 2 1', '5\n9 9 9 0 9', `40\n${lin(r.arr(40, 0, 30))}`, `2000\n${lin(P.trend(r, 2000, 400, 200000))}`, `2000\n${lin(r.arr(2000, 0, 1000000))}`],
            solve: (inp) => { const a = nums(inp).slice(1); const d = pmax(a).map((x, i) => x - a[i]); return lin(d) + '\n' + P.maks(d); },
            cpp: A1 + R`    long long rekord = a[1], najwiecej = 0;
    for (int i = 1; i <= n; i++) {
        rekord = max(rekord, a[i]);
        long long brakuje = rekord - a[i];
        cout << brakuje << " ";
        najwiecej = max(najwiecej, brakuje);
    }
    cout << "\n" << najwiecej << "\n";
` + KON,
        },
        {
            id: 'pm-pojedynek', krok: 1, level: 'latwe',
            title: 'Pojedynek na rekordy',
            short: 'Ala i Bartek skaczą na zmianę. Po każdej rundzie porównaj ich rekordy, a nie ostatnie skoki.',
            tags: ['dwa rekordy naraz', 'porównanie po każdej rundzie'],
            statement: ['Ala i Bartek rozegrali n rund skoków w dal. Po każdej rundzie prowadzi ta osoba, której najlepszy dotychczasowy skok jest dłuższy. Policz, po ilu rundach prowadziła Ala, po ilu Bartek, a po ilu był remis.'],
            input_format: ['W pierwszym wierszu liczba rund n.', 'W każdym z następnych n wierszy dwie liczby: skok Ali i skok Bartka w tej rundzie.'],
            output_format: ['Trzy liczby: po ilu rundach prowadziła Ala, po ilu Bartek, po ilu był remis.'],
            constraints: ['1 ≤ n ≤ 5000', '0 ≤ każdy skok ≤ 1000'],
            examples: [{ input: '5\n300 310\n320 200\n100 320\n150 340\n330 0', note: 'Rekordy po rundach: 300:310, 320:310, 320:320, 320:340, 330:340. Ala prowadzi raz, Bartek trzy razy, raz jest remis.' }],
            hint: R`Trzymaj dwie zmienne: rekordA i rekordB. W każdej rundzie najpierw popraw oba (max), a dopiero potem je porównaj i zwiększ jeden z trzech liczników. Nie porównuj samych skoków z tej rundy.`,
            check: P.liczby(([n, ...v]) => n >= 1 && n <= 5000 && v.length === 2 * n && P.w(v, 0, 1000)),
            tests: (r) => { const f = (n, x, y) => `${n}\n${Array.from({ length: n }, () => `${r.int(0, x)} ${r.int(0, y)}`).join('\n')}`; return ['1\n0 0', '1\n5 3', '3\n1 9\n8 0\n9 0', f(10, 10, 10), f(100, 100, 100), f(5000, 1000, 1000), `3000\n${Array.from({ length: 3000 }, (_, i) => `${r.int(0, i / 3 | 0)} ${r.int(0, i / 3 | 0)}`).join('\n')}`]; },
            solve: (inp) => { const [n, ...v] = nums(inp); const A = pmax(v.filter((_, i) => i % 2 === 0)), B = pmax(v.filter((_, i) => i % 2)); let x = 0, y = 0; for (let i = 0; i < n; i++) { if (A[i] > B[i]) x++; else if (A[i] < B[i]) y++; } return `${x} ${y} ${n - x - y}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    int rekordA = 0, rekordB = 0, ala = 0, bartek = 0, remis = 0;
    for (int i = 0; i < n; i++) {
        int x, y;
        cin >> x >> y;
        rekordA = max(rekordA, x);
        rekordB = max(rekordB, y);
        if (rekordA > rekordB) ala++;
        else if (rekordB > rekordA) bartek++;
        else remis++;
    }
    cout << ala << " " << bartek << " " << remis << "\n";
` + KON,
        },
        {
            id: 'pm-niepobity', krok: 1, level: 'srednie',
            title: 'Najdłużej niepobity rekord',
            short: 'Każdy rekord kiedyś pada. Który przetrwał najwięcej dni?',
            tags: ['schodki tablicy pm', 'długość płaskiego kawałka'],
            statement: ['Przez n dni notowano, ile osób odwiedziło muzeum. Rekord ustanowiony pewnego dnia obowiązuje od tego dnia aż do dnia przed jego pobiciem (albo do końca). Rekord bije tylko liczba ściśle większa — wyrównanie się nie liczy. Znajdź rekord, który obowiązywał najdłużej. Jeśli jest kilka takich, wybierz najwcześniejszy.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — liczby odwiedzających.'],
            output_format: ['Dwie liczby: przez ile dni rekord obowiązywał i jego wartość.'],
            constraints: ['1 ≤ n ≤ 10 000', '0 ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '8\n5 7 3 7 2 8 1 6', note: 'Tablica pm to 5, 7, 7, 7, 7, 8, 8, 8. Rekord 7 obowiązywał przez 4 dni (od drugiego do piątego), a 8 przez 3 dni.' }],
            hint: R`W tablicy pm rekord to płaski kawałek: tyle samych jednakowych liczb pod rząd, ile dni obowiązywał. Trzymaj rekord i licznik dni. Gdy przychodzi liczba większa od rekordu, ustaw nowy rekord i licznik = 1, w przeciwnym razie zwiększ licznik. Po KAŻDYM dniu porównaj licznik z najlepszym (znakiem >), inaczej zgubisz ostatni rekord.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e6 }),
            tests: (r) => ['1\n0', '3\n1 2 3', '3\n3 2 1', '6\n1 1 2 2 3 3', `50\n${lin(P.trend(r, 50, 1, 20))}`, `10000\n${lin(P.trend(r, 10000, 1, 3000))}`, `10000\n${lin(P.trend(r, 10000, 20, 200000))}`, `9999\n${lin(r.arr(9999, 0, 1000000))}`],
            solve: (inp) => { const m = pmax(nums(inp).slice(1)); const c = new Map(); m.forEach((x) => c.set(x, (c.get(x) || 0) + 1)); let b = 0, w = 0; for (const [x, k] of c) if (k > b) { b = k; w = x; } return `${b} ${w}`; },
            cpp: A1 + R`    long long rekord = -1, najWartosc = 0;
    int dni = 0, najDni = 0;
    for (int i = 1; i <= n; i++) {
        if (a[i] > rekord) {
            rekord = a[i];
            dni = 1;
        } else {
            dni++;
        }
        if (dni > najDni) {
            najDni = dni;
            najWartosc = rekord;
        }
    }
    cout << najDni << " " << najWartosc << "\n";
` + KON,
        },
        // ------------------------------------------------------------ 2 · minimum, start, miejsce
        {
            id: 'pm-rekord-zimna', krok: 2, level: 'latwe',
            title: 'Rekord zimna',
            short: 'Najniższa temperatura do tej pory. Uważaj, od czego zaczynasz: czasem wszystkie noce są ciepłe.',
            tags: ['pn[i] = min(pn[i − 1], a[i])', 'start od pierwszej liczby'],
            statement: ['Stacja pogodowa zapisała temperatury z n kolejnych nocy. Po każdej nocy wypisz najniższą temperaturę zanotowaną do tej pory. W drugim wierszu wypisz, ile razy padł nowy rekord zimna. Pierwsza noc zawsze jest rekordem, a wyrównanie rekordu się nie liczy.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — temperatury.'],
            output_format: ['W pierwszym wierszu n liczb — najniższa temperatura po każdej nocy.', 'W drugim wierszu liczba rekordów zimna.'],
            constraints: ['1 ≤ n ≤ 5000', '−100 ≤ każda temperatura ≤ 100'],
            examples: [{ input: '6\n4 7 -2 -2 1 -5', note: 'Rekordy: 4, potem −2 i na końcu −5, czyli trzy. Druga noc z −2 tylko wyrównuje rekord.' }, { input: '3\n12 9 15', note: 'Gdyby zacząć od rekordu równego 0, wyszłyby same zera.' }],
            hint: R`Minimum liczysz tak samo jak maksimum, tylko z funkcją min. Zacznij od pierwszej liczby: pn[1] = a[1] i licznik = 1. Potem dla i od 2: jeśli a[i] < pn[i - 1], to jest nowy rekord. Start od zera zepsułby wynik, gdy wszystkie temperatury są dodatnie.`,
            check: P.sprawdzCiag({ maxN: 5000, lo: -100, hi: 100 }),
            tests: (r) => ['1\n50', '1\n-50', '4\n3 3 3 3', '5\n9 8 7 6 5', `30\n${lin(r.arr(30, 1, 40))}`, `5000\n${lin(r.arr(5000, -100, 100))}`, `5000\n${lin(P.trend(r, 5000, 0.02, 20, -99).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1), m = pmin(a); return lin(m) + '\n' + new Set(m).size; },
            cpp: A1 + R`    long long rekord = a[1];
    int ile = 1;
    for (int i = 1; i <= n; i++) {
        if (a[i] < rekord) {
            rekord = a[i];
            ile++;
        }
        cout << rekord << " ";
    }
    cout << "\n" << ile << "\n";
` + KON,
        },
        {
            id: 'pm-rozpietosc-pytania', krok: 2, level: 'latwe',
            title: 'Wahania kursu',
            short: 'O ile różniła się najwyższa cena od najniższej w ciągu pierwszych k dni? Pytań są tysiące.',
            tags: ['pm i pn razem', 'pm[k] − pn[k]'],
            statement: ['Podano kurs waluty (w groszach) z n kolejnych dni. Odpowiedz na q pytań: ile wynosi różnica między najwyższym a najniższym kursem w pierwszych k dniach?'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — kursy.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 4000', '1 ≤ każdy kurs ≤ 10⁵', '1 ≤ k ≤ n'],
            examples: [{ input: '5 3\n420 435 410 400 450\n1\n3\n5', note: 'k = 1: jedna liczba, różnica 0. k = 3: 435 − 410 = 25. k = 5: 450 − 400 = 50.' }],
            hint: R`Zbuduj dwie tablice w jednej pętli: pm[i] = max(pm[i - 1], a[i]) i pn[i] = min(pn[i - 1], a[i]). Odpowiedź na pytanie to pm[k] - pn[k].`,
            check: P.sprawdzPytK({ maxN: 5000, maxQ: 4000, lo: 1, hi: 1e5 }),
            tests: (r) => ['1 1\n5\n1', '3 3\n2 2 2\n1\n2\n3', P.zPytK(r, r.arr(50, 1, 100), 30), P.zPytK(r, r.arr(5000, 1, 100000), 4000), P.zPytK(r, P.trend(r, 5000, 9, 30000, 1), 4000), P.zPytK(r, P.trend(r, 5000, 9, 30000, 1).reverse(), 4000)],
            solve: (inp) => { const [n, q, ...v] = nums(inp); const a = v.slice(0, n), m = pmax(a), d = pmin(a); return v.slice(n, n + q).map((k) => m[k - 1] - d[k - 1]).join('\n'); },
            cpp: AQ + R`    vector<long long> pm(n + 1), pn(n + 1);
    pm[1] = pn[1] = a[1];
    for (int i = 2; i <= n; i++) {
        pm[i] = max(pm[i - 1], a[i]);
        pn[i] = min(pn[i - 1], a[i]);
    }
    while (q--) {
        int k;
        cin >> k;
        cout << pm[k] - pn[k] << "\n";
    }
` + KON,
        },
        {
            id: 'pm-kto-prowadzil', krok: 2, level: 'latwe',
            title: 'Kto prowadził po k startach?',
            short: 'Zawodnicy startują po kolei. Podaj nie wynik, ale imię prowadzącego po k startach.',
            tags: ['tablica z numerem rekordzisty', 'remis: wcześniejszy'],
            statement: ['W konkursie wystąpiło po kolei n zawodników, każdy dostał punkty. Odpowiedz na q pytań: kto prowadził po k występach? Przy równej liczbie punktów prowadzi ten, kto wystąpił wcześniej.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych n wierszy imię zawodnika i jego punkty.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy — imiona prowadzących.'],
            constraints: ['1 ≤ n, q ≤ 3000', 'imię ma od 1 do 12 liter', '0 ≤ punkty ≤ 10 000', '1 ≤ k ≤ n'],
            examples: [{ input: '4 3\nIga 70\nLeon 85\nOla 85\nJanek 90\n1\n3\n4', note: 'Po trzech występach Leon i Ola mają po 85 punktów, ale Leon wystąpił wcześniej.' }],
            hint: R`Zamiast wartości rekordu pamiętaj jego numer: gdzie[1] = 1, a potem jeśli p[i] > p[gdzie[i - 1]], to gdzie[i] = i, w przeciwnym razie gdzie[i] = gdzie[i - 1]. Znak > sprawia, że przy remisie zostaje wcześniejszy. Odpowiedź to imie[gdzie[k]].`,
            check: (inp) => { const t = toks(inp), n = +t[0], q = +t[1]; if (!(n >= 1 && n <= 3000 && q >= 1 && q <= 3000 && t.length === 2 + 2 * n + q)) return 'rozmiar'; for (let i = 0; i < n; i++) if (!/^[A-Za-z]{1,12}$/.test(t[2 + 2 * i]) || !P.w([+t[3 + 2 * i]], 0, 10000)) return 'zawodnik'; return P.w(t.slice(2 + 2 * n).map(Number), 1, n) ? null : 'k'; },
            tests: (r) => { const f = (a, q) => `${a.length} ${q}\n${a.map((x, i) => `${IMIONA[i % 16]}${'abcdefghijklmnopqrstuvwxyz'[(i / 16 | 0) % 26]} ${x}`).join('\n')}\n${P.pytK(r, q, 1, a.length)}`; return ['1 1\nEwa 0\n1', f([5, 5, 5], 3), f(r.arr(12, 0, 20), 12), f(P.trend(r, 400, 5, 300), 200), f(P.trend(r, 3000, 2, 4000), 3000), f(r.arr(3000, 0, 10000), 3000)]; },
            solve: (inp) => { const t = toks(inp), n = +t[0], q = +t[1]; const g = []; for (let i = 0; i < n; i++) g.push(i && +t[3 + 2 * g[i - 1]] >= +t[3 + 2 * i] ? g[i - 1] : i); return t.slice(2 + 2 * n, 2 + 2 * n + q).map((k) => t[2 + 2 * g[k - 1]]).join('\n'); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<string> imie(n + 1);
    vector<int> p(n + 1), gdzie(n + 1);
    for (int i = 1; i <= n; i++) cin >> imie[i] >> p[i];
    gdzie[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (p[i] > p[gdzie[i - 1]]) gdzie[i] = i;
        else gdzie[i] = gdzie[i - 1];
    }
    while (q--) {
        int k;
        cin >> k;
        cout << imie[gdzie[k]] << "\n";
    }
` + KON,
        },
        {
            id: 'pm-premia', krok: 2, level: 'latwe',
            title: 'Premia za rekord',
            short: 'Rekord toru jest znany przed zawodami. Za każdy metr ponad dotychczasowy rekord jest premia.',
            tags: ['start od znanej wartości', 'a[i] − rekord przed i'],
            statement: ['Przed zawodami rekord skoczni wynosi R metrów. Kolejno skacze n zawodników. Kto pobije aktualny rekord, dostaje premię: 100 złotych za każdy metr ponad ten rekord (a jego wynik staje się nowym rekordem). Pozostali dostają 0. Wypisz premię każdego zawodnika.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i R.', 'W drugim wierszu n liczb — długości skoków w metrach.'],
            output_format: ['Jeden wiersz z n liczbami — premie kolejnych zawodników w złotych.'],
            constraints: ['1 ≤ n ≤ 2000', '0 ≤ R ≤ 10 000', '0 ≤ każdy skok ≤ 10 000'],
            examples: [{ input: '5 120\n115 125 125 122 131', note: 'Drugi skok bije rekord 120 o 5 metrów (500 zł). Trzeci tylko wyrównuje 125. Ostatni bije 125 o 6 metrów (600 zł).' }],
            hint: R`Tu rekord zaczyna się od R, a nie od pierwszej liczby. Dla każdego skoku x NAJPIERW porównaj go ze starym rekordem (jeśli x > rekord, premia to (x - rekord) * 100), a DOPIERO POTEM ustaw rekord = max(rekord, x). Odwrotna kolejność dałaby same zera.`,
            check: P.sprawdzCiag({ maxN: 2000, lo: 0, hi: 10000, k: 2, nagl: ([, x]) => x >= 0 && x <= 10000 }),
            tests: (r) => ['1 0\n0', '1 0\n5', '3 10\n9 10 11', '4 10000\n1 2 3 10000', `30 50\n${lin(P.trend(r, 30, 3, 40))}`, `2000 0\n${lin(P.trend(r, 2000, 3, 1000))}`, `2000 5000\n${lin(r.arr(2000, 0, 10000))}`],
            solve: (inp) => { const [, rek, ...a] = nums(inp); return lin(a.map((x, i) => 100 * Math.max(0, x - P.maks([rek, ...a.slice(0, i)])))); },
            cpp: H + R`int main() {
    int n, rekord;
    cin >> n >> rekord;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        if (x > rekord) cout << (x - rekord) * 100 << " ";
        else cout << 0 << " ";
        rekord = max(rekord, x);
    }
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-obok-najmlodszego', krok: 2, level: 'srednie',
            title: 'Usiądź obok najmłodszego',
            short: 'Każdy nowy gość siada obok najmłodszej osoby, która przyszła przed nim. Kto to jest?',
            tags: ['minimum przed i, bez i', 'remis: późniejszy'],
            statement: ['Na przyjęcie przychodzi po kolei n gości o numerach od 1 do n. Każdy siada obok najmłodszej z osób, które przyszły przed nim. Jeśli najmłodszych jest kilka, wybiera tę, która przyszła najpóźniej. Dla każdego gościa wypisz numer osoby, obok której usiądzie. Pierwszy gość siada sam — dla niego wypisz 0.'],
            input_format: ['W pierwszym wierszu liczba gości n.', 'W drugim wierszu n liczb — wiek kolejnych gości.'],
            output_format: ['Jeden wiersz z n liczbami — numery wybranych osób.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ wiek ≤ 100'],
            examples: [{ input: '6\n30 25 40 25 10 10', note: 'Gość 5 (wiek 10) wybiera spośród czterech pierwszych: najmłodsi mają 25 lat, a później przyszedł gość 4. Gość 6 wybiera gościa 5. Własny wiek gościa nie ma znaczenia.' }],
            hint: R`Trzymaj zmienną naj — numer najmłodszej osoby do tej pory, na początku 0. Dla gościa i najpierw wypisz naj (to osoby PRZED nim), a dopiero potem sprawdź, czy on sam nie zostaje nowym najmłodszym: if (naj == 0 || a[i] <= a[naj]) naj = i. Znak <= sprawia, że przy remisie wygrywa późniejszy.`,
            check: P.sprawdzCiag({ maxN: 5000, lo: 1, hi: 100 }),
            tests: (r) => ['1\n5', '3\n7 7 7', '4\n1 2 3 4', '4\n4 3 2 1', `40\n${lin(r.arr(40, 1, 10))}`, `5000\n${lin(r.arr(5000, 1, 100))}`, `5000\n${lin(P.trend(r, 5000, 0.015, 24, 1).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1); const m = pmin(a); return lin(a.map((_, i) => (i ? a.lastIndexOf(m[i - 1], i - 1) + 1 : 0))); },
            cpp: A1 + R`    int naj = 0;
    for (int i = 1; i <= n; i++) {
        cout << naj << " ";
        if (naj == 0 || a[i] <= a[naj]) naj = i;
    }
    cout << "\n";
` + KON,
        },
        // ------------------------------------------------------------ 3 · sufiksy
        {
            id: 'pm-przed-toba', krok: 3, level: 'latwe',
            title: 'Najwyższe jeszcze przed Tobą',
            short: 'Jedziesz szlakiem z lewej na prawą. Jaka jest najwyższa górka, która jeszcze Cię czeka?',
            tags: ['sm[i] = max(sm[i + 1], a[i])', 'pętla od końca'],
            statement: ['Trasa rowerowa ma n wzgórz, i-te ma wysokość aᵢ. Dla każdego wzgórza i wypisz wysokość najwyższego wzgórza spośród i, i + 1, …, n — czyli tych, które są jeszcze przed Tobą (razem z tym, na którym stoisz).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wysokości wzgórz.'],
            output_format: ['Jeden wiersz z n liczbami.'],
            constraints: ['1 ≤ n ≤ 2000', '0 ≤ każda wysokość ≤ 10⁶'],
            examples: [{ input: '6\n40 90 20 60 10 30', note: 'Od wzgórza 3 do końca najwyższe ma 60. Od wzgórza 5 — już tylko 30.' }],
            hint: R`Idź od prawej do lewej. Tablica sm ma rozmiar n + 2, a sm[n + 1] = 0 (wysokości nie są ujemne). Pętla for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]); a potem osobna pętla od 1 do n wypisuje wyniki.`,
            check: P.sprawdzCiag({ maxN: 2000, lo: 0, hi: 1e6 }),
            tests: (r) => ['1\n0', '5\n1 2 3 4 5', '5\n5 4 3 2 1', '3\n8 8 8', `30\n${lin(r.arr(30, 0, 40))}`, `2000\n${lin(r.arr(2000, 0, 1000000))}`, `2000\n${lin(P.trend(r, 2000, 400, 150000).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1); return lin(a.map((_, i) => P.maks(a.slice(i)))); },
            cpp: A1 + R`    vector<long long> sm(n + 2, 0);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    for (int i = 1; i <= n; i++) cout << sm[i] << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-najtaniej-od-dnia', krok: 3, level: 'latwe',
            title: 'Najtaniej od dnia k',
            short: 'Pieniądze będą dopiero w dniu k. Ile najmniej zapłacisz, jeśli możesz poczekać?',
            tags: ['minimum sufiksowe', 'odpowiedź sn[k]'],
            statement: ['Sklep ogłosił ceny konsoli na n kolejnych dni. Do sklepu pisze q osób. Każda z nich będzie miała pieniądze od dnia k i może kupić konsolę w dniu k albo w dowolnym późniejszym. Dla każdej osoby wypisz najniższą cenę, jaką może zapłacić.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — ceny.', 'W każdym z następnych q wierszy jedna liczba k.'],
            output_format: ['q wierszy — najniższe ceny.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 4000', '1 ≤ każda cena ≤ 10⁵', '1 ≤ k ≤ n'],
            examples: [{ input: '6 3\n900 850 990 870 920 950\n1\n3\n6', note: 'Od dnia 1 najtaniej jest za 850. Od dnia 3 cena 850 już przepadła, zostaje 870. W dniu 6 nie ma na co czekać.' }],
            hint: R`Potrzebujesz minimum od miejsca k do końca. Zbuduj sn od prawej: sn[n] = a[n], a potem dla i od n - 1 w dół: sn[i] = min(sn[i + 1], a[i]). Odpowiedź to sn[k].`,
            check: P.sprawdzPytK({ maxN: 5000, maxQ: 4000, lo: 1, hi: 1e5 }),
            tests: (r) => ['1 1\n5\n1', '4 4\n1 2 3 4\n1\n2\n3\n4', P.zPytK(r, r.arr(40, 1, 60), 30), P.zPytK(r, r.arr(5000, 1, 100000), 4000), P.zPytK(r, P.trend(r, 5000, 12, 30000, 1), 4000), P.zPytK(r, P.trend(r, 5000, 12, 30000, 1).reverse(), 4000)],
            solve: (inp) => { const [n, q, ...v] = nums(inp); const m = smin(v.slice(0, n)); return v.slice(n, n + q).map((k) => m[k - 1]).join('\n'); },
            cpp: AQ + R`    vector<long long> sn(n + 2);
    sn[n] = a[n];
    for (int i = n - 1; i >= 1; i--) sn[i] = min(sn[i + 1], a[i]);
    while (q--) {
        int k;
        cin >> k;
        cout << sn[k] << "\n";
    }
` + KON,
        },
        {
            id: 'pm-widok-na-morze', krok: 3, level: 'latwe',
            title: 'Ile pięter dobudować?',
            short: 'Morze jest po prawej. O ile podnieść każdy budynek, żeby zobaczyć je ponad wszystkimi po prawej?',
            tags: ['sm[i + 1]: tylko na prawo', 'max(0, …)'],
            statement: ['Wzdłuż ulicy stoi n budynków, i-ty ma aᵢ pięter. Za ostatnim budynkiem, po prawej stronie, jest morze. Z budynku widać morze, gdy jest on ściśle wyższy od wszystkich budynków na prawo od niego. Dla każdego budynku wypisz, ile najmniej pięter trzeba do niego dobudować, żeby było z niego widać morze (pozostałych budynków nie zmieniamy). Jeśli morze już widać, wypisz 0.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — liczby pięter.'],
            output_format: ['Jeden wiersz z n liczbami.'],
            constraints: ['1 ≤ n ≤ 3000', '1 ≤ każda liczba pięter ≤ 10⁵'],
            examples: [{ input: '5\n3 7 4 7 2', note: 'Na prawo od budynku 2 najwyższy ma 7 pięter, więc trzeba mieć 8: brakuje 1. Budynek 3 potrzebuje 8 − 4 = 4. Budynki 4 i 5 widzą morze.' }],
            hint: R`Potrzebujesz maksimum tylko z prawej strony, bez samego budynku: to sm[i + 1]. Budynek musi mieć co najmniej sm[i + 1] + 1 pięter, więc odpowiedź to max(0, sm[i + 1] + 1 - a[i]). Dla ostatniego budynku sm[n + 1] = 0.`,
            check: P.sprawdzCiag({ maxN: 3000, lo: 1, hi: 1e5 }),
            tests: (r) => ['1\n1', '3\n5 5 5', '4\n1 2 3 4', '4\n4 3 2 1', `40\n${lin(r.arr(40, 1, 20))}`, `3000\n${lin(r.arr(3000, 1, 100000))}`, `3000\n${lin(P.trend(r, 3000, 20, 8000, 1).reverse())}`],
            solve: (inp) => { const a = nums(inp).slice(1); return lin(a.map((x, i) => Math.max(0, P.maks([0, ...a.slice(i + 1)]) + 1 - x))); },
            cpp: A1 + R`    vector<long long> sm(n + 2, 0);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    for (int i = 1; i <= n; i++) cout << max(0LL, sm[i + 1] + 1 - a[i]) << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-ostatni-rekordzisci', krok: 3, level: 'latwe',
            title: 'Wyniki, których nikt już nie pobił',
            short: 'Który zawodnik może powiedzieć: „po mnie nikt nie był tak dobry”? Wypisz ich numery od najmniejszego.',
            tags: ['a[i] > sm[i + 1]', 'zbieranie od końca, reverse'],
            statement: ['W zawodach wystąpiło po kolei n osób. Wypisz numery wszystkich osób, po których już nikt nie uzyskał takiego samego ani lepszego wyniku. Numery wypisz rosnąco.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — wyniki kolejnych osób.'],
            output_format: ['W pierwszym wierszu liczba takich osób.', 'W drugim wierszu ich numery, rosnąco.'],
            constraints: ['1 ≤ n ≤ 5000', '0 ≤ każdy wynik ≤ 10⁶'],
            examples: [{ input: '7\n50 80 60 80 40 70 10', note: 'Osoba 2 miała 80, ale potem ktoś to powtórzył. Osoba 4 (80), osoba 6 (70) i osoba 7 (ostatnia) spełniają warunek.' }],
            hint: R`Osoba i pasuje, gdy a[i] > sm[i + 1]. Możesz zbudować całą tablicę sm, a potem iść od 1 do n i zbierać numery do vectora — wtedy od razu są rosnąco. Możesz też iść tylko od końca z jedną zmienną, ale wtedy numery wychodzą malejąco i trzeba je odwrócić (reverse).`,
            check: P.sprawdzCiag({ maxN: 5000, lo: 0, hi: 1e6 }),
            tests: (r) => ['1\n0', '4\n1 1 1 1', '4\n4 3 2 1', '4\n1 2 3 4', `40\n${lin(r.arr(40, 0, 25))}`, `5000\n${lin(P.trend(r, 5000, 150, 60000).reverse())}`, `5000\n${lin(r.arr(5000, 0, 1000000))}`],
            solve: (inp) => { const a = nums(inp).slice(1), m = smax(a); const g = a.map((x, i) => i).filter((i) => i === a.length - 1 || a[i] > m[i + 1]).map((i) => i + 1); return g.length + '\n' + lin(g); },
            cpp: A1 + R`    vector<long long> sm(n + 2, -1);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);
    vector<int> dobrzy;
    for (int i = 1; i <= n; i++) {
        if (a[i] > sm[i + 1]) dobrzy.push_back(i);
    }
    cout << dobrzy.size() << "\n";
    for (int x : dobrzy) cout << x << " ";
    cout << "\n";
` + KON,
        },
        {
            id: 'pm-cierpliwi-klienci', krok: 3, level: 'srednie',
            title: 'Cierpliwi klienci',
            short: 'Każdego dnia przychodzi jeden klient i czeka na najlepszą cenę. Ile zapłacą wszyscy razem?',
            tags: ['suma minimów sufiksowych', 'long long', 'generator'],
            statement: ['Hurtownia ustaliła ceny na n kolejnych dni: w dniu i cena wynosi xᵢ. ' + P.GEN_OPIS, 'Każdego dnia pojawia się jeden nowy klient. Klient z dnia i zna wszystkie przyszłe ceny, więc kupuje w dniu i albo później — wtedy, gdy będzie najtaniej. Wypisz, ile zapłacą wszyscy klienci razem i ilu z nich kupi drożej, niż wynosi najniższa cena ze wszystkich n dni (bo spóźnili się na najlepszą okazję).'],
            input_format: ['Jeden wiersz z pięcioma liczbami: n, s, a, b, m.'],
            output_format: ['Dwie liczby: łączna kwota i liczba spóźnionych klientów.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '5 2 3 5 11', note: 'Ceny to 2, 0, 5, 9, 10. Minima od końca: 10, 9, 5, 0, 0. Razem 0 + 0 + 5 + 9 + 10 = 24. Trzej ostatni klienci spóźnili się na cenę 0.' }],
            hint: R`Klient z dnia i płaci sn[i], czyli minimum od i do końca. Idź od prawej z jedną zmienną: mini = min(mini, x[i]), suma += mini. Najniższa cena ze wszystkich to minimum po całym przejściu, czyli sn[1] — policz, ile razy sn[i] jest od niej większe (tu przyda się zapamiętana tablica). Suma sięga 10⁶ · 10⁹ = 10¹⁵, więc long long. Generator: ${P.GEN_KOD}`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9 }),
            tests: (r) => ['1 0 0 0 1', '1 7 0 0 9', '6 9 1 9 10', P.losGen(r, 30, 100), P.losGen(r, 5000, 1000000), '1000000 0 1 7 999999937', '1000000 999999930 1 999999930 999999937', '1000000 123456789 69621 11 999999937', '1000000 5 48271 0 2147483 '.trim()],
            solve: (inp) => { const { x } = P.czytajGen(toks(inp)); const m = smin(x); let s = 0, k = 0; for (const v of m) { s += v; if (v > m[0]) k++; } return `${s} ${k}`; },
            cpp: P.GEN + R`    vector<long long> sn(n + 2);
    sn[n] = x[n];
    for (int i = n - 1; i >= 1; i--) sn[i] = min(sn[i + 1], x[i]);
    long long suma = 0;
    int spoznieni = 0;
    for (int i = 1; i <= n; i++) {
        suma += sn[i];
        if (sn[i] > sn[1]) spoznieni++;
    }
    cout << suma << " " << spoznieni << "\n";
` + KON,
        },
    ];
};
