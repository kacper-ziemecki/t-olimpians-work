// Listy — ćwiczenia w trakcie lekcji, części 1–3: łańcuch zamiast rzędu (tablica nast[], 0 jako koniec, spacer po łańcuchu,
// głowa i ogon, k-ty element, poprz zbudowane z nast, odwracanie łańcucha), usuwanie w O(1) (lista dwukierunkowa na tablicach
// nast i poprz, strażnicy 0 i n + 1, nowi sąsiedzi, flaga „już usunięty”, wycinanie kawałka, duży test z generatora)
// oraz wstawianie i przestawianie (wstawZa i wstawPrzed, kolejność przypisań, nowe numery, przenoszenie, zamiana miejscami,
// odwracanie całej listy flagą).
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { toks } = h;
    const P = require('./listy-pomoc');
    const { calk, Lista, lub, permutacja, rozne } = P;
    const R = String.raw;
    const nums = (inp) => toks(inp).map(Number);
    const linie = (inp) => inp.split('\n');

    // n elementów 1..n rozdzielonych na ile łańcuchów (każdy niepusty); zwraca nast (indeks 0 nieużywany) i listę łańcuchów
    function losLancuchy(r, n, ile) {
        const p = permutacja(r, n);
        const ciecia = new Set();
        while (ciecia.size < Math.min(ile, n) - 1) ciecia.add(r.int(1, n - 1));
        const granice = [0, ...[...ciecia].sort((a, b) => a - b), n];
        const lancuchy = [];
        for (let i = 0; i + 1 < granice.length; i++) lancuchy.push(p.slice(granice[i], granice[i + 1]));
        const nast = new Array(n + 1).fill(0);
        for (const l of lancuchy) for (let i = 0; i + 1 < l.length; i++) nast[l[i]] = l[i + 1];
        return { nast, lancuchy };
    }
    // przejście łańcucha od g; null, gdy pętla albo wyjście poza 1..n
    function idz(nast, g, n) {
        const t = [], byl = new Uint8Array(n + 1);
        for (let i = g; i !== 0; i = nast[i]) {
            if (!calk(i, 1, n) || byl[i]) return null;
            byl[i] = 1;
            t.push(i);
        }
        return t;
    }
    // łańcuch, który przechodzi przez wszystkie elementy 1..n — czy nast opisuje dokładnie jeden taki łańcuch?
    function jedenLancuch(nast, n) {
        const ileWsk = new Uint8Array(n + 1);
        let zer = 0;
        for (let i = 1; i <= n; i++) {
            if (!calk(nast[i], 0, n) || nast[i] === i) return null;
            if (nast[i] === 0) zer++; else if (ileWsk[nast[i]]++) return null;
        }
        if (zer !== 1) return null;
        let g = 0;
        for (let i = 1; i <= n; i++) if (!ileWsk[i]) { if (g) return null; g = i; }
        const t = g ? idz(nast, g, n) : null;
        return t && t.length === n ? t : null;
    }

    return [
        // ================================================================ KROK 1 · łańcuch zamiast rzędu
        {
            id: 'li-podchody', krok: 1, level: 'latwe',
            title: 'Podchody',
            short: 'Na każdej kartce numer następnej kartki, a przy skarbie 0. Zaczynasz od kartki 1 i idziesz za numerami: i = nast[i].',
            tags: ['tablica nast', 'for (i = 1; i != 0; i = nast[i])', '0 = koniec'],
            statement: ['Harcerze rozłożyli w lesie n kartek ponumerowanych od 1 do n. Na kartce numer i jest zapisany numer kartki, do której trzeba iść dalej — albo 0, jeśli przy tej kartce leży skarb i podchody się kończą.',
                'Zaczynasz od kartki numer 1. Wypisz numery kartek w kolejności, w jakiej je odwiedzisz — razem z pierwszą i z ostatnią. Niektóre kartki mogą zostać nieodwiedzone: harcerze zostawili też kilka fałszywych tropów.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb: i-ta z nich to numer zapisany na kartce i (0 oznacza skarb).'],
            output_format: ['Jeden wiersz: numery odwiedzonych kartek po kolei, oddzielone spacjami.'],
            constraints: ['1 ≤ n ≤ 3000', 'Każda liczba jest z przedziału od 0 do n.', 'Idąc od kartki 1, na pewno dojdziesz do skarbu, a żadna kartka nie powtórzy się na trasie.'],
            examples: [{ input: '5\n3 0 5 0 2', note: 'Kartka 1 każe iść do kartki 3, kartka 3 — do kartki 5, kartka 5 — do kartki 2, a na kartce 2 jest 0, czyli skarb. Kartka 4 to fałszywy trop.' }],
            hint: R`Wczytaj liczby do tablicy: int nast[3005]; i w pętli cin >> nast[i] dla i od 1 do n. Potem jedna pętla: for (int i = 1; i != 0; i = nast[i]) cout << i << " ";. Sama zatrzyma się przy skarbie, bo na jego kartce jest 0.`,
            tests: (r) => {
                const gen = (n, dl) => {
                    const sciezka = [1, ...rozne(r, n, n).filter((x) => x !== 1).slice(0, dl - 1)];
                    const nast = new Array(n + 1).fill(0);
                    for (let i = 1; i <= n; i++) nast[i] = r.int(0, n);
                    sciezka.forEach((x, i) => { nast[x] = i + 1 < sciezka.length ? sciezka[i + 1] : 0; });
                    return `${n}\n${nast.slice(1).join(' ')}`;
                };
                return ['1\n0', '2\n2 0', '2\n0 1', '4\n2 3 4 0', '6\n6 0 2 1 3 5', gen(10, 4), gen(50, 50), gen(3000, 3000), gen(3000, 1200), gen(800, 1)];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 3000) || t.length !== n + 1) return 'dane'; const nast = [0, ...t.slice(1)]; return nast.slice(1).every((x) => calk(x, 0, n)) && idz(nast, 1, n) ? null : 'trasa'; },
            solve: (inp) => { const t = nums(inp); return idz([0, ...t.slice(1)], 1, t[0]).join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005];
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) cin >> nast[i];
    for (int i = 1; i != 0; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-dlugosc-lancucha', krok: 1, level: 'latwe',
            title: 'Długość pociągu',
            short: 'Za każdym wagonem doczepiony jest wagon nast[i]. Przejdź pociąg od lokomotywy, licz wagony i zapamiętaj ostatni.',
            tags: ['spacer po łańcuchu', 'licznik w pętli', 'ostatni element'],
            statement: ['Na stacji stoi n wagonów ponumerowanych od 1 do n. Dla każdego wagonu wiesz, który wagon jest doczepiony zaraz za nim (0 — nic nie jest doczepione). Część wagonów tworzy pociąg z lokomotywą: jego pierwszy wagon ma numer g. Pozostałe wagony stoją na bocznych torach.',
                'Policz, z ilu wagonów składa się pociąg (razem z wagonem g), i podaj numer jego ostatniego wagonu.'],
            input_format: ['W pierwszym wierszu liczby n i g.', 'W drugim wierszu n liczb: i-ta z nich to numer wagonu doczepionego za wagonem i (0, jeśli żadnego).'],
            output_format: ['Dwie liczby: liczba wagonów pociągu i numer jego ostatniego wagonu.'],
            constraints: ['1 ≤ g ≤ n ≤ 10 000', 'Każdy wagon jest doczepiony za co najwyżej jednym innym, a idąc od wagonu g, na pewno dojdziesz do końca pociągu.'],
            examples: [{ input: '6 4\n3 5 0 2 0 1', note: 'Pociąg to 4 → 2 → 5: za wagonem 4 jest wagon 2, za nim wagon 5, a za wagonem 5 już nic. Wagony 6 → 1 → 3 stoją na bocznym torze.' }],
            hint: R`int ile = 0, ost = g; for (int i = g; i != 0; i = nast[i]) { ile++; ost = i; }. Zmienna ost zapamiętuje ostatni wagon, który pętla odwiedziła — po wyjściu z pętli i jest już równe 0.`,
            tests: (r) => {
                const gen = (n, ile) => { const { nast, lancuchy } = losLancuchy(r, n, ile); const l = r.pick(lancuchy); return `${n} ${l[0]}\n${nast.slice(1).join(' ')}`; };
                return ['1 1\n0', '2 2\n0 1', '3 1\n2 3 0', '5 5\n0 1 2 3 4', gen(8, 3), gen(30, 1), gen(10000, 1), gen(10000, 40), gen(10000, 3000), gen(500, 500)];
            },
            check: (inp) => { const t = nums(inp), [n, g] = t; if (!calk(n, 1, 10000) || !calk(g, 1, n) || t.length !== n + 2) return 'dane'; const nast = [0, ...t.slice(2)]; return nast.slice(1).every((x) => calk(x, 0, n)) && idz(nast, g, n) ? null : 'trasa'; },
            solve: (inp) => { const t = nums(inp), l = idz([0, ...t.slice(2)], t[1], t[0]); return `${l.length} ${l[l.length - 1]}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[10005];
int main() {
    int n, g;
    cin >> n >> g;
    for (int i = 1; i <= n; i++) cin >> nast[i];
    int ile = 0, ost = g;
    for (int i = g; i != 0; i = nast[i]) {
        ile++;
        ost = i;
    }
    cout << ile << " " << ost << "\n";
    return 0;
}`,
        },
        {
            id: 'li-wartosci-po-kolei', krok: 1, level: 'latwe',
            title: 'Paciorki na nitce',
            short: 'Numery paciorków to jedno, a ich wagi — drugie. Idź po nitce od pierwszego paciorka, wypisuj wagi i sumuj je w long long.',
            tags: ['wartości w osobnej tablicy', 'kolejność łańcucha', 'long long'],
            statement: ['Na nitkę nawleczono n paciorków ponumerowanych od 1 do n — ale nie po kolei. Dla każdego paciorka znasz jego wagę i numer paciorka, który leży na nitce zaraz za nim (0 — to ostatni paciorek). Pierwszy paciorek na nitce ma numer g.',
                'Wypisz wagi paciorków w kolejności, w jakiej leżą na nitce, a w drugim wierszu — łączną wagę naszyjnika. Uwaga: suma może nie zmieścić się w zmiennej int.'],
            input_format: ['W pierwszym wierszu liczby n i g.', 'W każdym z kolejnych n wierszy dwie liczby: waga paciorka i oraz numer paciorka leżącego zaraz za nim (0 — za nim nic).'],
            output_format: ['W pierwszym wierszu n wag w kolejności na nitce, oddzielonych spacjami.', 'W drugim wierszu łączna waga.'],
            constraints: ['1 ≤ g ≤ n ≤ 3000', 'Wagi są liczbami całkowitymi od 1 do 10⁶.', 'Wszystkie paciorki leżą na jednej nitce, która zaczyna się od paciorka g.'],
            examples: [{ input: '4 3\n50 0\n7 4\n12 2\n9 1', note: 'Na nitce leżą po kolei paciorki 3, 2, 4 i 1. Ich wagi to 12, 7, 9 i 50, razem 78.' }],
            hint: R`Dwie tablice: int w[3005], nast[3005];. W pętli for (int i = g; i != 0; i = nast[i]) wypisz w[i] (wagę!), a nie i (numer) — i dodaj w[i] do zmiennej long long suma = 0.`,
            tests: (r) => {
                const gen = (n, wmax) => { const p = permutacja(r, n); const nast = new Array(n + 1).fill(0); p.forEach((x, i) => { nast[x] = p[i + 1] || 0; }); return `${n} ${p[0]}\n` + Array.from({ length: n }, (_, i) => `${r.int(1, wmax)} ${nast[i + 1]}`).join('\n'); };
                return ['1 1\n5 0', '2 2\n3 0\n4 1', '3 1\n1 2\n2 3\n3 0', gen(6, 9), gen(20, 100), gen(3000, 1000000), gen(3000, 1000000), gen(100, 1)];
            },
            check: (inp) => { const t = nums(inp), [n, g] = t; if (!calk(n, 1, 3000) || !calk(g, 1, n) || t.length !== 2 + 2 * n) return 'dane'; const nast = [0], w = [0]; for (let i = 0; i < n; i++) { w.push(t[2 + 2 * i]); nast.push(t[3 + 2 * i]); } if (!w.slice(1).every((x) => calk(x, 1, 1e6))) return 'wagi'; const l = idz(nast, g, n); return l && l.length === n ? null : 'nitka'; },
            solve: (inp) => { const t = nums(inp), [n, g] = t; const nast = [0], w = [0]; for (let i = 0; i < n; i++) { w.push(t[2 + 2 * i]); nast.push(t[3 + 2 * i]); } const l = idz(nast, g, n); return `${l.map((i) => w[i]).join(' ')}\n${l.reduce((a, i) => a + w[i], 0)}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int w[3005], nast[3005];
int main() {
    int n, g;
    cin >> n >> g;
    for (int i = 1; i <= n; i++) cin >> w[i] >> nast[i];
    long long suma = 0;
    for (int i = g; i != 0; i = nast[i]) {
        cout << w[i] << " ";
        suma += w[i];
    }
    cout << "\n" << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-k-ty-w-lancuchu', krok: 1, level: 'latwe',
            title: 'Który stoi k-ty?',
            short: 'Łańcuch nie ma indeksów: k-ty element to k kroków od głowy. Przy wielu pytaniach przejdź raz i zapisz kolejność w vectorze.',
            tags: ['brak indeksów', 'kolejność do vectora', 'pytania'],
            statement: ['Dany jest łańcuch: n elementów ponumerowanych od 1 do n, dla każdego numer następnego elementu (0 — koniec), a g to numer pierwszego elementu łańcucha. Nie wszystkie elementy muszą należeć do łańcucha zaczynającego się od g.',
                'Odpowiedz na q pytań. Pytanie to liczba k — podaj numer elementu, który stoi w łańcuchu na k-tym miejscu (licząc od 1, czyli g stoi na miejscu 1). Jeśli łańcuch jest krótszy niż k, wypisz −1.',
                'Łańcuch nie ma indeksów, więc nie da się zajrzeć od razu na k-te miejsce. Zamiast chodzić po łańcuchu od nowa przy każdym pytaniu, przejdź go raz i zapisz kolejne elementy w vectorze.'],
            input_format: ['W pierwszym wierszu liczby n i g.', 'W drugim wierszu n liczb: numer elementu następnego po elemencie i (0 — koniec).', 'W trzecim wierszu liczba q, a w czwartym q liczb k.'],
            output_format: ['q wierszy: odpowiedź na każde pytanie.'],
            constraints: ['1 ≤ g ≤ n ≤ 8000', '1 ≤ q ≤ 4000', '1 ≤ k ≤ 10 000', 'Idąc od elementu g, na pewno dojdziesz do końca łańcucha.'],
            examples: [{ input: '5 2\n0 4 1 3 0\n4\n1 3 4 5', note: 'Łańcuch to 2 → 4 → 3 → 1. Na miejscu 1 stoi 2, na miejscu 3 stoi 3, na miejscu 4 stoi 1, a miejsca 5 już nie ma.' }],
            hint: R`vector<int> kol; for (int i = g; i != 0; i = nast[i]) kol.push_back(i);. Teraz k-ty element to kol[k - 1] — o ile k <= kol.size(). Porównuj z (int)kol.size(), bo size() jest bez znaku.`,
            tests: (r) => {
                const gen = (n, ile, q) => { const { nast, lancuchy } = losLancuchy(r, n, ile); const l = r.pick(lancuchy); return `${n} ${l[0]}\n${nast.slice(1).join(' ')}\n${q}\n${Array.from({ length: q }, () => r.int(1, Math.min(10000, l.length + 3))).join(' ')}`; };
                return ['1 1\n0\n2\n1 2', '3 3\n0 1 2\n3\n3 2 1', gen(10, 2, 8), gen(100, 5, 50), gen(8000, 1, 4000), gen(8000, 30, 4000), gen(8000, 4000, 300)];
            },
            check: (inp) => { const t = nums(inp), [n, g] = t; if (!calk(n, 1, 8000) || !calk(g, 1, n)) return 'dane'; const nast = [0, ...t.slice(2, 2 + n)]; const q = t[2 + n]; if (!calk(q, 1, 4000) || t.length !== 3 + n + q) return 'pytania'; if (!t.slice(3 + n).every((k) => calk(k, 1, 10000))) return 'k'; return nast.slice(1).every((x) => calk(x, 0, n)) && idz(nast, g, n) ? null : 'trasa'; },
            solve: (inp) => { const t = nums(inp), [n, g] = t; const l = idz([0, ...t.slice(2, 2 + n)], g, n); return t.slice(3 + n).map((k) => (k <= l.length ? l[k - 1] : -1)).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[8005];
int main() {
    int n, g;
    cin >> n >> g;
    for (int i = 1; i <= n; i++) cin >> nast[i];
    vector<int> kol;
    for (int i = g; i != 0; i = nast[i]) kol.push_back(i);
    int q;
    cin >> q;
    while (q--) {
        int k;
        cin >> k;
        if (k <= (int)kol.size()) cout << kol[k - 1] << "\n";
        else cout << -1 << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-kto-przed-kim', krok: 1, level: 'srednie',
            title: 'Kto stoi przed kim?',
            short: 'Z tablicy nast zbuduj tablicę poprz: jeśli za i stoi j, to przed j stoi i. Jedna pętla po numerach — bez chodzenia po łańcuchu.',
            tags: ['poprz z nast', 'poprz[nast[i]] = i', 'pierwszy ma 0'],
            statement: ['Wszystkie dzieci z klasy, ponumerowane od 1 do n, stoją w jednym rzędzie. Dla każdego dziecka wiesz, kto stoi zaraz za nim (0 — nikt, to ostatnie dziecko w rzędzie).',
                'Dla każdego dziecka podaj, kto stoi zaraz przed nim (0 — nikt, to pierwsze dziecko w rzędzie). Wystarczy jedna pętla po numerach dzieci: jeśli za dzieckiem i stoi dziecko j, to przed dzieckiem j stoi dziecko i.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb: i-ta z nich to numer dziecka stojącego zaraz za dzieckiem i (0 — nikt).'],
            output_format: ['Jeden wiersz: n liczb — dla dzieci od 1 do n numer dziecka stojącego zaraz przed nim (0 — nikt).'],
            constraints: ['1 ≤ n ≤ 5000', 'Wszystkie dzieci tworzą jeden rząd.'],
            examples: [{ input: '5\n5 0 1 3 2', note: 'Rząd to 4 → 3 → 1 → 5 → 2. Przed dzieckiem 1 stoi 3, przed dzieckiem 2 — dziecko 5, przed 3 — dziecko 4, dziecko 4 jest pierwsze (0), a przed 5 stoi 1.' }],
            hint: R`int poprz[5005]; wyzeruj ją, a potem: for (int i = 1; i <= n; i++) if (nast[i] != 0) poprz[nast[i]] = i;. Pierwsze dziecko zostaje z zerem, bo nikt na nie nie wskazuje.`,
            tests: (r) => {
                const gen = (n) => { const p = permutacja(r, n); const nast = new Array(n + 1).fill(0); p.forEach((x, i) => { nast[x] = p[i + 1] || 0; }); return `${n}\n${nast.slice(1).join(' ')}`; };
                return ['1\n0', '2\n0 1', '2\n2 0', '4\n2 3 4 0', gen(7), gen(40), gen(5000), gen(5000)];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 5000) || t.length !== n + 1) return 'dane'; return jedenLancuch([0, ...t.slice(1)], n) ? null : 'jeden rząd'; },
            solve: (inp) => { const t = nums(inp), n = t[0]; const poprz = new Array(n + 1).fill(0); for (let i = 1; i <= n; i++) if (t[i]) poprz[t[i]] = i; return poprz.slice(1).join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005], poprz[5005];
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        cin >> nast[i];
        poprz[i] = 0;
    }
    for (int i = 1; i <= n; i++)
        if (nast[i] != 0) poprz[nast[i]] = i;
    for (int i = 1; i <= n; i++) cout << poprz[i] << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-znajdz-glowe', krok: 1, level: 'srednie',
            title: 'Gdzie jest lokomotywa?',
            short: 'Masz tylko tablicę nast. Głowa łańcucha to jedyny element, na który nikt nie wskazuje — oznacz wskazywanych i znajdź tego jednego.',
            tags: ['szukanie głowy', 'tablica znaczników', 'potem spacer'],
            statement: ['Wszystkie wagony ponumerowane od 1 do n tworzą jeden pociąg. Dla każdego wagonu wiesz, który wagon jest doczepiony zaraz za nim (0 — żaden, to ostatni wagon). Nikt jednak nie zapisał, który wagon jest pierwszy.',
                'Znajdź pierwszy wagon — to jedyny wagon, który nie jest doczepiony za żadnym innym — i wypisz numery wszystkich wagonów od pierwszego do ostatniego.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb: i-ta z nich to numer wagonu doczepionego za wagonem i (0, jeśli żadnego).'],
            output_format: ['Jeden wiersz: numery wagonów od pierwszego do ostatniego.'],
            constraints: ['1 ≤ n ≤ 5000', 'Wszystkie wagony tworzą jeden pociąg.'],
            examples: [{ input: '5\n5 0 1 3 2', note: 'Na wagon 4 nie wskazuje nikt — w tablicy nie ma czwórki — więc to on jest pierwszy. Dalej 4 → 3 → 1 → 5 → 2.' }],
            hint: R`bool ktosWskazuje[5005] — najpierw wszędzie false, potem for (i = 1..n) if (nast[i] != 0) ktosWskazuje[nast[i]] = true;. Pierwszy wagon g to ten z false. Na koniec zwykły spacer: for (int i = g; i != 0; i = nast[i]).`,
            tests: (r) => {
                const gen = (n) => { const p = permutacja(r, n); const nast = new Array(n + 1).fill(0); p.forEach((x, i) => { nast[x] = p[i + 1] || 0; }); return `${n}\n${nast.slice(1).join(' ')}`; };
                return ['1\n0', '2\n0 1', '3\n0 1 2', '4\n2 3 4 0', gen(6), gen(50), gen(5000), gen(5000)];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 5000) || t.length !== n + 1) return 'dane'; return jedenLancuch([0, ...t.slice(1)], n) ? null : 'jeden pociąg'; },
            solve: (inp) => { const t = nums(inp); return jedenLancuch([0, ...t.slice(1)], t[0]).join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005];
bool ktosWskazuje[5005];
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        cin >> nast[i];
        ktosWskazuje[i] = false;
    }
    for (int i = 1; i <= n; i++)
        if (nast[i] != 0) ktosWskazuje[nast[i]] = true;
    int g = 0;
    for (int i = 1; i <= n; i++)
        if (!ktosWskazuje[i]) g = i;
    for (int i = g; i != 0; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-trzymanie-za-rece', krok: 1, level: 'srednie',
            title: 'Za rękę',
            short: 'Pary „a trzyma za rękę b, który stoi po jego prawej” w losowej kolejności. Zbuduj z nich nast, znajdź skrajnie lewe dziecko i przejdź rząd.',
            tags: ['nast z par', 'kto nie ma lewego sąsiada', 'rząd od lewej'],
            statement: ['n dzieci ponumerowanych od 1 do n stoi w jednym rzędzie i każde trzyma za rękę sąsiada po prawej. Pani zapisała n − 1 par „a b”, z których każda oznacza, że dziecko b stoi zaraz na prawo od dziecka a — ale zapisywała je w przypadkowej kolejności.',
                'Odtwórz rząd: wypisz numery dzieci od lewej do prawej.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z kolejnych n − 1 wierszy para a b.'],
            output_format: ['Jeden wiersz: numery dzieci od lewej do prawej.'],
            constraints: ['1 ≤ n ≤ 5000', 'Pary opisują jeden rząd wszystkich dzieci.'],
            examples: [{ input: '4\n3 1\n2 4\n4 3', note: 'Dziecko 2 nie stoi na prawo od nikogo, więc jest skrajnie z lewej. Dalej: 2 → 4 → 3 → 1.' }],
            hint: R`Dla każdej pary: nast[a] = b; maLewego[b] = true;. Najpierw wyzeruj obie tablice (nast ostatniego dziecka musi zostać 0). Skrajnie lewe dziecko to to, które nie ma lewego sąsiada — od niego zrób spacer.`,
            tests: (r) => {
                const gen = (n) => { const p = permutacja(r, n); const pary = []; for (let i = 0; i + 1 < n; i++) pary.push(`${p[i]} ${p[i + 1]}`); return `${n}${pary.length ? '\n' : ''}${r.shuffle(pary).join('\n')}`; };
                return ['1', '2\n2 1', '3\n1 2\n2 3', gen(5), gen(30), gen(5000), gen(5000)];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 5000) || t.length !== 1 + 2 * (n - 1)) return 'dane'; const nast = new Array(n + 1).fill(0); for (let i = 1; i < t.length; i += 2) { if (!calk(t[i], 1, n) || !calk(t[i + 1], 1, n) || nast[t[i]]) return 'para'; nast[t[i]] = t[i + 1]; } return jedenLancuch(nast, n) ? null : 'jeden rząd'; },
            solve: (inp) => { const t = nums(inp), n = t[0]; const nast = new Array(n + 1).fill(0); for (let i = 1; i < t.length; i += 2) nast[t[i]] = t[i + 1]; return jedenLancuch(nast, n).join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005];
bool maLewego[5005];
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        nast[i] = 0;
        maLewego[i] = false;
    }
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        nast[a] = b;
        maLewego[b] = true;
    }
    int g = 0;
    for (int i = 1; i <= n; i++)
        if (!maLewego[i]) g = i;
    for (int i = g; i != 0; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-odwroc-lancuch', krok: 1, level: 'srednie',
            title: 'Pociąg w drugą stronę',
            short: 'Odwróć łańcuch w miejscu: każdy element ma wskazywać na poprzedni. Trzy zmienne — poprzedni, biezacy, dalej — i żadnej dodatkowej tablicy.',
            tags: ['odwracanie łańcucha', 'trzy zmienne', 'nowa głowa'],
            statement: ['Dany jest łańcuch: n elementów ponumerowanych od 1 do n, dla każdego numer następnego elementu (0 — koniec), a łańcuch zaczyna się od elementu g. Elementy, które do tego łańcucha nie należą, też mają swoje wpisy w tablicy.',
                'Pociąg zmienia kierunek jazdy: ostatni wagon ma stać się pierwszym. Odwróć łańcuch zaczynający się od g — każdy jego element ma teraz wskazywać na element, który stał przed nim (dawny pierwszy element ma dostać 0). Wpisy elementów spoza łańcucha się nie zmieniają.',
                'Wypisz nową głowę łańcucha, a w drugim wierszu całą tablicę nast po odwróceniu.'],
            input_format: ['W pierwszym wierszu liczby n i g.', 'W drugim wierszu n liczb: numer elementu następnego po elemencie i (0 — koniec).'],
            output_format: ['W pierwszym wierszu numer nowego pierwszego elementu.', 'W drugim wierszu n liczb — tablica nast po odwróceniu.'],
            constraints: ['1 ≤ g ≤ n ≤ 5000', 'Idąc od elementu g, na pewno dojdziesz do końca łańcucha.'],
            examples: [{ input: '5 2\n0 4 1 3 0', note: 'Łańcuch 2 → 4 → 3 → 1 po odwróceniu to 1 → 3 → 4 → 2. Nowa głowa to 1, nast[1] = 3, nast[3] = 4, nast[4] = 2, nast[2] = 0. Element 5 nie należy do łańcucha, więc jego 0 zostaje.' }],
            hint: R`int poprzedni = 0, biezacy = g; while (biezacy != 0) { int dalej = nast[biezacy]; nast[biezacy] = poprzedni; poprzedni = biezacy; biezacy = dalej; }. Zmienną dalej trzeba zapamiętać, zanim nadpiszesz nast[biezacy]. Nowa głowa to poprzedni.`,
            tests: (r) => {
                const gen = (n, ile) => { const { nast, lancuchy } = losLancuchy(r, n, ile); const l = r.pick(lancuchy); return `${n} ${l[0]}\n${nast.slice(1).join(' ')}`; };
                return ['1 1\n0', '2 1\n2 0', '2 2\n0 1', '3 2\n0 3 1', gen(8, 2), gen(60, 1), gen(5000, 1), gen(5000, 50), gen(3000, 2000)];
            },
            check: (inp) => { const t = nums(inp), [n, g] = t; if (!calk(n, 1, 5000) || !calk(g, 1, n) || t.length !== n + 2) return 'dane'; const nast = [0, ...t.slice(2)]; return nast.slice(1).every((x) => calk(x, 0, n)) && idz(nast, g, n) ? null : 'trasa'; },
            solve: (inp) => {
                const t = nums(inp), [n, g] = t; const nast = [0, ...t.slice(2)];
                let poprzedni = 0, b = g;
                while (b !== 0) { const d = nast[b]; nast[b] = poprzedni; poprzedni = b; b = d; }
                return `${poprzedni}\n${nast.slice(1).join(' ')}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005];
int main() {
    int n, g;
    cin >> n >> g;
    for (int i = 1; i <= n; i++) cin >> nast[i];
    int poprzedni = 0, biezacy = g;
    while (biezacy != 0) {
        int dalej = nast[biezacy];
        nast[biezacy] = poprzedni;
        poprzedni = biezacy;
        biezacy = dalej;
    }
    cout << poprzedni << "\n";
    for (int i = 1; i <= n; i++) cout << nast[i] << " ";
    cout << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 2 · usuwanie w O(1)
        {
            id: 'li-wychodza-z-szeregu', krok: 2, level: 'latwe',
            title: 'Wychodzą z szeregu',
            short: 'Szereg 1..n jako lista dwukierunkowa ze strażnikami 0 i n + 1. Każde wyjście z szeregu to dwa przypisania, a na koniec spacer od nast[0].',
            tags: ['poprz i nast', 'strażnicy 0 i n + 1', 'usun(x)'],
            statement: ['Na zbiórce n uczniów ponumerowanych od 1 do n stoi w szeregu po kolei: 1, 2, …, n. Potem q uczniów po kolei wychodzi z szeregu (każdy najwyżej raz), a pozostali stoją dalej w tej samej kolejności.',
                'Wypisz numery uczniów, którzy zostali w szeregu, od lewej do prawej. Jeśli nie został nikt, wypisz PUSTO.',
                'Zbuduj listę dwukierunkową na tablicach nast i poprz ze strażnikami 0 (przed pierwszym) i n + 1 (za ostatnim) i usuwaj uczniów funkcją usun(x).'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu q różnych numerów uczniów, którzy wychodzą — w kolejności wychodzenia.'],
            output_format: ['Jeden wiersz: numery uczniów, którzy zostali, albo słowo PUSTO.'],
            constraints: ['1 ≤ q ≤ n ≤ 4000'],
            examples: [{ input: '6 3\n2 5 1', note: 'Z szeregu 1 2 3 4 5 6 wychodzą 2, 5 i 1 — zostają 3 4 6.' }, { input: '2 2\n2 1' }],
            hint: R`Na start: for (int i = 0; i <= n; i++) { nast[i] = i + 1; poprz[i + 1] = i; }. Usuwanie: nast[poprz[x]] = nast[x]; poprz[nast[x]] = poprz[x];. Wypisywanie: for (int i = nast[0]; i != n + 1; i = nast[i]). Szereg jest pusty, gdy nast[0] == n + 1.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${rozne(r, n, q).join(' ')}`;
                return ['1 1\n1', '3 1\n2', '3 2\n1 3', '5 5\n3 1 5 2 4', gen(10, 4), gen(100, 99), gen(4000, 1000), gen(4000, 3999), gen(4000, 4000), gen(4000, 1)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 4000) || !calk(q, 1, n) || t.length !== 2 + q) return 'dane'; const s = new Set(t.slice(2)); return s.size === q && t.slice(2).every((x) => calk(x, 1, n)) ? null : 'numery'; },
            solve: (inp) => { const t = nums(inp), n = t[0]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); t.slice(2).forEach((x) => L.usun(x)); return lub(L.kolejnosc()); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
void usun(int x) {
    nast[poprz[x]] = nast[x];
    poprz[nast[x]] = poprz[x];
}
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        usun(x);
    }
    if (nast[0] == n + 1) cout << "PUSTO";
    for (int i = nast[0]; i != n + 1; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-nowi-sasiedzi', krok: 2, level: 'latwe',
            title: 'Nowi sąsiedzi',
            short: 'Po każdym wyjściu z szeregu wypisz, kto teraz stoi po obu stronach luki. To poprz[x] i nast[x] — tylko strażnika n + 1 zamień na 0.',
            tags: ['poprz[x] i nast[x]', 'strażnik → 0', 'O(1) na pytanie'],
            statement: ['W szeregu stoi n uczniów ponumerowanych od 1 do n, po kolei. Kolejno wychodzi z niego q uczniów (każdy najwyżej raz). Gdy uczeń wychodzi, jego dwaj sąsiedzi przysuwają się do siebie i od teraz stoją obok siebie.',
                'Po każdym wyjściu wypisz numery uczniów, którzy stali po lewej i po prawej stronie wychodzącego — czyli tych, którzy właśnie zostali sąsiadami. Jeśli z którejś strony nikogo nie było, wypisz w tym miejscu 0.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu q różnych numerów uczniów w kolejności wychodzenia.'],
            output_format: ['q wierszy: po dwie liczby — lewy i prawy sąsiad wychodzącego ucznia (0, jeśli z tej strony nikogo nie było).'],
            constraints: ['1 ≤ n ≤ 100 000', '1 ≤ q ≤ min(n, 1500)'],
            examples: [{ input: '5 3\n3 1 5', note: 'Uczeń 3 wychodzi spomiędzy 2 i 4. Gdy wychodzi 1, po jego lewej nikogo nie ma (0), a po prawej stoi 2. Gdy wychodzi 5, po lewej stoi 4, a po prawej nikt (0).' }],
            hint: R`Zanim usuniesz x, odczytaj a = poprz[x] i b = nast[x]. Strażnik po lewej ma numer 0, więc a wypisujesz bez zmian, a b == n + 1 trzeba wypisać jako 0: cout << a << " " << (b == n + 1 ? 0 : b).`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${rozne(r, n, q).join(' ')}`;
                return ['1 1\n1', '2 2\n1 2', '3 3\n2 1 3', '4 2\n4 1', gen(12, 12), gen(1000, 900), gen(100000, 1500), gen(1500, 1500), gen(100000, 3)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 100000) || !calk(q, 1, Math.min(n, 1500)) || t.length !== 2 + q) return 'dane'; return new Set(t.slice(2)).size === q && t.slice(2).every((x) => calk(x, 1, n)) ? null : 'numery'; },
            solve: (inp) => { const t = nums(inp), n = t[0]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); return t.slice(2).map((x) => { const s = `${L.lewy(x)} ${L.prawy(x)}`; L.usun(x); return s; }).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[100005], poprz[100005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        int a = poprz[x], b = nast[x];
        cout << a << " " << (b == n + 1 ? 0 : b) << "\n";
        nast[a] = b;
        poprz[b] = a;
    }
    return 0;
}`,
        },
        {
            id: 'li-pierwszy-i-ostatni', krok: 2, level: 'latwe',
            title: 'Pierwszy i ostatni',
            short: 'Strażnicy od razu znają skraje szeregu: pierwszy to nast[0], ostatni to poprz[n + 1]. Pusty szereg poznasz po nast[0] == n + 1.',
            tags: ['nast[0] i poprz[n + 1]', 'pusty szereg', 'strażnicy'],
            statement: ['W szeregu stoi n uczniów ponumerowanych od 1 do n, po kolei. Kolejno wychodzi z niego q uczniów (każdy najwyżej raz).',
                'Po każdym wyjściu wypisz numer ucznia, który stoi teraz w szeregu jako pierwszy (z lewej), i numer ostatniego (z prawej). Gdy w szeregu nikogo już nie ma, wypisz PUSTO.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu q różnych numerów uczniów w kolejności wychodzenia.'],
            output_format: ['q wierszy: numery pierwszego i ostatniego ucznia w szeregu albo słowo PUSTO.'],
            constraints: ['1 ≤ n ≤ 100 000', '1 ≤ q ≤ min(n, 1500)'],
            examples: [{ input: '4 4\n1 4 2 3', note: 'Po wyjściu ucznia 1 szereg to 2 3 4, po wyjściu 4 — 2 3, po wyjściu 2 zostaje sam uczeń 3 (jest i pierwszy, i ostatni), a potem nikt.' }],
            hint: R`Strażnik 0 stoi przed pierwszym uczniem, więc pierwszy to nast[0]. Strażnik n + 1 stoi za ostatnim, więc ostatni to poprz[n + 1]. Gdy szereg jest pusty, strażnicy wskazują na siebie nawzajem: nast[0] == n + 1.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${rozne(r, n, q).join(' ')}`;
                return ['1 1\n1', '2 2\n2 1', '3 3\n2 3 1', gen(8, 8), gen(1000, 1000), gen(100000, 1500), gen(1500, 1500), gen(50, 20)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 100000) || !calk(q, 1, Math.min(n, 1500)) || t.length !== 2 + q) return 'dane'; return new Set(t.slice(2)).size === q && t.slice(2).every((x) => calk(x, 1, n)) ? null : 'numery'; },
            solve: (inp) => { const t = nums(inp), n = t[0]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); return t.slice(2).map((x) => { L.usun(x); return L.ile ? `${L.pierwszy()} ${L.ostatni()}` : 'PUSTO'; }).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[100005], poprz[100005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        nast[poprz[x]] = nast[x];
        poprz[nast[x]] = poprz[x];
        if (nast[0] == n + 1) cout << "PUSTO\n";
        else cout << nast[0] << " " << poprz[n + 1] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-powtorki', krok: 2, level: 'srednie',
            title: 'Ktoś już wyszedł',
            short: 'Ten sam numer może przyjść drugi raz. Podwójne usunięcie psuje listę, więc trzymaj tablicę usuniety[] i sprawdzaj ją przed usun(x).',
            tags: ['tablica usuniety', 'podwójne usunięcie psuje listę', 'nowi sąsiedzi'],
            statement: ['W szeregu stoi n uczniów ponumerowanych od 1 do n, po kolei. Pani wyczytuje q numerów. Gdy wyczytany uczeń stoi w szeregu, wychodzi z niego — wtedy wypisz numery jego lewego i prawego sąsiada (0, jeśli z którejś strony nikogo nie było). Gdy wyczytany uczeń już wcześniej wyszedł, nic się nie dzieje — wypisz JUZ WYSZEDL.',
                'Uwaga: usunięcie z listy elementu, którego już na niej nie ma, przestawia wskaźniki jego dawnych sąsiadów i psuje całą listę. Dlatego zapamiętuj w tablicy, kto już wyszedł.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu q wyczytanych numerów (mogą się powtarzać).'],
            output_format: ['q wierszy: dwie liczby (sąsiedzi wychodzącego ucznia) albo JUZ WYSZEDL.'],
            constraints: ['1 ≤ n ≤ 100 000', '1 ≤ q ≤ 1500'],
            examples: [{ input: '5 5\n2 3 2 1 5', note: 'Uczeń 2 wychodzi spomiędzy 1 i 3. Uczeń 3 — spomiędzy 1 i 4 (dwójki już nie ma). Drugi raz wyczytany uczeń 2 już wyszedł. Uczeń 1 wychodzi z brzegu, a obok niego stoi 4. Na końcu wychodzi 5, obok którego stał 4.' }],
            hint: R`bool usuniety[100005]; — na starcie wszędzie false. if (usuniety[x]) { cout << "JUZ WYSZEDL\n"; continue; } usuniety[x] = true; a potem jak w zadaniu „Nowi sąsiedzi”.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${Array.from({ length: q }, () => r.int(1, n)).join(' ')}`;
                return ['1 3\n1 1 1', '3 4\n2 2 1 3', '4 6\n1 2 1 4 3 4', gen(10, 30), gen(200, 400), gen(100000, 1500), gen(1500, 1500), gen(40, 1500)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 100000) || !calk(q, 1, 1500) || t.length !== 2 + q) return 'dane'; return t.slice(2).every((x) => calk(x, 1, n)) ? null : 'numery'; },
            solve: (inp) => { const t = nums(inp), n = t[0]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); return t.slice(2).map((x) => { if (!L.jest[x]) return 'JUZ WYSZEDL'; const s = `${L.lewy(x)} ${L.prawy(x)}`; L.usun(x); return s; }).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[100005], poprz[100005];
