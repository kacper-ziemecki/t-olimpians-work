// Tablice różnicowe — ćwiczenia do części 1–3 (różnice, dwa zapisy zamiast pętli, dużo operacji naraz).
const P = require('./tablice-roznicowe-pomoc');
const R = String.raw;
const { lin, pre, H, DV, D1 } = P;

module.exports = (h) => {
    const { nums } = h;
    const roznice = (a) => a.map((x, i) => x - (i ? a[i - 1] : 0));
    return [
        // ------------------------------------------------------------ 1 · różnice
        {
            id: 'rz-o-ile', krok: 1, level: 'latwe',
            title: 'O ile się zmieniło?',
            short: 'Podano poziom wody w kolejnych dniach. Wypisz, o ile zmienił się każdego dnia.',
            tags: ['D[i] = a[i] − a[i − 1]', 'a[0] = 0'],
            statement: ['Zbiornik był na początku pusty, czyli poziom wody w dniu 0 to 0. Przez n dni codziennie zapisywano poziom wody: i-tego dnia wynosił aᵢ. Dla każdego dnia wypisz, o ile poziom zmienił się w porównaniu z dniem poprzednim (liczba ujemna oznacza, że wody ubyło).'],
            input_format: ['W pierwszym wierszu liczba dni n.', 'W drugim wierszu n liczb — poziomy wody w kolejnych dniach.'],
            output_format: ['Jeden wiersz z n liczbami oddzielonymi spacjami — zmiany w kolejnych dniach.'],
            constraints: ['1 ≤ n ≤ 1000', '0 ≤ aᵢ ≤ 10⁶'],
            examples: [{ input: '5\n3 7 7 2 6', note: 'Dzień 1: 3 − 0 = 3. Dzień 2: 7 − 3 = 4. Dzień 3: 7 − 7 = 0. Dzień 4: 2 − 7 = −5. Dzień 5: 6 − 2 = 4.' }],
            hint: R`Trzymaj zmienną poprzedni, na początku równą 0. Dla każdej wczytanej liczby x wypisz x - poprzedni, a potem ustaw poprzedni = x. Możesz też wczytać wszystko do tablicy a (numery od 1, a[0] = 0) i wypisywać a[i] - a[i - 1].`,
            check: P.sprawdzCiag({ maxN: 1000, lo: 0, hi: 1e6 }),
            tests: (r) => ['1\n0', '1\n9', '4\n5 5 5 5', '5\n10 8 6 4 2', `30\n${lin(r.arr(30, 0, 20))}`, `1000\n${lin(r.arr(1000, 0, 1000000))}`],
            solve: (inp) => lin(roznice(nums(inp).slice(1))),
            cpp: H + R`int main() {
    int n;
    cin >> n;
    int poprzedni = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        cout << x - poprzedni << " ";
        poprzedni = x;
    }
    return 0;
}`,
        },
        {
            id: 'rz-w-gore-w-dol', krok: 1, level: 'latwe',
            title: 'W górę, w dół, po płaskim',
            short: 'Znak różnicy mówi, czy idziesz pod górę, z góry czy po płaskim. Policz odcinki każdego rodzaju.',
            tags: ['znak różnicy', 'liczniki'],
            statement: ['Szlak ma n punktów, a wysokość i-tego punktu to aᵢ metrów. Między każdymi dwoma sąsiednimi punktami jest jeden odcinek (razem n − 1 odcinków). Policz, ile odcinków prowadzi w górę, ile w dół, a ile po płaskim.'],
            input_format: ['W pierwszym wierszu liczba punktów n.', 'W drugim wierszu n liczb — wysokości kolejnych punktów.'],
            output_format: ['Trzy liczby oddzielone spacjami: ile odcinków w górę, ile w dół, ile po płaskim.'],
            constraints: ['2 ≤ n ≤ 1000', '−1000 ≤ aᵢ ≤ 3000'],
            examples: [{ input: '6\n100 120 120 90 95 95', note: 'Różnice to 20, 0, −30, 5, 0. Dwie są dodatnie, jedna ujemna, dwie równe zero.' }],
            hint: R`Zacznij od drugiego punktu: dla i od 2 do n policz d = a[i] - a[i - 1]. Gdy d > 0, zwiększ licznik „w górę”, gdy d < 0 — „w dół”, a w pozostałym przypadku — „po płaskim”. Pierwszego punktu nie porównuj z niczym.`,
            check: P.sprawdzCiag({ maxN: 1000, lo: -1000, hi: 3000, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n5 5', '2\n0 1', '5\n1 2 3 4 5', '4\n-1 -2 -3 -4', `40\n${lin(r.arr(40, -2, 2))}`, `1000\n${lin(r.arr(1000, -1000, 3000))}`, `1000\n${lin(r.arr(1000, 0, 1))}`],
            solve: (inp) => { const d = roznice(nums(inp).slice(1)).slice(1); return `${d.filter((x) => x > 0).length} ${d.filter((x) => x < 0).length} ${d.filter((x) => x === 0).length}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    int gora = 0, dol = 0, plasko = 0;
    for (int i = 2; i <= n; i++) {
        int d = a[i] - a[i - 1];
        if (d > 0) gora++;
        else if (d < 0) dol++;
        else plasko++;
    }
    cout << gora << " " << dol << " " << plasko << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-najwiekszy-skok', krok: 1, level: 'latwe',
            title: 'Największa zmiana pogody',
            short: 'Którego dnia temperatura zmieniła się najbardziej? Nieważne, czy w górę, czy w dół.',
            tags: ['abs(różnica)', 'maksimum i jego miejsce'],
            statement: ['Podane są temperatury z n kolejnych dni. Zmiana w dniu i (dla i ≥ 2) to różnica między temperaturą dnia i a dnia poprzedniego. Znajdź dzień, w którym temperatura zmieniła się najbardziej — wszystko jedno, czy wzrosła, czy spadła. Jeśli takich dni jest kilka, wybierz najwcześniejszy.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb — temperatury.'],
            output_format: ['Dwie liczby: numer dnia i wielkość zmiany (bez minusa).'],
            constraints: ['2 ≤ n ≤ 1000', '−100 ≤ każda temperatura ≤ 100'],
            examples: [
                { input: '6\n10 12 5 5 9 2', note: 'Zmiany to 2, −7, 0, 4, −7. Największa ma wielkość 7, pierwszy raz w dniu 3.' },
                { input: '3\n4 4 4', note: 'Nic się nie zmienia, więc największa zmiana to 0, pierwszy raz w dniu 2.' },
            ],
            hint: R`Wielkość zmiany to abs(a[i] - a[i - 1]). Zacznij z rekordem -1, a potem dla i od 2 do n: jeśli zmiana jest WIĘKSZA od rekordu, zapisz ją i numer dnia. Znak > (a nie >=) sprawia, że przy remisie zostaje dzień wcześniejszy.`,
            check: P.sprawdzCiag({ maxN: 1000, lo: -100, hi: 100, nagl: ([n]) => n >= 2 }),
            tests: (r) => ['2\n-100 100', '2\n7 7', '5\n1 2 3 4 5', '6\n0 -3 0 3 0 -3', `50\n${lin(r.arr(50, -10, 10))}`, `1000\n${lin(r.arr(1000, -100, 100))}`, `1000\n${lin(r.arr(1000, -30, 20))}`],
            solve: (inp) => { const a = nums(inp).slice(1); let b = -1, g = 0; for (let i = 1; i < a.length; i++) { const z = Math.abs(a[i] - a[i - 1]); if (z > b) { b = z; g = i + 1; } } return `${g} ${b}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];
    int rekord = -1, dzien = 0;
    for (int i = 2; i <= n; i++) {
        int zmiana = abs(a[i] - a[i - 1]);
        if (zmiana > rekord) {
            rekord = zmiana;
            dzien = i;
        }
    }
    cout << dzien << " " << rekord << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-z-notatek', krok: 1, level: 'latwe',
            title: 'Winda i notatki portiera',
            short: 'Portier zapisywał tylko, o ile pięter pojechała winda. Odtwórz, na którym piętrze była.',
            tags: ['z różnic do liczb', 'suma na bieżąco'],
            statement: ['Winda stoi rano na piętrze s. Portier nie zapisuje pięter, tylko zmiany: liczba 3 znaczy „pojechała 3 piętra w górę”, a −2 znaczy „zjechała 2 piętra”. Po n przejazdach masz odtworzyć z tych notatek, na którym piętrze winda stała po każdym przejeździe. Piętra poniżej zera to garaże.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i s.', 'W drugim wierszu n liczb — zmiany w kolejnych przejazdach.'],
            output_format: ['Jeden wiersz z n liczbami — piętra po kolejnych przejazdach.'],
            constraints: ['1 ≤ n ≤ 1000', '−100 ≤ s ≤ 100', '−100 ≤ każda zmiana ≤ 100'],
            examples: [{ input: '5 2\n3 -4 0 6 -1', note: 'Start na piętrze 2. Potem 2 + 3 = 5, 5 − 4 = 1, 1 + 0 = 1, 1 + 6 = 7, 7 − 1 = 6.' }],
            hint: R`To suma prefiksowa, tylko że zaczyna się od s zamiast od zera. Ustaw pietro = s, a dla każdej zmiany x: pietro += x i od razu wypisz pietro.`,
            check: P.sprawdzCiag({ maxN: 1000, lo: -100, hi: 100, k: 2, nagl: ([, s]) => Math.abs(s) <= 100 }),
            tests: (r) => ['1 0\n0', '1 -3\n3', '4 10\n-5 -5 -5 -5', `30 0\n${lin(r.arr(30, -5, 5))}`, `1000 100\n${lin(r.arr(1000, -100, 100))}`, `1000 -100\n${lin(Array(1000).fill(-100))}`],
            solve: (inp) => { const [, s, ...d] = nums(inp); return lin(pre(d).slice(1).map((x) => x + s)); },
            cpp: H + R`int main() {
    int n, pietro;
    cin >> n >> pietro;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        pietro += x;
        cout << pietro << " ";
    }
    return 0;
}`,
        },
        {
            id: 'rz-zgubiona-zmiana', krok: 1, level: 'latwe',
            title: 'Zgubiona zmiana',
            short: 'Znasz poziom na początku i na końcu oraz wszystkie zmiany oprócz jednej. Jaka była ta zgubiona?',
            tags: ['suma różnic = koniec − początek'],
            statement: ['Na koncie było rano p złotych, a wieczorem k złotych. W ciągu dnia było n operacji (wpłata to liczba dodatnia, wypłata — ujemna), ale zapis jednej z nich się zgubił. Podano pozostałe n − 1 operacji. Wypisz kwotę zgubionej operacji.'],
            input_format: ['W pierwszym wierszu trzy liczby: n, p i k.', 'W drugim wierszu n − 1 liczb — zachowane operacje.'],
            output_format: ['Jedna liczba — zgubiona operacja.'],
            constraints: ['2 ≤ n ≤ 1000', '−10⁶ ≤ p, k, każda operacja ≤ 10⁶'],
            examples: [{ input: '4 100 130\n50 -40 -5', note: 'Znane operacje dają razem 50 − 40 − 5 = 5. Konto wzrosło o 130 − 100 = 30, więc brakuje 25.' }],
            hint: R`Wszystkie zmiany razem dają dokładnie k - p (ile przybyło od rana do wieczora). Dodaj znane operacje do zmiennej suma. Zgubiona operacja to (k - p) - suma. Kwoty mogą się zsumować do miliarda, więc dla spokoju użyj long long.`,
            check: (inp) => { const [n, ...v] = nums(inp); return n >= 2 && n <= 1000 && v.length === n + 1 && v.every((x) => Math.abs(x) <= 1e6) ? null : 'dane'; },
            tests: (r) => ['2 0 0\n0', '2 5 5\n7', '3 -10 10\n20 20', `50 3 -8\n${lin(r.arr(49, -10, 10))}`, `1000 1000000 -1000000\n${lin(r.arr(999, -1000000, 1000000))}`, `1000 0 0\n${lin(Array(999).fill(1000000))}`],
            solve: (inp) => { const [, p, k, ...v] = nums(inp); return String(k - p - v.reduce((s, x) => s + x, 0)); },
            cpp: H + R`int main() {
    int n;
    long long p, k;
    cin >> n >> p >> k;
    long long suma = 0;
    for (int i = 0; i < n - 1; i++) {
        long long x;
        cin >> x;
        suma += x;
    }
    cout << (k - p) - suma << "\n";
    return 0;
}`,
        },
        // ------------------------------------------------------------ 2 · dwa zapisy zamiast pętli
        {
            id: 'rz-plaskowyz', krok: 2, level: 'latwe',
            title: 'Płaskowyż',
            short: 'Jedna operacja na samych zerach. Wypisz tablicę różnic, a potem to, co z niej powstaje.',
            tags: ['D[l] += v', 'D[r + 1] −= v', 'suma na bieżąco'],
            statement: ['Tablica a ma n pól (numery od 1 do n) i wszędzie są zera. Do każdego pola od l do r dodajemy v. Wypisz najpierw tablicę różnic D z numerami od 1 do n + 1 (D[l] = v, D[r + 1] = −v, reszta zera), a pod nią tablicę a po tej operacji.'],
            input_format: ['Jeden wiersz z czterema liczbami: n, l, r i v.'],
            output_format: ['W pierwszym wierszu n + 1 liczb: D[1], D[2], …, D[n + 1].', 'W drugim wierszu n liczb: a[1], a[2], …, a[n].'],
            constraints: ['1 ≤ l ≤ r ≤ n ≤ 1000', '1 ≤ v ≤ 1000'],
            examples: [{ input: '8 3 6 5', note: 'Na polu 3 wchodzimy na wysokość 5, na polu 7 schodzimy z powrotem na 0.' }, { input: '4 2 4 1', note: 'Tu r = n, więc zejście stoi na polu n + 1 = 5, już za tablicą a.' }],
            hint: R`Zrób vector<int> D(n + 2, 0), wpisz D[l] = v i D[r + 1] = -v, wypisz pola od 1 do n + 1. Potem ustaw suma = 0 i dla i od 1 do n: suma += D[i], wypisz sumę. Nie przechodź pętlą od l do r — to właśnie ma zrobić za Ciebie tablica D.`,
            check: (inp) => { const [n, l, r, v] = nums(inp); return l >= 1 && l <= r && r <= n && n <= 1000 && v >= 1 && v <= 1000 ? null : 'dane'; },
            tests: () => ['1 1 1 7', '5 1 5 2', '5 1 1 9', '5 5 5 9', '30 10 20 3', '1000 1 1000 1000', '1000 400 999 17'],
            solve: (inp) => { const [n, l, r, v] = nums(inp); const d = Array(n + 2).fill(0); d[l] += v; d[r + 1] -= v; return lin(d.slice(1)) + '\n' + P.wart(P.poOperacjach(n, [[l, r, v]]), n); },
            cpp: H + R`int main() {
    int n, l, r, v;
    cin >> n >> l >> r >> v;
    vector<int> D(n + 2, 0);
    D[l] += v;
    D[r + 1] -= v;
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
            id: 'rz-podwyzka', krok: 2, level: 'latwe',
            title: 'Podwyżka na półce',
            short: 'Ceny od l do r rosną o v. Pokaż tablicę różnic przed podwyżką i po niej — zmienią się najwyżej dwa pola.',
            tags: ['różnice przed i po', 'najwyżej dwie zmiany'],
            statement: ['Na półce stoi n produktów, i-ty kosztuje aᵢ złotych. Produkty od l do r drożeją o v złotych. Wypisz tablicę różnic cen przed podwyżką, a w drugim wierszu — po podwyżce. Tablica różnic to D[1] = a[1] oraz D[i] = a[i] − a[i − 1] dla i od 2 do n.'],
            input_format: ['W pierwszym wierszu cztery liczby: n, l, r i v.', 'W drugim wierszu n liczb — ceny.'],
            output_format: ['Dwa wiersze po n liczb: różnice przed podwyżką i po podwyżce.'],
            constraints: ['1 ≤ l ≤ r ≤ n ≤ 1000', '1 ≤ v ≤ 1000', '0 ≤ aᵢ ≤ 10⁶'],
            examples: [{ input: '6 2 4 10\n5 8 8 3 9 9', note: 'Po podwyżce ceny to 5, 18, 18, 13, 9, 9. Zmieniły się tylko dwie różnice: druga (3 → 13) i piąta (6 → −4).' }],
            hint: R`Policz D z cen i wypisz. Potem wcale nie musisz ruszać cen: zrób D[l] += v oraz D[r + 1] -= v (gdy r = n, pole D[n + 1] istnieje, jeśli tablica ma rozmiar n + 2, ale go nie wypisujemy). Wypisz D jeszcze raz.`,
            check: (inp) => { const [n, l, r, v, ...a] = nums(inp); return l >= 1 && l <= r && r <= n && n <= 1000 && v >= 1 && v <= 1000 && a.length === n && a.every((x) => x >= 0 && x <= 1e6) ? null : 'dane'; },
            tests: (r) => ['1 1 1 5\n3', '4 1 4 7\n1 2 3 4', '4 4 4 7\n4 3 2 1', '4 1 2 1\n0 0 0 0', `40 11 33 6\n${lin(r.arr(40, 0, 30))}`, `1000 500 1000 1000\n${lin(r.arr(1000, 0, 1000000))}`],
            solve: (inp) => { const [n, l, r, v, ...a] = nums(inp); const d = roznice(a); const e = d.slice(); e[l - 1] += v; if (r < n) e[r] -= v; return lin(d) + '\n' + lin(e); },
            cpp: H + R`int main() {
    int n, l, r, v;
    cin >> n >> l >> r >> v;
    vector<int> a(n + 1, 0), D(n + 2, 0);
    for (int i = 1; i <= n; i++) {
        cin >> a[i];
        D[i] = a[i] - a[i - 1];
    }
    for (int i = 1; i <= n; i++) cout << D[i] << " ";
    cout << "\n";
    D[l] += v;
    D[r + 1] -= v;
    for (int i = 1; i <= n; i++) cout << D[i] << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-odczytaj-operacje', krok: 2, level: 'latwe',
            title: 'Co tu się stało?',
            short: 'Dostajesz tablicę różnic po jednej operacji na zerach. Odczytaj z niej l, r i v.',
            tags: ['czytanie tablicy D', 'r + 1, nie r'],
            statement: ['Ktoś wziął tablicę n zer i raz dodał dodatnią liczbę v do wszystkich pól od l do r. Dostałeś tylko tablicę różnic D z numerami od 1 do n + 1. Odczytaj z niej, jaka to była operacja.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n + 1 liczb: D[1], …, D[n + 1]. Dokładnie jedna jest dodatnia i dokładnie jedna ujemna.'],
            output_format: ['Trzy liczby: l, r i v.'],
            constraints: ['1 ≤ n ≤ 1000', '1 ≤ v ≤ 10⁶'],
            examples: [{ input: '6\n0 4 0 0 -4 0 0', note: 'Plus stoi na polu 2, więc l = 2. Minus stoi na polu 5, a to pole r + 1, więc r = 4. Dodawano 4.' }],
            hint: R`Przejdź po D. Gdy trafisz na liczbę dodatnią, to l = i oraz v = D[i]. Gdy trafisz na ujemną, stoisz już o jedno pole ZA końcem, więc r = i - 1.`,
            check: (inp) => { const [n, ...d] = nums(inp); const p = d.findIndex((x) => x > 0), m = d.findIndex((x) => x < 0); return n <= 1000 && d.length === n + 1 && d.filter(Boolean).length === 2 && p >= 0 && p < m && d[p] === -d[m] ? null : 'dane'; },
            tests: (r) => { const w = (n, l, p, v) => { const d = Array(n + 1).fill(0); d[l - 1] = v; d[p] = -v; return `${n}\n${lin(d)}`; }; return [w(1, 1, 1, 5), w(5, 1, 5, 2), w(5, 3, 3, 1), w(5, 5, 5, 8), w(100, 20, 77, 1000000), w(1000, 1, 999, 3), w(1000, r.int(2, 400), r.int(500, 1000), 123456)]; },
            solve: (inp) => { const [, ...d] = nums(inp); const p = d.findIndex((x) => x > 0), m = d.findIndex((x) => x < 0); return `${p + 1} ${m} ${d[p]}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    int l = 0, r = 0, v = 0;
    for (int i = 1; i <= n + 1; i++) {
        int x;
        cin >> x;
        if (x > 0) {
            l = i;
            v = x;
        } else if (x < 0) {
            r = i - 1;
        }
    }
    cout << l << " " << r << " " << v << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-dwa-dywany', krok: 2, level: 'latwe',
            title: 'Dwa dywany',
            short: 'Na podłodze z n płytek leżą dwa dywany, może jeden na drugim. Jak grubo jest na każdej płytce?',
            tags: ['dwie operacje', 'nakładanie się'],
            statement: ['Korytarz ma n płytek w rzędzie. Położono na nim dwa dywany: pierwszy leży na płytkach od l₁ do r₁ i ma grubość v₁, drugi — od l₂ do r₂ i ma grubość v₂. Tam, gdzie dywany się nakładają, grubości się dodają. Wypisz grubość na każdej płytce.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu liczby l₁, r₁, v₁.', 'W trzecim wierszu liczby l₂, r₂, v₂.'],
            output_format: ['Jeden wiersz z n liczbami — grubość na kolejnych płytkach.'],
            constraints: ['1 ≤ n ≤ 1000', '1 ≤ lᵢ ≤ rᵢ ≤ n', '1 ≤ vᵢ ≤ 100'],
            examples: [{ input: '8\n2 6 3\n5 8 2', note: 'Różnice: +3 na polu 2, −3 na polu 7, +2 na polu 5 i −2 na polu 9. Na płytkach 5 i 6 leżą oba dywany: 3 + 2 = 5.' }],
            hint: R`Jedna tablica D wystarczy na oba dywany. Dla każdego zrób D[l] += v oraz D[r + 1] -= v — koniecznie z +=, bo oba zapisy mogą trafić w to samo pole. Potem jedno przejście: suma += D[i] i wypisz.`,
            check: (inp) => { const [n, a, b, v, c, d, w] = nums(inp); return n <= 1000 && a >= 1 && a <= b && b <= n && c >= 1 && c <= d && d <= n && v >= 1 && v <= 100 && w >= 1 && w <= 100 ? null : 'dane'; },
            tests: () => ['1\n1 1 5\n1 1 6', '6\n1 3 2\n4 6 2', '6\n2 5 1\n2 5 1', '10\n1 10 1\n4 4 9', '9\n7 9 4\n1 3 2', '1000\n1 800 100\n300 1000 77', '1000\n500 500 1\n501 501 1'],
            solve: (inp) => { const [n, a, b, v, c, d, w] = nums(inp); return P.wart(P.poOperacjach(n, [[a, b, v], [c, d, w]]), n); },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<int> D(n + 2, 0);
    for (int k = 0; k < 2; k++) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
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
            id: 'rz-snieg-i-odwilz', krok: 2, level: 'latwe',
            title: 'Śnieg i odwilż',
            short: 'Raz pada, raz topnieje. Trzy zmiany na kawałkach ulicy: gdzie na końcu jest najwięcej, a gdzie najmniej?',
            tags: ['v może być ujemne', 'maksimum i minimum po odtworzeniu'],
            statement: ['Ulica ma n metrów, a na każdym leży najpierw 100 cm śniegu. Potem były trzy zmiany. W każdej na metrach od l do r grubość śniegu zmieniła się o v centymetrów (v dodatnie: napadało, ujemne: stopniało). Wypisz najmniejszą i największą grubość śniegu na końcu.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z trzech następnych wierszy liczby l, r i v.'],
            output_format: ['Dwie liczby: najmniejsza i największa grubość.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ l ≤ r ≤ n', '−30 ≤ v ≤ 30'],
            examples: [{ input: '7\n1 4 20\n3 7 -30\n6 6 5', note: 'Grubości: 120, 120, 90, 90, 70, 75, 70.' }],
            hint: R`Ujemne v niczego nie zmienia we wzorze: D[l] += v, D[r + 1] -= v. Przy odtwarzaniu zacznij od suma = 100 zamiast od zera. Minimum i maksimum zbieraj w tej samej pętli; rekordy zacznij od pierwszego metra albo od bardzo dużej i bardzo małej liczby.`,
            check: (inp) => { const [n, ...v] = nums(inp); if (n < 1 || n > 10000 || v.length !== 9) return 'dane'; for (let i = 0; i < 9; i += 3) if (!(v[i] >= 1 && v[i] <= v[i + 1] && v[i + 1] <= n && Math.abs(v[i + 2]) <= 30)) return 'operacja'; return null; },
            tests: () => ['1\n1 1 30\n1 1 30\n1 1 30', '1\n1 1 -30\n1 1 -30\n1 1 -30', '5\n1 5 0\n2 3 0\n4 4 0', '10\n1 5 10\n6 10 -10\n5 6 3', '10000\n1 10000 -30\n2 9999 -30\n3 9998 -30', '10000\n1 5000 30\n5001 10000 29\n4000 6000 -7'],
            solve: (inp) => { const [n, ...v] = nums(inp); const a = P.poOperacjach(n, [v.slice(0, 3), v.slice(3, 6), v.slice(6)]).slice(1, n + 1); return `${Math.min(...a) + 100} ${Math.max(...a) + 100}`; },
            cpp: H + R`int main() {
    int n;
    cin >> n;
    vector<int> D(n + 2, 0);
    for (int k = 0; k < 3; k++) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    int grubosc = 100, naj_malo = 1000, naj_duzo = -1000;
    for (int i = 1; i <= n; i++) {
        grubosc += D[i];
        naj_malo = min(naj_malo, grubosc);
        naj_duzo = max(naj_duzo, grubosc);
    }
    cout << naj_malo << " " << naj_duzo << "\n";
    return 0;
}`,
        },
        // ------------------------------------------------------------ 3 · dużo operacji naraz
        {
            id: 'rz-podlewanie', krok: 3, level: 'latwe',
            title: 'Podlewanie ogródka',
            short: 'q ogrodników podlewa kawałki grządki. Ile wody dostała na końcu każda roślina?',
            tags: ['pełny schemat', 'n, q, D, jedno przejście'],
            statement: ['Na grządce rośnie n roślin. Ogrodnicy podlewali ją q razy: za każdym razem ktoś wlał po v mililitrów wody każdej roślinie od l do r. Wypisz, ile wody dostała razem każda roślina.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Jeden wiersz z n liczbami — ilość wody dla kolejnych roślin.'],
            constraints: ['1 ≤ n, q ≤ 2000', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 1000'],
            examples: [{ input: '6 3\n1 3 10\n2 5 5\n5 6 1', note: 'Rośliny 2 i 3 dostały 10 + 5, roślina 5 dostała 5 + 1.' }],
            hint: R`Najważniejszy program tej lekcji: 1) vector<long long> D(n + 2, 0); 2) dla każdego podlewania D[l] += v; D[r + 1] -= v; 3) dopiero po wszystkich podlewaniach jedna pętla: suma += D[i], wypisz sumę.`,
            check: P.sprawdz({ maxN: 2000, maxQ: 2000, lo: 1, hi: 1000 }),
            tests: (r) => ['1 1\n1 1 1', '3 2\n1 1 5\n3 3 5', P.zOperacjami(r, 10, 12, 1, 9), P.zOperacjami(r, 100, 100, 1, 1000), P.zOperacjami(r, 2000, 2000, 1, 1000), `2000 2000\n${Array(2000).fill('1 2000 1000').join('\n')}`],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); return P.wart(P.poOperacjach(n, ops), n); },
            cpp: DV + R`    long long suma = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        cout << suma << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-cennik', krok: 3, level: 'latwe',
            title: 'Cennik po zmianach',
            short: 'Ceny początkowe są już dane, a potem q podwyżek i obniżek na kawałkach. Jakie są ceny końcowe?',
            tags: ['tablica początkowa', 'a[i] + suma', 'v ujemne'],
            statement: ['Sklep ma n produktów, na początku i-ty kosztuje aᵢ złotych. Potem było q zmian: ceny produktów od l do r zmieniły się o v złotych (v dodatnie to podwyżka, ujemne — obniżka). Wypisz końcowe ceny wszystkich produktów. (W danych ceny nigdy nie spadają poniżej zera na końcu).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W drugim wierszu n liczb — ceny początkowe.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Jeden wiersz z n liczbami — ceny końcowe.'],
            constraints: ['1 ≤ n, q ≤ 2000', '0 ≤ aᵢ ≤ 10⁶', '−100 ≤ v ≤ 100'],
            examples: [{ input: '5 2\n20 30 40 50 60\n2 4 5\n1 3 -10', note: 'Zmiany razem: −10, −5, −5, 5, 0. Po dodaniu do cen: 10, 25, 35, 55, 60.' }],
            hint: R`Tablicę D wypełniaj tylko zmianami, tak jak zawsze. Cen początkowych do D nie wkładaj. Na końcu w pętli: zmiana += D[i], a wypisujesz a[i] + zmiana.`,
            check: (inp) => { const e = P.sprawdz({ maxN: 2000, maxQ: 2000, lo: -100, hi: 100, start: [0, 1e6] })(inp); if (e) return e; const { n, a, ops } = P.czytaj(inp, { start: true }); return P.poOperacjach(n, ops, a).every((x) => x >= 0) ? null : 'ujemna cena'; },
            tests: (r) => { const w = (n, q, lo, hi, m) => `${n} ${q}\n${lin(r.arr(n, lo, hi))}\n${P.operacje(r, n, q, -m, m)}`; return ['1 1\n5\n1 1 -5', '4 1\n1 2 3 4\n1 4 0', w(10, 10, 200, 300, 9), w(100, 50, 5000, 9000, 100), w(2000, 2000, 200000, 1000000, 100), `2000 2000\n${lin(Array(2000).fill(200000))}\n${Array(2000).fill('1 2000 -100').join('\n')}`]; },
            solve: (inp) => { const { n, a, ops } = P.czytaj(inp, { start: true }); return P.wart(P.poOperacjach(n, ops, a), n); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 1), D(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    while (q--) {
        int l, r;
        long long v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    long long zmiana = 0;
    for (int i = 1; i <= n; i++) {
        zmiana += D[i];
        cout << a[i] + zmiana << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-najglosniej', krok: 3, level: 'latwe',
            title: 'Najgłośniejszy dom',
            short: 'Wieczorem na ulicy trwa q imprez. Który dom słyszy najwięcej hałasu?',
            tags: ['maksimum po odtworzeniu', 'pierwsze miejsce'],
            statement: ['Przy ulicy stoi n domów. Trwa q imprez, a każda dokłada v jednostek hałasu wszystkim domom od l do r. Wypisz numer domu, w którym hałas jest największy, i ile on wynosi. Przy remisie wypisz dom o najmniejszym numerze.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Dwie liczby: numer domu i hałas.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 1000'],
            examples: [{ input: '8 3\n1 5 4\n4 8 3\n5 6 2', note: 'Hałas: 4, 4, 4, 7, 9, 5, 3, 3. Najgłośniej jest w domu 5.' }],
            hint: R`Odtwarzaj hałas jedną sumą na bieżąco i od razu porównuj z rekordem. Znak > (a nie >=) zostawia dom o mniejszym numerze. Zwróć uwagę, że zwykła pętla dla każdej imprezy to nawet 4000 · 100 000 = 400 milionów kroków, a tu wystarczy nieco ponad 100 tysięcy.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 4000, lo: 1, hi: 1000 }),
            tests: (r) => ['1 1\n1 1 5', '5 2\n1 2 3\n4 5 3', P.zOperacjami(r, 12, 6, 1, 5), P.zOperacjami(r, 1000, 300, 1, 10), P.zOperacjami(r, 100000, 4000, 1, 1000), P.zOperacjami(r, 100000, 4000, 1, 1000, 500), `100000 4000\n${Array(4000).fill('1 100000 1000').join('\n')}`],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); const a = P.poOperacjach(n, ops); let g = 1; for (let i = 2; i <= n; i++) if (a[i] > a[g]) g = i; return `${g} ${a[g]}`; },
            cpp: DV + R`    long long suma = 0, rekord = -1;
    int dom = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (suma > rekord) {
            rekord = suma;
            dom = i;
        }
    }
    cout << dom << " " << rekord << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-mroz-i-slonce', krok: 3, level: 'latwe',
            title: 'Mróz i słońce',
            short: 'Fronty M obniżają temperaturę, fronty S ją podnoszą. Przez ile dni będzie poniżej zera?',
            tags: ['dwa rodzaje operacji', 'char', 'zliczanie po odtworzeniu'],
            statement: ['Synoptyk przygotowuje prognozę na n dni. Na początku na każdy dzień wpisał 0 stopni. Potem dostał wiadomości o q frontach: „M l r v” znaczy, że w dniach od l do r będzie o v stopni zimniej (mróz), a „S l r v” — że o v stopni cieplej (słońce). Wypisz, w ilu dniach temperatura będzie ujemna, i jaka będzie najniższa temperatura.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy litera M albo S i trzy liczby: l, r i v.'],
            output_format: ['Dwie liczby: liczba dni z ujemną temperaturą i najniższa temperatura.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 50'],
            examples: [{ input: '6 3\nM 1 4 5\nS 3 6 7\nM 6 6 10', note: 'Temperatury: −5, −5, 2, 2, 7, −3. Trzy dni są mroźne, najniżej jest −5.' }],
            hint: R`Wczytaj literę do zmiennej char. Gdy to 'M', zamień v na -v — od tej chwili oba fronty obsługujesz tak samo: D[l] += v, D[r + 1] -= v. W pętli odtwarzającej licz dni z sumą < 0 i pamiętaj minimum. Minimum zacznij od temperatury pierwszego dnia albo od bardzo dużej liczby, nie od 0.`,
            check: (inp) => { const [a, ...w] = inp.split('\n'); const [n, q] = nums(a); if (!(n >= 1 && n <= 1e5 && q >= 1 && q <= 4000 && w.length === q)) return 'n albo q'; return w.every((s) => { const m = s.match(/^[MS] (\d+) (\d+) (\d+)$/); return m && +m[1] >= 1 && +m[1] <= +m[2] && +m[2] <= n && +m[3] >= 1 && +m[3] <= 50; }) ? null : 'front'; },
            tests: (r) => { const w = (n, q, lit = 'MS') => `${n} ${q}\n${P.operacje(r, n, q, 1, 50).split('\n').map((s) => r.pick([...lit]) + ' ' + s).join('\n')}`; return ['1 1\nM 1 1 1', '1 1\nS 1 1 1', w(10, 8), w(500, 100), w(100000, 4000), w(100000, 3000, 'M'), w(90000, 3000, 'S')]; },
            solve: (inp) => { const t = h.toks(inp); const n = Number(t[0]), q = Number(t[1]); const ops = []; for (let i = 0; i < q; i++) { const [c, l, r, v] = t.slice(2 + 4 * i, 6 + 4 * i); ops.push([+l, +r, c === 'M' ? -v : +v]); } const a = P.poOperacjach(n, ops); let c = 0, m = Infinity; for (let i = 1; i <= n; i++) { if (a[i] < 0) c++; m = Math.min(m, a[i]); } return `${c} ${m + 0 === 0 ? 0 : m}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        char c;
        int l, r, v;
        cin >> c >> l >> r >> v;
        if (c == 'M') v = -v;
        D[l] += v;
        D[r + 1] -= v;
    }
    int suma = 0, ujemne = 0, naj = 1000000000;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (suma < 0) ujemne++;
        naj = min(naj, suma);
    }
    cout << ujemne << " " << naj << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-sprawdz-sloik', krok: 3, level: 'srednie',
            title: 'Sprawdź słoik',
            short: 'Najpierw q razy dosypujesz cukierki, potem ktoś p razy pyta o jeden słoik. Zapamiętaj odtworzoną tablicę.',
            tags: ['najpierw zmiany, potem pytania', 'tablica a z tablicy D'],
            statement: ['Na półce stoi n pustych słoików. Najpierw q razy dosypujesz cukierki: za każdym razem v cukierków do każdego słoika od l do r. Potem ktoś zadaje p pytań: ile cukierków jest w słoiku numer x?'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i p.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.', 'W każdym z następnych p wierszy jedna liczba x.'],
            output_format: ['p wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q, p ≤ 2500', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 1000', '1 ≤ x ≤ n'],
            examples: [{ input: '6 2 3\n2 5 10\n4 6 1\n1\n4\n6', note: 'W słoikach jest kolejno 0, 10, 10, 11, 11, 1.' }],
            hint: R`Nie odtwarzaj sumy od początku dla każdego pytania. Po wczytaniu wszystkich dosypań zbuduj raz tablicę a: a[0] = 0, a[i] = a[i - 1] + D[i]. Pytanie o słoik x to wtedy jedno spojrzenie: a[x].`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 2500, lo: 1, hi: 1000, k: 3, dalej: (v, [n, , p]) => p >= 1 && p <= 2500 && v.length === p && v.every((x) => x >= 1 && x <= n) }),
            tests: (r) => { const w = (n, q, p) => `${n} ${q} ${p}\n${P.operacje(r, n, q, 1, 1000)}\n${r.arr(p, 1, n).join('\n')}`; return ['1 1 1\n1 1 7\n1', w(5, 3, 10), w(100, 50, 60), w(3000, 1000, 1000), w(100000, 2500, 2500), w(99999, 2500, 2500)]; },
            solve: (inp) => { const { n, ops, reszta } = P.czytaj(inp, { k: 3 }); const a = P.poOperacjach(n, ops); return reszta.map((x) => a[x]).join('\n'); },
            cpp: H + R`int main() {
    int n, q, p;
    cin >> n >> q >> p;
    vector<long long> D(n + 2, 0), a(n + 1, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    for (int i = 1; i <= n; i++) a[i] = a[i - 1] + D[i];
    while (p--) {
        int x;
        cin >> x;
        cout << a[x] << "\n";
    }
    return 0;
}`,
        },
    ];
};
