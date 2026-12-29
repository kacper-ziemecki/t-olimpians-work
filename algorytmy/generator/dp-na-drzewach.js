// Treść lekcji „DP na drzewach” (od zera do finalisty OI). Budowanie strony: node algorytmy/generator/buduj.js dp-na-drzewach
// Tu: wstęp, rozpiska i części 1–6. Dalej: dp-na-drzewach-2.js (7–14) i dp-na-drzewach-3.js (15–18, baza, porady).
const S = require('./strona');
const { tekst, pod, uwaga, zapamietajto, ramka, wzorek, kod, obok, opis, tabela, quiz, kartka, cwiczenia, czesc, karty } = S;
const { drz, krokami, materialyHtml, zadaniaHtml, poziom, zadania, materialy } = require('./dp-na-drzewach-klocki');
const R = String.raw;
const ROADMAPA = '/net.html#temat=programowanie-dynamiczne/dp-na-drzewach';
const rys = (svg, o) => `<div class="reveal">${svg}${o ? opis(o) : ''}</div>`;
const koniec = (nr) => [cwiczenia(nr), materialyHtml(nr), zadaniaHtml(nr)];
const A = '1-2 1-3 2-4 2-5 3-6 6-7'; // drzewo, na którym liczymy w częściach 1–4
const A_WE = '1 2\n1 3\n2 4\n2 5\n3 6\n6 7';

const ileZad = Object.values(zadania).flat().length, ileOI = Object.values(zadania).flat().filter((z) => z.oi).length, ileMat = Object.values(materialy).flat().length;

