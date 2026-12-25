// Tablice różnicowe — ćwiczenia do części 4–6 (pułapki, ile naraz, najpierw zmiany a potem pytania).
const P = require('./tablice-roznicowe-pomoc');
const R = String.raw;
const { lin, pre, H, DV, D1 } = P;

module.exports = (h) => {
    const { nums } = h;
    const powtorz = (n, w) => Array(n).fill(w).join('\n');
    return [
        // ------------------------------------------------------------ 4 · pułapki i szybkość
        {
            id: 'rz-klawisze-od-zera', krok: 4, level: 'latwe',
            title: 'Klawisze numerowane od zera',
            short: 'Tym razem pierwszy klawisz ma numer 0. Policz, ile razy zaświecił się każdy z nich.',
            tags: ['numeracja od 0', 'l++, r++'],
            statement: ['Klawiatura ma n podświetlanych klawiszy w rzędzie, ponumerowanych od 0 do n − 1. Program q razy zapalił na chwilę wszystkie klawisze od l do r. Wypisz, ile razy zapalił się każdy klawisz.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: l i r (numeracja od zera).'],
            output_format: ['Jeden wiersz z n liczbami — dla klawiszy 0, 1, …, n − 1.'],
            constraints: ['1 ≤ n, q ≤ 3000', '0 ≤ l ≤ r ≤ n − 1'],
            examples: [{ input: '5 3\n0 2\n1 1\n2 4', note: 'Klawisz 0 zapalił się raz, klawisze 1 i 2 po dwa razy, klawisze 3 i 4 raz.' }],
            hint: R`Najbezpieczniej od razu po wczytaniu zrobić l++ i r++, a dalej pisać wszystko tak jak zawsze: numery od 1, rozmiar n + 2, D[l]++, D[r + 1]--. Możesz też zostać przy numerach od zera: D[l]++, D[r + 1]-- i pętla od 0 do n - 1 (tablica potrzebuje wtedy n + 1 pól). Nie mieszaj tych dwóch sposobów.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 1 && n <= 3000 && q >= 1 && q <= 3000 && v.length === 2 * q && v.every((x, i) => x >= 0 && x < n && (i % 2 === 0 || v[i - 1] <= x)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q) => `${n} ${q}\n${P.operacje(r, n, q).split('\n').map((s) => lin(nums(s).map((x) => x - 1))).join('\n')}`; return ['1 1\n0 0', '3 1\n0 2', '3 2\n2 2\n0 0', w(12, 10), w(200, 300), w(3000, 3000), `3000 3000\n${powtorz(3000, '0 2999')}`]; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); return P.wart(P.poOperacjach(n, ops.map(([l, r]) => [l + 1, r + 1, 1])), n); },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        l++; r++;
        D[l]++;
        D[r + 1]--;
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
            id: 'rz-wielkie-premie', krok: 4, level: 'latwe',
            title: 'Wielkie premie',
            short: 'Pojedyncza premia mieści się w int, ale suma premii już nie. Ile dostał najbogatszy pracownik?',
            tags: ['long long', 'największa wartość'],
            statement: ['W firmie pracuje n osób. Szef q razy przyznał premię: v bajtalarów każdemu pracownikowi od l do r. Wypisz, ile bajtalarów dostał ten, kto dostał najwięcej, i ilu pracowników dostało dokładnie tyle.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Dwie liczby: największa suma premii i liczba pracowników z taką sumą.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 2500', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 10⁹'],
            examples: [{ input: '5 3\n1 4 1000000000\n2 5 1000000000\n3 4 500000000', note: 'Pracownicy 3 i 4 dostali po 2 500 000 000 — tyle nie zmieści się w int.' }],
            hint: R`Tablica D i zmienna suma muszą być typu long long: 2500 premii po miliardzie to 2,5 biliona. Podczas odtwarzania: gdy suma > rekord, ustaw rekord = suma i ilu = 1; gdy suma == rekord, zwiększ ilu.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 2500, lo: 1, hi: 1e9 }),
            tests: (r) => ['1 1\n1 1 1000000000', P.zOperacjami(r, 8, 5, 1, 1000000000), P.zOperacjami(r, 1000, 500, 1, 1000000000), `100000 2500\n${powtorz(2500, '1 100000 1000000000')}`, P.zOperacjami(r, 100000, 2500, 999999000, 1000000000), P.zOperacjami(r, 100, 2500, 1, 3), `4 3\n1 2 1000000000\n1 2 1000000000\n4 4 2000`],
            solve: (inp) => { const { n, ops } = P.czytaj(inp); const a = P.poOperacjach(n, ops).slice(1, n + 1); const m = a.reduce((x, y) => Math.max(x, y)); return `${m} ${a.filter((x) => x === m).length}`; },
            cpp: DV + R`    long long suma = 0, rekord = -1;
    int ilu = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (suma > rekord) {
            rekord = suma;
            ilu = 1;
        } else if (suma == rekord) {
            ilu++;
        }
    }
    cout << rekord << " " << ilu << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-fajerwerki', krok: 4, level: 'latwe',
            title: 'Fajerwerki',
            short: 'Petarda w miejscu x budzi domy w odległości najwyżej k. Przytnij przedział do ulicy.',
            tags: ['max(1, x − k)', 'min(n, x + k)', 'przycinanie'],
            statement: ['Przy ulicy stoi n domów. O północy wybuchło q petard. Petarda numer i wybuchła przy domu xᵢ i słychać ją było w domach oddalonych najwyżej o kᵢ numerów, czyli od xᵢ − kᵢ do xᵢ + kᵢ (o ile takie domy istnieją). Wypisz, ile domów nie słyszało żadnej petardy, i ile najwięcej petard słyszał jeden dom.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: x i k.'],
            output_format: ['Dwie liczby: ile domów miało spokój i największa liczba petard słyszanych w jednym domu.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ x ≤ n', '0 ≤ k ≤ 10⁹'],
            examples: [{ input: '10 3\n2 3\n5 1\n10 0', note: 'Petardy słychać w domach 1–5 (przycięte z −1 do 5), 4–6 i 10. Spokój mają domy 7, 8, 9. Domy 4 i 5 słyszą po dwie.' }],
            hint: R`Początek to l = max(1, x - k), a koniec to r = min(n, x + k). Dopiero z takimi l i r zrób D[l]++ i D[r + 1]--. Bez przycięcia program zapisze coś pod numerem ujemnym albo dużo za końcem tablicy i się wysypie. x + k to najwyżej około miliarda, więc mieści się w int.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 1 && n <= 1e5 && q >= 1 && q <= 4000 && v.length === 2 * q && v.every((x, i) => (i % 2 ? x >= 0 && x <= 1e9 : x >= 1 && x <= n)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q, k) => `${n} ${q}\n${Array.from({ length: q }, () => `${r.int(1, n)} ${r.int(0, k)}`).join('\n')}`; return ['1 1\n1 1000000000', '5 1\n1 0', '5 1\n5 2', w(20, 4, 3), w(1000, 40, 10), w(100000, 4000, 15), w(100000, 4000, 100000), w(100000, 4000, 1000000000)]; },
            solve: (inp) => { const [n, q, ...v] = nums(inp); const ops = []; for (let i = 0; i < q; i++) ops.push([Math.max(1, v[2 * i] - v[2 * i + 1]), Math.min(n, v[2 * i] + v[2 * i + 1]), 1]); const a = P.poOperacjach(n, ops).slice(1, n + 1); return `${a.filter((x) => x === 0).length} ${a.reduce((x, y) => Math.max(x, y))}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        int x, k;
        cin >> x >> k;
        int l = max(1, x - k), r = min(n, x + k);
        D[l]++;
        D[r + 1]--;
    }
    int suma = 0, spokoj = 0, rekord = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (suma == 0) spokoj++;
        rekord = max(rekord, suma);
    }
    cout << spokoj << " " << rekord << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-noclegi', krok: 4, level: 'latwe',
            title: 'Ile pokoi trzeba?',
            short: 'Gość wyjeżdża rano, więc w dniu wyjazdu pokój jest już wolny. Ile pokoi wystarczy hotelowi?',
            tags: ['koniec nie należy do przedziału', 'D[b], nie D[b + 1]'],
            statement: ['Hotel jest czynny przez n dni. Gość, który przyjeżdża w dniu a i wyjeżdża w dniu b, zajmuje pokój w dniach a, a + 1, …, b − 1. Rano w dniu b pokój się zwalnia i tego samego dnia może się w nim zameldować ktoś inny. Każdy gość potrzebuje osobnego pokoju. Wypisz, ile pokoi wystarczy hotelowi, żeby przyjąć wszystkich, i który dzień jest pierwszym dniem największego ruchu.'],
            input_format: ['W pierwszym wierszu dwie liczby: liczba dni n i liczba gości q.', 'W każdym z następnych q wierszy dwie liczby: dzień przyjazdu a i dzień wyjazdu b.'],
            output_format: ['Dwie liczby: liczba potrzebnych pokoi i pierwszy dzień, w którym wszystkie są zajęte.'],
            constraints: ['2 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ a < b ≤ n'],
            examples: [{ input: '7 3\n1 4\n4 6\n3 5', note: 'Zajęte pokoje w kolejnych dniach: 1, 1, 2, 2, 1, 0, 0. W dniu 4 pierwszy gość już wyjechał, a drugi właśnie przyjechał.' }],
            hint: R`Goście są w hotelu od a do b - 1. Podstaw r = b - 1 do znanego wzoru: D[r + 1]-- to po prostu D[b]--. Dlatego wystarczy D[a]++ i D[b]--. Potem maksimum i pierwszy dzień, w którym występuje.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 2 && n <= 1e5 && q >= 1 && q <= 4000 && v.length === 2 * q && v.every((x, i) => x >= 1 && x <= n && (i % 2 === 0 || v[i - 1] < x)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q, dl) => `${n} ${q}\n${Array.from({ length: q }, () => { const a = r.int(1, n - 1); return `${a} ${Math.min(n, a + r.int(1, dl))}`; }).join('\n')}`; return ['2 1\n1 2', '4 3\n1 2\n2 3\n3 4', '4 2\n1 4\n1 4', w(12, 8, 4), w(1000, 200, 14), w(100000, 4000, 30), w(100000, 4000, 100000), `100000 4000\n${powtorz(4000, '1 100000')}`]; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); const a = P.poOperacjach(n, ops.map(([x, y]) => [x, y - 1, 1])); let g = 1; for (let i = 2; i <= n; i++) if (a[i] > a[g]) g = i; return `${a[g]} ${g}`; },
            cpp: H + R`int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        int a, b;
        cin >> a >> b;
        D[a]++;
        D[b]--;
    }
    int suma = 0, rekord = 0, dzien = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        if (suma > rekord) {
            rekord = suma;
            dzien = i;
        }
    }
    cout << rekord << " " << dzien << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-milion-operacji', krok: 4, level: 'srednie',
            title: 'Milion warstw farby',
            short: 'Milion pól i milion malowań. Zwykła pętla nie ma szans, a tablica różnic zdąży z zapasem.',
            tags: ['O(n + q)', 'generator', 'swap(l, r)'],
            statement: [
                'Robot maluje pas startowy podzielony na n pól. Wykonuje q malowań, a każde kładzie jedną warstwę farby na polach od l do r. Malowań jest za dużo, żeby je wczytywać, więc program tworzy je sam. Generator z lekcji o złożoności czasowej daje 2q liczb: x₁ = s, a każda następna to xᵢ = (xᵢ₋₁ · a + b) mod m.',
                'Pierwsze malowanie korzysta z liczb x₁ i x₂, drugie z x₃ i x₄ i tak dalej. Z pary (x, y) powstają końce x mod n + 1 oraz y mod n + 1. Mniejszy z nich to l, większy to r. Wypisz największą liczbę warstw na jednym polu i liczbę pól, które mają tyle warstw.',
            ],
            input_format: ['Jeden wiersz z sześcioma liczbami: n, q, s, a, b, m.'],
            output_format: ['Dwie liczby: największa liczba warstw i liczba pól z tyloma warstwami.'],
            constraints: ['1 ≤ n, q ≤ 10⁶', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '5 3 3 7 1 10', note: 'Generator daje 3, 2, 5, 6, 3, 2. Końce malowań: (4, 3), (1, 2), (4, 3), czyli malowania 3–4, 1–2 i 3–4. Warstwy: 1, 1, 2, 2, 0.' }],
            hint: R`Trzymaj jedną zmienną long long x (na początku s) i po każdym użyciu licz następną: x = (x * a + b) % m. Dla każdego malowania weź l = x % n + 1, następny x, r = x % n + 1, następny x. Gdy l > r, zrób swap(l, r). Potem D[l]++, D[r + 1]-- i jedno przejście na końcu.`,
            check: (inp) => { const [n, q, s, a, b, m] = nums(inp); return n >= 1 && n <= 1e6 && q >= 1 && q <= 1e6 && m >= 1 && m <= 1e9 && [s, a, b].every((x) => x >= 0 && x < m) ? null : 'dane'; },
            tests: () => ['1 1 0 0 0 1', '1 1000000 5 3 1 7', '10 20 1 5 3 101', '1000 5000 7 5 3 1048576', '1000000 1000000 123456789 69621 11 999999937', '1000000 1000000 5 21 7 1000003', '999983 1000000 999999999 1 0 1000000000', '1000000 999999 7 5 3 1048576'],
            solve: (inp) => { const [n, q, s, a, b, m] = nums(inp); const x = P.generuj(2 * q, s, a, b, m); const d = new Int32Array(n + 2); for (let i = 0; i < q; i++) { const u = (x[2 * i] % n) + 1, w = (x[2 * i + 1] % n) + 1; d[Math.min(u, w)]++; d[Math.max(u, w) + 1]--; } let c = 0, best = -1, ile = 0; for (let i = 1; i <= n; i++) { c += d[i]; if (c > best) { best = c; ile = 1; } else if (c === best) ile++; } return `${best} ${ile}`; },
            cpp: H + R`int main() {
    long long n, q, s, a, b, m;
    cin >> n >> q >> s >> a >> b >> m;
    vector<int> D(n + 2, 0);
    long long x = s;
    for (int i = 0; i < q; i++) {
        int l = x % n + 1;
        x = (x * a + b) % m;
        int r = x % n + 1;
        x = (x * a + b) % m;
        if (l > r) swap(l, r);
        D[l]++;
        D[r + 1]--;
    }
    int warstwy = 0, rekord = -1, ile = 0;
    for (int i = 1; i <= n; i++) {
        warstwy += D[i];
        if (warstwy > rekord) {
            rekord = warstwy;
            ile = 1;
        } else if (warstwy == rekord) {
            ile++;
        }
    }
    cout << rekord << " " << ile << "\n";
    return 0;
}`,
        },
        // ------------------------------------------------------------ 5 · ile naraz
        {
            id: 'rz-ratownicy', krok: 5, level: 'latwe',
            title: 'Bezpieczna plaża',
            short: 'Plaża jest bezpieczna, gdy dyżuruje co najmniej k ratowników. Ile dni wakacji jest bezpiecznych?',
            tags: ['+1 i −1', 'co najmniej k'],
            statement: ['Wakacje trwają n dni. Zgłosiło się q ratowników, a i-ty dyżuruje codziennie od dnia lᵢ do dnia rᵢ włącznie. Plaża jest bezpieczna w tych dniach, w których dyżuruje co najmniej k ratowników. Wypisz liczbę bezpiecznych dni.'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i k.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jedna liczba — ile dni jest bezpiecznych.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ k ≤ q', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '8 4 2\n1 3\n2 5\n5 8\n5 6', note: 'Ratowników w kolejnych dniach: 1, 2, 2, 1, 3, 2, 1, 1. Co najmniej 2 jest w dniach 2, 3, 5 i 6.' }],
            hint: R`Każdy dyżur to operacja „dodaj 1 od l do r”: D[l]++, D[r + 1]--. Podczas odtwarzania suma mówi, ilu ratowników dyżuruje w dniu i. Licz dni, w których suma >= k.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 4000, k: 3, nagl: ([, q, k]) => k >= 1 && k <= q }),
            tests: (r) => { const w = (n, q, k, dl) => `${n} ${q} ${k}\n${P.operacje(r, n, q, undefined, undefined, dl)}`; return ['1 1 1\n1 1', '5 1 1\n2 4', w(10, 6, 2), w(1000, 50, 5), w(100000, 4000, 2000), w(100000, 4000, 3, 60), w(100000, 4000, 4000)]; },
            solve: (inp) => { const { n, nagl, ops } = P.czytaj(inp, { k: 3, v: false }); return String(P.poOperacjach(n, ops).slice(1, n + 1).filter((x) => x >= nagl[2]).length); },
            cpp: H + R`int main() {
    int n, q, k;
    cin >> n >> q >> k;
    vector<int> D(n + 2, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;
    }
    int ilu = 0, bezpieczne = 0;
    for (int i = 1; i <= n; i++) {
        ilu += D[i];
        if (ilu >= k) bezpieczne++;
    }
    cout << bezpieczne << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-najdluzsza-przerwa', krok: 5, level: 'latwe',
            title: 'Najdłuższa cisza',
            short: 'Koncerty zajmują kawałki roku. Jak długa jest najdłuższa przerwa bez żadnego koncertu?',
            tags: ['zero = nikt nie zajmuje', 'najdłuższa seria'],
            statement: ['Rok w Bajtocji ma n dni. Odbywa się q festiwali, a i-ty trwa od dnia lᵢ do dnia rᵢ włącznie. Festiwale mogą się nakładać. Dzień jest cichy, gdy nie trwa żaden festiwal. Wypisz długość najdłuższej serii kolejnych cichych dni (0, jeśli cichych dni nie ma).'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jedna liczba — długość najdłuższej przerwy.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '12 3\n2 4\n3 5\n9 9', note: 'Ciche dni: 1, potem 6–8, potem 10–12. Najdłuższe przerwy mają po 3 dni.' }],
            hint: R`Odtwórz, ile festiwali trwa w dniu i. Trzymaj licznik seria: gdy suma == 0, zrób seria++ i popraw rekord, a w przeciwnym razie ustaw seria = 0. To ten sam pomysł co szukanie najdłuższej serii z lekcji o maksimach.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 4000 }),
            tests: (r) => { const w = (n, q, dl) => `${n} ${q}\n${Array.from({ length: q }, () => { const l = r.int(1, n); return `${l} ${Math.min(n, l + r.int(0, dl - 1))}`; }).join('\n')}`; return ['1 1\n1 1', '5 1\n3 3', '6 2\n1 3\n4 6', '9 1\n1 2', w(30, 4, 4), w(1000, 30, 20), w(100000, 4000, 10), w(100000, 500, 100)]; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); const a = P.poOperacjach(n, ops); let s = 0, b = 0; for (let i = 1; i <= n; i++) { s = a[i] === 0 ? s + 1 : 0; b = Math.max(b, s); } return String(b); },
            cpp: D1 + R`    int ile = 0, seria = 0, rekord = 0;
    for (int i = 1; i <= n; i++) {
        ile += D[i];
        if (ile == 0) {
            seria++;
            rekord = max(rekord, seria);
        } else {
            seria = 0;
        }
    }
    cout << rekord << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-samotna-warta', krok: 5, level: 'latwe',
            title: 'Samotna warta',
            short: 'W niektóre godziny czuwa dokładnie jeden strażnik. Wypisz te godziny.',
            tags: ['dokładnie 1', 'wypisywanie miejsc'],
            statement: ['Zamku pilnuje q strażników. Noc podzielono na n godzin; strażnik i czuwa od godziny lᵢ do godziny rᵢ włącznie. Kapitan chce wiedzieć, w których godzinach czuwa dokładnie jeden strażnik. Wypisz numery tych godzin rosnąco, a jeśli takich nie ma — słowo BRAK.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy dwie liczby: l i r.'],
            output_format: ['Jeden wiersz z numerami godzin oddzielonymi spacjami albo słowo BRAK.'],
            constraints: ['1 ≤ n ≤ 4000', '1 ≤ q ≤ 4000', '1 ≤ l ≤ r ≤ n'],
            examples: [{ input: '7 3\n1 4\n3 6\n6 6', note: 'Strażników w kolejnych godzinach: 1, 1, 2, 2, 1, 2, 0.' }, { input: '2 2\n1 2\n1 2' }],
            hint: R`Odtwarzaj liczbę strażników na bieżąco. Gdy wynosi dokładnie 1, wypisz i. Zmienna bool byla (na początku false) powie Ci na końcu, czy trzeba wypisać BRAK.`,
            check: P.sprawdz({ maxN: 4000, maxQ: 4000 }),
            tests: (r) => { const w = (n, q, dl) => `${n} ${q}\n${Array.from({ length: q }, () => { const l = r.int(1, n); return `${l} ${Math.min(n, l + r.int(0, dl - 1))}`; }).join('\n')}`; return ['1 1\n1 1', '3 1\n1 3', w(15, 5, 5), w(200, 40, 8), w(4000, 500, 10), w(4000, 4000, 3), '4000 1\n1 4000']; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp, { v: false }); const a = P.poOperacjach(n, ops); const w = []; for (let i = 1; i <= n; i++) if (a[i] === 1) w.push(i); return w.length ? lin(w) : 'BRAK'; },
            cpp: D1 + R`    int ilu = 0;
    bool byla = false;
    for (int i = 1; i <= n; i++) {
        ilu += D[i];
        if (ilu == 1) {
            cout << i << " ";
            byla = true;
        }
    }
    if (!byla) cout << "BRAK";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-idealna-temperatura', krok: 5, level: 'srednie',
            title: 'Idealna temperatura',
            short: 'Każda roślina lubi inny zakres temperatur, także ujemnych. Jaka temperatura zadowoli ich najwięcej?',
            tags: ['numery pól to temperatury', 'przesunięcie o 1000'],
            statement: ['W szklarni jest q roślin. Roślina i czuje się dobrze, gdy temperatura jest liczbą od aᵢ do bᵢ stopni włącznie. Wybierz jedną całkowitą temperaturę, przy której najwięcej roślin czuje się dobrze. Jeśli jest kilka takich temperatur, wybierz najniższą.'],
            input_format: ['W pierwszym wierszu liczba roślin q.', 'W każdym z następnych q wierszy dwie liczby: a i b.'],
            output_format: ['Dwie liczby: wybrana temperatura i liczba zadowolonych roślin.'],
            constraints: ['1 ≤ q ≤ 4000', '−1000 ≤ a ≤ b ≤ 1000'],
            examples: [{ input: '4\n-5 3\n0 10\n2 4\n8 12', note: 'Przy 2 i 3 stopniach dobrze czują się rośliny 1, 2 i 3. Wybieramy niższą z tych temperatur.' }],
            hint: R`Tym razem pola tablicy to nie miejsca, tylko temperatury. Numer pola nie może być ujemny, więc dodaj do każdej temperatury 1000: zakres od -1000 do 1000 zamienia się w pola od 0 do 2000. Zrób D[a + 1000]++, D[b + 1000 + 1]--. Na końcu od numeru najlepszego pola odejmij 1000. Rozmiar tablicy: co najmniej 2002.`,
            check: (inp) => { const [q, ...v] = nums(inp); return q >= 1 && q <= 4000 && v.length === 2 * q && v.every((x, i) => Math.abs(x) <= 1000 && (i % 2 === 0 || v[i - 1] <= x)) ? null : 'dane'; },
            tests: (r) => { const w = (q, m) => `${q}\n${Array.from({ length: q }, () => { const a = r.int(-m, m), b = r.int(-m, m); return `${Math.min(a, b)} ${Math.max(a, b)}`; }).join('\n')}`; return ['1\n-1000 1000', '1\n1000 1000', '2\n-7 -7\n-3 -3', w(10, 10), w(300, 100), w(4000, 1000), `3\n-1000 -999\n-1000 -1000\n1000 1000`]; },
            solve: (inp) => { const [q, ...v] = nums(inp); const ops = []; for (let i = 0; i < q; i++) ops.push([v[2 * i] + 1001, v[2 * i + 1] + 1001, 1]); const a = P.poOperacjach(2001, ops); let g = 1; for (let i = 2; i <= 2001; i++) if (a[i] > a[g]) g = i; return `${g - 1001} ${a[g]}`; },
            cpp: H + R`int main() {
    int q;
    cin >> q;
    vector<int> D(2005, 0);
    while (q--) {
        int a, b;
        cin >> a >> b;
        D[a + 1000]++;
        D[b + 1000 + 1]--;
    }
    int ile = 0, rekord = 0, gdzie = 0;
    for (int i = 0; i <= 2000; i++) {
        ile += D[i];
        if (ile > rekord) {
            rekord = ile;
            gdzie = i;
        }
    }
    cout << gdzie - 1000 << " " << rekord << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-dobra-kawa', krok: 5, level: 'srednie',
            title: 'Dobra kawa',
            short: 'Przepis podaje zakres temperatur. Temperatura jest dobra, gdy poleca ją co najmniej k przepisów. Teraz pytania.',
            tags: ['tablica różnic, potem prefiks zliczający', 'dwie tablice po sobie'],
            statement: ['Kasia ma q przepisów na kawę. Przepis i mówi, że woda powinna mieć od lᵢ do rᵢ stopni włącznie. Temperaturę uznaje za dobrą, gdy poleca ją co najmniej k przepisów. Odpowiedz na p pytań: ile jest dobrych temperatur od a do b włącznie?'],
            input_format: ['W pierwszym wierszu cztery liczby: n, q, k i p.', 'W każdym z następnych q wierszy dwie liczby: l i r.', 'W każdym z następnych p wierszy dwie liczby: a i b.'],
            output_format: ['p wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 10⁵ — najwyższa możliwa temperatura', '1 ≤ q, p ≤ 2500', '1 ≤ k ≤ q', '1 ≤ l ≤ r ≤ n', '1 ≤ a ≤ b ≤ n'],
            examples: [{ input: '10 3 2 3\n2 6\n4 8\n5 5\n1 10\n4 5\n7 10', note: 'Ile przepisów poleca kolejne temperatury: 0, 1, 1, 2, 3, 2, 1, 1, 0, 0. Dobre są 4, 5 i 6.' }],
            hint: R`Najpierw tablica różnic: po odtworzeniu wiesz, ile przepisów poleca temperaturę i. Potem druga tablica, znana ze zliczania: C[i] = C[i - 1] + (ile >= k ? 1 : 0). Obie możesz zrobić w jednej pętli. Odpowiedź na pytanie to C[b] - C[a - 1].`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 2500, k: 4, nagl: ([, q, k, p]) => k >= 1 && k <= q && p >= 1 && p <= 2500, dalej: (v, [n, , , p]) => v.length === 2 * p && v.every((x, i) => x >= 1 && x <= n && (i % 2 === 0 || v[i - 1] <= x)) }),
            tests: (r) => { const w = (n, q, k, p, dl) => `${n} ${q} ${k} ${p}\n${P.operacje(r, n, q, undefined, undefined, dl)}\n${P.pytania(r, n, p)}`; return ['1 1 1 1\n1 1\n1 1', w(10, 5, 2, 6), w(200, 60, 5, 50, 30), w(100000, 2500, 1000, 2500), w(100000, 2500, 2, 2500, 40), w(100000, 2500, 2500, 100)]; },
            solve: (inp) => { const { n, nagl, ops, reszta } = P.czytaj(inp, { k: 4, v: false }); const a = P.poOperacjach(n, ops); const c = pre(Array.from(a.slice(1, n + 1), (x) => (x >= nagl[2] ? 1 : 0))); const o = []; for (let i = 0; i < reszta.length; i += 2) o.push(c[reszta[i + 1]] - c[reszta[i] - 1]); return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q, k, p;
    cin >> n >> q >> k >> p;
    vector<int> D(n + 2, 0), C(n + 1, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;
    }
    int ile = 0;
    for (int i = 1; i <= n; i++) {
        ile += D[i];
        C[i] = C[i - 1] + (ile >= k ? 1 : 0);
    }
    while (p--) {
        int a, b;
        cin >> a >> b;
        cout << C[b] - C[a - 1] << "\n";
    }
    return 0;
}`,
        },
        // ------------------------------------------------------------ 6 · najpierw zmiany, potem pytania
        {
            id: 'rz-suma-po-zmianach', krok: 6, level: 'latwe',
            title: 'Wypłata dla zespołu',
            short: 'Najpierw q premii na kawałkach listy, potem p pytań o sumę od l do r. Trzy tablice jedna po drugiej.',
            tags: ['D → a → P', 'P[r] − P[l − 1]'],
            statement: ['Na liście płac jest n osób i na początku każda ma 0 złotych. Przyznano q premii: v złotych każdej osobie od l do r. Potem księgowa zadaje p pytań: ile złotych dostały razem osoby od l do r?'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i p.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.', 'W każdym z następnych p wierszy dwie liczby: l i r.'],
            output_format: ['p wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 10⁵', '1 ≤ q, p ≤ 1500', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 1000'],
            examples: [{ input: '6 2 3\n1 4 10\n3 6 5\n1 6\n4 5\n6 6', note: 'Kwoty: 10, 10, 15, 15, 5, 5. Sumy: 60, 15 + 5 = 20 i 5.' }],
            hint: R`Trzy kroki: z premii robisz D, z D robisz a (a[i] = a[i - 1] + D[i]), z a robisz P (P[i] = P[i - 1] + a[i]). Potem każde pytanie to P[r] - P[l - 1]. Suma może dojść do 10⁵ · 1500 · 1000 = 1,5 · 10¹¹, więc wszystko w long long.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 1500, lo: 1, hi: 1000, k: 3, nagl: ([, , p]) => p >= 1 && p <= 1500, dalej: (v, [n, , p]) => v.length === 2 * p && v.every((x, i) => x >= 1 && x <= n && (i % 2 === 0 || v[i - 1] <= x)) }),
            tests: (r) => { const w = (n, q, p) => `${n} ${q} ${p}\n${P.operacje(r, n, q, 1, 1000)}\n${P.pytania(r, n, p)}`; return ['1 1 1\n1 1 5\n1 1', w(8, 4, 10), w(500, 100, 100), w(5000, 1500, 1500), w(100000, 1500, 1500), `100000 1500 3\n${powtorz(1500, '1 100000 1000')}\n1 100000\n1 1\n50000 100000`]; },
            solve: (inp) => { const { n, ops, reszta } = P.czytaj(inp, { k: 3 }); const p = pre(P.poOperacjach(n, ops).slice(1, n + 1)); const o = []; for (let i = 0; i < reszta.length; i += 2) o.push(p[reszta[i + 1]] - p[reszta[i] - 1]); return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q, p;
    cin >> n >> q >> p;
    vector<long long> D(n + 2, 0), a(n + 1, 0), S(n + 1, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    for (int i = 1; i <= n; i++) {
        a[i] = a[i - 1] + D[i];
        S[i] = S[i - 1] + a[i];
    }
    while (p--) {
        int l, r;
        cin >> l >> r;
        cout << S[r] - S[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'rz-magazyn', krok: 6, level: 'latwe',
            title: 'Magazyn po dostawach',
            short: 'Magazyn nie jest na początku pusty. Najpierw dostawy i wywozy, potem pytania o łączny stan półek.',
            tags: ['stan początkowy', 'v ujemne', 'suma od l do r'],
            statement: ['Magazyn ma n półek, na i-tej leży na początku aᵢ skrzynek. Potem było q zmian: na każdą półkę od l do r dołożono v skrzynek (gdy v jest ujemne, skrzynki zabrano). Na końcu odpowiedz na p pytań: ile skrzynek leży razem na półkach od l do r? (Na końcu na żadnej półce nie ma ujemnej liczby skrzynek).'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i p.', 'W drugim wierszu n liczb — stan początkowy.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.', 'W każdym z następnych p wierszy dwie liczby: l i r.'],
            output_format: ['p wierszy — odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 10⁴', '1 ≤ q, p ≤ 1500', '0 ≤ aᵢ ≤ 10⁹', '−1000 ≤ v ≤ 1000'],
            examples: [{ input: '5 2 2\n10 20 30 40 50\n2 4 5\n4 5 -10\n1 5\n3 4', note: 'Końcowy stan: 10, 25, 35, 35, 40. Suma wszystkiego to 145, a półek 3 i 4 — 70.' }],
            hint: R`Zmiany trzymaj w D, stan początkowy w a. Potem w jednej pętli: zmiana += D[i], a P[i] = P[i - 1] + a[i] + zmiana. Pytania jak zwykle: P[r] - P[l - 1].`,
            check: (inp) => { const e = P.sprawdz({ maxN: 1e4, maxQ: 1500, lo: -1000, hi: 1000, k: 3, start: [0, 1e9], nagl: ([, , p]) => p >= 1 && p <= 1500, dalej: (v, [n, , p]) => v.length === 2 * p && v.every((x, i) => x >= 1 && x <= n && (i % 2 === 0 || v[i - 1] <= x)) })(inp); if (e) return e; const { n, a, ops } = P.czytaj(inp, { k: 3, start: true }); return P.poOperacjach(n, ops, a).every((x) => x >= 0) ? null : 'ujemny stan'; },
            tests: (r) => { const w = (n, q, p, lo, hi, m) => `${n} ${q} ${p}\n${lin(r.arr(n, lo, hi))}\n${P.operacje(r, n, q, -m, m)}\n${P.pytania(r, n, p)}`; return ['1 1 1\n5\n1 1 -5\n1 1', w(6, 4, 6, 100, 200, 9), w(200, 100, 100, 100000, 200000, 1000), w(5000, 1500, 1500, 1500000, 1000000000, 1000), w(10000, 1500, 1500, 999000000, 1000000000, 600), `10000 2 2\n${lin(Array(10000).fill(1000000000))}\n1 10000 1000\n1 5000 -1000\n1 10000\n5000 5001`]; },
            solve: (inp) => { const { n, a, ops, reszta } = P.czytaj(inp, { k: 3, start: true }); const p = pre(P.poOperacjach(n, ops, a).slice(1, n + 1)); const o = []; for (let i = 0; i < reszta.length; i += 2) o.push(p[reszta[i + 1]] - p[reszta[i] - 1]); return o.join('\n'); },
            cpp: H + R`int main() {
    int n, q, p;
    cin >> n >> q >> p;
    vector<long long> a(n + 1), D(n + 2, 0), S(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    long long zmiana = 0;
    for (int i = 1; i <= n; i++) {
        zmiana += D[i];
        S[i] = S[i - 1] + a[i] + zmiana;
    }
    while (p--) {
        int l, r;
        cin >> l >> r;
        cout << S[r] - S[l - 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'rz-okragly-stol', krok: 6, level: 'srednie',
            title: 'Okrągły stół',
            short: 'Goście siedzą w kółko, więc przedział może przechodzić przez koniec: od 7 do 2. Rozetnij go na dwa.',
            tags: ['przedział przez koniec', 'l > r → dwa kawałki'],
            statement: ['Przy okrągłym stole siedzi n gości ponumerowanych od 1 do n, a za gościem n siedzi znowu gość 1. Kelner q razy rozdawał pierogi: zaczynał od gościa l, szedł w stronę rosnących numerów i kończył na gościu r, każdemu po drodze dając v pierogów. Gdy l > r, kelner po gościu n przechodzi do gościa 1 i idzie dalej aż do r. Wypisz, ile pierogów dostał każdy gość.'],
            input_format: ['W pierwszym wierszu dwie liczby: n i q.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Jeden wiersz z n liczbami — pierogi kolejnych gości.'],
            constraints: ['1 ≤ n, q ≤ 3000', '1 ≤ l, r ≤ n', '1 ≤ v ≤ 100'],
            examples: [{ input: '8 2\n7 2 3\n2 4 1', note: 'Pierwszy obchód: goście 7, 8, 1 i 2. Drugi: 2, 3 i 4.' }],
            hint: R`Gdy l <= r, robisz to co zawsze. Gdy l > r, obchód składa się z dwóch zwykłych kawałków: od l do n oraz od 1 do r. Napisz funkcję dodaj(l, r, v), która robi dwa zapisy w D, i wywołaj ją raz albo dwa razy.`,
            check: (inp) => { const [n, q, ...v] = nums(inp); return n >= 1 && n <= 3000 && q >= 1 && q <= 3000 && v.length === 3 * q && v.every((x, i) => (i % 3 === 2 ? x >= 1 && x <= 100 : x >= 1 && x <= n)) ? null : 'dane'; },
            tests: (r) => { const w = (n, q) => `${n} ${q}\n${Array.from({ length: q }, () => `${r.int(1, n)} ${r.int(1, n)} ${r.int(1, 100)}`).join('\n')}`; return ['1 1\n1 1 5', '5 1\n5 1 2', '5 1\n3 2 2', '5 2\n5 5 1\n1 5 1', w(10, 8), w(300, 200), w(3000, 3000), `3000 3000\n${powtorz(3000, '2 1 100')}`]; },
            solve: (inp) => { const { n, ops } = P.czytaj(inp); return P.wart(P.poOperacjach(n, ops.flatMap(([l, r, v]) => (l <= r ? [[l, r, v]] : [[l, n, v], [1, r, v]]))), n); },
            cpp: H + R`int n, q;
vector<int> D;

void dodaj(int l, int r, int v) {
    D[l] += v;
    D[r + 1] -= v;
}

int main() {
    cin >> n >> q;
    D.assign(n + 2, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        if (l <= r) {
            dodaj(l, r, v);
        } else {
            dodaj(l, n, v);
            dodaj(1, r, v);
        }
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
            id: 'rz-najlepszy-tydzien', krok: 6, level: 'srednie',
            title: 'Najlepsze k dni na stragan',
            short: 'Wycieczki przyjeżdżają i odjeżdżają. W których k kolejnych dniach przewinie się najwięcej turystów?',
            tags: ['tablica różnic + okno długości k', 'P[i] − P[i − k]'],
            statement: ['Do miasteczka w ciągu n dni przyjedzie q wycieczek. Wycieczka i ma vᵢ osób i zostaje od dnia lᵢ do dnia rᵢ włącznie. Stragan z pamiątkami może stać dokładnie k kolejnych dni i każdego dnia zarabia 1 zł na każdym turyście, który jest wtedy w miasteczku. Wypisz największy możliwy zarobek i pierwszy dzień straganu. Przy remisie wybierz najwcześniejszy początek.'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i k.', 'W każdym z następnych q wierszy trzy liczby: l, r i v.'],
            output_format: ['Dwie liczby: największy zarobek i numer dnia, w którym trzeba otworzyć stragan.'],
            constraints: ['1 ≤ k ≤ n ≤ 10⁵', '1 ≤ q ≤ 3000', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 1000'],
            examples: [{ input: '7 3 2\n1 2 10\n2 5 6\n5 7 7', note: 'Turyści w kolejnych dniach: 10, 16, 6, 6, 13, 7, 7. Najlepsze dwa dni to 1 i 2: razem 26.' }],
            hint: R`Najpierw D i odtworzenie: tyle turystów jest w dniu i. Od razu dodawaj ich do sumy prefiksowej P. Okno k dni kończące się w dniu i daje P[i] - P[i - k], a zaczyna się w dniu i - k + 1. Rekord zacznij od pierwszego okna i porównuj znakiem >.`,
            check: P.sprawdz({ maxN: 1e5, maxQ: 3000, lo: 1, hi: 1000, k: 3, nagl: ([n, , k]) => k >= 1 && k <= n }),
            tests: (r) => { const w = (n, q, k, dl) => `${n} ${q} ${k}\n${P.operacje(r, n, q, 1, 1000, dl)}`; return ['1 1 1\n1 1 4', '5 1 5\n2 3 4', '6 1 2\n5 5 4', w(12, 6, 3), w(500, 100, 14, 20), w(100000, 3000, 7, 50), w(100000, 3000, 50000), `100000 3000 100000\n${powtorz(3000, '1 100000 1000')}`]; },
            solve: (inp) => { const { n, nagl, ops } = P.czytaj(inp, { k: 3 }); const k = nagl[2]; const p = pre(P.poOperacjach(n, ops).slice(1, n + 1)); let b = -1, g = 0; for (let i = k; i <= n; i++) if (p[i] - p[i - k] > b) { b = p[i] - p[i - k]; g = i - k + 1; } return `${b} ${g}`; },
            cpp: H + R`int main() {
    int n, q, k;
    cin >> n >> q >> k;
    vector<long long> D(n + 2, 0), P(n + 1, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    long long turysci = 0;
    for (int i = 1; i <= n; i++) {
        turysci += D[i];
        P[i] = P[i - 1] + turysci;
    }
    long long rekord = P[k];
    int start = 1;
    for (int i = k + 1; i <= n; i++) {
        if (P[i] - P[i - k] > rekord) {
            rekord = P[i] - P[i - k];
            start = i - k + 1;
        }
    }
    cout << rekord << " " << start << "\n";
    return 0;
}`,
        },
        {
            id: 'rz-rozkazy', krok: 6, level: 'srednie',
            title: 'Rozkazy generała',
            short: 'Generał nie wykonuje rozkazów sam: mówi „wykonajcie rozkazy od x do y”. Dwie tablice różnic, jedna po drugiej.',
            tags: ['różnice na operacjach', 'ile razy wykonać rozkaz', 'long long'],
            statement: ['W rzędzie stoi n żołnierzy, każdy na początku ma 0 naboi. Sierżant przygotował q rozkazów: rozkaz i brzmi „daj po vᵢ naboi żołnierzom od lᵢ do rᵢ”. Generał wydał potem p poleceń. Każde brzmi: „wykonajcie po jednym razie wszystkie rozkazy od numeru x do numeru y”. Rozkazy wykonuje się tylko na polecenie generała. Wypisz, ile naboi ma na końcu każdy żołnierz.'],
            input_format: ['W pierwszym wierszu trzy liczby: n, q i p.', 'W każdym z następnych q wierszy trzy liczby: l, r i v — kolejne rozkazy.', 'W każdym z następnych p wierszy dwie liczby: x i y.'],
            output_format: ['Jeden wiersz z n liczbami — naboje kolejnych żołnierzy.'],
            constraints: ['1 ≤ n, q, p ≤ 1500', '1 ≤ l ≤ r ≤ n', '1 ≤ v ≤ 10⁶', '1 ≤ x ≤ y ≤ q'],
            examples: [{ input: '4 3 2\n1 2 5\n2 4 1\n4 4 10\n1 2\n2 3', note: 'Rozkaz 1 wykona się raz, rozkaz 2 — dwa razy, a rozkaz 3 raz. Naboje: 5, 5 + 2 = 7, 2, 2 + 10 = 12.' }],
            hint: R`Najpierw policz, ile razy wykona się każdy rozkaz. To też jest „dodaj 1 od x do y”, tylko że na numerach rozkazów! Pierwsza tablica różnic (rozmiar q + 2) daje ile[i]. Potem dla każdego rozkazu dodaj do drugiej tablicy różnic od razu ile[i] * v: D[l] += ile[i] * v, D[r + 1] -= ile[i] * v. Wyniki dochodzą do 1500 · 1500 · 10⁶, więc long long.`,
            check: P.sprawdz({ maxN: 1500, maxQ: 1500, lo: 1, hi: 1e6, k: 3, nagl: ([, , p]) => p >= 1 && p <= 1500, dalej: (v, [, q, p]) => v.length === 2 * p && v.every((x, i) => x >= 1 && x <= q && (i % 2 === 0 || v[i - 1] <= x)) }),
            tests: (r) => { const w = (n, q, p, m) => `${n} ${q} ${p}\n${P.operacje(r, n, q, 1, m)}\n${P.pytania(r, q, p)}`; return ['1 1 1\n1 1 1\n1 1', w(6, 4, 3, 10), w(100, 80, 90, 1000), w(1500, 1500, 1500, 1000000), `1500 1500 1500\n${powtorz(1500, '1 1500 1000000')}\n${powtorz(1500, '1 1500')}`, w(1500, 3, 1500, 1000000)]; },
            solve: (inp) => { const { n, q, ops, reszta } = P.czytaj(inp, { k: 3 }); const pol = []; for (let i = 0; i < reszta.length; i += 2) pol.push([reszta[i], reszta[i + 1], 1]); const ile = P.poOperacjach(q, pol); return P.wart(P.poOperacjach(n, ops.map(([l, r, v], i) => [l, r, v * ile[i + 1]])), n); },
            cpp: H + R`int main() {
    int n, q, p;
    cin >> n >> q >> p;
    vector<int> l(q + 1), r(q + 1);
    vector<long long> v(q + 1);
    for (int i = 1; i <= q; i++) cin >> l[i] >> r[i] >> v[i];
    vector<long long> R(q + 2, 0), D(n + 2, 0);
    while (p--) {
        int x, y;
        cin >> x >> y;
        R[x]++;
        R[y + 1]--;
    }
    long long ile = 0;
    for (int i = 1; i <= q; i++) {
        ile += R[i];
        D[l[i]] += ile * v[i];
        D[r[i] + 1] -= ile * v[i];
    }
    long long naboje = 0;
    for (int i = 1; i <= n; i++) {
        naboje += D[i];
        cout << naboje << " ";
    }
    cout << "\n";
    return 0;
}`,
        },
    ];
};
