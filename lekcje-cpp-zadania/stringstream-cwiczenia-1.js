// Stringstream — ćwiczenia w trakcie lekcji, części 1–3: pierwszy strumień (stringstream ss(linia), ss >> x, while (ss >> slowo),
// typy zmiennych, getline i strumień), wiersz po wierszu (while (getline(cin, linia)) i nowy strumień w każdym obrocie, puste wiersze,
// cin >> n i getline, wiersze różnej długości) oraz własne separatory (getline(ss, pole, ','), puste pola, zjadanie znaków przez char).
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { fx, safe, capital } = h;
    const P = require('./stringstream-pomoc');
    const { slowaZ, pola, wiersze, odstepy, losy, calk, IMIONA, SLOWA, pad2, losData, czyPoprawnaData } = P;
    const R = String.raw;
    const jedenWiersz = (inp) => !inp.includes('\n');
    const liczbyW = (s) => slowaZ(s).map(Number);
    const czyLiczbyW = (s, lo, hi) => slowaZ(s).every((t) => /^-?\d+$/.test(t) && calk(Number(t), lo, hi));
    const suma = (a) => a.reduce((x, y) => x + y, 0);
    // Słowa z małych liter (bez jednoliterowych spójników, żeby długości były ciekawsze).
    const SL = SLOWA.filter((w) => w.length >= 2);
    const zdanieSlow = (r, n) => Array.from({ length: n }, () => r.pick(SL));
    // n wierszy liczb, w każdym od a do b liczb z [lo, hi], oddzielonych 1–max spacjami.
    const tabela = (r, n, a, b, lo, hi, max = 2) => Array.from({ length: n }, () => odstepy(r, losy(r, r.int(a, b), lo, hi), max));
    // Od 1 do maxW wierszy, w każdym od a do b liczb całkowitych z [lo, hi], w sumie najwyżej maxN liczb.
    function czyTabela(inp, a, b, lo, hi, maxW, maxN) {
        const l = wiersze(inp);
        if (!calk(l.length, 1, maxW)) return false;
        let n = 0;
        for (const w of l) {
            const t = slowaZ(w);
            if (!calk(t.length, a, b) || !czyLiczbyW(w, lo, hi)) return false;
            n += t.length;
        }
        return n <= maxN;
    }

    return [
        // ================================================================ KROK 1 · pierwszy strumień
        {
            id: 'ss-suma-z-wiersza', krok: 1, level: 'latwe',
            title: 'Suma liczb z wiersza',
            short: 'W wierszu stoi kilka liczb — nie wiadomo ile. Wczytaj wiersz przez getline, zrób z niego strumień i czytaj pętlą while (ss >> x).',
            tags: ['getline(cin, linia)', 'stringstream ss(linia)', 'while (ss >> x)'],
            statement: ['W jedynym wierszu wejścia stoją liczby całkowite oddzielone spacjami — czasem jedną, czasem kilkoma. Nie wiadomo, ile jest liczb: może jedna, może tysiąc.',
                'Wypisz, ile jest liczb, a w drugim wierszu ich sumę.',
                'Ćwiczysz schemat z tej części: wczytaj cały wiersz przez getline(cin, linia), zrób z niego strumień stringstream ss(linia) i czytaj liczby pętlą while (ss >> x) — dokładnie tak, jak czytałbyś je z cin.'],
            input_format: ['Jeden wiersz: liczby całkowite oddzielone spacjami.'],
            output_format: ['W pierwszym wierszu liczba liczb.', 'W drugim wierszu ich suma.'],
            constraints: ['od 1 do 1000 liczb', '−10⁹ ≤ każda liczba ≤ 10⁹ — suma może nie zmieścić się w int'],
            examples: [{ input: '3 10 -2 7', note: 'Cztery liczby: 3 + 10 − 2 + 7 = 18.' },
                { input: '42', note: 'Jedna liczba — suma to ona sama.' },
                { input: '5   5    5', note: 'Kilka spacji między liczbami niczego nie zmienia: strumień przeskakuje wszystkie, tak jak cin.' }],
            hint: R`string linia; getline(cin, linia); stringstream ss(linia); a potem long long x, suma = 0; int ile = 0; while (ss >> x) { suma += x; ile++; }. Sumę trzymaj w long long — tysiąc liczb po miliard to bilion.`,
            tests: (r) => [odstepy(r, losy(r, 1000, -1e9, 1e9), 3), odstepy(r, losy(r, 1000, 9e8, 1e9), 1), odstepy(r, losy(r, 7, -20, 20), 4), '-1000000000',
                odstepy(r, losy(r, 300, 0, 9), 2), odstepy(r, losy(r, 2, -5, 5), 6)],
            check: (inp) => (jedenWiersz(inp) && czyLiczbyW(inp, -1e9, 1e9) && calk(slowaZ(inp).length, 1, 1000) ? null : 'dane'),
            solve: (inp) => { const t = liczbyW(inp); return `${t.length}\n${suma(t)}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    long long x, suma = 0;
    int ile = 0;
    while (ss >> x) {
        suma += x;
        ile++;
    }
    cout << ile << "\n" << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-wizytowki', krok: 1, level: 'latwe',
            title: 'Wizytówki',
            short: 'Wiersz „Ala 12 152 Ola 13 160” to trójki: imię, wiek, wzrost. Czytaj całymi trójkami: while (ss >> imie >> wiek >> wzrost).',
            tags: ['różne typy z jednego strumienia', 'while (ss >> a >> b >> c)', 'rekord'],
            statement: ['W jedynym wierszu wejścia zapisano wizytówki kilku uczniów, jedna za drugą. Każda wizytówka to trzy wartości: imię (jedno słowo), wiek w latach i wzrost w centymetrach, na przykład Ala 12 152 Ola 13 160.',
                'Dla każdej wizytówki wypisz wiersz Ala: 12 lat, 152 cm. Na końcu wypisz Najwyzszy: i imię najwyższego ucznia — przy remisie tego, którego wizytówka stoi wcześniej.',
                'Wczytaj wiersz przez getline i czytaj ze strumienia całe trójki w warunku pętli: while (ss >> imie >> wiek >> wzrost). Typ zmiennej decyduje, co strumień wczyta: do string — słowo, do int — liczbę.'],
            input_format: ['Jeden wiersz: k wizytówek, każda to imię, wiek i wzrost oddzielone spacjami.'],
            output_format: ['k wierszy postaci Imie: W lat, H cm.', 'Ostatni wiersz: Najwyzszy: Imie.'],
            constraints: ['1 ≤ k ≤ 200', 'imię to od 2 do 12 liter', '5 ≤ wiek ≤ 19', '100 ≤ wzrost ≤ 210'],
            examples: [{ input: 'Ala 12 152 Ola 13 160 Kuba 12 160', note: 'Ola i Kuba mają po 160 cm — wygrywa Ola, bo jej wizytówka stoi wcześniej.' },
                { input: 'Jan 7 121', note: 'Jedna wizytówka — Jan jest najwyższy z jednego ucznia.' }],
            hint: R`string imie; int wiek, wzrost; while (ss >> imie >> wiek >> wzrost) { cout << imie << ": " << wiek << " lat, " << wzrost << " cm\n"; … }. Rekord zapamiętuj tylko przy wzrost > najlepszy — znak > zostawia pierwszego z remisu.`,
            tests: (r) => {
                const gen = (k, hiW = 210) => Array.from({ length: k }, () => `${r.pick(IMIONA)} ${r.int(5, 19)} ${r.int(100, hiW)}`).join(' ');
                return [gen(200), gen(5), gen(50, 104), gen(1), 'Ala 5 100 Ola 19 210 Ela 12 210', gen(120)];
            },
            check: (inp) => {
                const t = slowaZ(inp);
                if (!jedenWiersz(inp) || t.length % 3 || !calk(t.length / 3, 1, 200)) return 'dane';
                for (let i = 0; i < t.length; i += 3) if (!/^[A-Za-z]{2,12}$/.test(t[i]) || !calk(Number(t[i + 1]), 5, 19) || !calk(Number(t[i + 2]), 100, 210) || !/^\d+$/.test(t[i + 1] + t[i + 2])) return 'wizytowka';
                return null;
            },
            solve: (inp) => {
                const t = slowaZ(inp), w = [];
                let best = -1, kto = '';
                for (let i = 0; i < t.length; i += 3) {
                    w.push(`${t[i]}: ${t[i + 1]} lat, ${t[i + 2]} cm`);
                    if (Number(t[i + 2]) > best) { best = Number(t[i + 2]); kto = t[i]; }
                }
                return w.join('\n') + `\nNajwyzszy: ${kto}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    string imie, najwyzszy;
    int wiek, wzrost, rekord = -1;
    while (ss >> imie >> wiek >> wzrost) {
        cout << imie << ": " << wiek << " lat, " << wzrost << " cm\n";
        if (wzrost > rekord) {
            rekord = wzrost;
            najwyzszy = imie;
        }
    }
    cout << "Najwyzszy: " << najwyzszy << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-ile-slow', krok: 1, level: 'latwe',
            title: 'Ile słów w zdaniu',
            short: 'Zdanie z wieloma spacjami między słowami. while (ss >> slowo) sam przeskakuje wszystkie spacje — policz słowa i litery.',
            tags: ['while (ss >> slowo)', 'spacje się nie liczą', 'slowo.size()'],
            statement: ['W jedynym wierszu wejścia jest zdanie złożone z małych liter i spacji. Między słowami może stać kilka spacji naraz.',
                'Wypisz, ile jest słów, a w drugim wierszu — ile jest liter we wszystkich słowach razem (spacji nie liczymy).',
                'Strumień robi tu całą pracę: ss >> slowo przeskakuje dowolnie wiele spacji i bierze następne słowo.'],
            input_format: ['Jeden wiersz: słowa z małych liter oddzielone spacjami.'],
            output_format: ['W pierwszym wierszu liczba słów.', 'W drugim wierszu łączna liczba liter.'],
            constraints: ['od 1 do 2000 słów', 'każde słowo ma od 1 do 20 liter'],
            examples: [{ input: 'ala   ma  kota', note: 'Trzy słowa mimo nadmiarowych spacji. Liter jest 3 + 2 + 4 = 9.' },
                { input: 'olimpiada', note: 'Jedno słowo z 9 literami.' }],
            hint: R`string slowo; int slow = 0, liter = 0; while (ss >> slowo) { slow++; liter += slowo.size(); }. Nie licz spacji ręcznie — dwie spacje obok siebie nie oznaczają dwóch słów.`,
            tests: (r) => [odstepy(r, zdanieSlow(r, 2000), 1), odstepy(r, zdanieSlow(r, 40), 6), odstepy(r, Array.from({ length: 300 }, () => r.word(r.int(1, 20))), 3), 'a', 'z  z   z    z',
                odstepy(r, Array.from({ length: 12 }, () => r.word(20)), 2)],
            check: (inp) => { const t = slowaZ(inp); return jedenWiersz(inp) && calk(t.length, 1, 2000) && t.every((w) => /^[a-z]{1,20}$/.test(w)) ? null : 'dane'; },
            solve: (inp) => { const t = slowaZ(inp); return `${t.length}\n${suma(t.map((w) => w.length))}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    string slowo;
    int slow = 0, liter = 0;
    while (ss >> slowo) {
        slow++;
        liter += slowo.size();
    }
    cout << slow << "\n" << liter << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-slowa-w-kolumnie', krok: 1, level: 'latwe',
            title: 'Słowa jedno pod drugim',
            short: 'Każde „słowo” zdania w osobnym wierszu: 1. Ala (3). Przecinek przyklejony do słowa jest jego częścią — tak czyta strumień.',
            tags: ['ss >> slowo', 'numerowanie', 'słowo = znaki bez spacji'],
            statement: ['W jedynym wierszu wejścia jest zdanie. Dla strumienia słowo to po prostu ciąg znaków bez spacji — więc przecinek albo kropka przyklejone do słowa są jego częścią, a myślnik otoczony spacjami to osobne słowo.',
                'Wypisz każde słowo w osobnym wierszu, w postaci numer. słowo (długość) — numeracja od 1, długość to liczba znaków słowa razem z przecinkami i kropkami.'],
            input_format: ['Jeden wiersz: słowa oddzielone spacjami (litery, cyfry i znaki interpunkcyjne).'],
            output_format: ['Dla każdego słowa jeden wiersz: k. slowo (dlugosc).'],
            constraints: ['od 1 do 500 słów', 'każde słowo ma od 1 do 25 znaków'],
            examples: [{ input: 'Ala ma kota, a kot - Ale.', note: 'kota, ma 5 znaków (z przecinkiem), a samotny myślnik - to szóste słowo o długości 1.' }],
            hint: R`int nr = 0; while (ss >> slowo) { nr++; cout << nr << ". " << slowo << " (" << slowo.size() << ")\n"; }. Nie usuwaj przecinków — zadanie każe wypisać słowa dokładnie tak, jak je widzi strumień.`,
            tests: (r) => {
                const gen = (n) => {
                    const w = [];
                    for (let i = 0; i < n; i++) {
                        const p = r();
                        if (p < 0.08) { w.push('-'); continue; }
                        let s = r.pick(SL);
                        if (r() < 0.15) s = s[0].toUpperCase() + s.slice(1);
                        if (r() < 0.25) s += r.pick([',', '.', '!', '?', ':', ';', '...']);
                        if (r() < 0.05) s = String(r.int(0, 2026));
                        w.push(s);
                    }
                    return odstepy(r, w, 2);
                };
                return [gen(500), gen(12), gen(1), '1. 2. 3!', gen(80)];
            },
            check: (inp) => { const t = slowaZ(inp); return jedenWiersz(inp) && calk(t.length, 1, 500) && t.every((w) => w.length <= 25) ? null : 'dane'; },
            solve: (inp) => slowaZ(inp).map((w, i) => `${i + 1}. ${w} (${w.length})`).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    string slowo;
    int nr = 0;
    while (ss >> slowo) {
        nr++;
        cout << nr << ". " << slowo << " (" << slowo.size() << ")\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-najdluzsze-slowo', krok: 1, level: 'latwe',
            title: 'Najdłuższe i najkrótsze słowo',
            short: 'Rozbierz zdanie strumieniem i znajdź najdłuższe i najkrótsze słowo. Przy remisie wygrywa to, które stoi wcześniej.',
            tags: ['while (ss >> slowo)', 'rekord', 'remis — pierwsze'],
            statement: ['W jedynym wierszu wejścia są słowa z małych liter oddzielone spacjami.',
                'Wypisz najdłuższe słowo i jego długość, a w drugim wierszu najkrótsze słowo i jego długość. Gdy kilka słów ma tę samą rekordową długość, wybierz to, które stoi najwcześniej.'],
            input_format: ['Jeden wiersz: słowa z małych liter oddzielone spacjami.'],
            output_format: ['Najdluzsze: slowo (dlugosc)', 'Najkrotsze: slowo (dlugosc)'],
            constraints: ['od 1 do 1000 słów', 'każde słowo ma od 1 do 30 liter'],
            examples: [{ input: 'ala ma kota i psa', note: 'Najdłuższe jest kota (4). Najkrótsze ma 1 literę — to i; ma też jest krótkie, ale ma 2 litery.' },
                { input: 'dom las kot', note: 'Wszystkie mają po 3 litery — wygrywa pierwsze, dom, w obu wierszach.' }],
            hint: R`Pierwsze słowo wczytaj przed pętlą i zrób je od razu najdłuższym i najkrótszym. Potem while (ss >> slowo) i porównania size() > rekord oraz size() < rekord — ostre znaki zostawiają wcześniejsze słowo przy remisie.`,
            tests: (r) => [odstepy(r, Array.from({ length: 1000 }, () => r.word(r.int(1, 30))), 2), 'kot', odstepy(r, zdanieSlow(r, 30), 1), 'aaa bb cc ddd e f', odstepy(r, Array.from({ length: 50 }, () => r.word(5)), 1),
                odstepy(r, Array.from({ length: 200 }, () => r.word(r.int(3, 9))), 3)],
            check: (inp) => { const t = slowaZ(inp); return jedenWiersz(inp) && calk(t.length, 1, 1000) && t.every((w) => /^[a-z]{1,30}$/.test(w)) ? null : 'dane'; },
            solve: (inp) => {
                const t = slowaZ(inp);
                let d = t[0], k = t[0];
                for (const w of t) { if (w.length > d.length) d = w; if (w.length < k.length) k = w; }
                return `Najdluzsze: ${d} (${d.length})\nNajkrotsze: ${k} (${k.length})`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    string slowo, dl, kr;
    ss >> slowo;
    dl = slowo;
    kr = slowo;
    while (ss >> slowo) {
        if (slowo.size() > dl.size()) dl = slowo;
        if (slowo.size() < kr.size()) kr = slowo;
    }
    cout << "Najdluzsze: " << dl << " (" << dl.size() << ")\n";
    cout << "Najkrotsze: " << kr << " (" << kr.size() << ")\n";
    return 0;
}`,
        },
        {
            id: 'ss-wieksze-od-k', krok: 1, level: 'latwe',
            title: 'Większe od progu',
            short: 'Pierwszy wiersz: liczby, nie wiadomo ile. Drugi wiersz: próg k. Bez strumienia nie wiesz, gdzie kończy się pierwszy wiersz.',
            tags: ['getline, potem cin >> k', 'vector z wiersza', 'granica wiersza'],
            statement: ['W pierwszym wierszu wejścia stoją liczby całkowite — nie wiadomo, ile ich jest. W drugim wierszu jest jedna liczba: próg k.',
                'Wypisz, ile liczb z pierwszego wiersza jest większych od k, a w drugim wierszu te liczby w kolejności z wejścia. Jeśli żadna nie jest większa, w drugim wierszu wypisz BRAK.',
                'Gdybyś czytał wszystko przez cin >> x, nie wiedziałbyś, która liczba jest już progiem — enter na końcu wiersza dla cin to zwykły biały znak. Dlatego pierwszy wiersz weź getline-em i rozbierz strumieniem, a k wczytaj zwyczajnie przez cin >> k.'],
            input_format: ['W pierwszym wierszu liczby całkowite oddzielone spacjami.', 'W drugim wierszu liczba k.'],
            output_format: ['W pierwszym wierszu liczba liczb większych od k.', 'W drugim wierszu te liczby oddzielone spacjami albo BRAK.'],
            constraints: ['w pierwszym wierszu od 1 do 1000 liczb', '−10⁶ ≤ każda liczba, k ≤ 10⁶'],
            examples: [{ input: '5 12 7 30 12\n10', note: 'Od 10 większe są 12, 30 i 12 — trzy liczby, w kolejności z wejścia.' },
                { input: '1 2 3\n3', note: 'Żadna liczba nie jest większa od 3 (trójka jest równa, a nie większa).' }],
            hint: R`getline(cin, linia); stringstream ss(linia); vector<int> v; while (ss >> x) v.push_back(x); a dopiero potem cin >> k;. Strumień kończy się razem z wierszem, więc pętla nie zje progu.`,
            tests: (r) => {
                const gen = (n, lo, hi, k) => `${odstepy(r, losy(r, n, lo, hi), 2)}\n${k}`;
                return [gen(1000, -1e6, 1e6, r.int(-1000, 1000)), gen(1, 5, 5, 4), gen(1, 5, 5, 5), gen(30, 1, 100, 100), gen(30, 1, 100, 0), gen(500, -1e6, 1e6, 999990), gen(10, -5, 5, -6)];
            },
            check: (inp) => { const l = wiersze(inp); return l.length === 2 && czyLiczbyW(l[0], -1e6, 1e6) && calk(slowaZ(l[0]).length, 1, 1000) && /^-?\d+$/.test(l[1].trim()) && calk(Number(l[1]), -1e6, 1e6) ? null : 'dane'; },
            solve: (inp) => {
                const l = wiersze(inp), k = Number(l[1]);
                const w = liczbyW(l[0]).filter((x) => x > k);
                return `${w.length}\n${w.length ? w.join(' ') : 'BRAK'}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    vector<int> v;
    int x;
    while (ss >> x) v.push_back(x);
    int k;
    cin >> k;
    vector<int> wieksze;
    for (int y : v) {
        if (y > k) wieksze.push_back(y);
    }
    cout << wieksze.size() << "\n";
    if (wieksze.empty()) cout << "BRAK";
    for (int y : wieksze) cout << y << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-dwie-druzyny', krok: 1, level: 'latwe',
            title: 'Dwie drużyny',
            short: 'Wiersz z punktami drużyny A i wiersz z punktami drużyny B — różnie wielu zawodników. Dwa wiersze, dwa strumienie, dwie sumy.',
            tags: ['dwa wiersze, dwa strumienie', 'getline dwa razy', 'porównanie sum'],
            statement: ['Pierwszy wiersz wejścia to punkty zawodników drużyny A, drugi — drużyny B. Drużyny mogą mieć różną liczbę zawodników.',
                'Wypisz Druzyna A: suma pkt i Druzyna B: suma pkt, a w trzecim wierszu Wygrywa A, Wygrywa B albo Remis.',
                'Wczytaj oba wiersze getline-em i zrób z każdego osobny strumień — na przykład stringstream a(wierszA), b(wierszB);.'],
            input_format: ['Pierwszy wiersz: punkty zawodników drużyny A.', 'Drugi wiersz: punkty zawodników drużyny B.'],
            output_format: ['Druzyna A: S pkt', 'Druzyna B: S pkt', 'Wygrywa A / Wygrywa B / Remis'],
            constraints: ['w każdej drużynie od 1 do 500 zawodników', '0 ≤ punkty jednego zawodnika ≤ 1000'],
            examples: [{ input: '10 7 20\n5 5 5 5 5 5 5 5', note: 'A ma 37 punktów od trzech zawodników, B — 40 od ośmiu. Wygrywa B.' },
                { input: '12\n4 8', note: 'Po 12 punktów — remis.' }],
            hint: R`getline(cin, wa); getline(cin, wb); stringstream a(wa), b(wb); int x, sa = 0, sb = 0; while (a >> x) sa += x; while (b >> x) sb += x;. Każdy strumień ma swoją taśmę — czytanie z a nie rusza b.`,
            tests: (r) => {
                const gen = (na, nb) => `${odstepy(r, losy(r, na, 0, 1000), 2)}\n${odstepy(r, losy(r, nb, 0, 1000), 2)}`;
                return [gen(500, 500), gen(1, 500), gen(500, 1), '0\n0', '1000 1000\n500 500 1000', '0 0 1\n1', gen(7, 9), gen(30, 28)];
            },
            check: (inp) => { const l = wiersze(inp); return l.length === 2 && l.every((x) => czyLiczbyW(x, 0, 1000) && calk(slowaZ(x).length, 1, 500)) ? null : 'dane'; },
            solve: (inp) => {
                const l = wiersze(inp);
                const sa = suma(liczbyW(l[0])), sb = suma(liczbyW(l[1]));
                return `Druzyna A: ${sa} pkt\nDruzyna B: ${sb} pkt\n${sa > sb ? 'Wygrywa A' : sb > sa ? 'Wygrywa B' : 'Remis'}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string wa, wb;
    getline(cin, wa);
    getline(cin, wb);
    stringstream a(wa), b(wb);
    int x, sa = 0, sb = 0;
    while (a >> x) sa += x;
    while (b >> x) sb += x;
    cout << "Druzyna A: " << sa << " pkt\n";
    cout << "Druzyna B: " << sb << " pkt\n";
    if (sa > sb) cout << "Wygrywa A\n";
    else if (sb > sa) cout << "Wygrywa B\n";
    else cout << "Remis\n";
    return 0;
}`,
        },
        {
            id: 'ss-srednia-z-wiersza', krok: 1, level: 'srednie',
            title: 'Średnia, najmniejsza i największa',
            short: 'Jeden wiersz liczb. Najmniejsza i największa w jednym przejściu strumienia, a średnia z dwoma miejscami po kropce.',
            tags: ['pierwsza liczba przed pętlą', 'min i max', 'fixed << setprecision(2)'],
            statement: ['W jedynym wierszu wejścia stoją liczby całkowite — nie wiadomo ile.',
                'Wypisz najmniejszą i największą z nich (oddzielone spacją), a w drugim wierszu ich średnią z dokładnie dwoma cyframi po kropce.',
                'Wszystko policzysz w jednym przejściu po strumieniu: pierwszą liczbę wczytaj przed pętlą (to od razu minimum i maksimum), a w pętli while (ss >> x) aktualizuj rekordy, sumę i licznik.'],
            input_format: ['Jeden wiersz: liczby całkowite oddzielone spacjami.'],
            output_format: ['W pierwszym wierszu najmniejsza i największa liczba.', 'W drugim wierszu średnia z dwoma cyframi po kropce.'],
            constraints: ['od 1 do 1000 liczb', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '4 -2 9 1', note: 'Najmniejsza −2, największa 9, średnia 12 / 4 = 3.00.' },
                { input: '1 2', note: 'Średnia to 1.5 — z dwoma miejscami po kropce: 1.50.' }],
            hint: R`ss >> x; int mn = x, mx = x; long long s = x; int ile = 1; while (ss >> x) { … } a na końcu cout << fixed << setprecision(2) << (double)s / ile;. Bez (double) dzielenie byłoby całkowite.`,
            tests: (r) => {
                const out = [];
                const gen = (n, lo, hi) => {
                    for (;;) { const t = losy(r, n, lo, hi); if (safe(suma(t) / n, 2)) return odstepy(r, t, 2); }
                };
                out.push(gen(1000, -1e6, 1e6), gen(3, -10, 10), gen(7, 0, 100), '-1000000', gen(999, 999990, 1e6), gen(13, -50, -1), '5 5 5 5');
                return out;
            },
            check: (inp) => { const t = liczbyW(inp); return jedenWiersz(inp) && czyLiczbyW(inp, -1e6, 1e6) && calk(t.length, 1, 1000) && safe(suma(t) / t.length, 2) ? null : 'dane'; },
            solve: (inp) => { const t = liczbyW(inp); return `${Math.min(...t)} ${Math.max(...t)}\n${fx(suma(t) / t.length, 2)}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    int x;
    ss >> x;
    int mn = x, mx = x, ile = 1;
    long long s = x;
    while (ss >> x) {
        mn = min(mn, x);
        mx = max(mx, x);
        s += x;
        ile++;
    }
    cout << mn << " " << mx << "\n";
    cout << fixed << setprecision(2) << (double)s / ile << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 2 · wiersz po wierszu
        {
            id: 'ss-minimum-w-wierszach', krok: 2, level: 'latwe',
            title: 'Najmniejsza w każdym wierszu',
            short: 'Wierszy jest kilka, a w każdym inna liczba liczb. Pętla while (getline(cin, linia)), w środku nowy strumień — z każdego wiersza wypisz najmniejszą.',
            tags: ['while (getline(cin, linia))', 'nowy strumień w każdym obrocie', 'min w wierszu'],
            statement: ['Wejście ma kilka wierszy — nie wiadomo ile. W każdym wierszu stoi co najmniej jedna liczba całkowita, a w różnych wierszach może być różnie wiele liczb.',
                'Dla każdego wiersza wypisz najmniejszą liczbę z tego wiersza — tyle wierszy wyniku, ile wierszy wejścia.',
                'To schemat z tej części: zewnętrzna pętla while (getline(cin, linia)) bierze kolejne wiersze aż do końca wejścia, a w jej środku tworzysz świeży stringstream ss(linia) i czytasz z niego liczby. Strumień zrobiony w środku pętli w każdym obrocie jest nowy — nie trzeba go czyścić.'],
            input_format: ['Kilka wierszy; w każdym liczby całkowite oddzielone spacjami.'],
            output_format: ['Dla każdego wiersza wejścia jedna liczba — najmniejsza z tego wiersza.'],
            constraints: ['od 1 do 1000 wierszy', 'w każdym wierszu od 1 do 100 liczb, w sumie najwyżej 10 000 liczb', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '5 3 8\n10\n-1 -7 2 0', note: 'Trzy wiersze: najmniejsze to 3, 10 i −7.' }],
            hint: R`while (getline(cin, linia)) { stringstream ss(linia); int x; ss >> x; int mn = x; while (ss >> x) mn = min(mn, x); cout << mn << "\n"; }. Pierwszą liczbę wiersza wczytaj przed wewnętrzną pętlą — to startowe minimum.`,
            tests: (r) => [tabela(r, 1000, 1, 10, -1e9, 1e9).join('\n'), tabela(r, 100, 100, 100, 0, 99).join('\n'), tabela(r, 1, 1, 1, -1e9, -1e9).join('\n'),
                tabela(r, 20, 1, 3, -5, 5, 4).join('\n'), tabela(r, 300, 1, 30, 1e9 - 50, 1e9).join('\n')],
            check: (inp) => (czyTabela(inp, 1, 100, -1e9, 1e9, 1000, 10000) ? null : 'dane'),
            solve: (inp) => wiersze(inp).map((w) => Math.min(...liczbyW(w))).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int x;
        ss >> x;
        int mn = x;
        while (ss >> x) mn = min(mn, x);
        cout << mn << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-ile-w-kazdym-wierszu', krok: 2, level: 'latwe',
            title: 'Ile liczb w każdym wierszu',
            short: 'Wiersze różnej długości, a niektóre puste albo z samymi spacjami. Strumień z pustego wiersza po prostu nic nie da — licznik zostaje 0.',
            tags: ['while (getline(cin, linia))', 'pusty wiersz = 0 liczb', 'licznik w wierszu'],
            statement: ['Wejście ma kilka wierszy z liczbami całkowitymi. Niektóre wiersze w środku są puste albo zawierają same spacje.',
                'Dla każdego wiersza wypisz, ile jest w nim liczb (dla pustego wiersza — 0), a na końcu wiersz Razem: i łączną liczbę liczb.',
                'Niczego nie trzeba sprawdzać osobno: pętla while (ss >> x) na strumieniu z pustego wiersza nie wykona ani jednego obrotu, więc licznik zostanie zerem.'],
            input_format: ['Kilka wierszy; w każdym zero lub więcej liczb całkowitych oddzielonych spacjami. Pierwszy i ostatni wiersz nie są puste.'],
            output_format: ['Dla każdego wiersza wejścia liczba liczb w tym wierszu.', 'Na końcu wiersz Razem: N.'],
            constraints: ['od 1 do 1000 wierszy', 'w każdym wierszu od 0 do 100 liczb, w sumie najwyżej 10 000', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '1 2 3\n\n7\n   \n-5 5', note: 'Drugi wiersz jest pusty, a czwarty ma same spacje — oba dają 0. Razem 3 + 0 + 1 + 0 + 2 = 6 liczb.' }],
            hint: R`while (getline(cin, linia)) { stringstream ss(linia); int x, ile = 0; while (ss >> x) ile++; cout << ile << "\n"; razem += ile; }. Gdybyś czytał przez cin >> x, puste wiersze w ogóle byś nie zauważył — cin przeskakuje entery.`,
            tests: (r) => {
                const gen = (n, p, a, b) => tabela(r, n, a, b, -1e6, 1e6).map((w, i) => (i && i < n - 1 && r() < p ? (r() < 0.5 ? '' : ' '.repeat(r.int(1, 5))) : w)).join('\n');
                return [gen(1000, 0.2, 1, 9), gen(30, 0.5, 1, 3), gen(3, 1, 1, 100), '5', gen(100, 0.1, 50, 100)];
            },
            check: (inp) => (czyTabela(inp, 0, 100, -1e6, 1e6, 1000, 10000) ? null : 'dane'),
            solve: (inp) => {
                const t = wiersze(inp).map((w) => slowaZ(w).length);
                return `${t.join('\n')}\nRazem: ${suma(t)}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    int razem = 0;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int x, ile = 0;
        while (ss >> x) ile++;
        cout << ile << "\n";
        razem += ile;
    }
    cout << "Razem: " << razem << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-najwieksza-suma-wiersza', krok: 2, level: 'latwe',
            title: 'Wiersz z największą sumą',
            short: 'Policz sumę każdego wiersza i zapamiętaj numer wiersza z rekordem. Numer wiersza to po prostu licznik obrotów pętli z getline.',
            tags: ['licznik wierszy', 'suma w wierszu', 'rekord z numerem'],
            statement: ['Wejście ma kilka wierszy, w każdym co najmniej jedna liczba całkowita.',
                'Wypisz numer wiersza (licząc od 1), w którym suma liczb jest największa, i tę sumę — w postaci Wiersz 3: 120. Przy remisie wygrywa wcześniejszy wiersz.'],
            input_format: ['Kilka wierszy; w każdym liczby całkowite oddzielone spacjami.'],
            output_format: ['Jeden wiersz: Wiersz k: S.'],
            constraints: ['od 1 do 1000 wierszy', 'w każdym wierszu od 1 do 100 liczb, w sumie najwyżej 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹ — suma wiersza może nie zmieścić się w int'],
            examples: [{ input: '10 20\n5 5 5 5 5 5 5 5\n-3 100', note: 'Sumy to 30, 40 i 97 — wygrywa wiersz 3.' },
                { input: '-5\n-2 -1\n-3', note: 'Wszystkie sumy są ujemne: −5, −3 i −3. Największa to −3 — po raz pierwszy w wierszu 2.' }],
            hint: R`long long rekord = LLONG_MIN; int nr = 0, najlepszy = 0; while (getline(cin, linia)) { nr++; … if (suma > rekord) { rekord = suma; najlepszy = nr; } }. Rekord zacznij od LLONG_MIN, a nie od 0 — sumy bywają ujemne.`,
            tests: (r) => [tabela(r, 1000, 1, 10, -1e9, 1e9).join('\n'), tabela(r, 100, 50, 60, 9e8, 1e9).join('\n'), tabela(r, 50, 1, 5, -1e9, -1).join('\n'),
                '7\n3 4\n1 1 1 1 1 1 1\n7', tabela(r, 1, 1, 100, -1e9, 1e9).join('\n'), tabela(r, 200, 1, 4, -3, 3).join('\n')],
            check: (inp) => (czyTabela(inp, 1, 100, -1e9, 1e9, 1000, 10000) ? null : 'dane'),
            solve: (inp) => {
                let best = null, nr = 0;
                wiersze(inp).forEach((w, i) => { const s = suma(liczbyW(w)); if (best === null || s > best) { best = s; nr = i + 1; } });
                return `Wiersz ${nr}: ${best}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    long long rekord = LLONG_MIN;
    int nr = 0, najlepszy = 0;
    while (getline(cin, linia)) {
        nr++;
        stringstream ss(linia);
        long long x, suma = 0;
        while (ss >> x) suma += x;
        if (suma > rekord) {
            rekord = suma;
            najlepszy = nr;
        }
    }
    cout << "Wiersz " << najlepszy << ": " << rekord << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-oceny-uczniow', krok: 2, level: 'srednie',
            title: 'Średnie uczniów',
            short: 'Najpierw liczba uczniów, potem wiersz na ucznia: imię i oceny, u każdego inna ich liczba. Uważaj na cin >> n i getline!',
            tags: ['cin >> n, potem getline', 'cin.ignore()', 'imię i liczby z jednego wiersza'],
            statement: ['W pierwszym wierszu wejścia jest liczba uczniów n. W każdym z kolejnych n wierszy stoi imię ucznia i jego oceny — u każdego ucznia może być inna liczba ocen.',
                'Dla każdego ucznia wypisz Imie: srednia, gdzie średnia ma dokładnie dwie cyfry po kropce. Na końcu wypisz Najlepszy: i imię ucznia z najwyższą średnią (przy remisie — wcześniejszego).',
                'Pułapka z tej części: po cin >> n w wejściu zostaje enter kończący pierwszy wiersz, więc pierwszy getline zwróciłby pusty napis. Zjedz ten enter przez cin.ignore() albo czytaj wiersze przez getline(cin >> ws, linia).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy imię i oceny oddzielone spacjami.'],
            output_format: ['n wierszy postaci Imie: S.SS.', 'Ostatni wiersz: Najlepszy: Imie.'],
            constraints: ['1 ≤ n ≤ 500', 'każdy uczeń ma od 1 do 20 ocen', 'oceny to liczby całkowite od 1 do 6', 'imię to od 2 do 12 liter'],
            examples: [{ input: '3\nAla 5 4 6\nOla 3 3\nKuba 6 5 4 5', note: 'Ala: 15 / 3 = 5.00, Ola: 3.00, Kuba: 20 / 4 = 5.00. Ala i Kuba mają po 5.00 — wygrywa Ala, bo jest wcześniej.' }],
            hint: R`cin >> n; cin.ignore(); a potem n razy: getline(cin, linia); stringstream ss(linia); ss >> imie; int o, suma = 0, ile = 0; while (ss >> o) { suma += o; ile++; } double sr = (double)suma / ile;`,
            tests: (r) => {
                const uczen = (a, b) => { for (;;) { const o = losy(r, r.int(a, b), 1, 6); if (safe(suma(o) / o.length, 2)) return `${r.pick(IMIONA)} ${odstepy(r, o, 1)}`; } };
                const gen = (n, a, b) => `${n}\n` + Array.from({ length: n }, () => uczen(a, b)).join('\n');
                return [gen(500, 1, 20), gen(5, 1, 3), gen(1, 20, 20), '2\nJan 6\nIga 6 6 6', '3\nOla 1\nEla 2 1\nAla 1 1 1', gen(60, 4, 8)];
            },
            check: (inp) => {
                const l = wiersze(inp), n = Number(l[0]);
                if (!/^\d+$/.test(l[0]) || !calk(n, 1, 500) || l.length !== n + 1) return 'dane';
                for (const w of l.slice(1)) {
                    const t = slowaZ(w), o = t.slice(1);
                    if (!/^[A-Za-z]{2,12}$/.test(t[0]) || !calk(o.length, 1, 20) || !o.every((x) => /^[1-6]$/.test(x))) return 'uczen';
                    if (!safe(suma(o.map(Number)) / o.length, 2)) return 'srednia';
                }
                return null;
            },
            solve: (inp) => {
                const out = [];
                let best = -1, kto = '';
                for (const w of wiersze(inp).slice(1)) {
                    const t = slowaZ(w), o = t.slice(1).map(Number), sr = suma(o) / o.length;
                    out.push(`${t[0]}: ${fx(sr, 2)}`);
                    if (sr > best) { best = sr; kto = t[0]; }
                }
                return out.join('\n') + `\nNajlepszy: ${kto}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    cin.ignore();
    string najlepszy;
    double rekord = -1;
    cout << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        string imie;
        ss >> imie;
        int o, suma = 0, ile = 0;
        while (ss >> o) {
            suma += o;
            ile++;
        }
        double sr = (double)suma / ile;
        cout << imie << ": " << sr << "\n";
        if (sr > rekord) {
            rekord = sr;
            najlepszy = imie;
        }
    }
    cout << "Najlepszy: " << najlepszy << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-rosnace-wiersze', krok: 2, level: 'latwe',
            title: 'Rosnące wiersze',
            short: 'Dla każdego wiersza sprawdź, czy liczby rosną — każda większa od poprzedniej. Poprzednią liczbę trzymaj w zmiennej obok strumienia.',
            tags: ['poprzednia liczba', 'TAK / NIE dla wiersza', 'flaga w pętli'],
            statement: ['Wejście ma kilka wierszy, w każdym co najmniej jedna liczba całkowita.',
                'Dla każdego wiersza wypisz TAK, jeśli liczby w nim ściśle rosną (każda jest większa od poprzedniej), albo NIE w przeciwnym razie. Wiersz z jedną liczbą rośnie.',
                'Na końcu wypisz Rosnacych: k — ile wierszy rosło.'],
            input_format: ['Kilka wierszy; w każdym liczby całkowite oddzielone spacjami.'],
            output_format: ['Dla każdego wiersza wejścia TAK albo NIE.', 'Ostatni wiersz: Rosnacych: k.'],
            constraints: ['od 1 do 1000 wierszy', 'w każdym wierszu od 1 do 100 liczb, w sumie najwyżej 10 000', '−10⁹ ≤ każda liczba ≤ 10⁹'],
            examples: [{ input: '1 2 5 9\n3 3 4\n7\n10 8', note: 'Drugi wiersz nie rośnie ściśle (3 i 3), a czwarty maleje. Rosną wiersze 1 i 3.' }],
            hint: R`ss >> poprz; bool rosnie = true; while (ss >> x) { if (x <= poprz) rosnie = false; poprz = x; } cout << (rosnie ? "TAK" : "NIE") << "\n";`,
            tests: (r) => {
                const wiersz = (k, lo, hi) => {
                    const p = r();
                    if (p < 0.35) return losy(r, k, lo, hi);
                    const s = new Set();
                    while (s.size < k) s.add(r.int(lo, hi));
                    const t = [...s].sort((a, b) => a - b);
                    if (p < 0.6 && k > 1) { const i = r.int(1, k - 1); t[i] = t[i - 1]; }
                    return t;
                };
                const gen = (n, a, b, lo, hi) => Array.from({ length: n }, () => odstepy(r, wiersz(r.int(a, b), lo, hi), 2)).join('\n');
                return [gen(1000, 1, 10, -1e9, 1e9), gen(100, 90, 100, -1000, 1000), gen(40, 1, 4, 0, 9), '5', '1 1', '-3 -2 -1 0', gen(300, 2, 30, -1e9, 1e9)];
            },
            check: (inp) => (czyTabela(inp, 1, 100, -1e9, 1e9, 1000, 10000) ? null : 'dane'),
            solve: (inp) => {
                const t = wiersze(inp).map((w) => liczbyW(w).every((x, i, a) => i === 0 || x > a[i - 1]));
                return t.map((b) => (b ? 'TAK' : 'NIE')).join('\n') + `\nRosnacych: ${t.filter(Boolean).length}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    int rosnacych = 0;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int poprz, x;
        ss >> poprz;
        bool rosnie = true;
        while (ss >> x) {
            if (x <= poprz) rosnie = false;
            poprz = x;
        }
        if (rosnie) {
            cout << "TAK\n";
            rosnacych++;
        } else {
            cout << "NIE\n";
        }
    }
    cout << "Rosnacych: " << rosnacych << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-sumy-kolumn', krok: 2, level: 'srednie',
            title: 'Sumy kolumn w poszarpanej tabeli',
            short: 'Wiersze mają różne długości. Liczba z miejsca j trafia do sumy kolumny j — vector sum rośnie, gdy trafi się dłuższy wiersz.',
            tags: ['numer liczby w wierszu', 'vector rośnie w miarę potrzeby', 'wiersze różnej długości'],
            statement: ['Wejście to tabela liczb całkowitych, ale „poszarpana”: każdy wiersz może mieć inną liczbę liczb. Kolumna j to j-te liczby kolejnych wierszy — krótsze wiersze po prostu nie mają nic w dalszych kolumnach.',
                'Wypisz w jednym wierszu sumy kolumn, od pierwszej do ostatniej (kolumn jest tyle, ile liczb ma najdłuższy wiersz).'],
            input_format: ['Kilka wierszy; w każdym co najmniej jedna liczba całkowita.'],
            output_format: ['Jeden wiersz: sumy kolejnych kolumn oddzielone spacjami.'],
            constraints: ['od 1 do 1000 wierszy', 'w każdym wierszu od 1 do 100 liczb, w sumie najwyżej 10 000', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '1 2 3\n10 20\n100 200 300 400', note: 'Kolumna 1: 1 + 10 + 100 = 111, kolumna 2: 222, kolumna 3: 3 + 300 = 303, a w kolumnie 4 jest tylko 400.' }],
            hint: R`vector<long long> suma; w każdym wierszu: int j = 0; while (ss >> x) { if (j == (int)suma.size()) suma.push_back(0); suma[j] += x; j++; }. Numer kolumny j zaczyna się od 0 w każdym wierszu na nowo.`,
            tests: (r) => [tabela(r, 1000, 1, 10, -1e6, 1e6).join('\n'), tabela(r, 100, 1, 100, 0, 1000).join('\n'), tabela(r, 1, 1, 100, -1e6, 1e6).join('\n'),
                tabela(r, 50, 1, 1, -100, 100).join('\n'), '1\n1 1\n1 1 1\n1 1 1 1', tabela(r, 1000, 9, 10, 999000, 1e6).join('\n')],
            check: (inp) => (czyTabela(inp, 1, 100, -1e6, 1e6, 1000, 10000) ? null : 'dane'),
            solve: (inp) => {
                const s = [];
                for (const w of wiersze(inp)) liczbyW(w).forEach((x, j) => { s[j] = (s[j] || 0) + x; });
                return s.join(' ');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    vector<long long> suma;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        long long x;
        int j = 0;
        while (ss >> x) {
            if (j == (int)suma.size()) suma.push_back(0);
            suma[j] += x;
            j++;
        }
    }
    for (long long s : suma) cout << s << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-transpozycja', krok: 2, level: 'srednie',
            title: 'Tabela obrócona',
            short: 'Wczytaj prostokątną tabelę, nie znając jej wymiarów — liczbę kolumn powie pierwszy wiersz, liczbę wierszy koniec wejścia. Wypisz ją obróconą.',
            tags: ['vector<vector<int>>', 'wymiary z danych', 'kolumny stają się wierszami'],
            statement: ['Wejście to prostokątna tabela liczb całkowitych: każdy wiersz ma tyle samo liczb. Nie podano ani liczby wierszy, ani liczby kolumn — trzeba je odczytać z samych danych.',
                'Wypisz tabelę obróconą (transponowaną): pierwszy wiersz wyniku to pierwsza kolumna wejścia, drugi wiersz — druga kolumna i tak dalej.'],
            input_format: ['n wierszy po m liczb całkowitych oddzielonych spacjami.'],
            output_format: ['m wierszy po n liczb — kolejne kolumny tabeli z wejścia.'],
            constraints: ['n, m ≥ 1 oraz n · m ≤ 4000', '−1000 ≤ każda liczba ≤ 1000'],
            examples: [{ input: '1 2 3\n4 5 6', note: 'Dwa wiersze po trzy liczby zamieniają się w trzy wiersze po dwie liczby.' },
                { input: '7 8 9', note: 'Jeden wiersz staje się kolumną.' }],
            hint: R`vector<vector<int>> t; while (getline(cin, linia)) { stringstream ss(linia); vector<int> w; while (ss >> x) w.push_back(x); t.push_back(w); } a potem for (int j = 0; j < t[0].size(); j++) { for (int i = 0; i < t.size(); i++) cout << t[i][j] << " "; cout << "\n"; }`,
            tests: (r) => [[40, 100], [100, 40], [1, 1], [1, 60], [60, 1], [63, 63], [7, 3], [2, 2000]].map(([n, m]) => tabela(r, n, m, m, -1000, 1000).join('\n')),
            check: (inp) => {
                const l = wiersze(inp), m = slowaZ(l[0]).length;
                return czyTabela(inp, m, m, -1000, 1000, 4000, 4000) ? null : 'dane';
            },
            solve: (inp) => {
                const t = wiersze(inp).map(liczbyW);
                return t[0].map((_, j) => t.map((w) => w[j]).join(' ')).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<vector<int>> t;
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        vector<int> w;
        int x;
        while (ss >> x) w.push_back(x);
        t.push_back(w);
    }
    int n = t.size(), m = t[0].size();
    for (int j = 0; j < m; j++) {
        for (int i = 0; i < n; i++) cout << t[i][j] << " ";
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-slowa-we-wszystkich', krok: 2, level: 'srednie',
            title: 'Słowa obecne w każdym wierszu',
            short: 'Kilka wierszy słów. Które słowa stoją w każdym wierszu? Zbiór słów z każdego wiersza i ich część wspólna.',
            tags: ['set<string> z wiersza', 'część wspólna', 'BRAK'],
            statement: ['Wejście ma kilka wierszy, w każdym są słowa z małych liter oddzielone spacjami (w jednym wierszu słowa mogą się powtarzać).',
                'Wypisz w porządku alfabetycznym, oddzielone spacjami, te słowa, które występują w każdym wierszu — każde tylko raz. Jeśli takich słów nie ma, wypisz BRAK.'],
            input_format: ['Kilka wierszy; w każdym co najmniej jedno słowo z małych liter.'],
            output_format: ['Jeden wiersz: wspólne słowa w porządku alfabetycznym albo BRAK.'],
            constraints: ['od 1 do 500 wierszy', 'w każdym wierszu od 1 do 50 słów', 'każde słowo ma od 1 do 10 liter'],
            examples: [{ input: 'ala ma kota i psa\nkota ma ala\nma kota kot ala ala', note: 'We wszystkich trzech wierszach są ala, kota i ma — alfabetycznie: ala kota ma.' },
                { input: 'dom las\nlas rzeka\nrzeka dom', note: 'Żadne słowo nie stoi we wszystkich wierszach.' }],
            hint: R`Dla każdego wiersza zbuduj set<string> jego słów. Na start wspólne = słowa pierwszego wiersza, a potem dla każdego kolejnego wiersza zostaw we wspólnych tylko te słowa, które są w jego zbiorze (count).`,
            tests: (r) => {
                const SLW = SL.filter((w) => w.length <= 10);
                const gen = (n, nSlow, nWsp, maxExtra) => {
                    const pula = r.shuffle(SLW).slice(0, nSlow), wsp = pula.slice(0, nWsp);
                    return Array.from({ length: n }, () => odstepy(r, r.shuffle([...wsp, ...Array.from({ length: r.int(nWsp ? 0 : 1, maxExtra) }, () => r.pick(pula))]), 2)).join('\n');
                };
                return [gen(500, 30, 4, 40), gen(500, 12, 0, 45), gen(1, 10, 3, 6), gen(10, 6, 2, 8), gen(100, 20, 1, 30), gen(3, 4, 0, 3), gen(50, 50, 9, 40)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 500) && l.every((w) => { const t = slowaZ(w); return calk(t.length, 1, 50) && t.every((x) => /^[a-z]{1,10}$/.test(x)); }) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp);
                let wsp = new Set(slowaZ(l[0]));
                for (const w of l.slice(1)) { const s = new Set(slowaZ(w)); wsp = new Set([...wsp].filter((x) => s.has(x))); }
                const t = [...wsp].sort();
                return t.length ? t.join(' ') : 'BRAK';
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    set<string> wspolne;
    bool pierwszy = true;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        set<string> teraz;
        string s;
        while (ss >> s) teraz.insert(s);
        if (pierwszy) {
            wspolne = teraz;
            pierwszy = false;
            continue;
        }
        set<string> nowe;
        for (string w : wspolne) {
            if (teraz.count(w)) nowe.insert(w);
        }
        wspolne = nowe;
    }
    if (wspolne.empty()) cout << "BRAK";
    for (string w : wspolne) cout << w << " ";
    cout << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 3 · separatory
        {
            id: 'ss-pola-w-nawiasach', krok: 3, level: 'latwe',
            title: 'Pola w nawiasach',
            short: 'Pola oddzielone przecinkami: getline(ss, pole, \',\') wydziela je po kolei — także puste i takie ze spacjami. Wypisz je w nawiasach.',
            tags: ["getline(ss, pole, ',')", 'puste pole', 'spacje należą do pola'],
            statement: ['W jedynym wierszu wejścia są pola oddzielone przecinkami, na przykład Ala,,ma kota, 7. Pole może być puste (dwa przecinki obok siebie) albo zawierać spacje — wtedy spacje są częścią pola.',
                'Wypisz liczbę pól, dwukropek, a potem każde pole w nawiasach kwadratowych, oddzielone spacjami — dla przykładu wyżej: 4: [Ala] [] [ma kota] [ 7].',
                'Użyj getline z trzecim argumentem: while (getline(ss, pole, \',\')). Taki getline czyta aż do przecinka i niczego nie przeskakuje — oddaje pole dokładnie takie, jakie jest, razem ze spacjami.'],
            input_format: ['Jeden wiersz: pola oddzielone przecinkami. Wiersz nie kończy się przecinkiem.'],
            output_format: ['Jeden wiersz: k: [pole1] [pole2] … [polek].'],
            constraints: ['od 1 do 300 pól', 'pole ma od 0 do 15 znaków: litery, cyfry i spacje'],
            examples: [{ input: 'Ala,,ma kota, 7', note: 'Cztery pola: drugie jest puste, a czwarte zaczyna się spacją — getline jej nie zjada.' },
                { input: 'jeden', note: 'Bez przecinka cały wiersz to jedno pole.' }],
            hint: R`stringstream ss(linia); string pole; vector<string> p; while (getline(ss, pole, ',')) p.push_back(pole); cout << p.size() << ":"; for (string x : p) cout << " [" << x << "]";`,
            tests: (r) => {
                const pole = () => {
                    const p = r();
                    if (p < 0.2) return '';
                    if (p < 0.35) return ' ' + r.word(r.int(1, 6));
                    if (p < 0.5) return r.word(r.int(1, 5)) + ' '.repeat(r.int(1, 2)) + r.word(r.int(1, 5));
                    if (p < 0.6) return String(r.int(0, 999));
                    if (p < 0.7) return capital(r.word(r.int(2, 8)));
                    return r.word(r.int(1, 10));
                };
                const gen = (k) => { const t = Array.from({ length: k }, pole); if (t[k - 1] === '') t[k - 1] = 'koniec'; return t.join(','); };
                return [gen(300), gen(8), gen(1), ',,a', ',x,,y', gen(40), 'A B C,D E F'];
            },
            check: (inp) => {
                if (inp.includes('\n') || inp.endsWith(',')) return 'dane';
                const p = inp.split(',');
                return calk(p.length, 1, 300) && p.every((x) => /^[A-Za-z0-9 ]{0,15}$/.test(x)) ? null : 'dane';
            },
            solve: (inp) => { const p = pola(inp, ','); return `${p.length}:` + p.map((x) => ` [${x}]`).join(''); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    string pole;
    vector<string> p;
    while (getline(ss, pole, ',')) p.push_back(pole);
    cout << p.size() << ":";
    for (string x : p) cout << " [" << x << "]";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-suma-po-przecinkach', krok: 3, level: 'latwe',
            title: 'Sumy liczb po przecinkach',
            short: 'W każdym wierszu liczby oddzielone przecinkami, czasem ze spacją. Pole z getline zamień na liczbę przez stoi — albo czytaj ss >> x i zjadaj przecinek do char.',
            tags: ["getline(ss, pole, ',')", 'stoi(pole)', 'char zjada przecinek'],
            statement: ['Wejście ma kilka wierszy. W każdym stoją liczby całkowite oddzielone przecinkami, a po przecinku czasem jest spacja, na przykład 3,10, -2,7.',
                'Dla każdego wiersza wypisz sumę jego liczb.',
                'Masz dwie drogi z tej części: getline(ss, pole, \',\') i zamiana pola na liczbę przez stoi(pole) (stoi przeskakuje spacje na początku), albo ss >> x i zjadanie przecinka do zmiennej char przez ss >> c.'],
            input_format: ['Kilka wierszy; w każdym liczby całkowite oddzielone przecinkami (po przecinku może stać spacja).'],
            output_format: ['Dla każdego wiersza wejścia suma jego liczb.'],
            constraints: ['od 1 do 1000 wierszy', 'w każdym wierszu od 1 do 100 liczb, w sumie najwyżej 10 000', '−10⁶ ≤ każda liczba ≤ 10⁶'],
            examples: [{ input: '3,10, -2,7\n42\n1, 1, 1', note: 'Sumy wierszy: 18, 42 i 3.' }],
            hint: R`while (getline(cin, linia)) { stringstream ss(linia); string pole; long long suma = 0; while (getline(ss, pole, ',')) suma += stoi(pole); cout << suma << "\n"; }`,
            tests: (r) => {
                const wiersz = (k, lo, hi) => losy(r, k, lo, hi).map((x, i) => (i && r() < 0.4 ? ' ' : '') + x).join(',');
                const gen = (n, a, b, lo, hi) => Array.from({ length: n }, () => wiersz(r.int(a, b), lo, hi)).join('\n');
                return [gen(1000, 1, 10, -1e6, 1e6), gen(100, 100, 100, -1e6, 1e6), gen(1, 1, 1, -5, -5), gen(30, 1, 5, -9, 9), '1,2,3\n-1,-2,-3\n0'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!calk(l.length, 1, 1000)) return 'dane';
                let n = 0;
                for (const w of l) {
                    const p = w.split(',');
                    if (!calk(p.length, 1, 100) || !p.every((x) => /^ ?-?\d+$/.test(x) && calk(Number(x), -1e6, 1e6))) return 'wiersz';
                    n += p.length;
                }
                return n <= 10000 ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).map((w) => suma(w.split(',').map(Number))).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string pole;
        long long suma = 0;
        while (getline(ss, pole, ',')) suma += stoi(pole);
        cout << suma << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-zegar-cyfrowy', krok: 3, level: 'latwe',
            title: 'Zegar cyfrowy',
            short: 'Godzina zapisana jak 7:5 i liczba minut do dodania. Dwukropek zjedz do zmiennej char, a wynik wypisz z zerami: 07:35.',
            tags: ['char zjada dwukropek', 'cin >> h >> c >> m', "setw(2) i setfill('0')"],
            statement: ['W pierwszym wierszu jest liczba n. W każdym z kolejnych n wierszy jest godzina w zapisie h:m (godziny i minuty z zerem z przodu albo bez niego, na przykład 7:5, 07:05 albo 23:59) i liczba minut k.',
                'Dla każdego wiersza wypisz, która będzie godzina po upływie k minut, w zapisie zegara cyfrowego hh:mm — zawsze po dwie cyfry. Po 23:59 przychodzi 00:00.',
                'Dwukropek przeczytasz do zmiennej char: cin >> h >> c >> m — zmienna char bierze jeden znak, więc zjada dwukropek, a liczby po obu jego stronach wczytują się normalnie.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy godzina h:m i liczba k.'],
            output_format: ['n wierszy z godzinami w zapisie hh:mm.'],
            constraints: ['1 ≤ n ≤ 1000', '0 ≤ h ≤ 23, 0 ≤ m ≤ 59', '0 ≤ k ≤ 10⁶'],
            examples: [{ input: '3\n7:5 30\n23:59 1\n12:00 1500', note: '7:05 + 30 min = 07:35; 23:59 + 1 min = 00:00; 1500 minut to 25 godzin — z 12:00 robi się 13:00 następnego dnia.' }],
            hint: R`int h, m, k; char c; cin >> h >> c >> m >> k; int t = (h * 60 + m + k) % (24 * 60); cout << setw(2) << setfill('0') << t / 60 << ":" << setw(2) << t % 60 << "\n";. Pamiętaj, że setw działa tylko na najbliższą wypisywaną rzecz.`,
            tests: (r) => {
                const f = (x) => (r() < 0.5 ? pad2(x) : String(x));
                const czas = (k) => `${f(r.int(0, 23))}:${f(r.int(0, 59))} ${k}`;
                const gen = (n, hi) => `${n}\n` + Array.from({ length: n }, () => czas(r.int(0, hi))).join('\n');
                return [gen(1000, 1e6), gen(50, 120), '2\n0:0 0\n23:59 1000000', gen(10, 1440), '1\n00:00 1439', gen(200, 60)];
            },
            check: (inp) => {
                const l = wiersze(inp), n = Number(l[0]);
                if (!/^\d+$/.test(l[0]) || !calk(n, 1, 1000) || l.length !== n + 1) return 'dane';
                return l.slice(1).every((w) => { const m = w.match(/^(\d{1,2}):(\d{1,2}) (\d+)$/); return m && calk(+m[1], 0, 23) && calk(+m[2], 0, 59) && calk(+m[3], 0, 1e6); }) ? null : 'czas';
            },
            solve: (inp) => wiersze(inp).slice(1).map((w) => {
                const [, h, m, k] = w.match(/^(\d+):(\d+) (\d+)$/).map(Number);
                const t = (h * 60 + m + k) % 1440;
                return `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`;
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        int h, m, k;
        char c;
        cin >> h >> c >> m >> k;
        int t = (h * 60 + m + k) % (24 * 60);
        cout << setw(2) << setfill('0') << t / 60 << ":" << setw(2) << t % 60 << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-data-odwrotnie', krok: 3, level: 'latwe',
            title: 'Data na odwrót',
            short: 'Data zapisana po polsku jako 7.3.2024 ma stać się datą w zapisie 2024-03-07. Pola oddziela kropka: getline(ss, pole, \'.\') albo char.',
            tags: ["getline(ss, pole, '.')", 'stoi', 'zera z przodu'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy jedna data w zapisie d.m.rrrr — dzień i miesiąc mogą mieć zero z przodu albo nie (7.3.2024, 07.03.2024).',
                'Każdą datę wypisz w zapisie rrrr-mm-dd: rok, myślnik, miesiąc dwiema cyframi, myślnik, dzień dwiema cyframi. Tak zapisane daty można porównywać jak zwykłe napisy — dlatego używają go komputery.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy data d.m.rrrr.'],
            output_format: ['n wierszy z datami w zapisie rrrr-mm-dd.'],
            constraints: ['1 ≤ n ≤ 1000', 'daty są poprawne, lata od 1000 do 2999'],
            examples: [{ input: '3\n7.3.2024\n31.12.1999\n01.01.2000', note: 'Zero z przodu w wejściu raz jest, raz go nie ma — w wyniku miesiąc i dzień zawsze mają dwie cyfry.' }],
            hint: R`int d, m, r; char c; cin >> d >> c >> m >> c >> r; a potem cout << r << "-" << setw(2) << setfill('0') << m << "-" << setw(2) << d << "\n";. Możesz też wczytać datę jako string i rozebrać ją przez getline(ss, pole, '.') i stoi.`,
            tests: (r) => {
                const f = (x) => (r() < 0.5 ? pad2(x) : String(x));
                const data = () => { const [d, m, y] = losData(r, 1000, 2999); return `${f(d)}.${f(m)}.${y}`; };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, data).join('\n');
                return [gen(1000), gen(20), '2\n29.2.2024\n1.1.1000', '1\n31.12.2999', gen(100)];
            },
            check: (inp) => {
                const l = wiersze(inp), n = Number(l[0]);
                if (!/^\d+$/.test(l[0]) || !calk(n, 1, 1000) || l.length !== n + 1) return 'dane';
                return l.slice(1).every((w) => { const m = w.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); return m && calk(+m[3], 1000, 2999) && czyPoprawnaData(+m[1], +m[2], +m[3]); }) ? null : 'data';
            },
            solve: (inp) => wiersze(inp).slice(1).map((w) => { const [d, m, y] = w.split('.').map(Number); return `${y}-${pad2(m)}-${pad2(d)}`; }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        int d, m, r;
        char c;
        cin >> d >> c >> m >> c >> r;
        cout << r << "-" << setw(2) << setfill('0') << m << "-" << setw(2) << d << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-brakujace-odpowiedzi', krok: 3, level: 'srednie',
            title: 'Brakujące odpowiedzi',
            short: 'Odpowiedzi z testu w wierszach typu A,,C,D, — puste pole to brak odpowiedzi. Uwaga: pustego pola po ostatnim przecinku getline nie oddaje!',
            tags: ["getline(ss, pole, ',')", 'puste pole', 'pułapka: przecinek na końcu'],
            statement: ['Test miał k pytań, a odpowiedzi n uczniów zapisano w wierszach: k pól oddzielonych przecinkami, w każdym polu litera A, B, C lub D albo nic (uczeń nie odpowiedział). Na przykład przy k = 5 wiersz A,,C,D, oznacza brak odpowiedzi na pytania 2 i 5.',
                'Dla każdego pytania wypisz, ilu uczniów na nie nie odpowiedziało, w postaci Pytanie 1: 0.',
                'Uważaj na koniec wiersza: getline z separatorem nie oddaje pustego pola po ostatnim przecinku. Z wiersza A,,C,D, dostaniesz tylko cztery pola — piąte, puste, musisz doliczyć sam. Pytania, dla których zabrakło pola, też są bez odpowiedzi.'],
            input_format: ['W pierwszym wierszu liczby n i k.', 'W każdym z n kolejnych wierszy k pól oddzielonych przecinkami (zawsze k − 1 przecinków).'],
            output_format: ['k wierszy postaci Pytanie i: b.'],
            constraints: ['1 ≤ n ≤ 1000', '2 ≤ k ≤ 30'],
            examples: [{ input: '3 5\nA,,C,D,\nB,B,,,A\n,,,,', note: 'Pytanie 1 pominął tylko trzeci uczeń, pytanie 2 — pierwszy i trzeci, a pytanie 5 też pierwszy i trzeci. Trzeci uczeń nie odpowiedział na nic.' }],
            hint: R`cin >> n >> k; cin.ignore(); vector<int> brak(k + 1, 0); dla każdego wiersza: int i = 0; while (getline(ss, pole, ',')) { i++; if (pole == "") brak[i]++; } a potem pytania od i + 1 do k też dolicz do braków.`,
            tests: (r) => {
                const gen = (n, k, p, ostatniePuste) => `${n} ${k}\n` + Array.from({ length: n }, () => Array.from({ length: k }, (_, j) => (r() < p || (ostatniePuste && j === k - 1) ? '' : r.pick(['A', 'B', 'C', 'D']))).join(',')).join('\n');
                return [gen(1000, 30, 0.2, false), gen(50, 5, 0.5, true), gen(10, 2, 0.5, false), gen(1, 30, 1, false), gen(300, 12, 0.05, false), gen(5, 3, 0, false)];
            },
            check: (inp) => {
                const l = wiersze(inp), [n, k] = slowaZ(l[0]).map(Number);
                if (!/^\d+ \d+$/.test(l[0]) || !calk(n, 1, 1000) || !calk(k, 2, 30) || l.length !== n + 1) return 'dane';
                return l.slice(1).every((w) => { const p = w.split(','); return p.length === k && p.every((x) => /^[ABCD]?$/.test(x)); }) ? null : 'wiersz';
            },
            solve: (inp) => {
                const l = wiersze(inp), k = Number(slowaZ(l[0])[1]), b = Array(k).fill(0);
                for (const w of l.slice(1)) w.split(',').forEach((x, j) => { if (x === '') b[j]++; });
                return b.map((x, j) => `Pytanie ${j + 1}: ${x}`).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, k;
    cin >> n >> k;
    cin.ignore();
    vector<int> brak(k + 1, 0);
    for (int u = 0; u < n; u++) {
        string linia, pole;
        getline(cin, linia);
        stringstream ss(linia);
        int i = 0;
        while (getline(ss, pole, ',')) {
            i++;
            if (pole == "") brak[i]++;
        }
        for (int j = i + 1; j <= k; j++) brak[j]++;
    }
    for (int i = 1; i <= k; i++) cout << "Pytanie " << i << ": " << brak[i] << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-sciezka-do-pliku', krok: 3, level: 'srednie',
            title: 'Ścieżka do pliku',
            short: 'Ścieżkę /home/ala//zdjecia/kot.jpg rozbierz po ukośnikach, pomijając puste kawałki. Ile folderów, jak nazywa się plik i jakie ma rozszerzenie?',
            tags: ["getline(ss, kawalek, '/')", 'pomijanie pustych pól', 'ostatnia kropka'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy ścieżka do pliku: nazwy folderów i na końcu nazwa pliku, oddzielone ukośnikami /. Ścieżka może zaczynać się ukośnikiem, a czasem ukośniki są podwojone (//) — puste kawałki między nimi nic nie znaczą.',
                'Dla każdej ścieżki wypisz folderow: f, plik: nazwa, rozszerzenie: r, gdzie f to liczba folderów, nazwa — ostatni niepusty kawałek ścieżki, a r — tekst po ostatniej kropce w nazwie pliku. Jeśli w nazwie pliku nie ma kropki, rozszerzenie to brak.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy jedna ścieżka.'],
            output_format: ['n wierszy postaci folderow: f, plik: nazwa, rozszerzenie: r.'],
            constraints: ['1 ≤ n ≤ 500', 'ścieżka ma od 1 do 100 znaków: litery, cyfry, kropki, podkreślniki i ukośniki', 'ścieżka nie kończy się ukośnikiem, a nazwa pliku nie zaczyna się ani nie kończy kropką'],
            examples: [{ input: '3\n/home/ala//zdjecia/kot.jpg\nnotatki\nprojekty/gra/archiwum.tar.gz', note: 'Pierwsza ścieżka ma 3 foldery: home, ala i zdjecia (pusty kawałek między // się nie liczy). Notatki nie mają kropki, więc rozszerzenie to brak. Przy archiwum.tar.gz liczy się ostatnia kropka.' }],
            hint: R`vector<string> k; while (getline(ss, kawalek, '/')) if (kawalek != "") k.push_back(kawalek); string plik = k.back(); a liczba folderów to k.size() - 1. Ostatnią kropkę znajdziesz przez plik.rfind('.') — gdy jej nie ma, rfind zwraca string::npos.`,
            tests: (r) => {
                const nazwa = () => r.word(r.int(1, 8)) + (r() < 0.2 ? '_' + r.int(1, 99) : '');
                const plik = () => {
                    const p = r(), n = nazwa();
                    if (p < 0.2) return n;
                    if (p < 0.35) return `${n}.${r.pick(['tar', 'min', 'kopia'])}.${r.pick(['gz', 'js', 'zip'])}`;
                    return `${n}.${r.pick(['jpg', 'png', 'txt', 'cpp', 'pdf', 'mp3', 'html'])}`;
                };
                const sciezka = (maxF) => {
                    let s = r() < 0.4 ? '/' : '';
                    const t = [...Array.from({ length: r.int(0, maxF) }, nazwa), plik()];
                    t.forEach((x, i) => { s += (i ? '/'.repeat(r() < 0.15 ? 2 : 1) : '') + x; });
                    return s;
                };
                const gen = (n, maxF) => `${n}\n` + Array.from({ length: n }, () => sciezka(maxF)).join('\n');
                return [gen(500, 6), gen(20, 2), '3\n/plik.txt\n//a//b//c.d\nx', '1\na/b/c/d/e/f/g/h/i/j/k/l/m/n/o/p/q/r/s/t/u/v/w/x/y/z.cpp', gen(60, 4)];
            },
            check: (inp) => {
                const l = wiersze(inp), n = Number(l[0]);
                if (!/^\d+$/.test(l[0]) || !calk(n, 1, 500) || l.length !== n + 1) return 'dane';
                return l.slice(1).every((w) => {
                    if (!/^[A-Za-z0-9._\/]{1,100}$/.test(w) || w.endsWith('/')) return false;
                    const k = w.split('/').filter(Boolean);
                    return k.length && !k[k.length - 1].startsWith('.') && !k[k.length - 1].endsWith('.');
                }) ? null : 'sciezka';
            },
            solve: (inp) => wiersze(inp).slice(1).map((w) => {
                const k = w.split('/').filter(Boolean), plik = k[k.length - 1], p = plik.lastIndexOf('.');
                return `folderow: ${k.length - 1}, plik: ${plik}, rozszerzenie: ${p < 0 ? 'brak' : plik.slice(p + 1)}`;
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string sciezka, kawalek;
        cin >> sciezka;
        stringstream ss(sciezka);
        vector<string> k;
        while (getline(ss, kawalek, '/')) {
            if (kawalek != "") k.push_back(kawalek);
        }
        string plik = k.back();
        size_t p = plik.rfind('.');
        string rozszerzenie = "brak";
        if (p != string::npos) rozszerzenie = plik.substr(p + 1);
        cout << "folderow: " << k.size() - 1 << ", plik: " << plik << ", rozszerzenie: " << rozszerzenie << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-srednia-kolumny-csv', krok: 3, level: 'srednie',
            title: 'Średnia z kolumny CSV',
            short: 'Tabela CSV z nagłówkiem. Najpierw z nagłówka ustal, którą z kolei kolumną jest szukana nazwa, a potem z każdego wiersza weź pole o tym numerze.',
            tags: ['nagłówek CSV', 'numer kolumny z nazwy', 'stoi(pole)'],
            statement: ['W pierwszym wierszu wejścia jest nazwa kolumny, na przykład fizyka. Dalej stoi tabela w formacie CSV: wiersz nagłówka z nazwami kolumn oddzielonymi przecinkami (pierwsza kolumna to zawsze imie), a pod nim wiersze z danymi — imię ucznia i jego wyniki, też po przecinkach.',
                'Wypisz Srednia: i średnią wyników w podanej kolumnie z dokładnie dwoma cyframi po kropce, a w drugim wierszu Najlepszy: i imię ucznia z najwyższym wynikiem w tej kolumnie (przy remisie — wcześniejszego).'],
            input_format: ['W pierwszym wierszu nazwa kolumny.', 'W drugim wierszu nagłówek: imie i nazwy przedmiotów oddzielone przecinkami.', 'W kolejnych wierszach imię i wyniki oddzielone przecinkami.'],
            output_format: ['Srednia: S.SS', 'Najlepszy: Imie'],
            constraints: ['od 2 do 8 kolumn', 'od 1 do 500 uczniów', 'wyniki to liczby całkowite od 0 do 100', 'szukana kolumna jest w nagłówku i nie jest kolumną imie'],
            examples: [{ input: 'fizyka\nimie,matematyka,fizyka,chemia\nAla,90,75,60\nOla,55,80,70\nKuba,100,80,95', note: 'Fizyka to trzecia kolumna (imię jest pierwszą). Średnia (75 + 80 + 80) / 3 = 78.33. Ola i Kuba mają po 80 — najlepsza jest Ola, bo stoi wcześniej.' }],
            hint: R`getline(cin, szukana); getline(cin, naglowek); w nagłówku licz pola getline(ss, pole, ',') aż trafisz na szukaną nazwę — to numer kolumny. Potem w każdym wierszu danych weź pole o tym numerze i zamień je przez stoi.`,
            tests: (r) => {
                const PRZ = ['matematyka', 'fizyka', 'chemia', 'biologia', 'informatyka', 'historia', 'geografia', 'polski', 'angielski'];
                const gen = (n, kol) => {
                    for (;;) {
                        const nazwy = r.shuffle(PRZ).slice(0, kol - 1), szukana = r.pick(nazwy), j = nazwy.indexOf(szukana);
                        const dane = Array.from({ length: n }, () => [r.pick(IMIONA), ...losy(r, kol - 1, 0, 100)]);
                        if (safe(suma(dane.map((d) => d[j + 1])) / n, 2)) return [szukana, ['imie', ...nazwy].join(','), ...dane.map((d) => d.join(','))].join('\n');
                    }
                };
                return [gen(500, 8), gen(10, 2), gen(1, 5), gen(100, 4), gen(37, 8)];
            },
            check: (inp) => {
                const l = wiersze(inp), nag = l[1] ? l[1].split(',') : [];
                if (!calk(nag.length, 2, 8) || nag[0] !== 'imie' || l[0] === 'imie' || !nag.includes(l[0]) || !calk(l.length - 2, 1, 500)) return 'dane';
                const j = nag.indexOf(l[0]), v = [];
                for (const w of l.slice(2)) {
                    const p = w.split(',');
                    if (p.length !== nag.length || !/^[A-Za-z]{2,12}$/.test(p[0]) || !p.slice(1).every((x) => /^\d+$/.test(x) && calk(Number(x), 0, 100))) return 'wiersz';
                    v.push(Number(p[j]));
                }
                return safe(suma(v) / v.length, 2) ? null : 'srednia';
            },
            solve: (inp) => {
                const l = wiersze(inp), j = l[1].split(',').indexOf(l[0]);
                let best = -1, kto = '', s = 0;
                for (const w of l.slice(2)) { const p = w.split(','), v = Number(p[j]); s += v; if (v > best) { best = v; kto = p[0]; } }
                return `Srednia: ${fx(s / (l.length - 2), 2)}\nNajlepszy: ${kto}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string szukana, naglowek, pole;
    getline(cin, szukana);
    getline(cin, naglowek);
    stringstream nag(naglowek);
    int kolumna = 0, nr = 0;
    while (getline(nag, pole, ',')) {
        if (pole == szukana) kolumna = nr;
        nr++;
    }
    string linia, najlepszy;
    int suma = 0, ile = 0, rekord = -1;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string imie;
        getline(ss, imie, ',');
        for (int i = 1; i <= kolumna; i++) getline(ss, pole, ',');
        int wynik = stoi(pole);
        suma += wynik;
        ile++;
        if (wynik > rekord) {
            rekord = wynik;
            najlepszy = imie;
        }
    }
    cout << "Srednia: " << fixed << setprecision(2) << (double)suma / ile << "\n";
    cout << "Najlepszy: " << najlepszy << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-dwa-poziomy', krok: 3, level: 'srednie',
            title: 'Separator w separatorze',
            short: 'Wiersz Ala:5,4,3;Ola:2,5;Ela: ma dwa poziomy — średniki dzielą uczniów, a w środku są dwukropek i przecinki. Strumień w strumieniu!',
            tags: ["getline(ss, grupa, ';')", 'drugi strumień z kawałka', 'uczeń bez ocen'],
            statement: ['W jedynym wierszu wejścia zapisano oceny kilku uczniów. Uczniów oddzielają średniki. Każdy kawałek to imię, dwukropek i oceny oddzielone przecinkami — uczeń może też nie mieć żadnej oceny (wtedy po dwukropku nic nie ma). Wiersz może kończyć się średnikiem.',
                'Dla każdego ucznia wypisz Imie: liczba_ocen suma_ocen, a na końcu Najwiecej ocen: i imię ucznia z największą liczbą ocen (przy remisie — wcześniejszego).',
                'Najprościej strumieniem w strumieniu: zewnętrzny getline(ss, grupa, \';\') daje kawałek Ala:5,4,3, z niego robisz nowy stringstream g(grupa), z którego getline(g, imie, \':\') bierze imię, a potem getline(g, ocena, \',\') kolejne oceny.'],
            input_format: ['Jeden wiersz: grupy imie:oceny oddzielone średnikami.'],
            output_format: ['Dla każdego ucznia wiersz Imie: k s.', 'Ostatni wiersz: Najwiecej ocen: Imie.'],
            constraints: ['od 1 do 300 uczniów', 'każdy uczeń ma od 0 do 20 ocen', 'oceny to liczby od 1 do 6', 'imię to od 2 do 12 liter'],
            examples: [{ input: 'Ala:5,4,3;Ola:2,5;Ela:', note: 'Ala ma 3 oceny o sumie 12, Ola — 2 o sumie 7, a Ela nie ma ocen: 0 i 0.' },
                { input: 'Jan:6;Iga:1,1;', note: 'Średnik na końcu nie tworzy pustego ucznia — getline nie oddaje pustego pola po ostatnim separatorze.' }],
            hint: R`while (getline(ss, grupa, ';')) { stringstream g(grupa); string imie, o; getline(g, imie, ':'); int ile = 0, suma = 0; while (getline(g, o, ',')) { ile++; suma += stoi(o); } … }`,
            tests: (r) => {
                const gen = (k, maxO, koniec) => Array.from({ length: k }, () => `${r.pick(IMIONA)}:${losy(r, r.int(0, maxO), 1, 6).join(',')}`).join(';') + (koniec ? ';' : '');
                return [gen(300, 20, false), gen(300, 3, true), gen(1, 0, false), gen(5, 2, true), 'Ola:;Ela:', gen(40, 20, false)];
            },
            check: (inp) => {
                if (inp.includes('\n')) return 'dane';
                const g = pola(inp, ';');
                return calk(g.length, 1, 300) && g.every((x) => /^[A-Za-z]{2,12}:([1-6](,[1-6]){0,19})?$/.test(x)) ? null : 'dane';
            },
            solve: (inp) => {
                const out = [];
                let best = -1, kto = '';
                for (const x of pola(inp, ';')) {
                    const [imie, o] = x.split(':'), t = pola(o, ',').map(Number);
                    out.push(`${imie}: ${t.length} ${suma(t)}`);
                    if (t.length > best) { best = t.length; kto = imie; }
                }
                return out.join('\n') + `\nNajwiecej ocen: ${kto}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    getline(cin, linia);
    stringstream ss(linia);
    string grupa, kto;
    int rekord = -1;
    while (getline(ss, grupa, ';')) {
        stringstream g(grupa);
        string imie, ocena;
        getline(g, imie, ':');
        int ile = 0, suma = 0;
        while (getline(g, ocena, ',')) {
            ile++;
            suma += stoi(ocena);
        }
        cout << imie << ": " << ile << " " << suma << "\n";
        if (ile > rekord) {
            rekord = ile;
            kto = imie;
        }
    }
    cout << "Najwiecej ocen: " << kto << "\n";
    return 0;
}`,
        },
    ];
};
