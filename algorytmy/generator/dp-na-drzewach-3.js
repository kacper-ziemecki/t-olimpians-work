// Lekcja „DP na drzewach”, części 15–18, lista wszystkich zadań, źródła i ściąga.
const S = require('./strona');
const { tekst, pod, uwaga, zapamietajto, wzorek, kod, obok, opis, tabela, kartka, czesc, sciaga, porady } = S;
const { drz, materialyHtml, zadaniaHtml, bazaHtml, kursyHtml } = require('./dp-na-drzewach-klocki');
const R = String.raw;
const rys = (svg, o) => `<div class="reveal">${svg}${o ? opis(o) : ''}</div>`;
const koniec = (nr) => [materialyHtml(nr), zadaniaHtml(nr)];
const A = '1-2 1-3 2-4 2-5 3-6 6-7';
const A_WE = '1 2\n1 3\n2 4\n2 5\n3 6\n6 7';

// ================================================================== 15
const cz15 = czesc('c15', '15', 'Mniejszy do większego', 'Gdy dziecko przynosi cały worek',
    tekst('Do tej pory dziecko mówiło ojcu jedną liczbę albo krótką tablicę. Czasem potrzebny jest <strong>cały zbiór</strong>: wszystkie kolory z poddrzewa albo wszystkie odległości. Kopiowanie worków w górę kosztuje na ścieżce O(n²).', 'Ratuje jedna zasada: <strong>nigdy nie przesypuj większego worka</strong>. Weź największy worek od dzieci i dosyp do niego zawartość mniejszych.'),
    zapamietajto('Dlaczego to jest szybkie', 'Popatrz na jeden element. Gdy jest przesypywany, trafia do worka co najmniej <strong>dwa razy większego</strong> niż ten, z którego wyszedł. Worek nie urośnie powyżej n, więc podwoić się może najwyżej log₂ n razy. Każdy z n elementów jest przesypywany najwyżej log₂ n razy, czyli dla n = 200 000 nie więcej niż 17 razy.'),
    pod('Przykład: powtórzone bilety'),
    tekst('Każda osoba w firmie ma bilet z numerem. Dla każdej osoby sprawdź, czy w jej zespole (w całym poddrzewie) jakiś numer się powtarza.'),
    kod('bilety.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n, bilet[200001];
vector<int> g[200001];
set<int> worek[200001];
bool powtorka[200001];

void dfs(int v, int ojciec) {
    worek[v].insert(bilet[v]);
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        if (powtorka[u]) powtorka[v] = true;
        if (worek[u].size() > worek[v].size()) swap(worek[u], worek[v]);
        for (int x : worek[u]) {                 // zawsze mniejszy worek
            if (!worek[v].insert(x).second) powtorka[v] = true;
        }
        worek[u].clear();
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) cin >> bilet[v];
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    dfs(1, 0);
    for (int v = 1; v <= n; v++) cout << (powtorka[v] ? "TAK " : "NIE ");
    return 0;
}`, [['7\n4 7 2 9 7 5 2\n' + A_WE, 'TAK TAK TAK NIE NIE NIE NIE']]),
    tekst('Zamiana <code>swap</code> dwóch zbiorów trwa O(1), bo zamieniają się tylko adresy. Całość kosztuje O(n log² n): log n przesypań i log n za każde włożenie do <code>set</code>. Zamiast zbioru może być <code>map</code>, kopiec albo struktura zbiorów rozłącznych.'),
    pod('Tablice po głębokości: jeszcze szybciej'),
    tekst('Często wystarczy wiedzieć, <strong>ile wierzchołków jest na każdym poziomie</strong> pod v. Taka tablica ma tyle pól, ile wynosi wysokość poddrzewa. Gdy łączysz dwie, zmieniasz tylko pola krótszej. Krótsza tablica po połączeniu znika na zawsze, więc wszystkie łączenia razem kosztują zaledwie <strong>O(n)</strong>.', 'Trzeba jeszcze dołożyć samo v na początek tablicy. Dopisywanie na początek jest wolne, dlatego trzymamy tablicę <strong>odwróconą</strong>: v jest na końcu.'),
    kod('poziomy.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> g[200001];

// t.back() to poziom v, przed nim poziom dzieci, jeszcze wcześniej poziom wnuków…
vector<int> dfs(int v, int ojciec) {
    vector<int> t;
    for (int u : g[v]) {
        if (u == ojciec) continue;
        vector<int> tu = dfs(u, v);
        if (tu.size() > t.size()) swap(t, tu);
        for (int i = 1; i <= (int)tu.size(); i++) {
            t[t.size() - i] += tu[tu.size() - i];
        }
    }
    t.push_back(1);
    return t;
}

int main() {
    cin >> n;
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    vector<int> t = dfs(1, 0);
    for (int i = (int)t.size() - 1; i >= 0; i--) cout << t[i] << " ";
    return 0;
}`, [['7\n' + A_WE, '1 2 3 1']]),
    uwaga('Najpierw pytaj, potem dosypuj', 'Gdy liczysz pary, dla każdego elementu mniejszego worka najpierw sprawdź, z iloma elementami większego tworzy parę. Dopiero gdy sprawdzisz wszystkie, wsyp je do środka. Inaczej policzysz pary z tego samego dziecka.'),
    ...koniec(15),
);

