// Sumy prefiksowe — ćwiczenia do części 7–8 (równe prefiksy, reszty z dzielenia).
const P = require('./sumy-prefiksowe-pomoc');
const R = String.raw;
const { lin, pre, H, GEN } = P;

module.exports = (h) => {
    const { nums, toks } = h;
    // liczba par równych wartości w tablicy (prefiksów)
    const paryRownych = (p) => { const m = new Map(); let c = 0; for (const x of p) { const y = m.get(x) || 0; c += y; m.set(x, y + 1); } return c; };
    const WCZYTAJ_P = (nagl) => H + `int main() {
    ${nagl}
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) { long long x; cin >> x; P[i] = P[i - 1] + x; }
`;
    return [
        // ------------------------------------------------------------ 7 · równe prefiksy
        {
            id: 'sp-powrot-do-domu', krok: 7, level: 'latwe',
            title: 'Powrót pod dom',
            short: 'Kroki w lewo i w prawo. Ile razy spacerowicz znowu stoi dokładnie pod domem?',
            tags: ['L = −1, P = +1', 'suma prefiksu równa 0'],
            statement: ['Spacerowicz stoi pod swoim domem na długiej, prostej ulicy. Zrobi n kroków: L oznacza krok w lewo, a P — krok w prawo (wszystkie są tej samej długości). Wypisz, ile razy po wykonaniu kroku będzie znowu dokładnie pod domem.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu napis z n liter L i P.'],
            output_format: ['Jedna liczba — ile razy wrócił pod dom.'],
            constraints: ['1 ≤ n ≤ 10 000'],
            examples: [{ input: '8\nPLLLPPPL', note: 'Położenie po kolejnych krokach: 1, 0, −1, −2, −1, 0, 1, 0. Zero pojawia się trzy razy.' }],
            hint: R`Zamień L na −1, a P na +1. Położenie po i krokach to suma pierwszych i takich liczb, czyli suma prefiksowa. Licz ją na bieżąco i zwiększaj licznik, gdy wyjdzie 0.`,
            check: (inp) => { const [n, s] = toks(inp); return s.length === Number(n) && s.length <= 10000 && /^[LP]+$/.test(s) ? null : 'napis'; },
            tests: (r) => { const w = (s) => `${s.length}\n${s}`; return [w('L'), w('LP'), w('PPPLLL'), w(r.word(20, 'LP')), w('LP'.repeat(5000)), w(r.word(10000, 'LP')), w('P'.repeat(10000))]; },
            solve: (inp) => { let x = 0, c = 0; for (const z of toks(inp)[1]) { x += z === 'P' ? 1 : -1; if (x === 0) c++; } return String(c); },
            cpp: H + R`int main() {
    int n;
    string s;
    cin >> n >> s;
    int x = 0, ile = 0;
    for (char c : s) {
        if (c == 'P') x++;
        else x--;
        if (x == 0) ile++;
    }
    cout << ile << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-fragment-zero', krok: 7, level: 'srednie',
            title: 'Czy jest fragment o sumie zero?',
            short: 'Jeśli dwie sumy prefiksowe są równe, to kawałek między nimi ma sumę 0. Wystarczy set.',
            tags: ['P[r] = P[l − 1]', 'set', 'P[0] też się liczy'],
            statement: ['Na koncie zapisano n operacji: wpłaty (liczby dodatnie) i wypłaty (ujemne). Czy da się wskazać kilka kolejnych operacji (co najmniej jedną), po których stan konta jest dokładnie taki sam jak przed nimi — czyli fragment o sumie 0?'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Słowo TAK albo NIE.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [
                { input: '5\n4 -3 1 2 7', note: 'Fragment −3, 1, 2 ma sumę 0. Sumy prefiksowe to 0, 4, 1, 2, 4, 11 — czwórka powtarza się.' },
                { input: '3\n1 2 3', note: 'Sumy prefiksowe 0, 1, 3, 6 są różne, więc takiego fragmentu nie ma.' },
            ],
            hint: R`Suma od l do r to P[r] - P[l - 1]. Jest równa 0 dokładnie wtedy, gdy P[r] == P[l - 1]. Pytanie brzmi więc: czy w tablicy P[0], P[1], …, P[n] jakaś wartość się powtarza? Wrzucaj sumy do set<long long>, zaczynając od samego 0, i przed wrzuceniem sprawdzaj, czy taka już tam jest.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e9, hi: 1e9 }),
            tests: (r) => { const w = (a) => `${a.length}\n${lin(a)}`; const d = r.arr(9998, 1, 1e9); return ['1\n0', '1\n4', '4\n5 -2 -2 -1', w(r.arr(10000, 1, 1e9)), w(r.arr(10000, -1e9, 1e9)), w([...d, 1, -1]), w([...d.slice(0, 4000).map((x) => -x), 7, 0, 7]), w([1000000000, -999999999, 5, 5, -11, 3])]; },
            solve: (inp) => { const p = pre(nums(inp).slice(1)); return new Set(p).size < p.length ? 'TAK' : 'NIE'; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    set<long long> byly;
    byly.insert(0);
    long long suma = 0;
    bool jest = false;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        suma += x;
        if (byly.count(suma)) jest = true;
        byly.insert(suma);
    }
    cout << (jest ? "TAK" : "NIE") << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-fragmenty-o-sumie-k', krok: 7, level: 'srednie',
            title: 'Ile fragmentów ma sumę k?',
            short: 'Idź od lewej i pytaj mapę: ile razy była już suma o k mniejsza od obecnej?',
            tags: ['map: ile razy', 'szukamy P[r] − k', 'najpierw pytaj, potem dodaj'],
            statement: ['Podany jest ciąg n liczb (mogą być ujemne) i liczba k. Wypisz, ile spójnych fragmentów tego ciągu ma sumę równą dokładnie k.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁹ ≤ k ≤ 10⁹', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '6 5\n2 3 -3 5 1 4', note: 'Sumę 5 mają: 2 3; 3 −3 5; samo 5; oraz 1 4. Razem 4.' }],
            hint: R`Dla ustalonego końca r szukasz takich początków, że P[l - 1] = P[r] - k. Trzymaj map<long long, int> ile, w której ile[w] mówi, ile razy wśród wcześniejszych sum była wartość w. Zacznij od ile[0] = 1 (to P[0]). Dla każdego r: najpierw wynik += ile[P[r] - k], dopiero potem ile[P[r]]++.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e6, hi: 1e6, k: 2, nagl: ([, k]) => Math.abs(k) <= 1e9 }),
            tests: (r) => { const mk = (n, k, m) => `${n} ${k}\n${lin(r.arr(n, -m, m))}`; return ['1 0\n0', '1 5\n4', '4 0\n0 0 0 0', mk(12, 2, 3), mk(2000, 7, 5), mk(10000, 0, 1), mk(10000, 1000, 1000), `10000 0\n${lin(Array(10000).fill(0))}`, `10000 100\n${lin(Array(10000).fill(1))}`, mk(10000, -999999, 1e6)]; },
            solve: (inp) => { const [, k, ...a] = nums(inp); const m = new Map([[0, 1]]); let s = 0, c = 0; for (const x of a) { s += x; c += m.get(s - k) || 0; m.set(s, (m.get(s) || 0) + 1); } return String(c); },
            cpp: WCZYTAJ_P('int n; long long k; cin >> n >> k;') + R`    map<long long, int> ile;
    ile[0] = 1;
    long long wynik = 0;
    for (int r = 1; r <= n; r++) {
        if (ile.count(P[r] - k)) wynik += ile[P[r] - k];
        ile[P[r]]++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-orly-i-reszki', krok: 7, level: 'srednie',
            title: 'Orły i reszki',
            short: 'Najdłuższy fragment, w którym orłów jest tyle samo co reszek. Sztuczka: orzeł to +1, reszka to −1.',
            tags: ['+1 i −1', 'pierwsze wystąpienie sumy', 'O(n)'],
            statement: ['Rzucono monetą n razy. Wyniki zapisano literami: O — orzeł, R — reszka. Wypisz długość najdłuższego fragmentu kolejnych rzutów, w którym orłów jest dokładnie tyle samo co reszek. Jeśli takiego fragmentu nie ma, wypisz 0.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu napis z n liter O i R.'],
            output_format: ['Jedna liczba — długość najdłuższego takiego fragmentu.'],
            constraints: ['1 ≤ n ≤ 60 000'],
            examples: [
                { input: '9\nOOOROORRO', note: 'Najdłuższy taki fragment to OROORR (rzuty 3–8): trzy orły i trzy reszki.' },
                { input: '3\nOOO' },
            ],
            hint: R`Zamień O na +1, a R na −1. „Tyle samo” znaczy teraz „suma 0”, czyli dwie równe sumy prefiksowe. Żeby fragment był jak najdłuższy, dla każdej wartości sumy zapamiętaj jej PIERWSZE miejsce: map<int, int> pierwszy, z pierwszy[0] = 0. Gdy suma w miejscu i już była, fragment ma długość i - pierwszy[suma]. Sprawdzanie wszystkich fragmentów to prawie 2 miliardy kroków — za dużo.`,
            check: (inp) => { const [n, s] = toks(inp); return s.length === Number(n) && s.length <= 60000 && /^[OR]+$/.test(s) ? null : 'napis'; },
            tests: (r) => { const w = (s) => `${s.length}\n${s}`; return [w('R'), w('RO'), w('OORRRR'), w(r.word(25, 'OR')), w(r.word(3000, 'OOR')), w(r.word(60000, 'OR')), w('O'.repeat(30001) + 'R'.repeat(29999)), w('O'.repeat(60000)), w(r.word(60000, 'OOOOORRRR'))]; },
            solve: (inp) => { const m = new Map([[0, 0]]); let s = 0, best = 0, i = 0; for (const z of toks(inp)[1]) { i++; s += z === 'O' ? 1 : -1; if (m.has(s)) best = Math.max(best, i - m.get(s)); else m.set(s, i); } return String(best); },
            cpp: H + R`int main() {
    int n;
    string s;
    cin >> n >> s;
    map<int, int> pierwszy;
    pierwszy[0] = 0;
    int suma = 0, naj = 0;
    for (int i = 1; i <= n; i++) {
        suma += (s[i - 1] == 'O' ? 1 : -1);
        if (pierwszy.count(suma)) naj = max(naj, i - pierwszy[suma]);
        else pierwszy[suma] = i;
    }
    cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-najkrotszy-k', krok: 7, level: 'trudne',
            title: 'Najkrótszy fragment o sumie k',
            short: 'Tym razem fragment ma być jak najkrótszy. Które wystąpienie sumy trzeba pamiętać?',
            tags: ['ostatnie wystąpienie sumy', 'szukamy P[r] − k', 'NIE, gdy brak'],
            statement: ['Podany jest ciąg n liczb (mogą być ujemne) i liczba k. Wypisz długość najkrótszego spójnego fragmentu o sumie równej dokładnie k. Jeśli takiego fragmentu nie ma, wypisz NIE.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb.'],
            output_format: ['Długość fragmentu albo słowo NIE.'],
            constraints: ['1 ≤ n ≤ 10 000', '−10⁹ ≤ k ≤ 10⁹', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [
                { input: '7 6\n1 2 3 -3 4 5 1', note: 'Sumę 6 mają między innymi 1 2 3 (długość 3) i 5 1 (długość 2). Krótszego nie ma.' },
                { input: '3 10\n1 2 3' },
            ],
            hint: R`Dla ustalonego końca r fragment jest tym krótszy, im bliżej r leży jego początek. Zapamiętuj więc OSTATNIE miejsce każdej sumy — po prostu nadpisuj: ostatni[P[r]] = r. Dla każdego r najpierw sprawdź, czy suma P[r] - k już była; jeśli tak, kandydat to r - ostatni[P[r] - k]. Dopiero potem zapisz obecną sumę.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e6, hi: 1e6, k: 2, nagl: ([, k]) => Math.abs(k) <= 1e9 }),
            tests: (r) => { const mk = (n, k, m) => `${n} ${k}\n${lin(r.arr(n, -m, m))}`; return ['1 0\n0', '1 1\n2', '2 0\n5 -5', mk(15, 9, 4), mk(3000, 40, 3), mk(10000, 60, 2), mk(10000, 123456, 1e6), `10000 7777\n${lin(Array(10000).fill(1))}`, `10000 -1\n${lin(Array(10000).fill(1))}`, `9999 3\n${lin([...Array(5000).fill(1000), 1, 1, 1, ...Array(4996).fill(-1000)])}`]; },
            solve: (inp) => { const [, k, ...a] = nums(inp); const m = new Map([[0, 0]]); let s = 0, best = Infinity; a.forEach((x, i) => { s += x; if (m.has(s - k)) best = Math.min(best, i + 1 - m.get(s - k)); m.set(s, i + 1); }); return best === Infinity ? 'NIE' : String(best); },
            cpp: WCZYTAJ_P('int n; long long k; cin >> n >> k;') + R`    map<long long, int> ostatni;
    ostatni[0] = 0;
    int naj = n + 1;
    for (int r = 1; r <= n; r++) {
        if (ostatni.count(P[r] - k)) naj = min(naj, r - ostatni[P[r] - k]);
        ostatni[P[r]] = r;
    }
    if (naj == n + 1) cout << "NIE\n";
    else cout << naj << "\n";
    return 0;
}`,
        },

        // ------------------------------------------------------------ 8 · reszty
        {
            id: 'sp-pelne-pudelka', krok: 8, level: 'latwe',
            title: 'Pełne pudełka',
            short: 'Po ilu dniach wszystkie dotychczasowe ciastka dają się zapakować po k do pudełka, bez reszty?',
            tags: ['P[i] % k == 0', 'suma na bieżąco'],
            statement: ['Cukiernia piecze ciastka przez n dni, i-tego dnia aᵢ sztuk. Pakuje się je do pudełek po k sztuk. Wypisz, po ilu dniach wszystkie ciastka upieczone od początku dałyby się zapakować tak, żeby każde użyte pudełko było pełne.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb — ciastka z kolejnych dni.'],
            output_format: ['Jedna liczba — liczba takich dni.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ k ≤ 10⁹', '1 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '6 4\n3 5 2 6 1 3', note: 'Ciastka od początku: 3, 8, 10, 16, 17, 20. Przez 4 dzielą się 8, 16 i 20, więc odpowiedź to 3.' }],
            hint: R`Ciastek po i dniach jest P[i]. Pudełka są pełne, gdy P[i] % k == 0. Wystarczy jedna zmienna z sumą (long long!) i licznik.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e9, k: 2, nagl: ([, k]) => k >= 1 && k <= 1e9 }),
            tests: (r) => { const mk = (n, k, m) => `${n} ${k}\n${lin(r.arr(n, 1, m))}`; return ['1 1\n1', '1 7\n6', mk(12, 3, 9), mk(500, 2, 100), mk(10000, 10, 1e9), mk(10000, 1000000000, 1e9), `10000 1000\n${lin(Array(10000).fill(1e9))}`]; },
            solve: (inp) => { const [, k, ...a] = nums(inp); return String(pre(a).slice(1).filter((x) => x % k === 0).length); },
            cpp: H + R`int main() {
    int n;
    long long k, suma = 0;
    cin >> n >> k;
    int ile = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        suma += x;
        if (suma % k == 0) ile++;
    }
    cout << ile << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-fragmenty-podzielne', krok: 8, level: 'srednie',
            title: 'Fragmenty podzielne przez k',
            short: 'Milion liczb. Ile fragmentów ma sumę podzielną przez k? Zliczaj reszty sum prefiksowych.',
            tags: ['P[r] % k = P[l − 1] % k', 'tablica zliczeń reszt', 'generator'],
            statement: ['Podany jest ciąg x₁, x₂, …, xₙ i liczba k. ' + P.GEN_OPIS, 'Wypisz, ile spójnych fragmentów ciągu ma sumę podzielną przez k.'],
            input_format: ['Jeden wiersz z sześcioma liczbami: n, s, a, b, m, k.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m', '1 ≤ k ≤ 10⁶'],
            examples: [{ input: '5 3 7 1 10 4', note: 'Ciąg to 3, 2, 5, 6, 3. Sumy prefiksowe: 0, 3, 5, 10, 16, 19, a ich reszty z dzielenia przez 4: 0, 3, 1, 2, 0, 3. Powtarza się 0 i powtarza się 3, więc są dwa fragmenty: 3 2 5 6 (suma 16) i 2 5 6 3 (suma 16).' }],
            hint: R`Generator do skopiowania: ${P.GEN_KOD} Fragment od l do r ma sumę podzielną przez k dokładnie wtedy, gdy P[r] i P[l - 1] dają tę samą resztę z dzielenia przez k. Zrób tablicę ile o rozmiarze k (vector<long long> ile(k, 0)) z ile[0] = 1. Dla każdego r policz reszta = P[r] % k, dodaj do wyniku ile[reszta], a potem zrób ile[reszta]++. Wynik sięga 5 · 10¹¹ — long long.`,
            check: P.sprawdzGen({ maxN: 1e6, maxM: 1e9, k: 1, dalej: ([k]) => k >= 1 && k <= 1e6 }),
            tests: (r) => ['1 0 0 0 1 1', '1 5 1 0 10 7', '10 0 0 0 1 3', `${P.losGen(r, 30, 10)} 3`, `${P.losGen(r, 2000, 1000)} 17`, '1000000 7 5 3 1048576 1000', `1000000 5 21 7 1000000 2`, '1000000 1 1 0 2 1000000', '1000000 0 0 0 1 1', '1000000 123456789 69621 11 999999937 999983'],
            solve: (inp) => { const t = toks(inp); const { x } = P.czytajGen(t); const k = Number(t[5]); const c = new Float64Array(k); c[0] = 1; let s = 0, w = 0; for (const v of x) { s = (s + v) % k; w += c[s]++; } return String(w); },
            cpp: GEN + R`    long long k;
    cin >> k;
    vector<long long> ile(k, 0);
    ile[0] = 1;
    long long suma = 0, wynik = 0;
    for (int i = 1; i <= n; i++) {
        suma += x[i];
        int reszta = suma % k;
        wynik += ile[reszta];
        ile[reszta]++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-najdluzszy-podzielny', krok: 8, level: 'srednie',
            title: 'Cukierki dla k dzieci',
            short: 'Wybierz jak najwięcej kolejnych paczek, żeby cukierki podzielić równo między k dzieci.',
            tags: ['pierwsze wystąpienie reszty', 'najdłuższy fragment'],
            statement: ['Na półce stoi n paczek cukierków, w i-tej jest aᵢ sztuk. Bierzesz kilka kolejnych paczek (całych) i rozdajesz wszystkie cukierki po równo k dzieciom — nic nie może zostać. Wypisz największą liczbę paczek, jaką możesz wziąć, albo 0, jeśli się nie da.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb — cukierki w kolejnych paczkach.'],
            output_format: ['Jedna liczba — największa liczba paczek.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ k ≤ 10⁹', '1 ≤ aᵢ ≤ 10⁹'],
            examples: [
                { input: '6 7\n4 5 9 3 1 2', note: 'Sumy prefiksowe: 0, 4, 9, 18, 21, 22, 24; reszty z dzielenia przez 7: 0, 4, 2, 4, 0, 1, 3. Reszta 0 jest na miejscach 0 i 4 (4 paczki, suma 21), a reszta 4 na miejscach 1 i 3 (2 paczki). Najwięcej to 4.' },
                { input: '2 10\n1 2' },
            ],
            hint: R`To połączenie dwóch pomysłów: równe reszty (suma podzielna przez k) i pierwsze wystąpienie (najdłuższy fragment). Liczba k może być duża, więc zamiast tablicy użyj map<long long, int> pierwszy z pierwszy[0] = 0. Gdy reszta P[i] % k już była, kandydat to i - pierwszy[reszta], a gdy nie — zapisz jej miejsce.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 1, hi: 1e9, k: 2, nagl: ([, k]) => k >= 1 && k <= 1e9 }),
            tests: (r) => { const mk = (n, k, m) => `${n} ${k}\n${lin(r.arr(n, 1, m))}`; return ['1 1\n5', '1 6\n5', mk(12, 5, 9), mk(300, 1000, 50), mk(10000, 777, 1e9), mk(10000, 1000000000, 1e9), mk(10000, 50000000, 1e6), `10000 3\n${lin(Array(10000).fill(1))}`]; },
            solve: (inp) => { const [, k, ...a] = nums(inp); const m = new Map(); let best = 0; pre(a).forEach((x, i) => { const w = x % k; if (m.has(w)) best = Math.max(best, i - m.get(w)); else m.set(w, i); }); return String(best); },
            cpp: WCZYTAJ_P('int n; long long k; cin >> n >> k;') + R`    map<long long, int> pierwszy;
    int naj = 0;
    for (int i = 0; i <= n; i++) {
        long long reszta = P[i] % k;
        if (pierwszy.count(reszta)) naj = max(naj, i - pierwszy[reszta]);
        else pierwszy[reszta] = i;
    }
    cout << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-reszty-ujemne', krok: 8, level: 'srednie',
            title: 'Winda i piętra podzielne przez k',
            short: 'Liczby są też ujemne, a w C++ −7 % 4 to −3. Napraw resztę, zanim zaczniesz zliczać.',
            tags: ['((x % k) + k) % k', 'liczby ujemne', 'zliczanie reszt'],
            statement: ['Winda wykonała n przejazdów: xᵢ > 0 to przejazd o xᵢ pięter w górę, a xᵢ < 0 — w dół. Wypisz, ile jest fragmentów kolejnych przejazdów (co najmniej jeden przejazd), po których winda zmieniła położenie w sumie o wielokrotność k pięter — w górę, w dół albo o 0. Inaczej mówiąc: ile fragmentów ma sumę podzielną przez k.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i k.', 'W drugim wierszu n liczb.'],
            output_format: ['Jedna liczba — liczba fragmentów.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ k ≤ 10⁶', '−10⁹ ≤ xᵢ ≤ 10⁹'],
            examples: [{ input: '4 4\n-3 -1 2 6', note: 'Sumy prefiksowe: 0, −3, −4, −2, 4. Poprawione reszty z dzielenia przez 4: 0, 1, 0, 2, 0. Zero występuje trzy razy, co daje 3 fragmenty: −3 −1 (suma −4), 2 6 (suma 8) i cały ciąg (suma 4).' }],
            hint: R`W C++ reszta z ujemnej liczby jest ujemna (albo 0): −3 % 4 daje −3, a powinno wyjść 1. Popraw ją: reszta = ((P[r] % k) + k) % k — wtedy zawsze leży między 0 a k − 1 i może być numerem w tablicy zliczeń. Dalej tak samo jak dla liczb dodatnich.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: -1e9, hi: 1e9, k: 2, nagl: ([, k]) => k >= 1 && k <= 1e6 }),
            tests: (r) => { const mk = (n, k, m) => `${n} ${k}\n${lin(r.arr(n, -m, m))}`; return ['1 1\n-1', '1 5\n-4', '3 5\n-5 -5 -5', mk(12, 3, 6), mk(2000, 10, 100), mk(10000, 7, 1e9), mk(10000, 1000000, 1e9), `10000 2\n${lin(Array(10000).fill(-1e9))}`]; },
            solve: (inp) => { const [, k, ...a] = nums(inp); return String(paryRownych(pre(a).map((x) => (((x % k) + k) % k)))); },
            cpp: WCZYTAJ_P('int n; long long k; cin >> n >> k;') + R`    vector<long long> ile(k, 0);
    long long wynik = 0;
    for (int i = 0; i <= n; i++) {
        long long reszta = ((P[i] % k) + k) % k;
        wynik += ile[reszta];
        ile[reszta]++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'sp-zadana-reszta', krok: 8, level: 'trudne',
            title: 'Zostaje dokładnie r',
            short: 'Ile fragmentów daje przy dzieleniu przez k resztę r? Której wcześniejszej reszty wtedy szukać?',
            tags: ['szukamy (P − r) mod k', 'map albo tablica', 'uogólnienie'],
            statement: ['Na taśmie leży n paczek z jabłkami, w i-tej jest aᵢ sztuk. Wybierasz kilka kolejnych paczek i pakujesz wszystkie jabłka po k do skrzynki. Wypisz, ile jest takich wyborów, przy których na koniec zostaje dokładnie r jabłek (czyli suma daje resztę r z dzielenia przez k).'],
            input_format: ['W pierwszym wierszu trzy liczby: n, k i r.', 'W drugim wierszu n liczb — jabłka w paczkach.'],
            output_format: ['Jedna liczba — liczba wyborów.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ k ≤ 10⁶', '0 ≤ r < k', '0 ≤ aᵢ ≤ 10⁹'],
            examples: [{ input: '4 5 2\n3 4 5 1', note: 'Resztę 2 z dzielenia przez 5 dają: 3 4 (suma 7) i 3 4 5 (suma 12). Pozostałe fragmenty dają inne reszty, na przykład 4 5 1 to 10, czyli reszta 0.' }],
            hint: R`Niech t = P[i] % k. Fragment kończący się w i ma resztę r, gdy wcześniejsza suma ma resztę t - r. Jeśli to wyjdzie poniżej zera, dodaj k: szukana = (t - r + k) % k. Dla każdego i najpierw dodaj ile[szukana] do wyniku, potem zwiększ ile[t]. Pamiętaj o ile[0] = 1 na starcie. Dla r = 0 dostajesz znane zadanie o podzielności.`,
            check: P.sprawdzCiag({ maxN: 10000, lo: 0, hi: 1e9, k: 3, nagl: ([, k, r]) => k >= 1 && k <= 1e6 && r >= 0 && r < k }),
            tests: (r) => { const mk = (n, k, x, m) => `${n} ${k} ${x}\n${lin(r.arr(n, 0, m))}`; return ['1 1 0\n7', '1 5 3\n8', '1 5 3\n5', mk(12, 4, 3, 9), mk(3000, 10, 0, 50), mk(10000, 7, 6, 1e9), mk(10000, 1000000, 999999, 1e9), mk(10000, 2, 1, 1), `10000 3 1\n${lin(Array(10000).fill(1))}`]; },
            solve: (inp) => { const [, k, r, ...a] = nums(inp); const m = new Map([[0, 1]]); let s = 0, c = 0; for (const x of a) { s = (s + x) % k; c += m.get((s - r + k) % k) || 0; m.set(s, (m.get(s) || 0) + 1); } return String(c); },
            cpp: WCZYTAJ_P('int n; long long k, r; cin >> n >> k >> r;') + R`    vector<long long> ile(k, 0);
    ile[0] = 1;
    long long wynik = 0;
    for (int i = 1; i <= n; i++) {
        long long t = P[i] % k;
        wynik += ile[(t - r + k) % k];
        ile[t]++;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
    ];
};