// ================================================================== 00
const ROZPISKA = [
    [1, 'Drzewo w programie', 'Korzeń, ojciec, dzieci, liście, poddrzewo. Wczytanie krawędzi i przejście DFS-em.', 1, 'lista sąsiedztwa, rekurencja'],
    [2, 'Wynik z dzieci', 'Rozmiar, suma i wysokość poddrzewa. Najpierw dzieci, potem ojciec.', 1, 'część 1'],
    [3, 'Stan i decyzja', 'Co to jest DP na drzewie. Pięć pytań, od których zaczyna się każde zadanie. Drzewo o milionie wierzchołków.', 2, 'część 2'],
    [4, 'Wziąć czy nie wziąć', 'Dwa wyniki na wierzchołek: gdy v jest wybrany i gdy nie jest.', 2, 'część 3'],
    [5, 'Liczenie sposobów', 'Mnożenie po dzieciach, dodawanie po przypadkach, reszta z dzielenia.', 3, 'część 4, modulo'],
    [6, 'Średnica i ścieżki', 'Najdłuższa ścieżka, najlepsza ścieżka z wagami, szczyt ścieżki.', 2, 'część 3'],
    [7, 'Wkład krawędzi', 'Suma po wszystkich parach policzona krawędź po krawędzi: s · (n − s).', 2, 'część 2'],
    [8, 'Przekorzenianie: sumy', 'Wynik dla każdego wierzchołka jako korzenia w dwóch przejściach.', 3, 'części 2 i 7'],
    [9, 'Przekorzenianie: maksimum', 'Gdy nie da się odjąć dziecka: dwie najlepsze wartości, prefiksy i sufiksy po dzieciach.', 3, 'części 6 i 8'],
    [10, 'Więcej niż dwa stany', 'Strażnicy, zasięg, odległość do najbliższego wybranego.', 4, 'część 4'],
    [11, 'Plecak na drzewie', 'Tablica dp[v][k]: wybierz dokładnie k. Dlaczego to O(n²), a nie O(n³).', 4, 'część 3, plecak 0-1'],
    [12, 'Kolejność dzieci', 'Wynik zależy od tego, do którego dziecka idziesz najpierw. Sortowanie i zamiana sąsiadów.', 4, 'część 3, sortowanie'],
    [13, 'Zgadnij wynik', 'Wyszukiwanie binarne po odpowiedzi i sprawdzanie od liści.', 4, 'części 3 i 6'],
    [14, 'Rozłączne ścieżki', 'Podział drzewa na ścieżki, ścieżka „otwarta” i „zamknięta”.', 4, 'części 4 i 6'],
    [15, 'Mniejszy do większego', 'Scalanie zbiorów i tablic głębokości z poddrzew.', 4, 'część 2, set i map'],
    [16, 'Drzewo wirtualne', 'Dużo zapytań o małe zbiory wierzchołków. DP na ściśniętym drzewie.', 5, 'część 3, LCA'],
    [17, 'Prawie drzewa', 'Drzewo z jedną dodatkową krawędzią, kaktusy, drzewo DFS grafu.', 5, 'części 4 i 6, cykle w grafie'],
    [18, 'Zmiany w drzewie', 'Wagi się zmieniają, a wynik ma być od ręki. Co dalej po tej lekcji.', 5, 'drzewo przedziałowe'],
];
const wstep = czesc('jak-sie-uczyc', '00', 'Zanim zaczniesz', 'Od zera do zadań z finału OI',
    tekst(
        'Nie musisz wiedzieć, co to jest „programowanie dynamiczne na drzewach”. Zaczniemy od tego, czym jest drzewo, a skończymy na zadaniach z trzeciego etapu Olimpiady Informatycznej.',
        'Cały temat stoi na jednym pomyśle: <strong>każde dziecko liczy swój mały wynik i mówi go ojcu, a ojciec składa z nich swój</strong>. Pierwsze zadania mają jedną liczbę na wierzchołek. W trudniejszych tych liczb jest więcej i trzeba wymyślić, co dokładnie dziecko ma powiedzieć.',
        'Przydadzą się: <a href="../c++_logika/funkcje.html">funkcje</a>, <a href="../c++_logika/rekurencja.html">rekurencja</a>, <a href="../c++_logika/vector.html">vector</a>, <a href="../grafy.html#dfs">DFS na grafie</a> i <a href="../c++_logika/zlozonosc-czasowa.html">złożoność czasowa</a>. Zwykłe programowanie dynamiczne pomaga, ale do części 1–9 nie jest konieczne.',
    ),
    karty([
        ['CZĘŚCI 01–03', 'Start', 'Drzewo, DFS, wynik liczony od liści i pierwsze prawdziwe DP.'],
        ['CZĘŚCI 04–09', 'Fundament II etapu', 'Dwa stany, liczenie sposobów, średnica, wkład krawędzi, przekorzenianie.'],
        ['CZĘŚCI 10–14', 'Poziom olimpijski', 'Więcej stanów, plecak, kolejność dzieci, zgadywanie wyniku, ścieżki.'],
        ['CZĘŚCI 15–18', 'Finał OI', 'Mniejszy do większego, drzewo wirtualne, cykle i zmiany w drzewie.'],
    ]),
    uwaga('Jak się uczyć z tej lekcji', 'Idź po kolei: przeczytaj część, policz rysunki na kartce, przepisz program ręcznie. Potem zrób ćwiczenia ze sprawdzarką, a na końcu zadania z innych stron. Przejdź dalej, gdy zrobisz wszystkie ćwiczenia i co najmniej <strong>dwa zadania z listy</strong>. Nad jednym zadaniem posiedź co najmniej 40 minut, zanim zajrzysz do omówienia. Części 15–18 zostaw na czas, gdy zadania poziomu „II etap” wychodzą Ci bez pomocy.'),
    pod('Mapa lekcji'),
    `<div class="spis reveal">
<!-- spis -->
<!-- /spis -->
${ROZPISKA.slice(14).map(([nr, t]) => `<a class="spis-pozycja" href="#c${nr}"><span class="spis-nr">${nr}</span><span class="spis-nazwa">${t}</span><span class="spis-liczba">${zadania[nr].length} zadań</span></a>`.replace('>2 zadań<', '>2 zadania<')).join('\n')}
<a class="spis-pozycja spis-baza" href="#baza"><span class="spis-nr">★</span><span class="spis-nazwa">Wszystkie zadania od najłatwiejszego</span><span class="spis-liczba">${ileZad} zadań</span></a>
<a class="spis-pozycja" href="#porady"><span class="spis-nr">!</span><span class="spis-nazwa">Ściąga i częste błędy</span><span class="spis-liczba">ściąga</span></a>
</div>`,
);
const rozpiska = czesc('rozpiska', '★', 'Rozpiska zagadnień', 'Co wchodzi w skład DP na drzewach',
    tekst('To pełna lista zagadnień, w kolejności nauki. „Poziom” mówi, od jakich zadań dane zagadnienie zaczyna być potrzebne. „Najpierw” mówi, co trzeba umieć wcześniej.'),
    tabela(['nr', 'zagadnienie', 'o co chodzi', 'poziom', 'najpierw', 'zadania na liście', 'w tym z olimpiad'], ROZPISKA.map(([nr, t, o, p, w]) => [nr, `<a href="#c${nr}">${t}</a>`, o, poziom(p), w, zadania[nr].length, zadania[nr].filter((z) => z.oi).length || '—']), 'luzna rozp'),
    zapamietajto('Od czego zacząć, gdy masz mało czasu', 'Najpierw opanuj naprawdę dobrze części 1–9. Każda następna część z nich korzysta. Potem wybierz to, z czym masz kłopot w zadaniach.'),
);