bool usuniety[100005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
        usuniety[i] = false;
    }
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        if (usuniety[x]) {
            cout << "JUZ WYSZEDL\n";
            continue;
        }
        usuniety[x] = true;
        int a = poprz[x], b = nast[x];
        cout << a << " " << (b == n + 1 ? 0 : b) << "\n";
        nast[a] = b;
        poprz[b] = a;
    }
    return 0;
}`,
        },
        {
            id: 'li-wartosci-sasiadow', krok: 2, level: 'srednie',
            title: 'Wyjmowanie kart',
            short: 'Karty mają numery miejsc i wartości. Po wyjęciu karty jej sąsiadki się stykają, a Bajtek dostaje iloczyn ich wartości — suma w long long.',
            tags: ['numer ≠ wartość', 'iloczyn sąsiadów', 'long long'],
            statement: ['Na stole leży w rzędzie n kart, ponumerowanych od 1 do n od lewej. Na karcie numer i jest wartość vᵢ. Bajtek wyjmuje karty w podanej kolejności (każdą najwyżej raz), a pozostałe karty zsuwają się, więc dwie dotychczasowe sąsiadki wyjętej karty zaczynają się stykać.',
                'Za każde wyjęcie Bajtek dostaje tyle punktów, ile wynosi iloczyn wartości dwóch kart, które właśnie zaczęły się stykać. Jeśli wyjęta karta leżała z brzegu (z jednej strony nie miała sąsiadki), Bajtek nie dostaje za nią nic. Ile punktów zbierze w sumie?'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n wartości v₁, …, vₙ.', 'W trzecim wierszu q różnych numerów kart w kolejności wyjmowania.'],
            output_format: ['Jedna liczba — suma punktów.'],
            constraints: ['1 ≤ q ≤ n ≤ 8000', '1 ≤ vᵢ ≤ 10 000'],
            examples: [{ input: '5 3\n2 7 1 8 3\n3 2 4', note: 'Wyjęcie karty 3 zsuwa karty 2 i 4: 7 · 8 = 56. Potem karta 2 — stykają się karty 1 i 4: 2 · 8 = 16. Na końcu karta 4 — stykają się karty 1 i 5: 2 · 3 = 6. Razem 78.' }],
            hint: R`Numery kart to węzły listy, a wartości trzymasz w osobnej tablicy v. Przed usunięciem x: int a = poprz[x], b = nast[x]; if (a != 0 && b != n + 1) suma += 1LL * v[a] * v[b];. Suma może przekroczyć zakres int — long long.`,
            tests: (r) => {
                const gen = (n, q, vmax) => `${n} ${q}\n${r.arr(n, 1, vmax).join(' ')}\n${rozne(r, n, q).join(' ')}`;
                return ['1 1\n5\n1', '2 1\n3 4\n1', '3 1\n3 4 5\n2', gen(6, 6, 9), gen(50, 30, 100), gen(8000, 8000, 10000), gen(8000, 4000, 10000), gen(8000, 7990, 2)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 8000) || !calk(q, 1, n) || t.length !== 2 + n + q) return 'dane'; if (!t.slice(2, 2 + n).every((v) => calk(v, 1, 10000))) return 'wartości'; const u = t.slice(2 + n); return new Set(u).size === q && u.every((x) => calk(x, 1, n)) ? null : 'numery'; },
            solve: (inp) => { const t = nums(inp), [n] = t; const v = [0, ...t.slice(2, 2 + n)]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); let s = 0; for (const x of t.slice(2 + n)) { const a = L.lewy(x), b = L.prawy(x); if (a && b) s += v[a] * v[b]; L.usun(x); } return String(s); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[8005], poprz[8005], v[8005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 1; i <= n; i++) cin >> v[i];
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    long long suma = 0;
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        int a = poprz[x], b = nast[x];
        if (a != 0 && b != n + 1) suma += 1LL * v[a] * v[b];
        nast[a] = b;
        poprz[b] = a;
    }
    cout << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-wytnij-kawalek', krok: 2, level: 'srednie',
            title: 'Wycinanie kawałka taśmy',
            short: 'Cały kawałek od a do b znika w O(1): wystarczy połączyć element przed a z elementem za b. Środka kawałka nawet nie dotykasz.',
            tags: ['usuwanie kawałka', 'poprz[a] i nast[b]', 'dwa przypisania'],
            statement: ['Na taśmie filmowej jest n klatek ponumerowanych od 1 do n, po kolei. Montażysta wycina q kawałków. Każde cięcie to para a b: klatka a leży na taśmie przed klatką b (albo a = b), a wycinane są klatki od a do b włącznie — cały kawałek naraz. Pozostałe końce taśmy montażysta skleja.',
                'Wypisz numery klatek, które zostały na taśmie, od początku do końca, albo PUSTO, jeśli nie zostało nic.',
                'Kawałek wycina się dokładnie tak jak jeden element: element przed a ma teraz wskazywać na element za b, i odwrotnie. Klatek ze środka kawałka nie trzeba nawet odwiedzać.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy para a b.'],
            output_format: ['Jeden wiersz: numery klatek, które zostały, albo PUSTO.'],
            constraints: ['1 ≤ n ≤ 4000', '1 ≤ q ≤ 2000', 'W chwili cięcia klatki a i b są na taśmie, a klatka a leży przed b albo a = b.'],
            examples: [{ input: '8 2\n3 5\n2 7', note: 'Po pierwszym cięciu zostaje 1 2 6 7 8. Drugie cięcie wycina 2 6 7 (klatki od 2 do 7, które jeszcze są na taśmie). Zostaje 1 8.' }],
            hint: R`int lewy = poprz[a], prawy = nast[b]; nast[lewy] = prawy; poprz[prawy] = lewy;. Klatki ze środka zostają z dawnymi wskaźnikami, ale spacer od nast[0] już do nich nie trafi — i dobrze, bo treść obiecuje, że nikt o nie nie zapyta.`,
            tests: (r) => {
                const gen = (n, q, maxDl) => {
                    const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1));
                    const out = [];
                    for (let k = 0; k < q && L.ile > 0; k++) {
                        const kol = L.kolejnosc();
                        const i = r.int(0, kol.length - 1), j = Math.min(kol.length - 1, i + r.int(0, maxDl));
                        out.push(`${kol[i]} ${kol[j]}`);
                        for (let p = i; p <= j; p++) L.usun(kol[p]);
                    }
                    return `${n} ${out.length}\n${out.join('\n')}`;
                };
                return ['1 1\n1 1', '3 1\n1 3', '5 2\n2 2\n1 3', gen(10, 3, 3), gen(60, 20, 4), gen(4000, 600, 3), gen(4000, 150, 30), gen(4000, 25, 200), gen(30, 30, 0), gen(6, 6, 2)];
            },
            check: (inp) => {
                const t = nums(inp), [n, q] = t; if (!calk(n, 1, 4000) || !calk(q, 1, 2000) || t.length !== 2 + 2 * q) return 'dane';
                const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1));
                for (let k = 0; k < q; k++) {
                    const a = t[2 + 2 * k], b = t[3 + 2 * k];
                    if (!calk(a, 1, n) || !calk(b, 1, n) || !L.jest[a] || !L.jest[b]) return 'klatki';
                    const kol = []; let i = a; while (i !== L.K && i !== b) { kol.push(i); i = L.nast[i]; } if (i !== b) return 'a po b';
                    kol.push(b); kol.forEach((x) => L.usun(x));
                }
                return null;
            },
            solve: (inp) => { const t = nums(inp), [n, q] = t; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); for (let k = 0; k < q; k++) { const a = t[2 + 2 * k], b = t[3 + 2 * k]; const lw = L.poprz[a], pr = L.nast[b]; L.nast[lw] = pr; L.poprz[pr] = lw; } const out = []; for (let i = L.nast[0]; i !== L.K; i = L.nast[i]) out.push(i); return lub(out); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        int a, b;
        cin >> a >> b;
        int lewy = poprz[a], prawy = nast[b];
        nast[lewy] = prawy;
        poprz[prawy] = lewy;
    }
    if (nast[0] == n + 1) cout << "PUSTO";
    for (int i = nast[0]; i != n + 1; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-zamkniete-przystanki', krok: 2, level: 'srednie',
            title: 'Zamknięte przystanki',
            short: 'Przystanki leżą przy jednej drodze. Gdy jeden zamykają, autobus jedzie od lewego sąsiada prosto do prawego — wypisz długość tego odcinka.',
            tags: ['pozycje w osobnej tablicy', 'odległość nowych sąsiadów', 'pierwszy i ostatni zostają'],
            statement: ['Przy prostej drodze stoi n przystanków ponumerowanych od 1 do n. Przystanek i stoi na kilometrze pᵢ, a p₁ < p₂ < … < pₙ. Autobus zatrzymuje się na każdym otwartym przystanku po kolei.',
                'Miasto zamyka po kolei q przystanków (każdy najwyżej raz). Pierwszy i ostatni przystanek nigdy nie są zamykane. Po każdym zamknięciu wypisz, ile kilometrów autobus jedzie teraz bez zatrzymania w miejscu, gdzie był zamknięty przystanek — czyli odległość między otwartymi przystankami, które stały tuż przed nim i tuż za nim.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n liczb p₁, …, pₙ.', 'W trzecim wierszu q różnych numerów zamykanych przystanków, w kolejności zamykania.'],
            output_format: ['q wierszy: długość odcinka bez zatrzymania po każdym zamknięciu.'],
            constraints: ['3 ≤ n ≤ 5000', '1 ≤ q ≤ min(n − 2, 2000)', '0 ≤ p₁ < p₂ < … < pₙ ≤ 10⁹', 'Zamykane są tylko przystanki od 2 do n − 1.'],
            examples: [{ input: '6 3\n0 4 10 11 20 30\n3 4 2', note: 'Po zamknięciu przystanku 3 autobus jedzie od przystanku 2 (km 4) do 4 (km 11): 7 km. Po zamknięciu 4 — od 2 (km 4) do 5 (km 20): 16 km. Po zamknięciu 2 — od 1 (km 0) do 5: 20 km.' }],
            hint: R`Węzły listy to numery przystanków, a kilometry są w tablicy p. Strażników tu nie potrzeba, bo pierwszy i ostatni zostają, ale nie zaszkodzą. Przed usunięciem x: cout << p[nast[x]] - p[poprz[x]] << "\n";.`,
            tests: (r) => {
                const poz = (n, max) => { const s = new Set(); while (s.size < n) s.add(r.int(0, max)); return [...s].sort((a, b) => a - b); };
                const gen = (n, q, max) => `${n} ${q}\n${poz(n, max).join(' ')}\n${rozne(r, n - 2, q).map((x) => x + 1).join(' ')}`;
                return ['3 1\n0 5 9\n2', '4 2\n1 2 3 4\n3 2', gen(7, 5, 50), gen(100, 98, 1000), gen(5000, 2000, 1000000000), gen(5000, 2000, 6000), gen(2002, 2000, 1000000000)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 3, 5000) || !calk(q, 1, Math.min(n - 2, 2000)) || t.length !== 2 + n + q) return 'dane'; const p = t.slice(2, 2 + n); if (!p.every((x, i) => calk(x, 0, 1e9) && (i === 0 || x > p[i - 1]))) return 'pozycje'; const u = t.slice(2 + n); return new Set(u).size === q && u.every((x) => calk(x, 2, n - 1)) ? null : 'numery'; },
            solve: (inp) => { const t = nums(inp), [n] = t; const p = [0, ...t.slice(2, 2 + n)]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); return t.slice(2 + n).map((x) => { const s = p[L.nast[x]] - p[L.poprz[x]]; L.usun(x); return s; }).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005], poprz[5005], p[5005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 1; i <= n; i++) cin >> p[i];
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        cout << p[nast[x]] - p[poprz[x]] << "\n";
        nast[poprz[x]] = nast[x];
        poprz[nast[x]] = poprz[x];
    }
    return 0;
}`,
        },
        {
            id: 'li-wielkie-usuwanie', krok: 2, level: 'trudne',
            title: 'Wielka zbiórka',
            short: 'Milion uczniów i milion wyczytań z generatora. Vector z erase nie zdąży — lista na tablicach robi każde wyjście w O(1).',
            tags: ['generator danych', 'O(1) zamiast O(n)', 'flaga i suma sąsiadów'],
            statement: ['Na wielkiej zbiórce stoi w szeregu n uczniów ponumerowanych od 1 do n, po kolei. Dyrektor wyczytuje q numerów, a liczy je generatorem: x₁ = s, a każde następne xᵢ = (xᵢ₋₁ · a + b) mod n. W i-tym kroku wyczytany jest uczeń numer xᵢ + 1. Jeśli stoi w szeregu, wychodzi z niego; jeśli wyszedł już wcześniej, nic się nie dzieje.',
                'Policz, ilu uczniów zostanie w szeregu, oraz sumę numerów sąsiadów wszystkich wychodzących: za każde wyjście dodaj numer lewego i numer prawego sąsiada w chwili wyjścia (brak sąsiada liczy się jako 0).',
                'Uwaga na czas: vector i erase przesuwa przy każdym wyjściu wszystkich uczniów stojących dalej, a uczniów może być milion. Iloczyn xᵢ₋₁ · a licz w long long.'],
            input_format: ['Jeden wiersz: pięć liczb n, q, s, a, b.'],
            output_format: ['Dwie liczby: ilu uczniów zostało w szeregu i suma numerów sąsiadów wychodzących.'],
            constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ q ≤ 1 000 000', '0 ≤ s, a, b < n'],
            examples: [{ input: '7 6 3 3 2', note: 'Generator daje 3, 4, 0, 2, 1, 5, więc wychodzą po kolei uczniowie 4, 5, 1, 3, 2 i 6. Sąsiedzi: 3 + 5, 3 + 6, 0 + 2, 2 + 6, 0 + 6 i 0 + 7 — razem 40. Zostaje tylko uczeń 7.' },
                { input: '4 5 1 1 2', note: 'Generator daje 1, 3, 1, 3, 1, czyli uczniów 2, 4, 2, 4, 2. Uczeń 2 wychodzi spomiędzy 1 i 3 (4 punkty), uczeń 4 — z brzegu obok 3 (3 punkty). Kolejne wyczytania nic nie zmieniają. Zostają dwaj uczniowie, suma 7.' }],
            hint: R`long long x = s; for (int i = 0; i < q; i++) { if (i > 0) x = (x * a + b) % n; int u = x + 1; if (usuniety[u]) continue; … }. Tablice nast, poprz i usuniety muszą mieć ponad milion pól — zrób je globalne. Suma sąsiadów jest duża: long long.`,
            time_limit: '1 s',
            tests: (r) => {
                const pelny = (n) => { // generator, który obchodzi wszystkie liczby 0..n−1 (warunki Hulla–Dobella)
                    let rad = 1, m = n; for (let p = 2; p * p <= m; p++) if (m % p === 0) { rad *= p; while (m % p === 0) m /= p; } if (m > 1) rad *= m;
                    if (n % 4 === 0 && rad % 4 !== 0) rad *= 2;
                    const nwd = (x, y) => (y ? nwd(y, x % y) : x);
                    let b; do { b = r.int(1, n - 1); } while (nwd(b, n) !== 1);
                    const a = (1 + rad * r.int(1, Math.max(1, Math.floor((n - 2) / rad)))) % n;
                    return `${r.int(0, n - 1)} ${a} ${b}`;
                };
                return ['1 1 0 0 0', '1 5 0 0 0', '2 2 0 0 1', '3 3 2 2 2', '10 30 1 3 7', `1000000 1000000 ${pelny(1000000)}`, `999983 999983 5 1 777`, `1000000 1000000 ${r.int(0, 999999)} ${r.int(0, 999999)} ${r.int(0, 999999)}`,
                    `1000000 300000 ${pelny(1000000)}`, `200000 1000000 ${pelny(200000)}`, `65536 65536 ${pelny(65536)}`];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 5) return 'dane'; const [n, q, s, a, b] = t; return calk(n, 1, 1e6) && calk(q, 1, 1e6) && [s, a, b].every((x) => calk(x, 0, n - 1)) ? null : 'zakresy'; },
            solve: (inp) => {
                const [n, q, s, a, b] = nums(inp);
                const nast = new Int32Array(n + 2), poprz = new Int32Array(n + 2), us = new Uint8Array(n + 2);
                for (let i = 0; i <= n; i++) { nast[i] = i + 1; poprz[i + 1] = i; }
                let x = s, zost = n, suma = 0;
                for (let i = 0; i < q; i++) {
                    if (i > 0) x = (x * a + b) % n;
                    const u = x + 1;
                    if (us[u]) continue;
                    us[u] = 1; zost--;
                    const L = poprz[u], Pp = nast[u];
                    suma += L + (Pp === n + 1 ? 0 : Pp);
                    nast[L] = Pp; poprz[Pp] = L;
                }
                return `${zost} ${suma}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 1000005;
int nast[N], poprz[N];
bool usuniety[N];
int main() {
    long long n, q, s, a, b;
    cin >> n >> q >> s >> a >> b;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
        usuniety[i] = false;
    }
    long long x = s, zostalo = n, suma = 0;
    for (int i = 0; i < q; i++) {
        if (i > 0) x = (x * a + b) % n;
        int u = x + 1;
        if (usuniety[u]) continue;
        usuniety[u] = true;
        zostalo--;
        int lewy = poprz[u], prawy = nast[u];
        suma += lewy + (prawy == n + 1 ? 0 : prawy);
        nast[lewy] = prawy;
        poprz[prawy] = lewy;
    }
    cout << zostalo << " " << suma << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 3 · wstawianie i przestawianie
        {
            id: 'li-wstaw-za', krok: 3, level: 'latwe',
            title: 'Nowi w szeregu',
            short: 'Nowy uczeń staje zaraz za kolegą: cztery przypisania wstawZa(x, y). Nowi dostają kolejne numery, a strażnik końca — numer większy od wszystkich.',
            tags: ['wstawZa(x, y)', 'najpierw z = nast[x]', 'strażnik n + q + 1'],
            statement: ['W szeregu stoi n uczniów ponumerowanych od 1 do n, po kolei. Potem przychodzi q nowych uczniów. Nowi dostają kolejne numery: pierwszy n + 1, drugi n + 2 i tak dalej. Każdy nowy staje w szeregu zaraz za (czyli na prawo od) kolegą, którego numer podano — kolega może być też jednym z wcześniejszych nowych.',
                'Wypisz numery wszystkich uczniów w szeregu od lewej do prawej po przyjściu wszystkich nowych.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu q liczb: i-ta z nich to numer kolegi, za którym staje uczeń n + i.'],
            output_format: ['Jeden wiersz: n + q numerów uczniów od lewej do prawej.'],
            constraints: ['1 ≤ n', '1 ≤ q', 'n + q ≤ 4000', 'Uczeń n + i staje za kimś, kto już stoi w szeregu (numer od 1 do n + i − 1).'],
            examples: [{ input: '3 3\n1 4 3', note: 'Uczeń 4 staje za 1: 1 4 2 3. Uczeń 5 staje za 4: 1 4 5 2 3. Uczeń 6 staje za 3, czyli na samym końcu: 1 4 5 2 3 6.' }],
            hint: R`Strażnik końca to K = n + q + 1 — większy od każdego numeru, jaki się pojawi. void wstawZa(int x, int y) { int z = nast[x]; nast[x] = y; poprz[y] = x; nast[y] = z; poprz[z] = y; }. Szereg 1..n zbudujesz tak samo: wstawZa(i - 1, i) dla i od 1 do n.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${Array.from({ length: q }, (_, i) => r.int(1, n + i)).join(' ')}`;
                return ['1 1\n1', '2 2\n2 3', '2 3\n1 1 1', gen(5, 5), gen(20, 80), gen(1, 3999), gen(2000, 2000), gen(3999, 1)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 4000) || !calk(q, 1, 4000) || n + q > 4000 || t.length !== 2 + q) return 'dane'; return t.slice(2).every((x, i) => calk(x, 1, n + i)) ? null : 'kolega'; },
            solve: (inp) => { const t = nums(inp), [n, q] = t; const L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)); t.slice(2).forEach((x, i) => L.wstawZa(x, n + i + 1)); return L.kolejnosc().join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int n, q;
    cin >> n >> q;
    int K = n + q + 1;
    nast[0] = K;
    poprz[K] = 0;
    for (int i = 1; i <= n; i++) wstawZa(i - 1, i);
    for (int i = 1; i <= q; i++) {
        int x;
        cin >> x;
        wstawZa(x, n + i);
    }
    for (int i = nast[0]; i != K; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-za-i-przed', krok: 3, level: 'latwe',
            title: 'Za kim, przed kim',
            short: 'Z x — nowy staje za x, P x — przed x. Wstawienie przed x to wstawienie za poprz[x], więc wystarczy jedna funkcja.',
            tags: ['wstawPrzed = wstawZa(poprz[x])', 'polecenia', 'kolejne numery'],
            statement: ['W szeregu stoi n uczniów ponumerowanych od 1 do n, po kolei. Przychodzi q nowych uczniów z numerami n + 1, n + 2, …, n + q. Dla każdego nowego dostajesz polecenie: Z x — nowy staje zaraz za uczniem x (na prawo od niego), albo P x — nowy staje zaraz przed uczniem x (na lewo od niego).',
                'Wypisz końcowy szereg od lewej do prawej.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy polecenie Z x albo P x dla kolejnego nowego ucznia.'],
            output_format: ['Jeden wiersz: n + q numerów uczniów od lewej do prawej.'],
            constraints: ['1 ≤ n', '1 ≤ q', 'n + q ≤ 4000', 'W poleceniu dla ucznia n + i numer x jest od 1 do n + i − 1.'],
            examples: [{ input: '2 3\nP 1\nZ 3\nP 2', note: 'Uczeń 3 staje przed 1: 3 1 2. Uczeń 4 staje za 3: 3 4 1 2. Uczeń 5 staje przed 2: 3 4 1 5 2.' }],
            hint: R`Wstawić y przed x to to samo co wstawić y za tym, kto stoi przed x: wstawZa(poprz[x], y). Dzięki strażnikowi 0 działa to także wtedy, gdy x stoi na samym początku.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${Array.from({ length: q }, (_, i) => `${r.pick(['Z', 'P'])} ${r.int(1, n + i)}`).join('\n')}`;
                return ['1 1\nP 1', '1 2\nZ 1\nP 2', '3 2\nP 3\nZ 3', gen(5, 6), gen(30, 70), gen(2000, 2000), gen(1, 3999), gen(3000, 1000)];
            },
            check: (inp) => { const t = toks(inp), n = +t[0], q = +t[1]; if (!calk(n, 1, 4000) || !calk(q, 1, 4000) || n + q > 4000 || t.length !== 2 + 2 * q) return 'dane'; for (let i = 0; i < q; i++) if (!['Z', 'P'].includes(t[2 + 2 * i]) || !calk(+t[3 + 2 * i], 1, n + i)) return 'polecenie'; return null; },
            solve: (inp) => { const t = toks(inp), n = +t[0], q = +t[1]; const L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)); for (let i = 0; i < q; i++) { const x = +t[3 + 2 * i]; if (t[2 + 2 * i] === 'Z') L.wstawZa(x, n + i + 1); else L.wstawPrzed(x, n + i + 1); } return L.kolejnosc().join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int n, q;
    cin >> n >> q;
    int K = n + q + 1;
    nast[0] = K;
    poprz[K] = 0;
    for (int i = 1; i <= n; i++) wstawZa(i - 1, i);
    for (int i = 1; i <= q; i++) {
        char c;
        int x;
        cin >> c >> x;
        if (c == 'Z') wstawZa(x, n + i);
        else wstawZa(poprz[x], n + i);
    }
    for (int i = nast[0]; i != K; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-wpychanie-do-kolejki', krok: 3, level: 'latwe',
            title: 'Kolejka do kina',
            short: 'Każdy przychodzący staje na końcu albo zaraz za kolegą. Koniec kolejki to „za poprz[K]”, czyli za tym, kto stoi przed strażnikiem końca.',
            tags: ['pusta lista na start', 'wstawianie na koniec', 'wstawZa'],
            statement: ['Przed kinem nie ma jeszcze nikogo. Kolejno przychodzi q osób, ponumerowanych od 1 do q w kolejności przychodzenia. Osoba numer i albo staje na końcu kolejki, albo — jeśli zobaczy w kolejce kolegę — wpycha się zaraz za niego.',
                'Wypisz kolejkę od początku (od kasy) do końca, gdy przyjdą już wszyscy.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W i-tym z kolejnych q wierszy liczba: 0 — osoba i staje na końcu kolejki, albo numer kolegi x (1 ≤ x < i), za którym się wpycha.'],
            output_format: ['Jeden wiersz: numery osób od początku do końca kolejki.'],
            constraints: ['1 ≤ q ≤ 4000'],
            examples: [{ input: '5\n0\n0\n1\n0\n3', note: 'Po kolei: [1], [1 2], osoba 3 wpycha się za 1: [1 3 2], osoba 4 na koniec: [1 3 2 4], osoba 5 za 3: [1 3 5 2 4].' }],
            hint: R`Lista zaczyna się pusta: nast[0] = K; poprz[K] = 0; z K = q + 1. Ostatni w kolejce to poprz[K], więc „na koniec” znaczy wstawZa(poprz[K], i). Pierwsza osoba trafi wtedy za strażnika 0 — tak ma być.`,
            tests: (r) => {
                const gen = (q, p0) => `${q}\n${Array.from({ length: q }, (_, i) => (i === 0 || r() < p0 ? 0 : r.int(1, i))).join('\n')}`;
                return ['1\n0', '2\n0\n1', '3\n0\n0\n2', gen(8, 0.4), gen(100, 0.2), gen(4000, 0.5), gen(4000, 0.02), gen(4000, 0.98)];
            },
            check: (inp) => { const t = nums(inp), q = t[0]; if (!calk(q, 1, 4000) || t.length !== q + 1) return 'dane'; return t.slice(1).every((x, i) => x === 0 || calk(x, 1, i)) ? null : 'kolega'; },
            solve: (inp) => { const t = nums(inp), q = t[0]; const L = new Lista(q); t.slice(1).forEach((x, i) => L.wstawZa(x === 0 ? L.poprz[L.K] : x, i + 1)); return L.kolejnosc().join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int q;
    cin >> q;
    int K = q + 1;
    nast[0] = K;
    poprz[K] = 0;
    for (int i = 1; i <= q; i++) {
        int x;
        cin >> x;
        if (x == 0) wstawZa(poprz[K], i);
        else wstawZa(x, i);
    }
    for (int i = nast[0]; i != K; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-przenies-za', krok: 3, level: 'srednie',
            title: 'Przesiadki',
            short: 'Dziecko x przesiada się zaraz za dziecko y: najpierw usun(x), potem wstawZa(y, x). Dwie gotowe funkcje i przenoszenie w O(1).',
            tags: ['przenoszenie = usun + wstawZa', 'x ≠ y', 'O(1) na polecenie'],
            statement: ['W rzędzie krzeseł siedzi n dzieci ponumerowanych od 1 do n, po kolei. Pani wydaje q poleceń „x y”: dziecko x wstaje ze swojego miejsca i siada zaraz za dzieckiem y (na prawo od niego). Pozostałe dzieci przesuwają się tak, żeby nie było luk.',
                'Wypisz kolejność dzieci po wszystkich poleceniach.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy dwie różne liczby x y.'],
            output_format: ['Jeden wiersz: numery dzieci od lewej do prawej.'],
            constraints: ['2 ≤ n ≤ 4000', '1 ≤ q ≤ 4000', 'x ≠ y'],
            examples: [{ input: '5 3\n1 3\n5 1\n2 4', note: 'Po kolei: 2 3 1 4 5, potem 2 3 1 5 4, potem 3 1 5 4 2.' }],
            hint: R`usun(x); wstawZa(y, x);. Jeśli x już siedzi zaraz za y, nic się nie zmieni — i dobrze. Dlaczego treść zakazuje x == y? Spróbuj na kartce: po usun(x) wywołanie wstawZa(x, x) czyta wskaźniki elementu, którego już nie ma na liście.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${Array.from({ length: q }, () => { const x = r.int(1, n); let y; do { y = r.int(1, n); } while (y === x); return `${x} ${y}`; }).join('\n')}`;
                return ['2 1\n1 2', '2 1\n2 1', '3 2\n3 2\n1 3', gen(6, 8), gen(50, 200), gen(4000, 4000), gen(10, 4000), gen(4000, 30)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 2, 4000) || !calk(q, 1, 4000) || t.length !== 2 + 2 * q) return 'dane'; for (let i = 0; i < q; i++) { const x = t[2 + 2 * i], y = t[3 + 2 * i]; if (!calk(x, 1, n) || !calk(y, 1, n) || x === y) return 'para'; } return null; },
            solve: (inp) => { const t = nums(inp), [n, q] = t; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); for (let i = 0; i < q; i++) { const x = t[2 + 2 * i], y = t[3 + 2 * i]; L.usun(x); L.wstawZa(y, x); } return L.kolejnosc().join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
void usun(int x) {
    nast[poprz[x]] = nast[x];
    poprz[nast[x]] = poprz[x];
}
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        int x, y;
        cin >> x >> y;
        usun(x);
        wstawZa(y, x);
    }
    for (int i = nast[0]; i != n + 1; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-na-poczatek-i-koniec', krok: 3, level: 'srednie',
            title: 'Na początek albo na koniec',
            short: 'P x — książka na lewy brzeg półki, K x — na prawy. Strażnicy zamieniają oba polecenia w zwykłe przenoszenie: za 0 albo za poprz[n + 1].',
            tags: ['przenoszenie za strażnika', 'P i K', 'książka już na brzegu'],
            statement: ['Na półce stoi n książek ponumerowanych od 1 do n, po kolei od lewej. Bibliotekarka wykonuje q poleceń: P x — wyjmuje książkę x i wstawia ją na sam początek półki (z lewej), K x — wyjmuje książkę x i wstawia ją na sam koniec półki (z prawej).',
                'Wypisz kolejność książek po wszystkich poleceniach.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy polecenie P x albo K x.'],
            output_format: ['Jeden wiersz: numery książek od lewej do prawej.'],
            constraints: ['1 ≤ n ≤ 4000', '1 ≤ q ≤ 4000'],
            examples: [{ input: '5 4\nK 2\nP 4\nK 1\nP 2', note: 'Po kolei: 1 3 4 5 2, potem 4 1 3 5 2, potem 4 3 5 2 1, a na końcu 2 4 3 5 1.' }],
            hint: R`P x: usun(x); wstawZa(0, x);. K x: usun(x); wstawZa(poprz[n + 1], x);. Uwaga na kolejność: poprz[n + 1] odczytaj dopiero po usun(x) — gdy x był ostatni, przed usunięciem poprz[n + 1] to on sam.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q}\n${Array.from({ length: q }, () => `${r.pick(['P', 'K'])} ${r.int(1, n)}`).join('\n')}`;
                return ['1 2\nP 1\nK 1', '3 2\nK 3\nP 1', '3 3\nK 1\nK 2\nK 3', gen(6, 10), gen(60, 300), gen(4000, 4000), gen(5, 4000), gen(4000, 15)];
            },
            check: (inp) => { const t = toks(inp), n = +t[0], q = +t[1]; if (!calk(n, 1, 4000) || !calk(q, 1, 4000) || t.length !== 2 + 2 * q) return 'dane'; for (let i = 0; i < q; i++) if (!['P', 'K'].includes(t[2 + 2 * i]) || !calk(+t[3 + 2 * i], 1, n)) return 'polecenie'; return null; },
            solve: (inp) => { const t = toks(inp), n = +t[0], q = +t[1]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); for (let i = 0; i < q; i++) { const x = +t[3 + 2 * i]; L.usun(x); if (t[2 + 2 * i] === 'P') L.wstawZa(0, x); else L.wstawZa(L.poprz[L.K], x); } return L.kolejnosc().join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
void usun(int x) {
    nast[poprz[x]] = nast[x];
    poprz[nast[x]] = poprz[x];
}
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        char c;
        int x;
        cin >> c >> x;
        usun(x);
        if (c == 'P') wstawZa(0, x);
        else wstawZa(poprz[n + 1], x);
    }
    for (int i = nast[0]; i != n + 1; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-zamiana-miejscami', krok: 3, level: 'srednie',
            title: 'Zamiana miejscami',
            short: 'Dwoje dzieci zamienia się miejscami. Gdy stoją daleko — usuń oboje i wstaw każde za dawnego sąsiada drugiego. Gdy stoją obok siebie — uwaga, pułapka.',
            tags: ['zamiana dwóch elementów', 'sąsiedzi to osobny przypadek', 'najpierw zapamiętaj poprz'],
            statement: ['W rzędzie stoi n dzieci ponumerowanych od 1 do n, po kolei. Pani wydaje q poleceń „x y”: dzieci x i y zamieniają się miejscami (x staje tam, gdzie stało y, a y — tam, gdzie stało x). Dzieci mogą stać daleko od siebie albo tuż obok siebie.',
                'Wypisz kolejność dzieci po wszystkich poleceniach.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy dwie różne liczby x y.'],
            output_format: ['Jeden wiersz: numery dzieci od lewej do prawej.'],
            constraints: ['2 ≤ n ≤ 4000', '1 ≤ q ≤ 4000', 'x ≠ y'],
            examples: [{ input: '5 3\n1 5\n2 3\n5 2', note: 'Po kolei: 5 2 3 4 1, potem 5 3 2 4 1 (2 i 3 stały obok siebie), a na końcu 2 3 5 4 1.' }],
            hint: R`Jeśli nast[y] == x, zamień nazwy: swap(x, y). Gdy teraz nast[x] == y (stoją obok siebie): usun(x); wstawZa(y, x);. W przeciwnym razie: int a = poprz[x], b = poprz[y]; usun(x); usun(y); wstawZa(a, y); wstawZa(b, x);.`,
            tests: (r) => {
                const gen = (n, q, blisko) => `${n} ${q}\n${Array.from({ length: q }, () => { const x = r.int(1, n); let y; do { y = r() < blisko ? x + r.pick([-1, 1]) : r.int(1, n); } while (y === x || y < 1 || y > n); return `${x} ${y}`; }).join('\n')}`;
                return ['2 1\n1 2', '2 2\n2 1\n2 1', '3 3\n1 2\n1 3\n3 2', gen(6, 10, 0.5), gen(40, 300, 0.3), gen(4000, 4000, 0.2), gen(4, 4000, 0), gen(4000, 4000, 0)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 2, 4000) || !calk(q, 1, 4000) || t.length !== 2 + 2 * q) return 'dane'; for (let i = 0; i < q; i++) { const x = t[2 + 2 * i], y = t[3 + 2 * i]; if (!calk(x, 1, n) || !calk(y, 1, n) || x === y) return 'para'; } return null; },
            solve: (inp) => {
                const t = nums(inp), [n, q] = t; const pos = Array.from({ length: n }, (_, i) => i + 1); const gdzie = [0, ...pos.map((_, i) => i)];
                for (let i = 0; i < q; i++) { const x = t[2 + 2 * i], y = t[3 + 2 * i]; const a = gdzie[x], b = gdzie[y]; pos[a] = y; pos[b] = x; gdzie[x] = b; gdzie[y] = a; }
                return pos.join(' ');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
void usun(int x) {
    nast[poprz[x]] = nast[x];
    poprz[nast[x]] = poprz[x];
}
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
void zamien(int x, int y) {
    if (nast[y] == x) swap(x, y);
    if (nast[x] == y) {
        usun(x);
        wstawZa(y, x);
        return;
    }
    int a = poprz[x], b = poprz[y];
    usun(x);
    usun(y);
    wstawZa(a, y);
    wstawZa(b, x);
}
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        int x, y;
        cin >> x >> y;
        zamien(x, y);
    }
    for (int i = nast[0]; i != n + 1; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-odwracanie-flaga', krok: 3, level: 'srednie',
            title: 'Odwracanie w mgnieniu oka',
            short: 'ODWROC odwraca cały szereg — ale zamiast przepinać n wskaźników, przełącz jedną zmienną bool. Pierwszy i ostatni zamieniają się rolami.',
            tags: ['flaga odwrócenia', 'nast[0] albo poprz[K]', 'wypisywanie w obie strony'],
            statement: ['W szeregu stoją liczby od 1 do n, po kolei. Wykonaj q poleceń: USUN x — liczba x wychodzi z szeregu (na pewno w nim jest); ODWROC — cały szereg odwraca się (pierwszy staje się ostatnim); PIERWSZY — wypisz liczbę, która stoi teraz na początku szeregu; OSTATNI — wypisz liczbę z końca szeregu. Gdy szereg jest pusty, PIERWSZY i OSTATNI wypisują PUSTO.',
                'Po wszystkich poleceniach wypisz jeszcze cały szereg od początku do końca (albo PUSTO).',
                'Odwracanie wszystkich wskaźników przy każdym ODWROC kosztowałoby n kroków. Wystarczy zapamiętać, czy szereg jest odwrócony: odwrócony szereg czyta się tą samą listą — tylko od strażnika końca, idąc po poprz.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia PIERWSZY i OSTATNI jeden wiersz z odpowiedzią, a na końcu wiersz z całym szeregiem.'],
            constraints: ['1 ≤ n ≤ 2000', '1 ≤ q ≤ 2500'],
            examples: [{ input: '5 7\nPIERWSZY\nODWROC\nPIERWSZY\nUSUN 5\nPIERWSZY\nOSTATNI\nODWROC', note: 'Na początku pierwsza jest 1. Po odwróceniu szereg to 5 4 3 2 1. Po usunięciu piątki: 4 3 2 1 — pierwsza 4, ostatnia 1. Po drugim odwróceniu szereg wraca do kolejności 1 2 3 4.' }],
            hint: R`bool odwrocony = false; ODWROC: odwrocony = !odwrocony;. PIERWSZY: int x = odwrocony ? poprz[K] : nast[0];, gdzie K = n + 1 — a gdy x to strażnik (0 albo K), szereg jest pusty. Usuwanie działa tak samo w obu kierunkach.`,
            tests: (r) => {
                const gen = (n, q, pUs) => {
                    const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); const out = [];
                    for (let i = 0; i < q; i++) {
                        const x = r();
                        if (x < pUs && L.ile) { const kol = L.kolejnosc(); const u = r.pick(kol); L.usun(u); out.push(`USUN ${u}`); } else out.push(r.pick(['ODWROC', 'PIERWSZY', 'OSTATNI', 'ODWROC']));
                    }
                    return `${n} ${q}\n${out.join('\n')}`;
                };
                return ['1 3\nPIERWSZY\nUSUN 1\nOSTATNI', '2 4\nODWROC\nOSTATNI\nUSUN 1\nPIERWSZY', '3 1\nODWROC', gen(6, 15, 0.3), gen(50, 200, 0.3), gen(2000, 2500, 0.5), gen(2000, 2500, 0.05), gen(300, 2500, 0.15)];
            },
            check: (inp) => {
                const t = toks(inp), n = +t[0], q = +t[1]; if (!calk(n, 1, 2000) || !calk(q, 1, 2500)) return 'dane';
                const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); let k = 2, ile = 0;
                for (let i = 0; i < q; i++) { const c = t[k++]; ile++; if (c === 'USUN') { const x = +t[k++]; if (!calk(x, 1, n) || !L.jest[x]) return 'usun'; L.usun(x); } else if (!['ODWROC', 'PIERWSZY', 'OSTATNI'].includes(c)) return 'polecenie'; }
                return k === t.length && ile === q ? null : 'liczba poleceń';
            },
            solve: (inp) => {
                const t = toks(inp), n = +t[0], q = +t[1]; const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); let odw = false, k = 2; const out = [];
                for (let i = 0; i < q; i++) {
                    const c = t[k++];
                    if (c === 'USUN') L.usun(+t[k++]);
                    else if (c === 'ODWROC') odw = !odw;
                    else { const pierwszy = c === 'PIERWSZY'; const x = pierwszy !== odw ? L.pierwszy() : L.ostatni(); out.push(L.ile ? String(x) : 'PUSTO'); }
                }
                const kol = L.kolejnosc(); if (odw) kol.reverse(); out.push(lub(kol));
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[2005], poprz[2005];
int main() {
    int n, q;
    cin >> n >> q;
    int K = n + 1;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    bool odwrocony = false;
    for (int i = 0; i < q; i++) {
        string p;
        cin >> p;
        if (p == "USUN") {
            int x;
            cin >> x;
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
        } else if (p == "ODWROC") {
            odwrocony = !odwrocony;
        } else {
            bool zPoczatku = (p == "PIERWSZY") != odwrocony;
            int x = zPoczatku ? nast[0] : poprz[K];
            if (x == 0 || x == K) cout << "PUSTO\n";
            else cout << x << "\n";
        }
    }
    if (nast[0] == K) cout << "PUSTO";
    else if (!odwrocony)
        for (int i = nast[0]; i != K; i = nast[i]) cout << i << " ";
    else
        for (int i = poprz[K]; i != 0; i = poprz[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-pudelka-w-rzedzie', krok: 3, level: 'trudne',
            title: 'Pudełka w rzędzie',
            short: 'Cztery polecenia naraz: przed, za, zamiana i odwrócenie całego rzędu flagą. Po odwróceniu „na lewo od” w pamięci znaczy „za”.',
            tags: ['przenoszenie przed i za', 'zamiana', 'flaga odwrócenia'],
            statement: ['W rzędzie stoi n pudełek ponumerowanych od 1 do n, po kolei od lewej. Wykonaj m poleceń:',
                '1 X Y — przestaw pudełko X tak, żeby stało zaraz na lewo od pudełka Y; 2 X Y — przestaw pudełko X tak, żeby stało zaraz na prawo od Y; 3 X Y — zamień pudełka X i Y miejscami; 4 — odwróć cały rząd. W poleceniach 1–3 zawsze X ≠ Y. Jeśli X już stoi tam, gdzie ma stanąć, nic się nie zmienia.',
                'Na koniec policz sumę numerów pudełek stojących na nieparzystych miejscach licząc od lewej (na miejscu 1, 3, 5, …).'],
            input_format: ['W pierwszym wierszu liczby n i m.', 'W każdym z kolejnych m wierszy jedno polecenie.'],
            output_format: ['Jedna liczba — suma numerów pudełek na nieparzystych miejscach.'],
            constraints: ['2 ≤ n ≤ 100 000', '1 ≤ m ≤ 5000'],
            examples: [{ input: '6 4\n1 1 4\n2 3 5\n3 1 6\n4', note: 'Po kolei: 2 3 1 4 5 6, potem 2 1 4 5 3 6, potem 2 6 4 5 3 1, a po odwróceniu 1 3 5 4 6 2. Na miejscach 1, 3 i 5 stoją 1, 5 i 6 — suma 12.' }],
            hint: R`Gdy rząd jest odwrócony (flaga), „na lewo od Y” w pamięci znaczy „za Y” — polecenia 1 i 2 zamieniają się rolami. Zamiana i usuwanie działają tak samo w obu kierunkach. Na końcu przejdź listę w widocznym kierunku (od nast[0] albo od poprz[K]) i sumuj co drugi element w long long.`,
            tests: (r) => {
                const gen = (n, m, p4) => `${n} ${m}\n${Array.from({ length: m }, () => { if (r() < p4) return '4'; const x = r.int(1, n); let y; do { y = r() < 0.3 ? x + r.pick([-1, 1]) : r.int(1, n); } while (y === x || y < 1 || y > n); return `${r.int(1, 3)} ${x} ${y}`; }).join('\n')}`;
                return ['2 1\n4', '2 1\n1 2 1', '3 2\n3 1 3\n4', '4 3\n2 1 4\n4\n1 4 2', gen(7, 20, 0.2), gen(30, 300, 0.1), gen(100000, 5000, 0.1), gen(99999, 5000, 0.4), gen(10, 5000, 0.25), gen(2000, 5000, 0.02)];
            },
            check: (inp) => { const t = linie(inp.trim()); const [n, m] = t[0].split(' ').map(Number); if (!calk(n, 2, 100000) || !calk(m, 1, 5000) || t.length !== m + 1) return 'dane'; for (const w of t.slice(1)) { const p = w.split(' ').map(Number); if (p[0] === 4 ? p.length !== 1 : (p.length !== 3 || !calk(p[0], 1, 3) || !calk(p[1], 1, n) || !calk(p[2], 1, n) || p[1] === p[2])) return 'polecenie'; } return null; },
            solve: (inp) => {
                const t = linie(inp.trim()); const [n] = t[0].split(' ').map(Number);
                const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)); let odw = false;
                const zamien = (x, y) => { if (L.nast[y] === x) [x, y] = [y, x]; if (L.nast[x] === y) { L.usun(x); L.wstawZa(y, x); return; } const a = L.poprz[x], b = L.poprz[y]; L.usun(x); L.usun(y); L.wstawZa(a, y); L.wstawZa(b, x); };
                for (const w of t.slice(1)) {
                    const [c, x, y] = w.split(' ').map(Number);
                    if (c === 4) { odw = !odw; continue; }
                    if (c === 3) { zamien(x, y); continue; }
                    const zaY = (c === 2) !== odw;
                    L.usun(x);
                    if (zaY) L.wstawZa(y, x); else L.wstawPrzed(y, x);
                }
                const kol = L.kolejnosc(); if (odw) kol.reverse();
                let s = 0; for (let i = 0; i < kol.length; i += 2) s += kol[i];
                return String(s);
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 100005;
int nast[N], poprz[N];
void usun(int x) {
    nast[poprz[x]] = nast[x];
    poprz[nast[x]] = poprz[x];
}
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
void zamien(int x, int y) {
    if (nast[y] == x) swap(x, y);
    if (nast[x] == y) {
        usun(x);
        wstawZa(y, x);
        return;
    }
    int a = poprz[x], b = poprz[y];
    usun(x);
    usun(y);
    wstawZa(a, y);
    wstawZa(b, x);
}
int main() {
    int n, m;
    cin >> n >> m;
    int K = n + 1;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    bool odwrocony = false;
    for (int i = 0; i < m; i++) {
        int c;
        cin >> c;
        if (c == 4) {
            odwrocony = !odwrocony;
            continue;
        }
        int x, y;
        cin >> x >> y;
        if (c == 3) {
            zamien(x, y);
            continue;
        }
        bool zaY = (c == 2) != odwrocony;
        usun(x);
        if (zaY) wstawZa(y, x);
        else wstawZa(poprz[y], x);
    }
    long long suma = 0;
    int miejsce = 1;
    if (!odwrocony) {
        for (int i = nast[0]; i != K; i = nast[i], miejsce++)
            if (miejsce % 2 == 1) suma += i;
    } else {
        for (int i = poprz[K]; i != 0; i = poprz[i], miejsce++)
            if (miejsce % 2 == 1) suma += i;
    }
    cout << suma << "\n";
    return 0;
}`,
        },
    ];
};