// ================================================================== 16
const cz16 = czesc('c16', '16', 'Drzewo wirtualne', 'Dużo zapytań, mało wierzchołków w każdym',
    tekst('Drzewo ma 200 000 wierzchołków. Dostajesz 100 000 zapytań. W każdym jest kilka wybranych wierzchołków, a wszystkich wybranych razem jest najwyżej 200 000. Dla każdego zapytania umiesz napisać DP, ale jedno przejście całego drzewa to O(n), więc 100 000 przejść to za dużo.', 'Zauważ, że większość drzewa w ogóle nie ma znaczenia. Ważne są tylko <strong>wybrane wierzchołki i miejsca, w których ich drogi się spotykają</strong>. Resztę można ścisnąć w długie krawędzie.'),
    obok(rys(drz('1-2 1-3 2-4 2-5 3-6 6-7', { kl: { hl: '4 5 7', zm: '1 2' }, klk: { hl: '1-2 2-4 2-5 1-3 3-6 6-7' } }), 'Wybrane: 4, 5 i 7. Spotkania: 2 i 1.'),
        rys(drz('1-2-1 2-4-1 2-5-1 1-7-3', { kl: { hl: '4 5 7', zm: '1 2' } }), 'To samo po ściśnięciu. Liczba na krawędzi mówi, ile prawdziwych krawędzi zastępuje.')),
    tekst('Miejsca spotkań to <strong>najniżsi wspólni przodkowie</strong> (LCA) wybranych wierzchołków. Dla k wybranych jest ich najwyżej k − 1, więc ściśnięte drzewo ma <strong>najwyżej 2k − 1</strong> wierzchołków. DP na nim kosztuje tyle, ile rozmiar zapytania, a nie rozmiar całego drzewa.'),
    pod('Jak je zbudować'),
    tekst('<ol><li>Jeden raz na początku ponumeruj wierzchołki w kolejności wejścia DFS-a (tablica <code>wej</code>) i przygotuj <a href="https://cp-algorithms.com/graph/lca.html" target="_blank" rel="noopener">LCA</a>.</li><li>Wybrane wierzchołki z zapytania posortuj po <code>wej</code>.</li><li>Dołóż LCA każdej pary <strong>sąsiadów</strong> na tej liście. Pozostałe pary nie dadzą nic nowego.</li><li>Posortuj jeszcze raz i usuń powtórzenia.</li><li>Ojcem i-tego wierzchołka na liście jest LCA jego i poprzedniego.</li></ol>', 'Na gotowej liście ojciec zawsze stoi przed dzieckiem. Żeby policzyć DP, idź więc po niej <strong>od końca</strong>, tak jak w wersji bez rekurencji z części 3.'),
    pod('Przykład: najkrótsza sieć'),
    tekst('Dla każdego zapytania podaj, ile najmniej dróg trzeba utrzymać, żeby wybrane miasta były ze sobą połączone. To po prostu suma długości krawędzi drzewa wirtualnego.'),
    kod('wirtualne.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n, q, czas = 0;
vector<int> g[200001];
int wej[200001], gl[200001], skok[200001][18];

void dfs(int v, int ojciec) {
    wej[v] = czas++;
    skok[v][0] = ojciec;
    for (int i = 1; i < 18; i++) skok[v][i] = skok[skok[v][i - 1]][i - 1];
    for (int u : g[v]) {
        if (u == ojciec) continue;
        gl[u] = gl[v] + 1;
        dfs(u, v);
    }
}

int lca(int a, int b) {
    if (gl[a] < gl[b]) swap(a, b);
    for (int i = 17; i >= 0; i--) {
        if (gl[a] - (1 << i) >= gl[b]) a = skok[a][i];
    }
    if (a == b) return a;
    for (int i = 17; i >= 0; i--) {
        if (skok[a][i] != skok[b][i]) {
            a = skok[a][i];
            b = skok[b][i];
        }
    }
    return skok[a][0];
}

int main() {
    cin >> n >> q;
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    dfs(1, 1);                                  // ojcem korzenia jest on sam
    auto poWej = [](int a, int b) { return wej[a] < wej[b]; };
    while (q--) {
        int k;
        cin >> k;
        vector<int> w(k);
        for (int& x : w) cin >> x;
        sort(w.begin(), w.end(), poWej);
        for (int i = 0; i + 1 < k; i++) w.push_back(lca(w[i], w[i + 1]));
        sort(w.begin(), w.end(), poWej);
        w.erase(unique(w.begin(), w.end()), w.end());

        long long siec = 0;
        for (int i = 1; i < (int)w.size(); i++) {
            int ojciec = lca(w[i - 1], w[i]);
            siec += gl[w[i]] - gl[ojciec];      // krawędź ojciec - w[i]
        }
        cout << siec << "\n";
    }
    return 0;
}`, [['7 3\n' + A_WE + '\n2 4 5\n2 5 7\n3 4 5 7', '2\n5\n6']]),
    uwaga('Sprzątaj po sobie', 'Tablic o rozmiarze n nie wolno zerować w całości po każdym zapytaniu, bo wrócisz do O(n · q). Wyczyść tylko pola wierzchołków z listy <code>w</code>.'),
    ...koniec(16),
);

// ================================================================== 17
const cz17 = czesc('c17', '17', 'Prawie drzewa', 'Drzewo z dodatkowymi krawędziami',
    tekst('Na finale graf często jest „prawie” drzewem. Wtedy szukamy sposobu, żeby wrócić do tego, co już umiemy.'),
    pod('Jedna dodatkowa krawędź'),
    tekst('Graf spójny, który ma <strong>tyle samo krawędzi co wierzchołków</strong>, to drzewo i jedna krawędź a–b. Powstaje dokładnie jeden cykl, a z jego wierzchołków zwisają zwykłe drzewa.', 'Wróćmy do namiotów z części 4: dwa namioty nie mogą stać obok siebie. Gdyby nie krawędź a–b, wystarczyłoby zwykłe DP. Zakaz z tej krawędzi mówi: „nie jednocześnie w a i w b”. Czyli w każdym poprawnym ustawieniu <strong>a jest puste albo b jest puste</strong>. Sprawdźmy oba przypadki osobno:'),
    obok([
        '<ol><li>Znajdź dodatkową krawędź a–b i odłóż ją na bok.</li><li>Ukorzeń drzewo w a.</li><li>Policz DP i weź wynik, w którym a jest puste. Wierzchołek b może być dowolny.</li><li>Zabroń namiotu w b, policz DP jeszcze raz i weź lepszy wynik korzenia.</li><li>Odpowiedź to lepszy z dwóch wyników.</li></ol>',
        'Dwa zwykłe przejścia, czyli nadal O(n). Przy maksimum nie szkodzi, że ustawienia z pustym a i pustym b sprawdzamy dwa razy. Przy zliczaniu trzeba by zadbać o rozłączne przypadki.',
    ], rys(drz('1-2 1-3 3-4 4-5 4-6', { dod: [[2, 3]], kl: { hl: '3 5 6' } }), 'Pomarańczowa krawędź 2–3 domyka cykl 1–2–3. Mieszczą się 3 namioty.')),
    kod('jeden-cykl.cpp', R`
#include <bits/stdc++.h>
using namespace std;

const int INF = 1e9;
int n, zakaz = 0, dp[200001][2], grupa[200001];
vector<int> g[200001];

int znajdz(int v) { return grupa[v] == v ? v : grupa[v] = znajdz(grupa[v]); }

void dfs(int v, int ojciec) {
    dp[v][0] = 0;
    dp[v][1] = (v == zakaz ? -INF : 1);
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        dp[v][0] += max(dp[u][0], dp[u][1]);
        dp[v][1] += dp[u][0];
    }
}

int main() {
    cin >> n;
    for (int v = 1; v <= n; v++) grupa[v] = v;
    int a = 0, b = 0;
    for (int i = 0; i < n; i++) {              // n krawędzi, nie n - 1
        int x, y;
        cin >> x >> y;
        if (znajdz(x) == znajdz(y)) {
            a = x;                             // ta krawędź domyka cykl
            b = y;
        } else {
            grupa[znajdz(x)] = znajdz(y);
            g[x].push_back(y);
            g[y].push_back(x);
        }
    }
    dfs(a, 0);
    int wynik = dp[a][0];                      // a jest puste
    zakaz = b;
    dfs(a, 0);
    wynik = max(wynik, max(dp[a][0], dp[a][1])); // b jest puste
    cout << wynik << "\n";
    return 0;
}`, [['6\n1 2\n1 3\n2 3\n3 4\n4 5\n4 6', '3'], ['5\n1 2\n2 3\n3 4\n4 5\n5 1', '2']]),
    pod('Trzy sposoby na grafy podobne do drzewa'),
    tabela(['graf', 'jak go rozpoznać', 'co zrobić'], [
        ['<strong>Jeden cykl</strong>', 'spójny, n krawędzi, albo z każdego wierzchołka wychodzi dokładnie jedna strzałka', 'Odłóż jedną krawędź cyklu i sprawdź przypadki. Albo policz DP w drzewach zwisających z cyklu, a potem DP po samym cyklu.'],
        ['<strong>Kaktus</strong>', 'każda krawędź leży na najwyżej jednym cyklu', 'DFS. Gdy wracasz do najwyższego wierzchołka cyklu, przejdź cały cykl i złóż wyniki jego wierzchołków. Dalej przekaż jeden wynik.'],
        ['<strong>Płytkie drzewo DFS</strong>', 'w treści jest ograniczenie na długość ścieżki, na przykład najwyżej 10', 'Każda krawędź spoza drzewa DFS prowadzi do przodka. Stanem jest więc sytuacja <strong>wszystkich przodków</strong> naraz, zapisana jako maska.'],
    ], 'luzna'),
    zapamietajto('Fakt o drzewie DFS', 'W grafie nieskierowanym krawędzie, którymi DFS nie poszedł, zawsze łączą wierzchołek z jego <strong>przodkiem</strong>. Nigdy nie łączą dwóch różnych gałęzi. Dzięki temu poddrzewo widzi świat zewnętrzny tylko przez swoich przodków.'),
    ...koniec(17),
);

// ================================================================== 18
const cz18 = czesc('c18', '18', 'Co dalej', 'Gdy drzewo się zmienia',
    tekst('W ostatniej grupie zadań drzewo nie stoi w miejscu. Ktoś zmienia wagę krawędzi albo wartość wierzchołka i od razu pyta o wynik. Liczenie całego DP po każdej zmianie to za wolno. To już osobne działy, więc tutaj tylko mapa: czego się uczyć i w jakiej kolejności.'),
    tabela(['sytuacja', 'narzędzie', 'pomysł w jednym zdaniu'], [
        ['Drzewo jest płytkie', 'poprawianie w górę', 'Zmiana w v wpływa tylko na przodków v, więc przelicz ich po kolei. Koszt to głębokość.'],
        ['Zmiany i pytania o poddrzewa', 'numeracja DFS i drzewo przedziałowe', 'Poddrzewo to spójny przedział w kolejności wejścia DFS-a.'],
        ['Pytania o ścieżki', 'rozkład na ciężkie ścieżki (HLD)', 'Każda droga do korzenia składa się z najwyżej log n kawałków ciężkich ścieżek.'],
        ['DP ze zmianami wag', 'dynamiczne DP', 'Na ciężkiej ścieżce przejście zapisujesz jako macierz z działaniami max i +, a macierze trzymasz w drzewie przedziałowym.'],
        ['Liczenie ścieżek o danej własności', 'centroidy', 'Usuń centroid, policz ścieżki przez niego i powtórz w częściach. Poziomów jest log n.'],
        ['Tablice dp[v][x] z dużym x', 'scalanie drzew przedziałowych, wyrzucanie zbędnych wartości', 'Trzymaj tylko te pola, które się zmieniają, i scalaj jak worki z części 15.'],
    ], 'luzna'),
    tekst('Dobra kolejność nauki: najpierw numeracja DFS z drzewem przedziałowym, potem LCA, HLD, centroidy, a na końcu dynamiczne DP.'),
    ...koniec(18),
);

// ================================================================== baza
const baza = czesc('baza', '★', 'Wszystkie zadania', 'Zadania od najłatwiejszego do najtrudniejszego',
    tekst('Wszystkie zadania z tej strony na jednej liście. Przydaje się, gdy przerobiłeś już części i chcesz ćwiczyć jak na zawodach, czyli <strong>bez wiedzy, z której części jest zadanie</strong>. Trudność jest ustalona na podstawie rankingów Codeforces i AtCodera, a dla zadań z OI na podstawie etapu i rozwiązania. To ocena przybliżona.'),
    bazaHtml(),
);
const zrodla = czesc('zrodla', '≡', 'Kursy i książki', 'Skąd uczyć się więcej',
    tekst('Materiały do konkretnych zagadnień są w częściach. Tutaj są całe kursy, zbiory i książki.'),
    kursyHtml(),
);
const poradySekcja = czesc('porady', '!', 'Ściąga', 'Ściąga i częste błędy',
    sciaga([
        ['Szkielet', 'dfs(v, ojciec):\n  dp[v] = start\n  dla dzieci u:\n    dfs(u, v)\n    dp[v] = złóż(dp[v], dp[u])', 'Wynik dziecka czytaj dopiero po powrocie.'],
        ['Dwa stany', 'dp[v][1] = a[v] + Σ dp[u][0]\ndp[v][0] = Σ max(dp[u][0],\n               dp[u][1])', 'Gdy sąsiedzi nie mogą być wybrani razem.'],
        ['Średnica', 'x = dfs(u) + 1\nwynik = max(wynik, naj + x)\nnaj = max(naj, x)', 'Najpierw rekord, potem poprawka.'],
        ['Wkład krawędzi', 'suma += roz[u] * (n - roz[u])', 'Dla sumy po wszystkich parach.'],
        ['Przekorzenianie', 'suma[u] = suma[v]\n        + n - 2 * roz[u]', 'Drugie przejście idzie z góry na dół.'],
        ['Plecak', 'nowe[a+b] = max(dp[v][a]\n              + dp[u][b])', 'Pętle tylko do rozmiarów poddrzew: O(n²).'],
        ['Najwyżej k dzieci', 'baza = Σ zwykły(u)\nzysk(u) = inny(u) - zwykły(u)\nweź k najlepszych', 'Zyski ujemne pomijaj.'],
        ['Mniejszy do większego', 'if (|W[u]| > |W[v]|) swap\ndla x z W[u]: dodaj do W[v]', 'Razem O(n log n) przesypań.'],
    ]),
    pod('Najczęstsze błędy'),
    porady([
        ['1', 'Niejasny stan', 'Nie wiesz, czy v musi być wybrany, czy tylko może. Napisz znaczenie dp[v] pełnym zdaniem, zanim zaczniesz kod.'],
        ['2', 'Odpowiedź tylko z korzenia', 'Ścieżka albo kawałek może mieć szczyt gdziekolwiek. Wtedy odpowiedzią jest najlepszy wynik ze wszystkich wierzchołków.'],
        ['3', 'Zły liść', 'Stan niemożliwy to −∞ albo ∞, a nie 0. W zliczaniu to 0, a „nic nie robię” to 1.'],
        ['4', 'Rekord od zera', 'Gdy wartości mogą być ujemne, zacznij od bardzo małej liczby albo od pierwszego wierzchołka.'],
        ['5', 'Za mały typ', 'Suma po parach rośnie jak n³. Używaj long long i nie dodawaj niczego do ∞ bez ograniczenia.'],
        ['6', 'Przepełniony stos', 'Ścieżka o milionie wierzchołków potrafi zabić rekurencję. Miej gotową wersję z kolejnością BFS z części 3.'],
        ['7', 'Brak przypadku n = 1', 'Drzewo z jednym wierzchołkiem nie ma krawędzi. Sprawdź je zawsze ręcznie.'],
        ['8', 'Tylko losowe testy', 'Losowe drzewo jest płytkie. Sprawdź program na ścieżce, gwieździe i „miotle”, a małe drzewa porównaj z rozwiązaniem siłowym.'],
    ]),
    kartka('Na koniec: sprawdź, czy rozumiesz', 'Weź dowolne zadanie z listy, którego jeszcze nie robiłeś. Bez pisania kodu odpowiedz na pięć pytań z części 3: stan, liść, przejście, kolejność, odpowiedź. Gdy masz wszystkie odpowiedzi, samo pisanie programu jest już krótkie.', 'Gdy utkniesz na stanie, wróć do części 10. Gdy utkniesz na przejściu, policz ręcznie wynik dla drzewa z trzema wierzchołkami i zapisz, skąd wzięła się każda liczba.'),
);
module.exports = { ostatnie: [cz15, cz16, cz17, cz18, baza, zrodla, poradySekcja] };