// ================================================================== 01
const cz1 = czesc('c1', '01', 'Drzewo', 'Drzewo w programie',
    tekst('Wyobraź sobie firmę. Na górze jest prezes. Pod nim są kierownicy, a pod nimi pracownicy. Każdy poza prezesem ma <strong>dokładnie jednego</strong> szefa. Taki kształt nazywamy <strong>drzewem</strong>. Informatycy rysują je do góry nogami: korzeń jest na górze, a liście na dole.'),
    obok(rys(drz(A, { kl: { hl: '3 6 7', zm: '1' }, klk: { hl: '3-6 6-7' } }), 'Pomarańczowy: korzeń. Zielone: poddrzewo wierzchołka 3.'), [
        '<ul><li><strong>Korzeń</strong>: wierzchołek na samej górze, tutaj 1.</li><li><strong>Ojciec</strong>: sąsiad o jedno piętro wyżej. Ojcem 6 jest 3.</li><li><strong>Dzieci</strong>: sąsiedzi o jedno piętro niżej. Dzieci 2 to 4 i 5.</li><li><strong>Liść</strong>: wierzchołek bez dzieci. Tutaj 4, 5 i 7.</li><li><strong>Poddrzewo v</strong>: v i wszystko, co jest pod nim.</li><li><strong>Głębokość v</strong>: liczba krawędzi od korzenia do v.</li></ul>',
    ]),
    tekst('Dwa fakty, z których będziemy ciągle korzystać:', '<ul><li>Drzewo o n wierzchołkach ma zawsze <strong>n − 1 krawędzi</strong>. Każdy poza korzeniem ma jedną krawędź do ojca.</li><li>Między dowolnymi dwoma wierzchołkami jest <strong>dokładnie jedna</strong> ścieżka bez zawracania.</li></ul>'),
    pod('Jak drzewo wygląda na wejściu'),
    tekst('W zadaniach dostajesz zwykle liczbę n i n − 1 par „a b”. Nikt nie mówi, kto w parze jest ojcem. Dlatego zapisujemy obie strony: b do listy a oraz a do listy b. To zwykła <a href="../grafy.html#zapisywanie">lista sąsiedztwa</a>.', 'Potem wybieramy korzeń, najczęściej wierzchołek 1, i ruszamy z niego DFS-em. Gdy z wierzchołka v wchodzimy do u, to właśnie v zostaje ojcem u.'),
    obok(kod('drzewo.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> g[200001];

void dfs(int v, int ojciec, int gl) {
    cout << v << ": ojciec " << ojciec << ", glebokosc " << gl << "\n";
    for (int u : g[v]) {
        if (u == ojciec) continue;   // nie wracamy na górę
        dfs(u, v, gl + 1);
    }
}

int main() {
    cin >> n;
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    dfs(1, 0, 0);
    return 0;
}`, [['5\n1 2\n3 1\n3 4\n5 3', '1: ojciec 0, glebokosc 0\n2: ojciec 1, glebokosc 1\n3: ojciec 1, glebokosc 1\n4: ojciec 3, glebokosc 2\n5: ojciec 3, glebokosc 2']]), [
        'W zwykłym grafie potrzebna jest tablica <code>odwiedzony</code>, żeby nie chodzić w kółko. W drzewie <strong>nie ma cykli</strong>, więc jedyny sąsiad, u którego już byliśmy, to ojciec. Wystarczy go pominąć.',
        'Korzeń nie ma ojca, więc podajemy 0. Takiego wierzchołka nie ma, dlatego nikogo przez pomyłkę nie pominiemy.',
        'Każdą krawędź oglądamy dwa razy: raz z góry i raz z dołu. Całe przejście kosztuje <strong>O(n)</strong>.',
    ]),
    quiz('Patrz na drzewo z rysunku na początku tej części.', [
        { p: 'Ile wierzchołków ma poddrzewo wierzchołka 2?', o: '3', d: 'Wierzchołek 2 i jego dzieci 4 oraz 5. Sam wierzchołek też się liczy.' },
        { p: 'Jaka jest głębokość wierzchołka 7?', o: '3', d: 'Od korzenia idziemy krawędziami 1–3, 3–6 i 6–7.' },
        { p: 'Drzewo ma 100 wierzchołków. Ile ma krawędzi?', o: '99', d: 'Zawsze n − 1.' },
    ]),
    ...koniec(1),
);

// ================================================================== 02
const cz2 = czesc('c2', '02', 'Wynik z dzieci', 'Najpierw dzieci, potem ojciec',
    tekst('Prezes chce wiedzieć, ile osób pracuje w firmie. Nie chodzi po wszystkich pokojach. Pyta swoich bezpośrednich podwładnych: „ile osób jest u ciebie, razem z tobą?”. Oni pytają swoich podwładnych i tak dalej. Pracownik bez podwładnych od razu odpowiada: „jeden, tylko ja”.', 'Odpowiedzi wracają w górę. Każdy szef <strong>dodaje to, co usłyszał, i dolicza siebie</strong>.', wzorek('roz[v] = 1 + suma roz[u] po wszystkich dzieciach u')),
    krokami('rozmiar', 'Rozmiar każdego poddrzewa', A),
    tekst('Zwróć uwagę na kolejność. Wierzchołek dostaje swój wynik dopiero wtedy, gdy <strong>wszystkie jego dzieci</strong> mają już swoje. W programie dzieje się to samo z siebie: wynik v liczymy <strong>po powrocie</strong> z wywołań dla dzieci.'),
    obok(kod('rozmiary.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n, roz[200001];
vector<int> g[200001];

void dfs(int v, int ojciec) {
    roz[v] = 1;                     // ja sam
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);                  // najpierw dziecko liczy swoje
        roz[v] += roz[u];           // teraz roz[u] jest gotowe
    }
}

int main() {
    cin >> n;
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    dfs(1, 0);
    for (int v = 1; v <= n; v++) cout << roz[v] << " ";
    return 0;
}`, [['7\n' + A_WE, '7 3 3 1 1 2 1']]), [
        'Najczęstszy błąd początkujących: zamiana dwóch linijek w pętli.',
        '<code>roz[v] += roz[u]</code> przed <code>dfs(u, v)</code> doda zero, bo dziecko jeszcze nic nie policzyło.',
        'Zapamiętaj ten szkielet. Prawie każdy program w tej lekcji wygląda tak samo. Zmienią się tylko trzy miejsca: wartość na start, to, co robimy z wynikiem dziecka, i ewentualnie coś na koniec.',
    ]),
    pod('Ten sam szkielet, inne pytanie'),
    tabela(['pytanie', 'na start', 'po powrocie z dziecka u'], [
        ['Ile wierzchołków jest w poddrzewie?', '<code>roz[v] = 1</code>', '<code>roz[v] += roz[u]</code>'],
        ['Jaka jest suma wartości w poddrzewie?', '<code>suma[v] = a[v]</code>', '<code>suma[v] += suma[u]</code>'],
        ['Jaka jest największa wartość w poddrzewie?', '<code>naj[v] = a[v]</code>', '<code>naj[v] = max(naj[v], naj[u])</code>'],
        ['Ile krawędzi ma najdłuższa droga w dół?', '<code>wys[v] = 0</code>', '<code>wys[v] = max(wys[v], wys[u] + 1)</code>'],
        ['Ile liści jest w poddrzewie?', '<code>lis[v] = 0</code>', '<code>lis[v] += lis[u]</code>, a gdy v nie ma dzieci, to <code>lis[v] = 1</code>'],
    ], 'luzna'),
    zapamietajto('Krawędź to też poddrzewo', 'Każdy wierzchołek poza korzeniem ma jedną krawędź w górę. Gdy ją usuniesz, drzewo rozpadnie się na dwie części: <strong>poddrzewo v</strong> i <strong>całą resztę</strong>. Znasz rozmiar poddrzewa, więc od razu znasz też drugą część: n − roz[v].'),
    kartka('Policz bez komputera', 'Drzewo ma krawędzie 1–2, 1–3, 1–4, 3–5, 3–6, 6–7. Korzeń to 1. Podaj rozmiary i wysokości wszystkich poddrzew.', 'Rozmiary: <b>7, 1, 4, 1, 1, 2, 1</b>. Wysokości: <b>3, 0, 2, 0, 0, 1, 0</b>. Sprawdzenie: rozmiar korzenia musi być równy n.'),
    ...koniec(2),
);

