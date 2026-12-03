// Stringstream — ćwiczenia w trakcie lekcji, części 4–6: stan strumienia (co się dzieje, gdy czytanie się nie udaje: fail, eof,
// clear, sprawdzanie „czy to liczba” przez t >> x && !(t >> c), przepełnienie int, pomijanie złych słów), zamiana liczb na napisy
// i z powrotem (to_string, stoi, stoll, zera z przodu, sklejanie) oraz budowanie napisów przez ostringstream i str().
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { fx, safe } = h;
    const P = require('./stringstream-pomoc');
    const { slowaZ, wiersze, odstepy, losy, calk, czyInt, czyLL, IMIONA, PRODUKTY, SLOWA, pad2 } = P;
    const R = String.raw;
    const jedenWiersz = (inp) => !inp.includes('\n');
    const suma = (a) => a.reduce((x, y) => x + y, 0);
    const czyN = (l0, lo, hi) => /^\d+$/.test(l0) && calk(Number(l0), lo, hi);
    // Pierwszy wiersz to n, potem dokładnie n wierszy.
    const zN = (inp, lo, hi) => { const l = wiersze(inp); return czyN(l[0], lo, hi) && l.length === Number(l[0]) + 1 ? l.slice(1) : null; };
    // Kwota w groszach jako napis z dwiema cyframi po kropce (jak cout << fixed << setprecision(2)).
    const zl = (g) => `${g < 0 ? '-' : ''}${Math.floor(Math.abs(g) / 100)}.${pad2(Math.abs(g) % 100)}`;
    // Kwota z wejścia (12, 12.5, -0.05) zamieniona na grosze — bez double.
    const grosze = (s) => {
        const neg = s.startsWith('-'), [z, g = ''] = s.replace(/^[+-]/, '').split('.');
        const v = Number(z) * 100 + Number(g.padEnd(2, '0'));
        return neg ? -v : v;
    };
    // Liczba z zerami z przodu albo plusem (czasem) — strumień i tak wczyta jej wartość.
    const ozdob = (r, x, p = 0.25) => {
        if (x >= 0 && r() < p / 2) return '+' + x;
        if (r() < p) return (x < 0 ? '-' : '') + '0'.repeat(r.int(1, 3)) + Math.abs(x);
        return String(x);
    };
    // Słowa, które nie są liczbą całkowitą dla strumienia (i nie mają pułapek: plus/minus przed nie-cyfrą, przepełnienie itp.).
    const ZLE_PROSTE = ['kot', 'abc', 'x', '?', 'brak', 'NaN', 'pies', 'dom'];
    const zleSlowo = (r) => {
        const p = r();
        if (p < 0.3) return r.pick(ZLE_PROSTE);
        if (p < 0.45) return `${r.int(0, 99)}${r.word(r.int(1, 3), 'abcdfgkz')}`;
        if (p < 0.6) return `${r.int(0, 99)}.${r.int(0, 99)}`;
        if (p < 0.7) return `${r.int(1, 9)},${r.int(0, 9)}`;
        if (p < 0.8) return `${r.word(1, 'abcxyz')}${r.int(0, 99)}`;
        return r.word(r.int(1, 6));
    };

    return [
        // ================================================================ KROK 4 · stan strumienia
        {
            id: 'ss-tylko-liczby', krok: 4, level: 'latwe',
            title: 'Tylko prawdziwe liczby',
            short: 'Wiersz z mieszanką słów i liczb. Każde słowo sprawdź osobnym strumieniem: t >> x && !(t >> c) — liczba tylko wtedy, gdy nic po niej nie zostało.',
            tags: ['stringstream t(slowo)', 't >> x && !(t >> c)', '007 i +3 to też liczby'],
            statement: ['W jedynym wierszu wejścia stoją „słowa” oddzielone spacjami: niektóre są liczbami całkowitymi, a inne nie (na przykład kot, 12a, 3.5 albo 1,5).',
                'Wypisz w pierwszym wierszu wartości wszystkich słów, które są liczbami całkowitymi, w kolejności z wejścia (albo BRAK, jeśli nie ma ani jednej), w drugim Suma: i ich sumę, a w trzecim Innych: i liczbę pozostałych słów.',
                'Słowo jest liczbą, gdy strumień zrobiony z tego słowa wczyta int i nic więcej w nim nie zostanie: stringstream t(slowo); if (t >> x && !(t >> c)). Słowa 007 i +3 to dla strumienia liczby 7 i 3 — i tak je wypisz. A 12a nie jest liczbą: strumień wczyta 12, ale zostanie litera a.'],
            input_format: ['Jeden wiersz: słowa oddzielone spacjami.'],
            output_format: ['Wartości liczb oddzielone spacjami albo BRAK.', 'Suma: S', 'Innych: k'],
            constraints: ['od 1 do 1000 słów', 'każde słowo ma od 1 do 12 znaków: litery, cyfry, plus, minus, kropka i przecinek', 'liczby mieszczą się w przedziale od −10⁶ do 10⁶'],
            examples: [{ input: '12 kot 7a -5 +3 x9 007 3.5', note: 'Liczbami są 12, −5, +3 i 007 — strumień wczyta je jako 12, −5, 3 i 7. Słowa kot, 7a, x9 i 3.5 liczbami nie są.' },
                { input: 'ala ma kota', note: 'Żadne słowo nie jest liczbą.' }],
            hint: R`while (ss >> slowo) { stringstream t(slowo); int x; char c; if (t >> x && !(t >> c)) { … liczba x … } else inne++; }. Samo t >> x nie wystarczy — dla 7a też by się udało.`,
            tests: (r) => {
                const gen = (n, pZle) => odstepy(r, Array.from({ length: n }, () => (r() < pZle ? zleSlowo(r) : ozdob(r, r.int(-1e6, 1e6)))), 2);
                return [gen(1000, 0.4), gen(20, 0.5), gen(15, 1), gen(30, 0), '-0 +0 00 0', '-', gen(200, 0.8)];
            },
            check: (inp) => {
                const t = slowaZ(inp);
                if (!jedenWiersz(inp) || !calk(t.length, 1, 1000)) return 'dane';
                return t.every((s) => /^[A-Za-z0-9+\-.,?]{1,12}$/.test(s) && (!/^[+-]?\d+$/.test(s) || calk(Number(s), -1e6, 1e6))) ? null : 'slowo';
            },
            solve: (inp) => {
                const t = slowaZ(inp), l = t.filter((s) => /^[+-]?\d+$/.test(s)).map((s) => Number(s) + 0);
                return `${l.length ? l.join(' ') : 'BRAK'}\nSuma: ${suma(l) + 0}\nInnych: ${t.length - l.length}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia, slowo;
    getline(cin, linia);
    stringstream ss(linia);
    vector<int> liczby;
    long long suma = 0;
    int inne = 0;
    while (ss >> slowo) {
        stringstream t(slowo);
        int x;
        char c;
        if (t >> x && !(t >> c)) {
            liczby.push_back(x);
            suma += x;
        } else {
            inne++;
        }
    }
    if (liczby.empty()) cout << "BRAK";
    for (int x : liczby) cout << x << " ";
    cout << "\n";
    cout << "Suma: " << suma << "\n";
    cout << "Innych: " << inne << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-liczba-i-jednostka', krok: 4, level: 'latwe',
            title: 'Zakupy na wagę',
            short: 'Wagi jak 3kg, 25 dag czy 250g — ze spacją przed jednostką albo bez. Wczytanie int zatrzymuje się na pierwszej literze, więc ss >> x >> jednostka działa w obu przypadkach.',
            tags: ['int kończy się na literze', 'ss >> x >> jednostka', 'kg, dag, g'],
            statement: ['Każdy wiersz wejścia to jedne zakupy: kilka wag produktów, każda zapisana jako liczba całkowita i jednostka kg, dag albo g — z odstępem przed jednostką albo bez niego (3kg, 25 dag, 250g). Kolejne wagi w wierszu oddziela spacja.',
                'Dla każdego wiersza wypisz łączną wagę zakupów w gramach w postaci 3250 g, a na końcu Razem: i wagę wszystkich zakupów w gramach.',
                'Zapamiętaj z tej części: wczytywanie liczby kończy się na pierwszym znaku, który do liczby nie pasuje — z 3kg do int trafi 3, a kg zostanie w strumieniu dla następnej zmiennej. Dlatego while (ss >> x >> jednostka) poradzi sobie i z 3kg, i z 3 kg.'],
            input_format: ['Kilka wierszy; w każdym od 1 do 20 wag postaci liczba i jednostka (kg, dag albo g).'],
            output_format: ['Dla każdego wiersza wejścia: W g.', 'Ostatni wiersz: Razem: W g.'],
            constraints: ['od 1 do 1000 wierszy', '0 ≤ każda liczba ≤ 1000', 'łączna waga może nie zmieścić się w int'],
            examples: [{ input: '3kg 25 dag 250g\n1 g\n2 kg 2kg', note: 'Pierwszy wiersz: 3000 + 250 + 250 = 3500 g. Razem 3500 + 1 + 4000 = 7501 g.' }],
            hint: R`while (getline(cin, linia)) { stringstream ss(linia); int x; string j; long long g = 0; while (ss >> x >> j) { if (j == "kg") g += x * 1000; else if (j == "dag") g += x * 10; else g += x; } … }`,
            tests: (r) => {
                const waga = () => `${r.int(0, 1000)}${r() < 0.5 ? ' ' : ''}${r.pick(['kg', 'dag', 'g'])}`;
                const gen = (n, a, b) => Array.from({ length: n }, () => odstepy(r, Array.from({ length: r.int(a, b) }, waga), 1)).join('\n');
                return [gen(1000, 4, 8), gen(10, 1, 3), '0kg 0 g', '1000kg', gen(100, 15, 20)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 1000) && l.every((w) => {
                    const m = w.match(/^(\d+) ?(kg|dag|g)( (\d+) ?(kg|dag|g))*$/);
                    const t = [...w.matchAll(/(\d+) ?(kg|dag|g)/g)];
                    return m && calk(t.length, 1, 20) && t.every((x) => calk(Number(x[1]), 0, 1000));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const MN = { kg: 1000, dag: 10, g: 1 };
                const t = wiersze(inp).map((w) => suma([...w.matchAll(/(\d+) ?(kg|dag|g)/g)].map((x) => Number(x[1]) * MN[x[2]])));
                return t.map((g) => `${g} g`).join('\n') + `\nRazem: ${suma(t)} g`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    long long razem = 0;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int x;
        string j;
        long long g = 0;
        while (ss >> x >> j) {
            if (j == "kg") g += x * 1000;
            else if (j == "dag") g += x * 10;
            else g += x;
        }
        cout << g << " g\n";
        razem += g;
    }
    cout << "Razem: " << razem << " g\n";
    return 0;
}`,
        },
        {
            id: 'ss-pierwszy-blad', krok: 4, level: 'srednie',
            title: 'Gdzie strumień się zatrzymał',
            short: 'Czytaj liczby pętlą while (ss >> x), a po pętli sprawdź, dlaczego się skończyła: koniec danych (eof) czy błąd? Po błędzie clear() i getline pokażą resztę wiersza.',
            tags: ['ss.eof() po pętli', 'ss.clear()', 'getline(ss, reszta)'],
            statement: ['W jedynym wierszu wejścia mają stać liczby całkowite, ale czasem trafia się coś, co liczbą nie jest.',
                'Czytaj liczby pętlą while (ss >> x). Wypisz Wczytano: i liczbę wczytanych liczb, w drugim wierszu Suma: i ich sumę, a w trzecim — jeśli pętla doszła do końca wiersza — Koniec danych, a jeśli zatrzymała się na błędzie — Zatrzymanie: i resztę wiersza od miejsca, w którym strumień utknął.',
                'Strumień zatrzymuje się dokładnie tam, gdzie liczba przestaje pasować: z 12abc wczyta jeszcze 12 i utknie na literze a, a z 3.5 wczyta 3 i utknie na kropce. Po błędzie strumień nic nie czyta, dopóki nie wywołasz ss.clear() — dopiero wtedy getline(ss, reszta) odda resztę wiersza.'],
            input_format: ['Jeden wiersz: słowa oddzielone spacjami.'],
            output_format: ['Wczytano: k', 'Suma: S', 'Koniec danych albo Zatrzymanie: reszta'],
            constraints: ['wiersz ma od 1 do 5000 znaków', 'liczby mieszczą się w przedziale od −10⁶ do 10⁶', 'minus stoi zawsze tuż przed cyfrą, a plusów nie ma'],
            examples: [{ input: '5 7 x 9', note: 'Wczytane są 5 i 7, a na x strumień się zatrzymuje. Reszta wiersza od tego miejsca to x 9.' },
                { input: '10 20 12abc 5', note: 'Z 12abc strumień wczytuje jeszcze 12 — liczba kończy się na literze. Zatrzymuje się dopiero na abc.' },
                { input: '1 2 3', note: 'Wszystko wczytane — pętla skończyła się, bo skończył się wiersz (eof).' }],
            hint: R`while (ss >> x) { ile++; suma += x; } a potem: if (ss.eof()) cout << "Koniec danych"; else { ss.clear(); string reszta; getline(ss, reszta); cout << "Zatrzymanie: " << reszta; }`,
            tests: (r) => {
                const zle = () => r.pick([() => r.pick(['kot', 'x', '?', 'abc', 'koniec']), () => `${r.int(0, 99)}${r.word(r.int(1, 3), 'abckxz')}`, () => `${r.int(0, 99)}.${r.int(0, 9)}`,
                    () => `${r.int(1, 9)},${r.int(0, 9)}`, () => `.${r.int(1, 9)}`])();
                const gen = (n, gdzie, ogon) => {
                    const t = losy(r, n, -1e6, 1e6).map(String);
                    if (gdzie >= 0) t.splice(gdzie, 0, zle(), ...Array.from({ length: ogon }, () => (r() < 0.5 ? zle() : String(r.int(-99, 99)))));
                    return odstepy(r, t, 2);
                };
                return [gen(500, 300, 20), gen(600, -1, 0), gen(5, 0, 3), gen(10, 9, 0), gen(30, 12, 5), '-5 -6 -7', '3.5 3.5'];
            },
            check: (inp) => {
                if (!jedenWiersz(inp) || inp.length > 5000 || !/^[A-Za-z0-9\-.,? ]+$/.test(inp)) return 'dane';
                if (/-(?!\d)/.test(inp)) return 'minus';
                return (inp.match(/\d+/g) || []).every((d) => d.length <= 7) ? null : 'liczba';
            },
            solve: (inp) => {
                let p = 0, ile = 0, s = 0, reszta = null;
                for (;;) {
                    while (p < inp.length && inp[p] === ' ') p++;
                    if (p >= inp.length) break;
                    let q = p;
                    if (inp[q] === '-') q++;
                    if (q >= inp.length || !/\d/.test(inp[q])) { reszta = inp.slice(p); break; }
                    while (q < inp.length && /\d/.test(inp[q])) q++;
                    ile++; s += Number(inp.slice(p, q)); p = q;
                }
                return `Wczytano: ${ile}\nSuma: ${s}\n${reszta === null ? 'Koniec danych' : `Zatrzymanie: ${reszta}`}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    int x, ile = 0;
    long long suma = 0;
    while (ss >> x) {
        ile++;
        suma += x;
    }
    cout << "Wczytano: " << ile << "\n";
    cout << "Suma: " << suma << "\n";
    if (ss.eof()) {
        cout << "Koniec danych\n";
    } else {
        ss.clear();
        string reszta;
        getline(ss, reszta);
        cout << "Zatrzymanie: " << reszta << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-poprawne-wiersze', krok: 4, level: 'latwe',
            title: 'Dokładnie trzy liczby',
            short: 'Poprawny wiersz to dokładnie trzy liczby całkowite i nic więcej. Sprawdzisz to jednym warunkiem: ss >> a >> b >> c && !(ss >> smiec).',
            tags: ['ss >> a >> b >> c', '!(ss >> smiec)', 'walidacja wiersza'],
            statement: ['Każdy wiersz wejścia powinien zawierać dokładnie trzy liczby całkowite — ale nie każdy jest poprawny: w niektórych liczb jest za mało albo za dużo, a w innych stoją słowa czy liczby z kropką.',
                'Dla każdego poprawnego wiersza wypisz sumę jego trzech liczb, a dla niepoprawnego — ZLE. Na końcu wypisz Poprawnych: k.',
                'Cały test zmieści się w jednym warunku: if (ss >> a >> b >> c && !(ss >> smiec)), gdzie smiec to string. Pierwsza część mówi „udało się wczytać trzy liczby”, druga — „i nic już nie zostało”.'],
            input_format: ['Kilka wierszy; w każdym słowa oddzielone spacjami (wiersz może też być pusty).'],
            output_format: ['Dla każdego wiersza wejścia suma trzech liczb albo ZLE.', 'Ostatni wiersz: Poprawnych: k.'],
            constraints: ['od 1 do 1000 wierszy', 'w wierszu najwyżej 10 słów', 'liczby mieszczą się w przedziale od −1000 do 1000'],
            examples: [{ input: '1 2 3\n4 5\n6 7 8 9\n1 x 3\n10 20 30a\n-1 -1 -1', note: 'Poprawne są tylko wiersze 1 i 6. W wierszu 5 strumień wczyta 10, 20 i 30, ale potem zostaje litera a — więc ZLE.' }],
            hint: R`while (getline(cin, linia)) { stringstream ss(linia); int a, b, c; string smiec; if (ss >> a >> b >> c && !(ss >> smiec)) { cout << a + b + c << "\n"; poprawnych++; } else cout << "ZLE\n"; }`,
            tests: (r) => {
                const wiersz = () => {
                    const p = r(), k = p < 0.45 ? 3 : r.int(0, 6);
                    const t = Array.from({ length: k }, () => String(r.int(-1000, 1000)));
                    if (k && r() < (p < 0.45 ? 0.25 : 0.4)) t[r.int(0, k - 1)] = r.pick([() => r.pick(['x', 'kot', '-', '1,5']), () => `${r.int(1, 99)}a`, () => `${r.int(1, 9)}.${r.int(0, 9)}`, () => `+${r.int(0, 99)}`, () => `00${r.int(1, 9)}`])();
                    return odstepy(r, t, 2);
                };
                const gen = (n) => Array.from({ length: n }, wiersz).join('\n');
                return [gen(1000), gen(30), '7 7 7', '1 2', gen(200)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 1000) && l.every((w) => { const t = slowaZ(w); return t.length <= 10 && t.every((s) => /^[A-Za-z0-9+\-.,]{1,8}$/.test(s) && (!/^[+-]?\d+$/.test(s) || calk(Number(s), -1000, 1000))); }) ? null : 'dane';
            },
            solve: (inp) => {
                let ok = 0;
                const out = wiersze(inp).map((w) => {
                    const t = slowaZ(w);
                    if (t.length !== 3 || !t.every((s) => /^[+-]?\d+$/.test(s))) return 'ZLE';
                    ok++;
                    return String(suma(t.map(Number)) + 0);
                });
                return out.join('\n') + `\nPoprawnych: ${ok}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    int poprawnych = 0;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int a, b, c;
        string smiec;
        if (ss >> a >> b >> c && !(ss >> smiec)) {
            cout << a + b + c << "\n";
            poprawnych++;
        } else {
            cout << "ZLE\n";
        }
    }
    cout << "Poprawnych: " << poprawnych << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-miesci-sie-w-int', krok: 4, level: 'srednie',
            title: 'Czy zmieści się w int?',
            short: 'Liczba za duża dla int nie wczyta się — strumień ustawi błąd. Spróbuj wczytać do int, a jak się nie uda, do long long.',
            tags: ['przepełnienie = błąd strumienia', 'int, potem long long', 'granice typów'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy jedna liczba całkowita — czasem bardzo długa, czasem z zerami na początku.',
                'Dla każdej liczby wypisz INT, jeśli mieści się w typie int, LONG LONG, jeśli mieści się dopiero w long long, albo ZA DUZA, jeśli nie mieści się w żadnym z nich.',
                'Strumień sam to sprawdzi: gdy liczba nie mieści się w zmiennej, czytanie się nie udaje (strumień przechodzi w stan błędu). Wczytaj liczbę jako string, a potem spróbuj wczytać ją z dwóch strumieni: do int i do long long. Funkcja stoi w takiej sytuacji zamiast błędu wyrzuciłaby wyjątek i zakończyła program.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy liczba całkowita.'],
            output_format: ['n wierszy: INT, LONG LONG albo ZA DUZA.'],
            constraints: ['1 ≤ n ≤ 1000', 'każda liczba ma od 1 do 25 cyfr, może mieć minus albo plus na początku i zera z przodu'],
            examples: [{ input: '5\n2147483647\n2147483648\n-2147483648\n99999999999999999999\n000000000000000000042', note: 'int sięga od −2147483648 do 2147483647, a long long — mniej więcej do 9,2 · 10¹⁸. Zera z przodu nie zmieniają wartości: ostatnia liczba to po prostu 42.' }],
            hint: R`string s; cin >> s; stringstream a(s), b(s); int x; long long y; if (a >> x) cout << "INT\n"; else if (b >> y) cout << "LONG LONG\n"; else cout << "ZA DUZA\n";`,
            tests: (r) => {
                const GR = ['2147483647', '2147483648', '-2147483648', '-2147483649', '9223372036854775807', '9223372036854775808', '-9223372036854775808', '-9223372036854775809', '0', '-0', '+2147483647', '+9223372036854775808'];
                const los = () => {
                    const d = r.int(1, 25);
                    let s = String(r.int(1, 9)) + r.word(d - 1, '0123456789');
                    if (r() < 0.15) s = '0'.repeat(r.int(1, 10)) + s;
                    return (r() < 0.3 ? '-' : r() < 0.1 ? '+' : '') + s.slice(0, 25);
                };
                const gen = (n) => { const t = Array.from({ length: n }, los); return `${t.length}\n${t.join('\n')}`; };
                return [`${GR.length}\n${GR.join('\n')}`, gen(1000), gen(20), '1\n0000000000000000000000001'];
            },
            check: (inp) => { const l = zN(inp, 1, 1000); return l && l.every((s) => /^[+-]?\d{1,25}$/.test(s)) ? null : 'dane'; },
            solve: (inp) => wiersze(inp).slice(1).map((s) => (czyInt(s) ? 'INT' : czyLL(s) ? 'LONG LONG' : 'ZA DUZA')).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string s;
        cin >> s;
        stringstream a(s), b(s);
        int x;
        long long y;
        if (a >> x) cout << "INT\n";
        else if (b >> y) cout << "LONG LONG\n";
        else cout << "ZA DUZA\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-rodzaj-liczby', krok: 4, level: 'srednie',
            title: 'Całkowita, dziesiętna czy nie liczba?',
            short: 'Najpierw spróbuj wczytać słowo jako int, a gdy się nie uda — jako double. Za każdym razem sprawdzaj, czy w strumieniu nic nie zostało.',
            tags: ['dwa strumienie z jednego słowa', 'int, potem double', 'nic nie może zostać'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy jedno słowo bez spacji.',
                'Dla każdego słowa wypisz CALKOWITA, jeśli jest liczbą całkowitą, DZIESIETNA, jeśli jest liczbą z kropką dziesiętną, albo NIE LICZBA w pozostałych przypadkach.',
                'Słowo jest liczbą całkowitą, gdy stringstream z niego wczyta int i nic w nim nie zostanie. Jeśli nie — zrób drugi strumień z tego samego słowa i spróbuj wczytać double, znowu sprawdzając, czy nic nie zostało. Kolejność jest ważna: 12 da się wczytać także do double, ale to liczba całkowita.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy jedno słowo.'],
            output_format: ['n wierszy: CALKOWITA, DZIESIETNA albo NIE LICZBA.'],
            constraints: ['1 ≤ n ≤ 1000', 'słowo ma od 1 do 15 znaków: litery (bez e i E), cyfry, plus, minus, kropka i przecinek', 'liczby całkowite mieszczą się w przedziale od −10⁹ do 10⁹', 'w testach nie ma zapisów typu 3. ani .5'],
            examples: [{ input: '7\n12\n-3.75\n007\n3,5\n1.2.3\nkot\n+8', note: 'Przecinek nie jest kropką dziesiętną — 3,5 to dla strumienia trójka i jakieś śmieci. 1.2.3 też nie jest liczbą: double wczyta 1.2 i zostanie .3.' }],
            hint: R`stringstream a(s), b(s); int x; double d; char c; if (a >> x && !(a >> c)) cout << "CALKOWITA\n"; else if (b >> d && !(b >> c)) cout << "DZIESIETNA\n"; else cout << "NIE LICZBA\n";`,
            tests: (r) => {
                const slowo = () => {
                    const p = r();
                    if (p < 0.3) return ozdob(r, r.int(-1e9, 1e9));
                    if (p < 0.55) return `${r() < 0.3 ? '-' : ''}${r.int(0, 9999)}.${r.word(r.int(1, 4), '0123456789')}`;
                    return r.pick([() => r.pick(['kot', 'x', 'abc', 'psy', '-', '--5', '+-1', '1-2', '..']), () => `${r.int(0, 99)}${r.word(r.int(1, 3), 'abcdfgkz')}`,
                        () => `${r.int(1, 9)},${r.int(0, 99)}`, () => `${r.int(0, 9)}.${r.int(0, 9)}.${r.int(0, 9)}`, () => r.word(r.int(1, 8), 'abcdfghijklmnoprstuwyz')])();
                };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, slowo).join('\n');
                return [gen(1000), gen(40), '4\n-0\n0.0\n-0.5\n1000000000', '3\n1,5\n1.5\n15'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((s) => /^[A-Za-z0-9+\-.,]{1,15}$/.test(s) && !/[eE]/.test(s) && !/^[+-]?(\d+\.|\.\d+|\.)$/.test(s) &&
                    (!/^[+-]?\d+$/.test(s) || calk(Number(s), -1e9, 1e9))) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).slice(1).map((s) => (/^[+-]?\d+$/.test(s) ? 'CALKOWITA' : /^[+-]?\d+\.\d+$/.test(s) ? 'DZIESIETNA' : 'NIE LICZBA')).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string s;
        cin >> s;
        stringstream a(s), b(s);
        int x;
        double d;
        char c;
        if (a >> x && !(a >> c)) cout << "CALKOWITA\n";
        else if (b >> d && !(b >> c)) cout << "DZIESIETNA\n";
        else cout << "NIE LICZBA\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-pomiary-z-brakami', krok: 4, level: 'srednie',
            title: 'Pomiary z dziurami',
            short: 'W serii pomiarów zamiast niektórych liczb stoi brak albo znak zapytania. Gdy czytanie się nie uda: clear(), przeczytaj złe słowo do stringa i jedź dalej.',
            tags: ['ss.clear()', 'pominięcie złego słowa', 'pętla do eof'],
            statement: ['W jedynym wierszu wejścia jest seria pomiarów temperatury — liczb całkowitych. Czujnik czasem się zacinał, więc w miejscu niektórych pomiarów stoi słowo brak, nd, x albo znak ?.',
                'Wypisz Pomiarow: i liczbę prawdziwych pomiarów, Brakow: i liczbę dziur, a w trzecim wierszu Srednia: i średnią pomiarów z dwoma cyframi po kropce — albo Srednia: brak, jeśli nie ma ani jednego pomiaru.',
                'To klasyczna pętla z tej części: jeśli ss >> x się udało — liczysz pomiar; jeśli nie, a strumień doszedł do końca (ss.eof()) — kończysz; w przeciwnym razie ss.clear(), wczytujesz złe słowo do zmiennej string i czytasz dalej.'],
            input_format: ['Jeden wiersz: pomiary i słowa-dziury oddzielone spacjami.'],
            output_format: ['Pomiarow: k', 'Brakow: b', 'Srednia: S.SS albo Srednia: brak'],
            constraints: ['od 1 do 2000 słów', '−50 ≤ każdy pomiar ≤ 50', 'dziury to słowa brak, nd, x i ?'],
            examples: [{ input: '12 15 brak 14 ? 13', note: 'Cztery pomiary i dwie dziury. Średnia (12 + 15 + 14 + 13) / 4 = 13.50.' },
                { input: '? ? brak', note: 'Same dziury — nie ma z czego liczyć średniej.' }],
            hint: R`while (true) { if (ss >> x) { suma += x; ile++; } else if (ss.eof()) break; else { ss.clear(); string smiec; ss >> smiec; braki++; } }. Bez clear() strumień w stanie błędu nie wczytałby już niczego — także słowa do smiec.`,
            tests: (r) => {
                const DZ = ['brak', 'nd', 'x', '?'];
                const gen = (n, p) => {
                    for (;;) {
                        const t = Array.from({ length: n }, () => (r() < p ? r.pick(DZ) : String(r.int(-50, 50))));
                        const v = t.filter((s) => !DZ.includes(s)).map(Number);
                        if (!v.length || safe(suma(v) / v.length, 2)) return odstepy(r, t, 2);
                    }
                };
                return [gen(2000, 0.3), gen(15, 0.5), gen(6, 1), gen(40, 0), '-50 brak 50 brak', gen(300, 0.9)];
            },
            check: (inp) => {
                const t = slowaZ(inp);
                if (!jedenWiersz(inp) || !calk(t.length, 1, 2000) || !t.every((s) => ['brak', 'nd', 'x', '?'].includes(s) || (/^-?\d+$/.test(s) && calk(Number(s), -50, 50)))) return 'dane';
                const v = t.filter((s) => /\d/.test(s)).map(Number);
                return !v.length || safe(suma(v) / v.length, 2) ? null : 'srednia';
            },
            solve: (inp) => {
                const t = slowaZ(inp), v = t.filter((s) => /\d/.test(s)).map(Number);
                return `Pomiarow: ${v.length}\nBrakow: ${t.length - v.length}\nSrednia: ${v.length ? fx(suma(v) / v.length, 2) : 'brak'}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    int x, ile = 0, braki = 0;
    long long suma = 0;
    while (true) {
        if (ss >> x) {
            suma += x;
            ile++;
        } else if (ss.eof()) {
            break;
        } else {
            ss.clear();
            string smiec;
            ss >> smiec;
            braki++;
        }
    }
    cout << "Pomiarow: " << ile << "\n";
    cout << "Brakow: " << braki << "\n";
    if (ile == 0) cout << "Srednia: brak\n";
    else cout << "Srednia: " << fixed << setprecision(2) << (double)suma / ile << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-kontrola-danych', krok: 4, level: 'srednie',
            title: 'Kontrola danych',
            short: 'Każdy wiersz ma mieć dokładnie k liczb typu int. Sprawdzaj słowo po słowie i wypisz werdykt: OK, ZA MALO, ZA DUZO albo BLEDNA LICZBA.',
            tags: ['funkcja czyLiczba', 'werdykt dla wiersza', 'cin >> k i getline'],
            statement: ['W pierwszym wierszu wejścia jest liczba k. Każdy kolejny wiersz powinien zawierać dokładnie k liczb całkowitych mieszczących się w typie int.',
                'Dla każdego kolejnego wiersza wypisz werdykt: BLEDNA LICZBA, jeśli choć jedno słowo w wierszu nie jest liczbą typu int (to najważniejszy błąd); w przeciwnym razie ZA MALO albo ZA DUZO, jeśli liczb jest mniej lub więcej niż k; a gdy wszystko się zgadza — OK i sumę liczb z wiersza.',
                'Napisz funkcję bool czyLiczba(string s), która robi z napisu strumień i sprawdza t >> x && !(t >> c). Słowo 99999999999 nie jest liczbą typu int — nie zmieści się. Pamiętaj też o enterze po cin >> k.'],
            input_format: ['W pierwszym wierszu liczba k.', 'W kolejnych wierszach słowa oddzielone spacjami (wiersz może być pusty).'],
            output_format: ['Dla każdego wiersza po pierwszym: OK S, ZA MALO, ZA DUZO albo BLEDNA LICZBA.'],
            constraints: ['1 ≤ k ≤ 10', 'od 1 do 1000 wierszy do sprawdzenia, w każdym najwyżej 15 słów', 'każde słowo ma najwyżej 12 znaków'],
            examples: [{ input: '3\n1 2 3\n4 5\n1 2 3 4\n1 2 x\n+5 007 -1\n1 2 99999999999', note: 'Plus i zera z przodu nie przeszkadzają: +5 007 −1 to 5 + 7 − 1 = 11. W ostatnim wierszu liczba nie mieści się w int, więc to BLEDNA LICZBA.' }],
            hint: R`bool czyLiczba(string s) { stringstream t(s); int x; char c; return t >> x && !(t >> c); } a w main: cin >> k; cin.ignore(); while (getline(cin, linia)) { … dla każdego słowa sprawdź czyLiczba i licz … }`,
            tests: (r) => {
                const wiersz = (k) => {
                    const p = r(), n = p < 0.5 ? k : r.int(0, Math.min(15, k + 3));
                    const t = Array.from({ length: n }, () => ozdob(r, r.int(-1e6, 1e6), 0.15));
                    if (n && r() < 0.25) t[r.int(0, n - 1)] = r.pick([() => zleSlowo(r), () => r.pick(['99999999999', '2147483648', '-2147483649', '1e3', '--1', '-'])])();
                    return odstepy(r, t, 2);
                };
                const gen = (k, n) => `${k}\n` + Array.from({ length: n }, () => wiersz(k)).join('\n');
                return [gen(10, 1000), gen(3, 40), gen(1, 30), '2\n2147483647 -2147483648\n2147483647 2147483648', gen(5, 200)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!czyN(l[0], 1, 10) || !calk(l.length - 1, 1, 1000)) return 'dane';
                return l.slice(1).every((w) => { const t = slowaZ(w); return t.length <= 15 && t.every((s) => /^[A-Za-z0-9+\-.,?]{1,12}$/.test(s)); }) ? null : 'wiersz';
            },
            solve: (inp) => {
                const l = wiersze(inp), k = Number(l[0]);
                return l.slice(1).map((w) => {
                    const t = slowaZ(w);
                    if (!t.every(czyInt)) return 'BLEDNA LICZBA';
                    if (t.length < k) return 'ZA MALO';
                    if (t.length > k) return 'ZA DUZO';
                    return `OK ${suma(t.map(Number)) + 0}`;
                }).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
bool czyLiczba(string s) {
    stringstream t(s);
    int x;
    char c;
    return t >> x && !(t >> c);
}
int main() {
    int k;
    cin >> k;
    cin.ignore();
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string slowo;
        int ile = 0;
        long long suma = 0;
        bool blad = false;
        while (ss >> slowo) {
            if (czyLiczba(slowo)) {
                ile++;
                suma += stoi(slowo);
            } else {
                blad = true;
            }
        }
        if (blad) cout << "BLEDNA LICZBA\n";
        else if (ile < k) cout << "ZA MALO\n";
        else if (ile > k) cout << "ZA DUZO\n";
        else cout << "OK " << suma << "\n";
    }
    return 0;
}`,
        },
        // ================================================================ KROK 5 · liczba ↔ napis
        {
            id: 'ss-cyfry-liczby', krok: 5, level: 'latwe',
            title: 'Cyfry wielkiej liczby',
            short: 'Wczytaj liczbę do long long, zamień ją na napis przez to_string i przejdź po znakach. Uwaga na minus — to_string go zostawia.',
            tags: ['to_string(x)', 'znak - \'0\'', 'minus na początku napisu'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy jedna liczba całkowita. Liczba może być zapisana z plusem albo z zerami na początku — liczy się jej wartość, więc +007 to po prostu 7.',
                'Dla każdej liczby wypisz cyfr: d, suma: s, pierwsza: f, ostatnia: l — liczbę cyfr jej wartości, sumę tych cyfr, pierwszą i ostatnią cyfrę. Minus nie jest cyfrą.',
                'Wczytaj liczbę do long long (strumień sam zgubi plus i zera z przodu), zamień ją na napis przez to_string(x) i przejdź po znakach napisu. Cyfrę zamienisz na liczbę przez c - \'0\'. Pamiętaj, że to_string(-123) to napis -123 — z minusem na początku.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy liczba całkowita.'],
            output_format: ['n wierszy postaci cyfr: d, suma: s, pierwsza: f, ostatnia: l.'],
            constraints: ['1 ≤ n ≤ 500', '−10¹⁸ ≤ każda liczba ≤ 10¹⁸', 'zapis liczby ma najwyżej 25 znaków'],
            examples: [{ input: '3\n12345\n-907\n+0042', note: '−907 ma trzy cyfry: 9, 0 i 7 (minus się nie liczy). +0042 to liczba 42 — dwie cyfry.' }],
            hint: R`long long x; cin >> x; string s = to_string(x); if (s[0] == '-') s = s.substr(1); int suma = 0; for (char c : s) suma += c - '0'; a potem s.size(), s[0] i s.back().`,
            tests: (r) => {
                const los = () => {
                    const d = r.int(1, 18);
                    let s = String(r.int(1, 9)) + r.word(d - 1, '0123456789');
                    if (r() < 0.2) s = '0'.repeat(r.int(1, 5)) + s;
                    return (r() < 0.3 ? '-' : r() < 0.1 ? '+' : '') + s;
                };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, los).join('\n');
                return [gen(500), gen(20), '4\n0\n-0\n1000000000000000000\n-1000000000000000000', '2\n+00000000000000000009\n5'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 500);
                return l && l.every((s) => /^[+-]?\d{1,25}$/.test(s) && s.length <= 25 && BigInt(s) <= 10n ** 18n && BigInt(s) >= -(10n ** 18n)) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).slice(1).map((t) => {
                const v = BigInt(t), s = (v < 0n ? -v : v).toString();
                return `cyfr: ${s.length}, suma: ${suma([...s].map(Number))}, pierwsza: ${s[0]}, ostatnia: ${s[s.length - 1]}`;
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        string s = to_string(x);
        if (s[0] == '-') s = s.substr(1);
        int suma = 0;
        for (char c : s) suma += c - '0';
        cout << "cyfr: " << s.size() << ", suma: " << suma << ", pierwsza: " << s[0] << ", ostatnia: " << s.back() << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-liczba-wspak', krok: 5, level: 'latwe',
            title: 'Liczba wspak',
            short: 'Odwróć liczbę: 1200 → 21, −123 → −321. Zamień na napis, odwróć, zamień z powrotem przez stoll — zera z przodu znikną same.',
            tags: ['to_string i reverse', 'stoll(napis)', 'minus zostaje z przodu'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy jedna liczba całkowita x.',
                'Dla każdej liczby wypisz liczbę zapisaną jej cyframi od końca. Znak zostaje: odwrócone −123 to −321. Zera, które po odwróceniu wylądowały na początku, znikają: 1200 wspak to 21.',
                'Zamień wartość bezwzględną na napis przez to_string, odwróć go (reverse), a potem zamień z powrotem na liczbę przez stoll — stoll sam pominie zera z przodu. Uwaga: wynik może nie zmieścić się w int (1000000009 wspak to 9000000001).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy liczba x.'],
            output_format: ['n wierszy z odwróconymi liczbami.'],
            constraints: ['1 ≤ n ≤ 1000', '−2 · 10⁹ ≤ x ≤ 2 · 10⁹'],
            examples: [{ input: '4\n1200\n-123\n7\n1000000009', note: '1200 → 0021 → 21. Ostatni wynik, 9000000001, nie mieści się w int — potrzebny long long.' }],
            hint: R`long long x; cin >> x; bool minus = x < 0; string s = to_string(minus ? -x : x); reverse(s.begin(), s.end()); long long w = stoll(s); if (minus) w = -w;`,
            tests: (r) => {
                const gen = (n) => `${n}\n` + Array.from({ length: n }, () => { const d = r.int(1, 10); let x = r.int(10 ** (d - 1), Math.min(2e9, 10 ** d - 1)); if (r() < 0.2) x = Math.floor(x / 1000) * 1000; return String(r() < 0.3 ? -x : x); }).join('\n');
                return [gen(1000), gen(15), '5\n0\n-1000\n2000000000\n-2000000000\n1999999999'];
            },
            check: (inp) => { const l = zN(inp, 1, 1000); return l && l.every((s) => /^-?\d+$/.test(s) && calk(Number(s), -2e9, 2e9)) ? null : 'dane'; },
            solve: (inp) => wiersze(inp).slice(1).map((s) => { const x = Number(s), w = Number([...String(Math.abs(x))].reverse().join('')); return String(x < 0 ? -w : w); }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        bool minus = x < 0;
        string s = to_string(minus ? -x : x);
        reverse(s.begin(), s.end());
        long long w = stoll(s);
        if (minus) w = -w;
        cout << w << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-palindromy-liczbowe', krok: 5, level: 'latwe',
            title: 'Palindromy liczbowe',
            short: 'Ile liczb z przedziału od a do b czyta się tak samo od przodu i od tyłu? Napis z to_string porównaj z odwróconym.',
            tags: ['to_string(i)', 'napis == odwrócony napis', 'pętla po przedziale'],
            statement: ['W jedynym wierszu wejścia są dwie liczby a i b.',
                'Wypisz Ile: k — ile liczb z przedziału od a do b (włącznie) to palindromy, czyli liczby, które czyta się tak samo od lewej i od prawej (jak 7, 44, 121 albo 9009). W drugim wierszu wypisz Najwiekszy: i największy taki palindrom albo Najwiekszy: BRAK, gdy w przedziale nie ma żadnego.',
                'Zamiana na napis bardzo to ułatwia: string s = to_string(i); string t = s; reverse(t.begin(), t.end()); i palindrom to po prostu s == t.'],
            input_format: ['Jeden wiersz: liczby a i b.'],
            output_format: ['Ile: k', 'Najwiekszy: p albo Najwiekszy: BRAK'],
            constraints: ['0 ≤ a ≤ b ≤ 10⁶'],
            examples: [{ input: '10 130', note: 'Palindromy to 11, 22, …, 99 (dziewięć liczb), 101, 111, 121 — razem 12. Największy z nich to 121.' },
                { input: '12 20', note: 'Między 12 a 20 nie ma palindromu.' }],
            hint: R`for (int i = a; i <= b; i++) { string s = to_string(i), t = s; reverse(t.begin(), t.end()); if (s == t) { ile++; najwiekszy = i; } }. Pętla idzie w górę, więc ostatni znaleziony jest największy.`,
            tests: () => ['0 1000000', '0 0', '999000 1000000', '1 9', '100 999', '123456 654321', '10 10', '998 1000'],
            check: (inp) => { const m = inp.match(/^(\d+) (\d+)$/); return m && calk(+m[1], 0, 1e6) && calk(+m[2], +m[1], 1e6) ? null : 'dane'; },
            solve: (inp) => {
                const [a, b] = inp.split(' ').map(Number);
                let ile = 0, max = -1;
                for (let i = a; i <= b; i++) { const s = String(i); if (s === [...s].reverse().join('')) { ile++; max = i; } }
                return `Ile: ${ile}\nNajwiekszy: ${max < 0 ? 'BRAK' : max}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int a, b;
    cin >> a >> b;
    int ile = 0, najwiekszy = -1;
    for (int i = a; i <= b; i++) {
        string s = to_string(i);
        string t = s;
        reverse(t.begin(), t.end());
        if (s == t) {
            ile++;
            najwiekszy = i;
        }
    }
    cout << "Ile: " << ile << "\n";
    if (najwiekszy < 0) cout << "Najwiekszy: BRAK\n";
    else cout << "Najwiekszy: " << najwiekszy << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-sklejanie-dwoch', krok: 5, level: 'latwe',
            title: 'Sklejanie dwóch liczb',
            short: 'Z liczb 12 i 345 zrób 12345 i 34512: zamień obie na napisy, sklej plusem i zamień z powrotem przez stoll. Zero z przodu zniknie.',
            tags: ['to_string(a) + to_string(b)', 'stoll', 'zero na początku sklejki'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy dwie liczby a i b.',
                'Dla każdej pary wypisz dwie liczby: tę, która powstaje z dopisania b na końcu a, i tę, która powstaje z dopisania a na końcu b. Wynik ma być liczbą — więc sklejka 0 i 5 to 5, a nie 05.',
                'Dodawanie napisów to sklejanie: to_string(12) + to_string(345) daje napis 12345, a stoll zamienia go z powrotem na liczbę (i zjada zera z przodu). Sklejka ma do 18 cyfr — potrzebny long long.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy liczby a i b.'],
            output_format: ['n wierszy po dwie liczby: sklejka a z b i sklejka b z a.'],
            constraints: ['1 ≤ n ≤ 1000', '0 ≤ a, b ≤ 10⁸'],
            examples: [{ input: '3\n12 345\n0 5\n7 7', note: 'Z 0 i 5 powstają napisy 05 i 50 — jako liczby to 5 i 50.' }],
            hint: R`long long ab = stoll(to_string(a) + to_string(b)); long long ba = stoll(to_string(b) + to_string(a)); cout << ab << " " << ba << "\n";`,
            tests: (r) => {
                const x = () => { const d = r.int(1, 9); return r() < 0.1 ? 0 : r.int(d === 1 ? 0 : 10 ** (d - 1), Math.min(1e8, 10 ** d - 1)); };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, () => `${x()} ${x()}`).join('\n');
                return [gen(1000), gen(10), '3\n0 0\n100000000 100000000\n0 100000000'];
            },
            check: (inp) => { const l = zN(inp, 1, 1000); return l && l.every((w) => { const m = w.match(/^(\d+) (\d+)$/); return m && calk(+m[1], 0, 1e8) && calk(+m[2], 0, 1e8); }) ? null : 'dane'; },
            solve: (inp) => wiersze(inp).slice(1).map((w) => { const [a, b] = w.split(' '); return `${BigInt(a + b)} ${BigInt(b + a)}`; }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        long long a, b;
        cin >> a >> b;
        long long ab = stoll(to_string(a) + to_string(b));
        long long ba = stoll(to_string(b) + to_string(a));
        cout << ab << " " << ba << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-kody-z-zerami', krok: 5, level: 'srednie',
            title: 'Kody z zerami',
            short: 'Kod 007 plus 5 to 012 — zera z przodu muszą zostać. Napis → liczba (stoll), dodawanie, liczba → napis (to_string) i dopisanie zer do dawnej długości.',
            tags: ['stoll(kod)', 'to_string', 'dopełnianie zerami'],
            statement: ['W pierwszym wierszu jest liczba n. W każdym z kolejnych n wierszy jest kod złożony z samych cyfr (może zaczynać się zerami, na przykład 007) i liczba k.',
                'Dla każdego wiersza wypisz kod o k większy — z tyloma cyframi, ile miał kod z wejścia (z zerami z przodu, gdy trzeba). Jeśli liczba się „przelała” i ma więcej cyfr niż dawny kod, wypisz ją po prostu w całości: 999 + 1 to 1000.',
                'Gdybyś wczytał kod od razu do liczby, zera by przepadły i nie wiedziałbyś, ile ich było. Wczytaj go jako string — długość napisu to szerokość kodu — a liczbę zrób z niego przez stoll.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy kod i liczba k.'],
            output_format: ['n wierszy z nowymi kodami.'],
            constraints: ['1 ≤ n ≤ 1000', 'kod ma od 1 do 15 cyfr', '0 ≤ k ≤ 10⁶'],
            examples: [{ input: '4\n007 5\n0999 1\n999 1\n42 0', note: '007 + 5 = 012. 0999 + 1 = 1000 — nadal cztery cyfry. 999 + 1 = 1000 — kod się wydłużył.' }],
            hint: R`string kod; long long k; cin >> kod >> k; string s = to_string(stoll(kod) + k); while (s.size() < kod.size()) s = "0" + s; cout << s << "\n";`,
            tests: (r) => {
                const kod = () => { const d = r.int(1, 15); let s = r.word(d, '0123456789'); if (r() < 0.3) s = '0'.repeat(r.int(1, d)) + s.slice(r.int(0, d)); return s.slice(0, 15) || '0'; };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, () => `${kod()} ${r() < 0.2 ? 0 : r.int(0, r() < 0.5 ? 20 : 1e6)}`).join('\n');
                return [gen(1000), gen(20), '4\n0 0\n000000000000000 1000000\n999999999999999 1\n9 1'];
            },
            check: (inp) => { const l = zN(inp, 1, 1000); return l && l.every((w) => { const m = w.match(/^(\d{1,15}) (\d+)$/); return m && calk(+m[2], 0, 1e6); }) ? null : 'dane'; },
            solve: (inp) => wiersze(inp).slice(1).map((w) => { const [kod, k] = w.split(' '); return (BigInt(kod) + BigInt(k)).toString().padStart(kod.length, '0'); }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string kod;
        long long k;
        cin >> kod >> k;
        string s = to_string(stoll(kod) + k);
        while (s.size() < kod.size()) s = "0" + s;
        cout << s << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-numery-domow', krok: 5, level: 'srednie',
            title: 'Numery domów',
            short: 'Posortuj numery domów takie jak 12a, 3, 12, 7b: najpierw po liczbie, potem po literze. Strumień z napisu 12a wczyta int 12, a literę zostawi.',
            tags: ['ss >> nr >> litera', 'pair<int, string>', 'sortowanie po dwóch kluczach'],
            statement: ['W pierwszym wierszu jest liczba n, a w drugim n numerów domów oddzielonych spacjami. Numer to liczba, po której może stać jedna mała litera: 12, 12a, 7b.',
                'Wypisz numery posortowane tak, jak stoją domy na ulicy: rosnąco według liczby, a przy tej samej liczbie — najpierw numer bez litery, potem z literą a, b i tak dalej.',
                'Zwykłe sortowanie napisów zawiodłoby: napis 100 jest „mniejszy” od 7, bo porównuje się znak po znaku. Rozbierz każdy numer strumieniem: stringstream t(s); t >> nr; t >> litera; (gdy litery nie ma, drugie czytanie się nie uda, a litera zostanie pusta) i sortuj pary (nr, litera).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n numerów domów.'],
            output_format: ['Jeden wiersz: numery w kolejności na ulicy.'],
            constraints: ['1 ≤ n ≤ 1000', 'liczba w numerze od 1 do 999, litera od a do f albo brak litery', 'numery mogą się powtarzać'],
            examples: [{ input: '6\n12a 3 100 12 7b 7', note: 'Po liczbie: 3, 7, 7b, 12, 12a, 100. Gdyby sortować napisy, 100 stanęłoby przed 12.' }],
            hint: R`vector<pair<int, string>> v; for (…) { string s; cin >> s; stringstream t(s); int nr; string lit; t >> nr; t >> lit; v.push_back({nr, lit}); } sort(v.begin(), v.end());`,
            tests: (r) => {
                const nr = () => `${r.int(1, r() < 0.5 ? 30 : 999)}${r() < 0.4 ? r.pick(['a', 'b', 'c', 'd', 'e', 'f']) : ''}`;
                const gen = (n) => `${n}\n${Array.from({ length: n }, nr).join(' ')}`;
                return [gen(1000), gen(12), '1\n5', '5\n1f 1e 1d 1 1a', '4\n999 99 9 100'];
            },
            check: (inp) => { const l = wiersze(inp), t = l[1] ? slowaZ(l[1]) : []; return l.length === 2 && czyN(l[0], 1, 1000) && t.length === Number(l[0]) && t.every((s) => /^([1-9]\d{0,2})[a-f]?$/.test(s)) ? null : 'dane'; },
            solve: (inp) => slowaZ(wiersze(inp)[1]).map((s) => [Number(s.match(/^\d+/)[0]), s.replace(/^\d+/, '')]).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)).map((p) => p[0] + p[1]).join(' '),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<pair<int, string>> v;
    for (int i = 0; i < n; i++) {
        string s;
        cin >> s;
        stringstream t(s);
        int nr;
        string lit;
        t >> nr;
        t >> lit;
        v.push_back({nr, lit});
    }
    sort(v.begin(), v.end());
    for (auto p : v) cout << p.first << p.second << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-cena-z-vat', krok: 5, level: 'srednie',
            title: 'Cena z VAT co do grosza',
            short: 'Ceny 12, 12.5 i 12.05 zamień na grosze bez double: rozdziel napis na kropce, dopełnij część po kropce do dwóch cyfr i użyj stoll. Potem 23% VAT.',
            tags: ["getline(ss, zl, '.')", 'grosze w long long', 'zaokrąglanie do grosza'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy nazwa produktu i jego cena netto w złotych: bez części dziesiętnej (12), z jedną cyfrą po kropce (12.5, czyli 12 zł 50 gr) albo z dwiema (12.05).',
                'Dla każdego produktu wypisz nazwa: cena brutto, czyli cenę po doliczeniu 23% podatku VAT, z dokładnie dwiema cyframi po kropce. Cenę brutto zaokrąglamy do pełnego grosza, połówkę w górę. Na końcu wypisz Razem: i sumę cen brutto.',
                'Nie licz na double — 0.1 nie da się w nim zapisać dokładnie. Zamień cenę na grosze: getline(ss, zl, \'.\') da złote, a getline(ss, gr) — grosze (albo pusty napis, gdy kropki nie było). Uwaga: 12.5 to 50 groszy, a nie 5, więc część po kropce dopełnij zerem do dwóch cyfr. Cena brutto w groszach to (netto * 123 + 50) / 100.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy nazwa produktu i cena netto.'],
            output_format: ['n wierszy postaci nazwa: Z.GG.', 'Ostatni wiersz: Razem: Z.GG.'],
            constraints: ['1 ≤ n ≤ 1000', '0.01 ≤ cena netto ≤ 99999.99', 'nazwy produktów to jedno słowo z małych liter'],
            examples: [{ input: '3\nchleb 4.5\nmleko 3.29\nkawa 20', note: 'Chleb: 450 gr netto, 450 · 1.23 = 553.5 → 554 gr, czyli 5.54. Mleko: 329 · 1.23 = 404.67 → 405 gr. Kawa: 24.60. Razem 5.54 + 4.05 + 24.60 = 34.19.' }],
            hint: R`stringstream ss(cena); string zl, gr; getline(ss, zl, '.'); getline(ss, gr); while (gr.size() < 2) gr += "0"; long long netto = stoll(zl) * 100 + stoll(gr); long long brutto = (netto * 123 + 50) / 100;`,
            tests: (r) => {
                const cena = () => {
                    const z = r.int(0, r() < 0.5 ? 50 : 99999), p = r();
                    if (p < 0.25 && z > 0) return String(z);
                    if (p < 0.55) return `${z}.${r.int(z ? 0 : 1, 9)}`;
                    const g = r.int(z ? 0 : 1, 99);
                    return `${z}.${pad2(g)}`;
                };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, () => `${r.pick(PRODUKTY)} ${cena()}`).join('\n');
                return [gen(1000), gen(10), '3\nguma 0.01\nzloto 99999.99\nwoda 0.5', '2\nsol 1.1\ncukier 1.10'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((w) => { const m = w.match(/^[a-z]+ (\d{1,5})(\.\d{1,2})?$/); return m && (Number(m[1]) > 0 || (m[2] && Number(m[2].slice(1)) > 0)); }) ? null : 'dane';
            },
            solve: (inp) => {
                let razem = 0;
                const out = wiersze(inp).slice(1).map((w) => {
                    const [nazwa, c] = w.split(' '), [z, g = ''] = c.split('.');
                    const netto = Number(z) * 100 + Number(g.padEnd(2, '0')), brutto = Math.floor((netto * 123 + 50) / 100);
                    razem += brutto;
                    return `${nazwa}: ${zl(brutto)}`;
                });
                return out.join('\n') + `\nRazem: ${zl(razem)}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long razem = 0;
    cout << setfill('0');
    for (int i = 0; i < n; i++) {
        string nazwa, cena;
        cin >> nazwa >> cena;
        stringstream ss(cena);
        string zl, gr;
        getline(ss, zl, '.');
        getline(ss, gr);
        while (gr.size() < 2) gr += "0";
        long long netto = stoll(zl) * 100 + stoll(gr);
        long long brutto = (netto * 123 + 50) / 100;
        razem += brutto;
        cout << nazwa << ": " << brutto / 100 << "." << setw(2) << brutto % 100 << "\n";
    }
    cout << "Razem: " << razem / 100 << "." << setw(2) << razem % 100 << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-najwieksza-sklejka', krok: 5, level: 'srednie',
            title: 'Największa sklejka',
            short: 'Ustaw liczby obok siebie tak, by sklejony napis był jak największy. Sortuj napisy porównaniem a + b > b + a.',
            tags: ['vector<string> z to_string', 'sort z własnym porównaniem', 'a + b > b + a'],
            statement: ['W pierwszym wierszu jest liczba n, a w drugim n liczb całkowitych nieujemnych — niektóre zapisane z zerami na początku (liczy się wartość: 007 to 7).',
                'Ustaw wszystkie liczby jedna za drugą (każdą dokładnie raz) tak, żeby po sklejeniu ich zapisów powstała jak największa liczba. Wypisz tę liczbę — bez zer na początku; jeśli wszystkie liczby to zera, wynik to 0.',
                'Wczytaj liczby do long long i zamień je przez to_string — wtedy zera z przodu znikną. Potem posortuj napisy funkcją porównującą, która stawia a przed b, gdy a + b > b + a: na przykład 9 przed 34, bo 934 > 349.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Jeden wiersz: największa sklejka.'],
            constraints: ['1 ≤ n ≤ 1000', '0 ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '5\n3 30 34 5 9', note: 'Najlepsza kolejność to 9, 5, 34, 3, 30 — sklejka 9534330. Zwykłe sortowanie napisów malejąco postawiłoby 30 przed 3 i dało mniej: 9534303.' },
                { input: '3\n0 00 000', note: 'Same zera — wynik to po prostu 0.' }],
            hint: R`bool lepiej(string a, string b) { return a + b > b + a; } a w main: vector<string> v; … v.push_back(to_string(x)); sort(v.begin(), v.end(), lepiej); potem sklej i usuń zera z przodu (zostaw przynajmniej jedną cyfrę).`,
            tests: (r) => {
                const x = () => { const p = r(); const v = p < 0.4 ? r.int(0, 99) : p < 0.7 ? r.pick([3, 30, 34, 300, 303, 330, 9, 99, 98, 989]) : r.int(0, 1e9); return r() < 0.1 ? '0'.repeat(r.int(1, 3)) + v : String(v); };
                const gen = (n) => `${n}\n${Array.from({ length: n }, x).join(' ')}`;
                return [gen(1000), gen(12), '1\n0', '4\n0 0 1 0', '3\n121 12 1212', gen(100)];
            },
            check: (inp) => { const l = wiersze(inp), t = l[1] ? slowaZ(l[1]) : []; return l.length === 2 && czyN(l[0], 1, 1000) && t.length === Number(l[0]) && t.every((s) => /^\d{1,13}$/.test(s) && calk(Number(s), 0, 1e9)) ? null : 'dane'; },
            solve: (inp) => {
                const t = slowaZ(wiersze(inp)[1]).map((s) => String(Number(s))).sort((a, b) => (a + b > b + a ? -1 : a + b < b + a ? 1 : 0));
                return t.join('').replace(/^0+(?=.)/, '');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
bool lepiej(const string &a, const string &b) {
    return a + b > b + a;
}
int main() {
    int n;
    cin >> n;
    vector<string> v;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        v.push_back(to_string(x));
    }
    sort(v.begin(), v.end(), lepiej);
    string w;
    for (string s : v) w += s;
    size_t p = 0;
    while (p + 1 < w.size() && w[p] == '0') p++;
    cout << w.substr(p) << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 6 · budowanie napisu
        {
            id: 'ss-ramka-wokol', krok: 6, level: 'latwe',
            title: 'Wyniki w ramce',
            short: 'Zbuduj każdy wiersz w ostringstream (imię, dwukropek, punkty, pkt), zmierz jego długość przez str().size() i narysuj ramkę dopasowaną do najdłuższego.',
            tags: ['ostringstream o', 'o << imie << ": " << pkt', 'o.str().size()'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy imię i liczba punktów.',
                'Wypisz wyniki w ramce z gwiazdek. Każdy wynik to tekst Imie: P pkt. Wiersz w ramce to gwiazdka, spacja, tekst dopełniony spacjami do długości najdłuższego tekstu, spacja i gwiazdka. Górna i dolna krawędź to same gwiazdki — tyle, ile znaków ma wiersz w ramce.',
                'Szerokości ramki nie znasz, dopóki nie zobaczysz wszystkich tekstów. Zbuduj każdy tekst w ostringstream: ostringstream o; o << imie << ": " << p << " pkt"; i zapisz o.str() w wektorze — wtedy zmierzysz długości i dopiero potem zaczniesz rysować.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy imię i liczba punktów.'],
            output_format: ['n + 2 wierszy ramki.'],
            constraints: ['1 ≤ n ≤ 500', 'imię to od 2 do 12 liter', '0 ≤ punkty ≤ 100 000'],
            examples: [{ input: '3\nAla 12\nBartek 7\nIga 150', note: 'Najdłuższy tekst to Bartek: 7 pkt (13 znaków), więc każdy wiersz w ramce ma 13 + 4 = 17 znaków.' }],
            hint: R`vector<string> w; … ostringstream o; o << imie << ": " << p << " pkt"; w.push_back(o.str()); a potem W = najdłuższy; cout << string(W + 4, '*'); i dla każdego tekstu: "* " + tekst + string(W - tekst.size(), ' ') + " *".`,
            tests: (r) => {
                const gen = (n, hi) => `${n}\n` + Array.from({ length: n }, () => `${r.pick(IMIONA)} ${r.int(0, hi)}`).join('\n');
                return [gen(500, 1e5), gen(5, 100), '1\nJo 0', gen(30, 1e5), '2\nMaksymilian 100000\nAl 1'];
            },
            check: (inp) => { const l = zN(inp, 1, 500); return l && l.every((w) => { const m = w.match(/^[A-Za-z]{2,12} (\d+)$/); return m && calk(+m[1], 0, 1e5); }) ? null : 'dane'; },
            solve: (inp) => {
                const t = wiersze(inp).slice(1).map((w) => { const [i, p] = w.split(' '); return `${i}: ${p} pkt`; });
                const W = Math.max(...t.map((s) => s.length)), kr = '*'.repeat(W + 4);
                return [kr, ...t.map((s) => `* ${s.padEnd(W)} *`), kr].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<string> w;
    size_t W = 0;
    for (int i = 0; i < n; i++) {
        string imie;
        int p;
        cin >> imie >> p;
        ostringstream o;
        o << imie << ": " << p << " pkt";
        w.push_back(o.str());
        W = max(W, o.str().size());
    }
    cout << string(W + 4, '*') << "\n";
    for (string s : w) cout << "* " << s << string(W - s.size(), ' ') << " *\n";
    cout << string(W + 4, '*') << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-lista-po-polsku', krok: 6, level: 'latwe',
            title: 'Lista po polsku',
            short: 'Z wiersza Ala Ola Ela zrób zdanie Ala, Ola i Ela. Przecinki między słowami, a przed ostatnim — i. Buduj wynik w ostringstream.',
            tags: ['budowanie w pętli', 'przecinek albo „ i ”', 'jeden, dwa, wiele elementów'],
            statement: ['Każdy wiersz wejścia to lista słów (imion) oddzielonych spacjami — czasem kilkoma.',
                'Dla każdego wiersza wypisz te słowa tak, jak pisze się wyliczenie po polsku: między kolejnymi słowami przecinek i spacja, ale przed ostatnim słowem zamiast przecinka stoi spójnik i (ze spacjami). Jedno słowo wypisz samo, dwa słowa połącz samym i.',
                'Najwygodniej zbudować zdanie w ostringstream: przed każdym słowem oprócz pierwszego dopisz albo ", ", albo " i " — zależnie od tego, czy to słowo jest ostatnie.'],
            input_format: ['Kilka wierszy; w każdym od 1 do 20 słów.'],
            output_format: ['Dla każdego wiersza wejścia jedno zdanie-wyliczenie.'],
            constraints: ['od 1 do 1000 wierszy', 'słowa to imiona z liter alfabetu łacińskiego'],
            examples: [{ input: 'Ala Ola Ela\nKuba\nJan   Iga\nAla Ola Ela Ewa Iga', note: 'Trzy imiona: Ala, Ola i Ela. Jedno: samo Kuba. Dwa: Jan i Iga — dodatkowe spacje w wejściu nie mają znaczenia.' }],
            hint: R`vector<string> w; while (ss >> s) w.push_back(s); ostringstream o; for (int i = 0; i < w.size(); i++) { if (i > 0 && i == w.size() - 1) o << " i "; else if (i > 0) o << ", "; o << w[i]; } cout << o.str() << "\n";`,
            tests: (r) => {
                const gen = (n, a, b) => Array.from({ length: n }, () => odstepy(r, Array.from({ length: r.int(a, b) }, () => r.pick(IMIONA)), 3)).join('\n');
                return [gen(600, 1, 8), gen(10, 1, 2), gen(20, 15, 20), 'Ala', 'Ala Ola'];
            },
            check: (inp) => { const l = wiersze(inp); return calk(l.length, 1, 1000) && l.every((w) => { const t = slowaZ(w); return calk(t.length, 1, 20) && t.every((s) => /^[A-Za-z]{2,12}$/.test(s)); }) ? null : 'dane'; },
            solve: (inp) => wiersze(inp).map((w) => { const t = slowaZ(w); return t.length === 1 ? t[0] : `${t.slice(0, -1).join(', ')} i ${t[t.length - 1]}`; }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        vector<string> w;
        string s;
        while (ss >> s) w.push_back(s);
        ostringstream o;
        for (int i = 0; i < (int)w.size(); i++) {
            if (i > 0 && i == (int)w.size() - 1) o << " i ";
            else if (i > 0) o << ", ";
            o << w[i];
        }
        cout << o.str() << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-czas-slownie', krok: 6, level: 'latwe',
            title: 'Czas po ludzku',
            short: 'Liczbę sekund zamień na 1 d 2 h 5 s — części równe zero pomiń. Dopisuj kawałki do ostringstream tylko wtedy, gdy są potrzebne.',
            tags: ['dopisywanie warunkowe', 'd, h, min, s', 'pusty wynik → 0 s'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy czas w sekundach.',
                'Każdy czas wypisz po ludzku: dni, godziny, minuty i sekundy w postaci 1 d 2 h 3 min 4 s — ale części równe zero pomiń (3600 sekund to po prostu 1 h, a 3605 to 1 h 5 s). Czas 0 sekund wypisz jako 0 s.',
                'Buduj wynik w ostringstream i dopisuj kawałek tylko wtedy, gdy jest niezerowy. Na końcu sprawdź, czy coś zbudowałeś: o.str() == "" oznacza zero sekund.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy liczba sekund t.'],
            output_format: ['n wierszy z czasami zapisanymi po ludzku.'],
            constraints: ['1 ≤ n ≤ 1000', '0 ≤ t ≤ 10⁹'],
            examples: [{ input: '4\n3725\n86400\n0\n90061', note: '3725 s = 1 h 2 min 5 s. 86400 s to dokładnie jedna doba. 90061 s = 1 d 1 h 1 min 1 s.' }],
            hint: R`long long d = t / 86400, h = t / 3600 % 24, m = t / 60 % 60, s = t % 60; ostringstream o; if (d) o << d << " d "; if (h) o << h << " h "; … string w = o.str(); if (w == "") w = "0 s ";`,
            tests: (r) => {
                const t = () => { const p = r(); if (p < 0.15) return r.int(0, 59) * r.pick([1, 60, 3600, 86400]); if (p < 0.3) return r.int(0, 11500) * 86400 + r.pick([0, 1, 60, 3600]); return r.int(0, r() < 0.5 ? 1e5 : 1e9); };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, t).join('\n');
                return [gen(1000), gen(15), '5\n0\n1\n60\n3600\n86400', '1\n1000000000'];
            },
            check: (inp) => { const l = zN(inp, 1, 1000); return l && l.every((s) => czyN(s, 0, 1e9)) ? null : 'dane'; },
            solve: (inp) => wiersze(inp).slice(1).map((s) => {
                const t = Number(s), cz = [[Math.floor(t / 86400), 'd'], [Math.floor(t / 3600) % 24, 'h'], [Math.floor(t / 60) % 60, 'min'], [t % 60, 's']].filter((x) => x[0]);
                return cz.length ? cz.map((x) => `${x[0]} ${x[1]}`).join(' ') : '0 s';
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        long long t;
        cin >> t;
        long long d = t / 86400, h = t / 3600 % 24, m = t / 60 % 60, s = t % 60;
        ostringstream o;
        if (d) o << d << " d ";
        if (h) o << h << " h ";
        if (m) o << m << " min ";
        if (s) o << s << " s ";
        string w = o.str();
        if (w == "") w = "0 s ";
        w.pop_back();
        cout << w << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-do-prawej', krok: 6, level: 'srednie',
            title: 'Słupek do prawej krawędzi',
            short: 'Kwoty z dwiema cyframi po kropce, wyrównane do prawej jak w słupku do dodawania. Najpierw sformatuj każdą do napisu w ostringstream — dopiero wtedy wiesz, jak szeroki ma być słupek.',
            tags: ['fixed << setprecision(2) do napisu', 'szerokość z najdłuższego napisu', 'setw(W)'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy kwota: liczba z najwyżej dwiema cyframi po kropce, może być ujemna.',
                'Ułóż słupek do dodawania. Każdą kwotę i ich sumę zapisz z dokładnie dwiema cyframi po kropce. Niech W to długość najdłuższego z tych napisów (kwot i sumy). Wypisz najpierw Szerokosc: W, potem kwoty wyrównane do prawej na szerokość W, wiersz z W minusami i na końcu sumę — też wyrównaną do prawej na szerokość W.',
                'Szerokości nie da się poznać bez sformatowania liczb. Zrób to w ostringstream: ostringstream o; o << fixed << setprecision(2) << x; string s = o.str(); — i zapamiętaj napisy w wektorze.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy jedna kwota.'],
            output_format: ['Szerokosc: W', 'n kwot wyrównanych do prawej na szerokość W.', 'W minusów.', 'Suma wyrównana do prawej na szerokość W.'],
            constraints: ['1 ≤ n ≤ 100', '−100 000 ≤ każda kwota ≤ 100 000', 'suma nie jest równa zero'],
            examples: [{ input: '3\n3.5\n-12\n1234.56', note: 'Napisy to 3.50, -12.00, 1234.56 i suma 1226.06 — najdłuższe mają 7 znaków, więc W = 7.' }],
            hint: R`for (…) { double x; cin >> x; suma += x; ostringstream o; o << fixed << setprecision(2) << x; t.push_back(o.str()); } potem napis sumy, W = największe size(), i cout << setw(W) << napis << "\n";`,
            tests: (r) => {
                const kw = (lo, hi) => {
                    const c = r.int(lo, hi), p = r();
                    if (c % 100 === 0 && p < 0.5) return String(c / 100);
                    if (c % 10 === 0 && p < 0.7) return zl(c).slice(0, -1);
                    return zl(c);
                };
                const gen = (n, lo, hi) => { for (;;) { const t = Array.from({ length: n }, () => kw(lo, hi)); if (suma(t.map(grosze)) !== 0) return `${n}\n${t.join('\n')}`; } };
                return [gen(100, -1e7, 1e7), gen(5, -1000, 1000), gen(1, 1, 99), gen(20, 0, 1e7), '2\n-100000\n-100000', gen(50, -500, 300)];
            },
            check: (inp) => {
                const l = zN(inp, 1, 100);
                if (!l || !l.every((s) => /^-?\d{1,6}(\.\d{1,2})?$/.test(s) && Math.abs(grosze(s)) <= 1e7 && s !== '-0' && !/^-0(\.0+)?$/.test(s))) return 'dane';
                return suma(l.map(grosze)) !== 0 ? null : 'suma';
            },
            solve: (inp) => {
                const l = wiersze(inp).slice(1), t = [...l.map((s) => zl(grosze(s))), zl(suma(l.map(grosze)))];
                const W = Math.max(...t.map((s) => s.length));
                return [`Szerokosc: ${W}`, ...t.slice(0, -1).map((s) => s.padStart(W)), '-'.repeat(W), t[t.length - 1].padStart(W)].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<string> t;
    double suma = 0;
    for (int i = 0; i < n; i++) {
        double x;
        cin >> x;
        suma += x;
        ostringstream o;
        o << fixed << setprecision(2) << x;
        t.push_back(o.str());
    }
    ostringstream os;
    os << fixed << setprecision(2) << suma;
    string s = os.str();
    size_t w = s.size();
    for (string x : t) w = max(w, x.size());
    cout << "Szerokosc: " << w << "\n";
    for (string x : t) cout << setw(w) << x << "\n";
    cout << string(w, '-') << "\n";
    cout << setw(w) << s << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-zakresy', krok: 6, level: 'srednie',
            title: 'Zakresy liczb',
            short: 'Liczby 1 2 3 5 7 8 9 zapisz krótko jako 1-3,5,7-9. Posortuj, usuń powtórki, znajdź ciągi kolejnych liczb i zbuduj napis.',
            tags: ['set<int> sortuje i usuwa powtórki', 'ciągi kolejnych liczb', 'budowanie z przecinkami'],
            statement: ['W jedynym wierszu wejścia stoją liczby całkowite nieujemne — w dowolnej kolejności, czasem powtórzone.',
                'Wypisz zbiór tych liczb w krótkim zapisie: rosnąco, a każdy ciąg kolejnych liczb (na przykład 7, 8, 9) zapisany jako początek-koniec (7-9). Pojedyncza liczba, która nie ma sąsiadów, stoi sama. Kawałki oddzielaj przecinkami, bez spacji.',
                'set<int> sam posortuje liczby i usunie powtórki. Potem przejdź po liczbach, szukając miejsc, gdzie następna liczba nie jest o jeden większa — tam kończy się ciąg. Wynik buduj w ostringstream.'],
            input_format: ['Jeden wiersz: liczby oddzielone spacjami.'],
            output_format: ['Jeden wiersz: zapis zakresów.'],
            constraints: ['od 1 do 1000 liczb', '0 ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '9 1 3 2 5 8 7 3', note: 'Po posortowaniu i usunięciu powtórzonej trójki: 1 2 3 5 7 8 9 — czyli 1-3, 5 i 7-9.' },
                { input: '4 5', note: 'Dwie kolejne liczby to już ciąg: 4-5.' }],
            hint: R`set<int> s; while (ss >> x) s.insert(x); vector<int> v(s.begin(), s.end()); for (int i = 0; i < v.size(); ) { int j = i; while (j + 1 < v.size() && v[j + 1] == v[j] + 1) j++; … i = j + 1; }`,
            tests: (r) => {
                const gen = (k, maxLen, hi) => {
                    const t = [];
                    for (let i = 0; i < k; i++) { const a = r.int(0, hi), len = r.int(1, maxLen); for (let j = a; j < a + len && j <= 1e6; j++) t.push(j); }
                    for (let i = 0; i < t.length / 10; i++) t.push(r.pick(t));
                    return odstepy(r, r.shuffle(t).slice(0, 1000), 2);
                };
                return [gen(100, 15, 1e6), gen(200, 3, 2000), gen(1, 1, 10), gen(3, 50, 200), '0 1000000', '5 5 5', gen(50, 1, 100)];
            },
            check: (inp) => { const t = slowaZ(inp); return jedenWiersz(inp) && calk(t.length, 1, 1000) && t.every((s) => /^\d+$/.test(s) && calk(Number(s), 0, 1e6)) ? null : 'dane'; },
            solve: (inp) => {
                const v = [...new Set(slowaZ(inp).map(Number))].sort((a, b) => a - b), out = [];
                for (let i = 0; i < v.length;) { let j = i; while (j + 1 < v.length && v[j + 1] === v[j] + 1) j++; out.push(j > i ? `${v[i]}-${v[j]}` : String(v[i])); i = j + 1; }
                return out.join(',');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    set<int> s;
    int x;
    while (ss >> x) s.insert(x);
    vector<int> v(s.begin(), s.end());
    ostringstream o;
    for (int i = 0; i < (int)v.size();) {
        int j = i;
        while (j + 1 < (int)v.size() && v[j + 1] == v[j] + 1) j++;
        if (i > 0) o << ",";
        o << v[i];
        if (j > i) o << "-" << v[j];
        i = j + 1;
    }
    cout << o.str() << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-paragon-z-kropkami', krok: 6, level: 'srednie',
            title: 'Paragon z kropkami',
            short: 'Każdy wiersz paragonu ma dokładnie 30 znaków: nazwa, kropki, cena. Liczbę kropek policzysz dopiero wtedy, gdy cena jest już napisem.',
            tags: ['cena jako napis', 'string(k, \'.\')', 'stała szerokość wiersza'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy nazwa produktu i jego cena — zawsze z dokładnie dwiema cyframi po kropce, na przykład 4.50.',
                'Wydrukuj paragon: dla każdego produktu wiersz złożony z nazwy, kropek i ceny, mający dokładnie 30 znaków (kropek jest tyle, ile brakuje do 30). Na końcu dodaj taki sam wiersz ze słowem SUMA i sumą cen.',
                'Ceny trzymaj w groszach (usuń kropkę z napisu i użyj stoll), a z powrotem na napis z kropką zamieniaj w ostringstream: o << g / 100 << "." << setw(2) << setfill(\'0\') << g % 100. Mając cenę jako napis, łatwo policzysz kropki: 30 - nazwa.size() - cena.size().'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy nazwa produktu i cena.'],
            output_format: ['n + 1 wierszy po 30 znaków.'],
            constraints: ['1 ≤ n ≤ 100', 'nazwa to jedno słowo z najwyżej 12 małych liter', '0.01 ≤ cena ≤ 9999.99'],
            examples: [{ input: '3\nchleb 4.50\nmaslo 7.99\nkawa 24.00', note: 'chleb ma 5 znaków, a 4.50 — 4, więc kropek jest 30 − 5 − 4 = 21. Suma to 36.49.' }],
            hint: R`string kwota(long long g) { ostringstream o; o << g / 100 << "." << setw(2) << setfill('0') << g % 100; return o.str(); } a wiersz paragonu to nazwa + string(30 - nazwa.size() - k.size(), '.') + k, gdzie k = kwota(g).`,
            tests: (r) => {
                const gen = (n, hi) => `${n}\n` + Array.from({ length: n }, () => `${r.pick(PRODUKTY)} ${zl(r.int(1, hi))}`).join('\n');
                return [gen(100, 999999), gen(8, 2000), '1\nguma 0.01', '2\nzloto 9999.99\nsrebro 9999.99', gen(30, 5000)];
            },
            check: (inp) => { const l = zN(inp, 1, 100); return l && l.every((w) => { const m = w.match(/^[a-z]{1,12} (\d{1,4})\.(\d\d)$/); return m && Number(m[1] + m[2]) > 0; }) ? null : 'dane'; },
            solve: (inp) => {
                const wiersz = (a, g) => { const k = zl(g); return a + '.'.repeat(30 - a.length - k.length) + k; };
                let s = 0;
                const out = wiersze(inp).slice(1).map((w) => { const [a, c] = w.split(' '), g = grosze(c); s += g; return wiersz(a, g); });
                return [...out, wiersz('SUMA', s)].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
string kwota(long long g) {
    ostringstream o;
    o << g / 100 << "." << setw(2) << setfill('0') << g % 100;
    return o.str();
}
void wiersz(string nazwa, long long g) {
    string k = kwota(g);
    cout << nazwa << string(30 - nazwa.size() - k.size(), '.') << k << "\n";
}
int main() {
    int n;
    cin >> n;
    long long suma = 0;
    for (int i = 0; i < n; i++) {
        string nazwa, cena;
        cin >> nazwa >> cena;
        cena.erase(cena.size() - 3, 1);
        long long g = stoll(cena);
        suma += g;
        wiersz(nazwa, g);
    }
    wiersz("SUMA", suma);
    return 0;
}`,
        },
        {
            id: 'ss-kompresja', krok: 6, level: 'srednie',
            title: 'Kompresja serii',
            short: 'Napis aaabccdddd skróć do a3bc2d4: każda seria takich samych liter to litera i długość serii (jedynki nie piszemy). Liczby dopisuj do ostringstream.',
            tags: ['serie liter', 'o << litera << dlugosc', 'jedynki pomijamy'],
            statement: ['Każdy wiersz wejścia to napis z małych liter.',
                'Dla każdego wiersza wypisz jego skrót: każdą serię takich samych liter stojących obok siebie zastąp literą i długością serii, ale gdy seria ma długość 1, zostaw samą literę. Na przykład aaabccdddd to a3bc2d4.',
                'ostringstream jest tu wygodny, bo dopisanie liczby to po prostu o << dlugosc — bez ręcznego zamieniania liczby na znaki (seria może mieć długość 12, czyli dwie cyfry).'],
            input_format: ['Kilka wierszy; w każdym napis z małych liter.'],
            output_format: ['Dla każdego wiersza wejścia jego skrót.'],
            constraints: ['od 1 do 100 wierszy', 'każdy napis ma od 1 do 1000 liter', 'łącznie najwyżej 25 000 liter'],
            examples: [{ input: 'aaabccdddd\nabc\nzzzzzzzzzzzz', note: 'abc nie ma serii dłuższych niż 1 — zostaje bez zmian. Dwanaście liter z to z12.' }],
            hint: R`for (int i = 0; i < s.size(); ) { int j = i; while (j < s.size() && s[j] == s[i]) j++; o << s[i]; if (j - i > 1) o << j - i; i = j; }`,
            tests: (r) => {
                const napis = (dl, maxSeria, alf) => { let s = ''; while (s.length < dl) s += r.pick([...alf]).repeat(r.int(1, maxSeria)); return s.slice(0, dl); };
                const gen = (n, a, b, maxSeria, alf) => Array.from({ length: n }, () => napis(r.int(a, b), maxSeria, alf)).join('\n');
                return [gen(25, 900, 1000, 15, 'abcdefghijklmnopqrstuvwxyz'), gen(20, 1, 30, 4, 'ab'), 'a', 'z'.repeat(1000), gen(50, 1, 200, 30, 'xyz')];
            },
            check: (inp) => { const l = wiersze(inp); return calk(l.length, 1, 100) && l.every((w) => /^[a-z]{1,1000}$/.test(w)) && inp.length <= 25100 ? null : 'dane'; },
            solve: (inp) => wiersze(inp).map((w) => w.replace(/(.)\1*/g, (m, c) => c + (m.length > 1 ? m.length : ''))).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    while (getline(cin, s)) {
        ostringstream o;
        for (int i = 0; i < (int)s.size();) {
            int j = i;
            while (j < (int)s.size() && s[j] == s[i]) j++;
            o << s[i];
            if (j - i > 1) o << j - i;
            i = j;
        }
        cout << o.str() << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-szyfr-numerow', krok: 6, level: 'srednie',
            title: 'Szyfr numerów liter',
            short: 'ala ma → 1-12-1 / 13-1 i z powrotem. Szyfrując, budujesz napis z liczb; rozszyfrowując, rozbierasz go: słowa przez >>, a numery przez getline z separatorem \'-\'.',
            tags: ['S — budowanie z liczb', 'D — getline(t, num, \'-\')', 'stoi(num)'],
            statement: ['W pierwszym wierszu jest liczba n. Każdy z kolejnych n wierszy zaczyna się literą S (szyfruj) albo D (rozszyfruj).',
                'Szyfr zamienia każdą literę na jej numer w alfabecie (a = 1, b = 2, …, z = 26). Numery liter jednego słowa łączy się myślnikami, a kolejne słowa oddziela się znakiem / otoczonym spacjami: ala ma kota to 1-12-1 / 13-1 / 11-15-20-1.',
                'Dla wiersza S tekst wypisz zaszyfrowany tekst, a dla wiersza D szyfr wypisz rozszyfrowany tekst (słowa oddzielone pojedynczymi spacjami). Przy rozszyfrowaniu czytaj słowa szyfru przez ss >> t (pomijając samotne /), a każde z nich rozbierz drugim strumieniem: getline(c, num, \'-\') i stoi(num).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy S i tekst z małych liter albo D i szyfr.'],
            output_format: ['n wierszy z wynikami.'],
            constraints: ['1 ≤ n ≤ 100', 'w każdym wierszu od 1 do 10 słów, każde ma od 1 do 12 liter'],
            examples: [{ input: '3\nS ala ma kota\nD 11-15-4 / 10-5-19-20\nS z', note: 'Numery 11, 15 i 4 to litery k, o i d, a 10, 5, 19 i 20 to j, e, s i t. Litera z ma numer 26.' }],
            hint: R`S: while (ss >> w) { if (!pierwsze) o << " / "; for (int i = 0; i < w.size(); i++) { if (i) o << "-"; o << w[i] - 'a' + 1; } }. D: while (ss >> t) { if (t == "/") continue; stringstream c(t); while (getline(c, num, '-')) o << char('a' + stoi(num) - 1); … }`,
            tests: (r) => {
                const SLW = SLOWA.filter((w) => w.length <= 12);
                const zaszyfruj = (t) => t.map((w) => [...w].map((c) => c.charCodeAt(0) - 96).join('-')).join(' / ');
                const wiersz = () => { const t = Array.from({ length: r.int(1, 10) }, () => (r() < 0.8 ? r.pick(SLW) : r.word(r.int(1, 12)))); return r() < 0.5 ? `S ${t.join(' ')}` : `D ${zaszyfruj(t)}`; };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, wiersz).join('\n');
                return [gen(100), gen(10), '2\nS abcdefghijkl mnopqrstuvwx yz\nD 26-25-24', '1\nD 1'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 100);
                const dobreS = (w) => /^S( [a-z]{1,12}){1,10}$/.test(w);
                const dobreD = (w) => { const m = w.match(/^D (.+)$/); if (!m) return false; const t = m[1].split(' / '); return calk(t.length, 1, 10) && t.every((x) => /^\d+(-\d+){0,11}$/.test(x) && x.split('-').every((d) => calk(Number(d), 1, 26) && !/^0/.test(d))); };
                return l && l.every((w) => dobreS(w) || dobreD(w)) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).slice(1).map((w) => {
                const [c, ...reszta] = w.split(' ');
                if (c === 'S') return reszta.map((x) => [...x].map((ch) => ch.charCodeAt(0) - 96).join('-')).join(' / ');
                return reszta.filter((x) => x !== '/').map((x) => x.split('-').map((d) => String.fromCharCode(96 + Number(d))).join('')).join(' ');
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    cin.ignore();
    for (int i = 0; i < n; i++) {
        string linia, cmd;
        getline(cin, linia);
        stringstream ss(linia);
        ss >> cmd;
        ostringstream o;
        bool pierwsze = true;
        string t;
        while (ss >> t) {
            if (cmd == "S") {
                if (!pierwsze) o << " / ";
                for (int k = 0; k < (int)t.size(); k++) {
                    if (k) o << "-";
                    o << t[k] - 'a' + 1;
                }
            } else {
                if (t == "/") continue;
                if (!pierwsze) o << " ";
                stringstream c(t);
                string num;
                while (getline(c, num, '-')) o << char('a' + stoi(num) - 1);
            }
            pierwsze = false;
        }
        cout << o.str() << "\n";
    }
    return 0;
}`,
        },
    ];
};