// ================================================================== 03
const B_A = '-8,3,4,5,-2,-6,5';
const cz3 = czesc('c3', '03', 'Stan i decyzja', 'Pierwsze prawdziwe DP na drzewie',
    tekst('Do tej pory tylko zbieraliśmy informacje. Teraz będziemy <strong>wybierać</strong>. Oto zadanie: każdy wierzchołek ma wartość, czasem ujemną. Wytnij z drzewa jeden spójny kawałek o największej sumie. „Spójny” znaczy, że da się po nim przejść bez wychodzenia na zewnątrz.'),
    rys(drz(A, { kl: { hl: '2 4' }, klk: { hl: '2-4' }, pod: { 1: '−8', 2: '3', 3: '4', 4: '5', 5: '−2', 6: '−6', 7: '5' } }), 'Najlepszy kawałek to 2 i 4. Suma: 3 + 5 = 8.'),
    tekst('Kawałków może być bardzo dużo, więc sprawdzenie wszystkich odpada. Popatrzmy na nie inaczej. Każdy kawałek ma swój <strong>najwyższy wierzchołek</strong>. Nazwijmy go v. Cały kawałek leży w poddrzewie v. Zapytajmy więc każdego wierzchołka: „jaki jest najlepszy kawałek, w którym to ty jesteś najwyżej?”.', wzorek('dp[v] = największa suma kawałka, którego najwyższym wierzchołkiem jest v')),
    pod('Jak policzyć dp[v] z dzieci'),
    tekst('Wierzchołek v jest w kawałku na pewno, więc zaczynamy od a[v]. Teraz każde dziecko u składa propozycję: „mogę dorzucić najlepszy kawałek zaczynający się ode mnie, jest wart dp[u]”.', '<ul><li>Gdy dp[u] jest dodatnie, przyjmujemy propozycję.</li><li>Gdy dp[u] jest ujemne, mówimy „nie, dziękuję” i nie bierzemy z tej strony nic, czyli 0.</li></ul>', wzorek('dp[v] = a[v] + suma max(0, dp[u]) po dzieciach u'), 'Decyzje dla różnych dzieci <strong>nie przeszkadzają sobie nawzajem</strong>. To, co dzieje się pod dzieckiem 2, nie ma żadnego wpływu na to, co wolno zrobić pod dzieckiem 3. Dlatego DP na drzewach w ogóle działa.'),
    krokami('kawalek', 'Najlepszy kawałek ze szczytem w v', A, B_A),
    tekst('Odpowiedzią nie jest dp[1]! Najlepszy kawałek może mieć szczyt gdziekolwiek, więc bierzemy <strong>największe dp ze wszystkich wierzchołków</strong>.'),
    kod('kawalek.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n;
long long a[200001], dp[200001];
vector<int> g[200001];

void dfs(int v, int ojciec) {
    dp[v] = a[v];
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        dp[v] += max(0LL, dp[u]);
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> a[v];
    for (int i = 0; i < n - 1; i++) {
        int x, y;
        cin >> x >> y;
        g[x].push_back(y);
        g[y].push_back(x);
    }
    dfs(1, 0);
    cout << *max_element(dp + 1, dp + n + 1) << "\n";
    return 0;
}`, [['7\n-8 3 4 5 -2 -6 5\n' + A_WE, '8']]),
    pod('Pięć pytań do każdego zadania'),
    tekst('Tak właśnie wygląda <strong>programowanie dynamiczne na drzewie</strong>: dla każdego wierzchołka zapamiętujesz wynik dla jego poddrzewa i składasz go z wyników dzieci. Zanim zaczniesz pisać kod, odpowiedz na kartce na pięć pytań.'),
    tabela(['pytanie', 'w naszym zadaniu'], [
        ['<strong>Stan.</strong> Co dokładnie znaczy dp[v]? Napisz pełnym zdaniem.', 'Największa suma kawałka, którego najwyższym wierzchołkiem jest v.'],
        ['<strong>Liść.</strong> Ile wynosi dp, gdy v nie ma dzieci?', 'a[v]'],
        ['<strong>Przejście.</strong> Jak złożyć dp[v] z wyników dzieci?', 'a[v] + suma max(0, dp[u])'],
        ['<strong>Kolejność.</strong> Czy dzieci są gotowe przed ojcem?', 'Tak, bo liczymy po powrocie z DFS-a.'],
        ['<strong>Odpowiedź.</strong> Gdzie jest wynik: w korzeniu czy gdziekolwiek?', 'Największe dp[v] w całym drzewie.'],
    ], 'luzna'),
    uwaga('Najważniejsze jest pierwsze pytanie', 'Jeśli nie umiesz napisać pełnym zdaniem, co znaczy dp[v], to przejścia też nie wymyślisz. „Najlepszy wynik dla v” to za mało. Czy v musi być wybrany? Czy kawałek może leżeć niżej?'),
    pod('Drzewo o milionie wierzchołków'),
    tekst('Drzewo może być jedną długą ścieżką. Wtedy rekurencja schodzi na głębokość n. Każde wywołanie zajmuje trochę pamięci na <a href="../c++_logika/stos.html#dfs">stosie</a>, więc przy n = 1 000 000 program może się wywalić, zwłaszcza na Twoim komputerze. Na większości sprawdzarek stos jest duży, ale bezpieczna wersja jest krótka:'),
    obok(kod('bez-rekurencji.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<vector<int>> g(n + 1);
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    // 1. kolejność: ojciec zawsze przed dziećmi
    vector<int> kol = {1}, ojciec(n + 1, 0);
    for (int i = 0; i < (int)kol.size(); i++) {
        int v = kol[i];
        for (int u : g[v]) {
            if (u == ojciec[v]) continue;
            ojciec[u] = v;
            kol.push_back(u);
        }
    }
    // 2. od końca: dzieci zawsze przed ojcem
    vector<int> roz(n + 1, 1);
    for (int i = n - 1; i > 0; i--) {
        int v = kol[i];
        roz[ojciec[v]] += roz[v];
    }
    for (int v = 1; v <= n; v++) cout << roz[v] << " ";
    return 0;
}`, [['7\n' + A_WE, '7 3 3 1 1 2 1']]), [
        'Najpierw ustawiamy wierzchołki w kolejce: ojciec trafia do niej przed swoimi dziećmi. To zwykły <a href="../c++_logika/kolejka.html">BFS</a>.',
        'Potem idziemy po tej liście <strong>od końca</strong>. Gdy dochodzimy do v, wszystkie jego dzieci już były. Dziecko samo dorzuca swój wynik do ojca.',
        'Ta wersja działa dla każdego DP z tej lekcji. W dalszych częściach będziemy pisać rekurencję, bo łatwiej się ją czyta.',
    ]),
    ...koniec(3),
);

// ================================================================== 04
const cz4 = czesc('c4', '04', 'Dwa stany', 'Wziąć czy nie wziąć',
    tekst('Na kempingu miejsca połączone są ścieżkami w drzewo. Chcemy rozbić jak najwięcej namiotów, ale dwa namioty <strong>nie mogą stać na sąsiednich miejscach</strong>.', 'Spróbujmy jak poprzednio: dp[v] = największa liczba namiotów w poddrzewie v. Dziecko mówi ojcu: „u mnie zmieszczą się 3 namioty”. Ojciec pyta: „świetnie, a czy mogę postawić swój?”. Dziecko nie wie, bo nie powiedziało, <strong>czy samo ma namiot</strong>. Jedna liczba to za mało.'),
    zapamietajto('Kiedy trzeba dodać stan', 'Gdy ojciec, żeby podjąć decyzję, musi wiedzieć o dziecku coś więcej niż sam wynik. Wtedy dziecko podaje <strong>osobny wynik dla każdej możliwej sytuacji</strong>.'),
    tekst('Dziecko podaje więc dwie liczby:', wzorek('dp[v][0] — najwięcej namiotów w poddrzewie v, gdy na v NIE MA namiotu'), wzorek('dp[v][1] — najwięcej namiotów w poddrzewie v, gdy na v JEST namiot')),
    obok(['<strong>Na v jest namiot.</strong> Dzieci muszą być puste. Bierzemy 1 i od każdego dziecka jego wynik „bez namiotu”.', wzorek('dp[v][1] = 1 + suma dp[u][0]'), '<strong>Na v nie ma namiotu.</strong> Dzieci robią, co chcą, więc każde wybiera lepszą ze swoich dwóch liczb.', wzorek('dp[v][0] = suma max(dp[u][0], dp[u][1])'), 'Na końcu korzeń wybiera lepszą ze swoich liczb.'],
        rys(drz('1-2 1-3 1-4 4-5 4-6', { kl: { hl: '2 3 5 6' } }), 'Uwaga na skrót „bierz co drugie piętro”: tutaj dałby 3 namioty, a da się 4.')),
    krokami('namioty', 'Namioty: bez | z', A),
    kod('namioty.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n, dp[200001][2];
vector<int> g[200001];

void dfs(int v, int ojciec) {
    dp[v][0] = 0;
    dp[v][1] = 1;
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        dp[v][0] += max(dp[u][0], dp[u][1]);
        dp[v][1] += dp[u][0];
    }
}

int main() {
    cin >> n;
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    dfs(1, 0);
    cout << max(dp[1][0], dp[1][1]) << "\n";
    return 0;
}`, [['7\n' + A_WE, '4'], ['6\n1 2\n1 3\n1 4\n4 5\n4 6', '4']]),
    pod('Gdy wybierasz krawędzie, a nie wierzchołki'),
    tekst('Czasem decyzja dotyczy krawędzi, na przykład łączymy sąsiadów w pary i każdy może być w jednej parze. Wtedy stan mówi, czy <strong>v jest jeszcze wolny</strong>:', '<ul><li>dp[v][0] — v jest wolny i ojciec może go wziąć do pary,</li><li>dp[v][1] — v jest już w parze z którymś ze swoich dzieci.</li></ul>', 'Żeby policzyć dp[v][1], trzeba wybrać <strong>jedno</strong> dziecko u, z którym v tworzy parę. To dziecko musi być wolne, a pozostałe dają swój najlepszy wynik. Liczymy najpierw sumę dla wszystkich dzieci, a potem dla każdego u sprawdzamy, ile zmienia zamiana jednego składnika.', wzorek('S = suma max(dp[u][0], dp[u][1])'), wzorek('dp[v][1] = największe z: S − max(dp[u][0], dp[u][1]) + dp[u][0] + 1')),
    kartka('Policz pary', 'Drzewo z rysunku w tej części: 1–2, 1–3, 1–4, 4–5, 4–6. Policz dp dla wierzchołków 4 i 1 w wersji z parami. Ile najwięcej par da się utworzyć?', 'Liście: dp[0] = 0, a dp[1] jest niemożliwe (−∞). Wierzchołek 4: S = 0, dp[4][0] = 0, dp[4][1] = <b>1</b>. Wierzchołek 1: S = 0 + 0 + 1 = 1, więc dp[1][0] = 1. Para 1–2: 1 − 0 + 0 + 1 = 2. Para 1–4: 1 − 1 + 0 + 1 = 1. Zatem dp[1][1] = <b>2</b>. Odpowiedź: 2 pary, na przykład 1–2 i 4–5.'),
    ...koniec(4),
);

// ================================================================== 05
const cz5 = czesc('c5', '05', 'Zliczanie', 'Na ile sposobów?',
    tekst('Pytanie „ile najwięcej?” zamieniamy teraz na „na ile sposobów?”. Szkielet zostaje. Zmieniają się tylko działania:', tabela(['', 'najlepszy wynik', 'liczba sposobów'], [
        ['Różne dzieci (to <strong>i</strong> to)', 'dodawanie', '<strong>mnożenie</strong>'],
        ['Różne możliwości (to <strong>albo</strong> to)', 'max / min', '<strong>dodawanie</strong>'],
        ['Liść, w którym nic się nie dzieje', '0', '<strong>1</strong> (jeden sposób: nic nie robić)'],
    ], 'luzna')),
    tekst('Dlaczego mnożenie? Jeśli w jednym poddrzewie jest 5 sposobów, a w drugim 3, to każdy z pierwszych można połączyć z każdym z drugich. Razem 5 · 3 = 15.'),
    pod('Przykład: trzy kolory'),
    tekst('Malujemy domy na trzy kolory. Domy połączone drogą muszą mieć <strong>różne kolory</strong>. Niektóre domy mają już kolor i nie wolno go zmieniać. Na ile sposobów da się pomalować resztę?', wzorek('dp[v][c] = na ile sposobów pomalować poddrzewo v, gdy v ma kolor c'), 'Dla dziecka u dobry jest każdy kolor inny niż c. Możliwości dla jednego dziecka <strong>dodajemy</strong>, a wyniki różnych dzieci <strong>mnożymy</strong>:', wzorek('dp[v][c] = iloczyn po dzieciach u: (suma dp[u][d] dla d ≠ c)'), 'Gdy v ma narzucony inny kolor niż c, to dp[v][c] = 0. Zero po prostu wyłącza niedozwolone przypadki.'),
    obok(rys(drz('1-2 1-3 3-4', { kl: { zm: '2' }, pod: { 2: '1,0,0', 4: '1,1,1', 3: '2,2,2', 1: '0,4,4' } }), 'Dom 2 ma już kolor 1. Przy każdym domu: liczba sposobów dla kolorów 1, 2, 3. Razem 0 + 4 + 4 = 8.'),
        kod('kolory.cpp', R`
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;
int n, kolor[200001];
long long dp[200001][4];
vector<int> g[200001];

void dfs(int v, int ojciec) {
    for (int c = 1; c <= 3; c++) {
        dp[v][c] = (kolor[v] == 0 || kolor[v] == c);
    }
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        long long razem = dp[u][1] + dp[u][2] + dp[u][3];
        for (int c = 1; c <= 3; c++) {
            dp[v][c] = dp[v][c] * ((razem - dp[u][c]) % MOD) % MOD;
        }
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> kolor[v];
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    dfs(1, 0);
    cout << (dp[1][1] + dp[1][2] + dp[1][3]) % MOD << "\n";
    return 0;
}`, [['4\n0 1 0 0\n1 2\n1 3\n3 4', '8']])),
    uwaga('Każdy sposób licz dokładnie raz', 'W zadaniu o najlepszym wyniku nic złego się nie stanie, gdy tę samą możliwość sprawdzisz dwa razy. Przy zliczaniu wynik będzie zły. Dlatego przypadki muszą być <strong>rozłączne</strong>, na przykład „v ma kolor 1”, „v ma kolor 2”, „v ma kolor 3”. Do tego po każdym mnożeniu bierz resztę <code>% MOD</code>, a po odejmowaniu dodaj MOD, jeśli wynik mógł wyjść ujemny.'),
    quiz('Zastanów się, zanim klikniesz.', [
        { p: 'Wierzchołek ma troje dzieci. W ich poddrzewach jest 2, 3 i 4 sposoby. Ile jest sposobów razem?', o: '24', d: 'Mnożymy: 2 · 3 · 4.' },
        { p: 'Dziecko można zostawić (1 sposób) albo wybrać coś w jego poddrzewie (6 sposobów). Ile możliwości daje to dziecko?', o: '7', d: 'To dwa rozłączne przypadki tego samego dziecka, więc dodajemy: 1 + 6.' },
    ]),
    ...koniec(5),
);

// ================================================================== 06
const cz6 = czesc('c6', '06', 'Średnica', 'Najdłuższa ścieżka w drzewie',
    tekst('<strong>Średnica</strong> to długość najdłuższej ścieżki między dwoma wierzchołkami. Ścieżka nie musi przechodzić przez korzeń, dlatego samo „jak głęboko sięga drzewo” nie wystarczy.'),
    obok(rys(drz('1-2 2-3 2-4 3-5 5-6 4-7', { kl: { hl: '6 5 3 4 7', zm: '2' }, klk: { hl: '2-3 3-5 5-6 2-4 4-7' } }), 'Najdłuższa ścieżka: 6–5–3–2–4–7, długość 5. Jej szczytem jest wierzchołek 2.'), [
        'Znowu pomaga pytanie o <strong>najwyższy wierzchołek</strong>. Każda ścieżka najpierw idzie w górę, a potem w dół. Ma więc dokładnie jeden szczyt v.',
        'Ze szczytu schodzą dwie gałęzie, do <strong>dwóch różnych dzieci</strong>. Żeby ścieżka była najdłuższa, bierzemy dwie najdłuższe gałęzie.',
        wzorek('gl[v] = max(gl[u] + 1) — najdłuższa gałąź w dół z v'),
        wzorek('ścieżka ze szczytem v = najdłuższa gałąź + druga najdłuższa'),
    ]),
    tekst('Są tu dwie różne liczby i łatwo je pomylić. <strong>Do ojca</strong> przekazujemy tylko jedną, najdłuższą gałąź, bo ścieżka idąca dalej w górę nie może się rozdwoić. <strong>Do rekordu</strong> zgłaszamy sumę dwóch gałęzi.'),
    krokami('srednica', 'Dwie najdłuższe gałęzie', '1-2 2-3 2-4 3-5 5-6 4-7'),
    obok(kod('srednica.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n, srednica = 0;
vector<int> g[200001];

int dfs(int v, int ojciec) {
    int naj = 0;                          // najdłuższa gałąź do tej pory
    for (int u : g[v]) {
        if (u == ojciec) continue;
        int x = dfs(u, v) + 1;
        srednica = max(srednica, naj + x); // łączymy z wcześniejszą
        naj = max(naj, x);
    }
    return naj;                           // do ojca idzie jedna gałąź
}

int main() {
    cin >> n;
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    dfs(1, 0);
    cout << srednica << "\n";
    return 0;
}`, [['7\n1 2\n2 3\n2 4\n3 5\n5 6\n4 7', '5']]), [
        'Nie trzeba pamiętać dwóch gałęzi naraz. Gdy przychodzi nowa gałąź x, łączymy ją z najdłuższą z <strong>wcześniejszych</strong> i dopiero potem poprawiamy rekord gałęzi.',
        'Kolejność tych dwóch linijek jest ważna. Po zamianie połączylibyśmy gałąź samą ze sobą.',
        'Ta sztuczka nazywa się <strong>dokładaniem dzieci po kolei</strong>. W każdej chwili znasz wynik dla v z kilkoma pierwszymi dziećmi i dokładasz następne. Wróci w plecaku na drzewie.',
    ]),
    pod('Co jeszcze warto wiedzieć o średnicy'),
    tekst('<ul><li><strong>Drugi sposób.</strong> Z dowolnego wierzchołka znajdź najdalszy, nazwij go A. Z A znajdź najdalszy, nazwij go B. Odległość A–B to średnica. Działa tylko wtedy, gdy krawędzie nie mają ujemnych wag.</li><li><strong>Najdalszy wierzchołek.</strong> Dla każdego v najdalszym wierzchołkiem jest A albo B, czyli jeden z końców średnicy.</li><li><strong>Środek.</strong> Wszystkie średnice mają ten sam środek: wierzchołek (gdy długość jest parzysta) albo krawędź (gdy jest nieparzysta).</li><li><strong>Ujemne wartości.</strong> Gdy szukasz najlepszej sumy na ścieżce, gałąź o ujemnej sumie pomijasz, tak jak w części 3.</li></ul>'),
    ...koniec(6),
);

const { dalsze } = require('./dp-na-drzewach-2');
const { ostatnie } = require('./dp-na-drzewach-3');
module.exports = {
    plik: 'dp-na-drzewach', prefiks: 'dd-', osobno: true, roadmapa: ROADMAPA, roadmapaNazwa: 'Kompendium', roadmapaStopka: 'Kompendium algorytmów', style: ['dp-na-drzewach.css'],
    tytul: 'DP na drzewach — od zera do finalisty OI',
    opis: `Programowanie dynamiczne na drzewach od zera do poziomu finału OI: rozpiska 18 zagadnień, rysunki krok po kroku, programy w C++, ćwiczenia ze sprawdzarką, ${ileMat} filmów i tekstów oraz ${ileZad} zadań od najłatwiejszego.`,
    znaczek: 'Algorytmy na finalistę OI', h1: 'DP na <span>drzewach</span>',
    wstep: 'Od pytania „co to jest drzewo?” do zadań z finału Olimpiady Informatycznej. Osiemnaście części w kolejności od najłatwiejszej: wyjaśnienie, rysunki, kod, ćwiczenia, filmy i zadania.',
    stopka: 'DP na drzewach', liczbyExtra: [[ileZad, 'zadań z OI, Codeforces, AtCoder i CSES'], [ileMat, 'filmów i tekstów']],
    czesci: [wstep, rozpiska, cz1, cz2, cz3, cz4, cz5, cz6, ...dalsze, ...ostatnie],
};
