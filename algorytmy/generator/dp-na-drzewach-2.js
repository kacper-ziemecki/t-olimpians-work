// Lekcja „DP na drzewach”, części 7–14.
const S = require('./strona');
const { tekst, pod, uwaga, zapamietajto, wzorek, kod, obok, opis, tabela, quiz, kartka, cwiczenia, czesc } = S;
const { drz, krokami, materialyHtml, zadaniaHtml } = require('./dp-na-drzewach-klocki');
const R = String.raw;
const rys = (svg, o) => `<div class="reveal">${svg}${o ? opis(o) : ''}</div>`;
const koniec = (nr) => [cwiczenia(nr), materialyHtml(nr), zadaniaHtml(nr)];
const A = '1-2 1-3 2-4 2-5 3-6 6-7';
const A_WE = '1 2\n1 3\n2 4\n2 5\n3 6\n6 7';

// ================================================================== 07
const cz7 = czesc('c7', '07', 'Wkład krawędzi', 'Nie licz tras, licz krawędzie',
    tekst('Każda para miast ma swoją trasę. Jaka jest suma długości wszystkich tras? Par jest n(n − 1) / 2, więc dla n = 200 000 to 20 miliardów. Nie da się ich nawet wypisać.', 'Odwróćmy pytanie. Zamiast pytać trasę: „ile masz krawędzi?”, zapytajmy krawędź: <strong>„ile tras przez ciebie przechodzi?”</strong>. Suma będzie ta sama, bo w obu przypadkach liczymy wszystkie pary „trasa i krawędź na niej”.'),
    obok(rys(drz(A, { kl: { hl: '3 6 7', zm: '1 2 4 5' }, klk: { hl: '1-3' } }), 'Krawędź 1–3 rozdziela drzewo na 3 zielone i 4 pomarańczowe wierzchołki.'), [
        'Usuń w myślach krawędź. Drzewo rozpada się na dwie części: s wierzchołków i n − s wierzchołków.',
        'Trasa przechodzi przez tę krawędź dokładnie wtedy, gdy zaczyna się w jednej części, a kończy w drugiej. Takich tras jest <strong>s · (n − s)</strong>.',
        'Po dolnej stronie jest zawsze całe poddrzewo, więc s to znany już <strong>rozmiar poddrzewa</strong>.',
        wzorek('suma = suma po v ≠ korzeń: roz[v] · (n − roz[v])'),
    ]),
    krokami('krawedz', 'Ile tras przechodzi każdą krawędzią', A),
    kod('suma-tras.cpp', R`
#include <bits/stdc++.h>
using namespace std;

long long n, roz[200001], suma = 0;
vector<int> g[200001];

void dfs(int v, int ojciec) {
    roz[v] = 1;
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        roz[v] += roz[u];
        suma += roz[u] * (n - roz[u]);   // krawędź v-u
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
    cout << suma << "\n";
    return 0;
}`, [['7\n' + A_WE, '52']]),
    uwaga('Uważaj na zakres', 'Dla ścieżki o 200 000 wierzchołków wynik to około 1,3 · 10¹⁵. Rozmiary trzymaj w <code>long long</code>, bo już samo roz · (n − roz) może mieć 10¹⁰ i nie mieści się w <code>int</code>.'),
    pod('Co musi przejść przez krawędź'),
    tekst('Ten sam sposób myślenia działa, gdy trzeba coś <strong>przewieźć</strong>. Każdy dom ma pewną liczbę monet, a chcemy, żeby każdy miał po jednej. Jednym ruchem przesuwamy jedną monetę do sąsiada. Ile ruchów wystarczy?', 'Popatrz na krawędź nad v. Poddrzewo ma <code>monety</code>, a potrzebuje <code>roz[v]</code>. Różnica <strong>musi</strong> przejść tą krawędzią, bo innej drogi nie ma. Więcej przewozić się nie opłaca. Wynik to suma |monety[v] − roz[v]| po wszystkich krawędziach.'),
    pod('Zbieranie par w szczycie'),
    tekst('Drugi sposób na sumy po parach: każdą parę policz w jej <strong>najwyższym wspólnym wierzchołku</strong> v. Dokładasz dzieci po kolei, tak jak przy średnicy. Nowe poddrzewo łączysz w pary z tym, co już zebrałeś z v i wcześniejszych dzieci. Ten sposób przydaje się, gdy interesują Cię tylko niektóre pary, na przykład w określonej odległości.'),
    quiz('Drzewo ma 10 wierzchołków.', [
        { p: 'Pod krawędzią jest poddrzewo o rozmiarze 4. Ile tras przez nią przechodzi?', o: '24', d: '4 · (10 − 4) = 24.' },
        { p: 'Przy jakim rozmiarze poddrzewa krawędź jest najbardziej zatłoczona?', o: '5', d: '5 · 5 = 25. Im bliżej połowy, tym więcej tras.' },
    ]),
    ...koniec(7),
);

// ================================================================== 08
const cz8 = czesc('c8', '08', 'Przekorzenianie', 'Wynik dla każdego korzenia naraz',
    tekst('Firma szuka miasta na magazyn. Dla każdego miasta chce wiedzieć, jaka jest <strong>suma odległości</strong> do wszystkich pozostałych. Dla jednego miasta to łatwe: ustaw w nim korzeń i dodaj wszystkie głębokości. To O(n). Dla wszystkich miast wyszłoby O(n²), czyli za wolno.', 'Pomysł: policz porządnie <strong>jeden</strong> wynik, a potem <strong>przesuwaj korzeń o jedną krawędź</strong> i tylko poprawiaj.'),
    obok(rys(drz(A, { kl: { hl: '3 6 7', zm: '1 2 4 5' }, klk: { hl: '1-3' } }), 'Magazyn jedzie z 1 do 3. Zielone mają bliżej o 1, pomarańczowe dalej o 1.'), [
        'Magazyn przenosi się z v do dziecka u. Co się zmienia?',
        '<ul><li>Do każdego wierzchołka z poddrzewa u jest teraz o 1 <strong>bliżej</strong>. Takich wierzchołków jest roz[u].</li><li>Do każdego innego jest o 1 <strong>dalej</strong>. Takich jest n − roz[u].</li></ul>',
        wzorek('suma[u] = suma[v] − roz[u] + (n − roz[u])'),
        'Jedno odejmowanie i jedno dodawanie zamiast całego przejścia.',
    ]),
    krokami('korzen', 'Korzeń wędruje po drzewie', A),
    tekst('Zwróć uwagę na kierunki. Rozmiary liczyliśmy <strong>w górę</strong>: dziecko przed ojcem. Sumy liczymy <strong>w dół</strong>: ojciec przed dzieckiem, bo dziecko korzysta z gotowego wyniku ojca. Dlatego potrzebne są dwa przejścia.'),
    kod('przekorzenianie.cpp', R`
#include <bits/stdc++.h>
using namespace std;

long long n, roz[200001], suma[200001];
vector<int> g[200001];

// w górę: rozmiary i wynik dla korzenia
void wGore(int v, int ojciec, int gl) {
    roz[v] = 1;
    suma[1] += gl;
    for (int u : g[v]) {
        if (u == ojciec) continue;
        wGore(u, v, gl + 1);
        roz[v] += roz[u];
    }
}

// w dół: wynik dziecka z wyniku ojca
void wDol(int v, int ojciec) {
    for (int u : g[v]) {
        if (u == ojciec) continue;
        suma[u] = suma[v] - roz[u] + (n - roz[u]);
        wDol(u, v);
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
    wGore(1, 0, 0);
    wDol(1, 0);
    for (int v = 1; v <= n; v++) cout << suma[v] << " ";
    return 0;
}`, [['7\n' + A_WE, '11 12 12 17 17 15 20']]),
    pod('Przepis na inne zadania'),
    tekst('<ol><li>Policz zwykłe DP dla korzenia 1.</li><li>Napisz na kartce, co się zmienia, gdy korzeń przechodzi z v do dziecka u. Zmienia się tylko krawędź v–u: wcześniej v było nad u, a teraz u jest nad v.</li><li>Zamień to na wzór wynik[u] = wynik[v] + poprawka.</li><li>Zrób drugie przejście z góry na dół.</li></ol>'),
    zapamietajto('Centroid', 'Suma odległości jest najmniejsza w <strong>centroidzie</strong>. To wierzchołek, po którego usunięciu każda część ma najwyżej n / 2 wierzchołków. Widać to ze wzoru: przejście do u opłaca się dokładnie wtedy, gdy roz[u] &gt; n − roz[u], czyli gdy w poddrzewie u jest ponad połowa drzewa.'),
    kartka('Magazyn na ścieżce', 'Drzewo to ścieżka 1–2–3–4–5–6. Policz sumę odległości dla wierzchołka 1, a potem wzorem dla kolejnych.', 'suma[1] = 1 + 2 + 3 + 4 + 5 = <b>15</b>. Rozmiary poddrzew: roz[2] = 5, roz[3] = 4, roz[4] = 3 i tak dalej. suma[2] = 15 − 5 + 1 = <b>11</b>, suma[3] = 11 − 4 + 2 = <b>9</b>, suma[4] = 9 − 3 + 3 = <b>9</b>, suma[5] = <b>11</b>, suma[6] = <b>15</b>.'),
    ...koniec(8),
);

// ================================================================== 09
const cz9 = czesc('c9', '09', 'Przekorzenianie II', 'Gdy dziecka nie da się odjąć',
    tekst('Dla każdego wierzchołka chcemy znać odległość do <strong>najdalszego</strong>. Sumę dało się poprawić odejmowaniem. Maksimum nie. Jeśli wiesz, że max(5, 3, 2) = 5, to po usunięciu piątki nie zgadniesz, że zostaje 3. Trzeba to wcześniej zapamiętać.'),
    pod('Dół i góra'),
    obok(rys(drz(A, { kl: { hl: '3 6 7', zm: '1 2 4 5' }, klk: { hl: '3-6 6-7', zle: '1-3' } }), 'Patrzymy z wierzchołka 3. Zielone leżą w dół, pomarańczowe w górę.'), [
        'Z wierzchołka v można pójść w dół, do poddrzewa, albo w górę, przez ojca. Trzymamy więc dwie liczby:',
        wzorek('dol[v] — najdłuższa droga z v w dół'),
        wzorek('gora[v] — najdłuższa droga z v, która zaczyna się krawędzią do ojca'),
        'Wynik to max(dol[v], gora[v]). Liczyć dol już umiesz.',
    ]),
    tekst('Droga z u w górę najpierw wchodzi do ojca v. Stamtąd może iść dalej w górę (gora[v]) albo skręcić w dół do <strong>innego</strong> dziecka v. Nie może wrócić do u.', wzorek('gora[u] = 1 + max(gora[v], najlepsza gałąź v z pominięciem u)'), 'Potrzebna jest „najlepsza gałąź z pominięciem u”. Są na to dwa sposoby.'),
    pod('Sposób 1: dwie największe'),
    tekst('Zapamiętaj w v największą i drugą największą gałąź. Jeśli największa idzie właśnie przez u, użyj drugiej. W przeciwnym razie użyj pierwszej. To szybkie i krótkie, ale działa tylko dla maksimum i minimum.'),
    pod('Sposób 2: prefiksy i sufiksy po dzieciach'),
    tekst('Ustaw dzieci v w rzędzie. „Wszystkie oprócz u” to dzieci <strong>przed</strong> u oraz dzieci <strong>po</strong> u. Policz więc wyniki złączone od lewej i od prawej, tak jak w <a href="minima-maksima-prefiksowe.html#dwie-strony">minimach i maksimach prefiksowych</a>.', 'Ten sposób działa dla <strong>każdego</strong> łączenia: maksimum, sumy, iloczynu modulo, NWD. Dlatego warto mieć go w palcach:'),
    kod('szkielet.cpp', R`
#include <bits/stdc++.h>
using namespace std;

// ---- te trzy rzeczy zmieniasz w zależności od zadania ----
typedef long long T;
const T NEUTRALNY = 0;                          // nic nie zmienia przy łączeniu
T polacz(T a, T b) { return max(a, b); }        // wyniki dwóch gałęzi razem
T krawedz(T x) { return x + 1; }                // wynik po przejściu jedną krawędzią

int n;
vector<int> g[200001];
T dol[200001], gora[200001];

void wGore(int v, int ojciec) {
    dol[v] = NEUTRALNY;
    for (int u : g[v]) {
        if (u == ojciec) continue;
        wGore(u, v);
        dol[v] = polacz(dol[v], krawedz(dol[u]));
    }
}

void wDol(int v, int ojciec) {
    vector<int> d;
    for (int u : g[v]) if (u != ojciec) d.push_back(u);
    int k = d.size();
    vector<T> pre(k + 1, NEUTRALNY), suf(k + 1, NEUTRALNY);
    for (int i = 0; i < k; i++) pre[i + 1] = polacz(pre[i], krawedz(dol[d[i]]));
    for (int i = k - 1; i >= 0; i--) suf[i] = polacz(suf[i + 1], krawedz(dol[d[i]]));
    for (int i = 0; i < k; i++) {
        // wszystko, co widać z v, oprócz gałęzi d[i]
        T bezNiego = polacz(gora[v], polacz(pre[i], suf[i + 1]));
        gora[d[i]] = krawedz(bezNiego);
        wDol(d[i], v);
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
    wGore(1, 0);
    gora[1] = NEUTRALNY;
    wDol(1, 0);
    for (int v = 1; v <= n; v++) cout << polacz(dol[v], gora[v]) << " ";
    return 0;
}`, [['7\n' + A_WE, '3 4 3 5 5 4 5']]),
    uwaga('Nie dziel modulo bez namysłu', 'Przy iloczynach kusi, żeby podzielić przez wynik dziecka. To się psuje, gdy wynik dziecka jest równy 0 modulo M albo gdy M nie jest liczbą pierwszą. Prefiksy i sufiksy działają zawsze.'),
    kartka('Policz górę', 'W drzewie z rysunku (1–2, 1–3, 2–4, 2–5, 3–6, 6–7) dol wynosi: 3, 1, 2, 0, 0, 1, 0. Policz gora dla 2, 3 i 6.', 'Gałęzie z 1: przez 2 ma długość 2, przez 3 ma długość 3. gora[2] = 1 + 3 = <b>4</b>. gora[3] = 1 + 2 = <b>3</b>. Wierzchołek 3 nie ma innych dzieci niż 6, więc gora[6] = 1 + gora[3] = <b>4</b>.'),
    ...koniec(9),
);

// ================================================================== 10
const cz10 = czesc('c10', '10', 'Więcej stanów', 'Gdy tak i nie to za mało',
    tekst('Strażnik stojący w komnacie pilnuje jej i wszystkich komnat obok. Ilu strażników wystarczy, żeby cały zamek był pilnowany?', 'Spróbujmy dwóch stanów: „w v jest strażnik” i „w v nie ma strażnika”. Drugi przypadek jest niejasny. Czy komnata v jest już pilnowana przez któreś dziecko, czy dopiero <strong>liczy na ojca</strong>? Ojciec musi to wiedzieć, bo od tego zależy, czy ma obowiązek postawić strażnika u siebie.'),
    tabela(['stan', 'co znaczy', 'co wolno dzieciom'], [
        ['<strong>S</strong>', 'W v stoi strażnik.', 'Wszystko. Nawet dziecko, które czekało na ojca, jest teraz pilnowane.'],
        ['<strong>D</strong>', 'W v nie ma strażnika, ale stoi w co najmniej jednym dziecku.', 'Każde dziecko jest w stanie S albo D, a co najmniej jedno w S.'],
        ['<strong>O</strong>', 'O v się nie martwimy, bo zajmie się nią ojciec.', 'Każde dziecko jest w stanie S albo D.'],
    ], 'luzna'),
    tekst(wzorek('S[v] = 1 + suma min(S[u], D[u], O[u])'), wzorek('O[v] = suma min(S[u], D[u])'), wzorek('D[v] = O[v] + najmniejsza dopłata S[u] − min(S[u], D[u])'), 'Skąd <strong>dopłata</strong>? Najpierw każde dziecko wybiera to, co dla niego najtańsze. Potem jedno trzeba może zmusić do stanu S. Wybieramy to, u którego zmiana kosztuje najmniej. Jeśli któreś i tak wybrało S, dopłata wynosi 0.'),
    krokami('straz', 'Trzy stany: S / D / O', A),
    kod('straznicy.cpp', R`
#include <bits/stdc++.h>
using namespace std;

const int INF = 1e9;
int n, S[200001], D[200001], O[200001];
vector<int> g[200001];

void dfs(int v, int ojciec) {
    S[v] = 1;
    O[v] = 0;
    int doplata = INF;
    for (int u : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        int samo = min(S[u], D[u]);
        S[v] += min(samo, O[u]);
        O[v] += samo;
        doplata = min(doplata, S[u] - samo);
    }
    D[v] = min(INF, O[v] + doplata);   // liść: nie ma dzieci, więc INF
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
    cout << min(S[1], D[1]) << "\n";   // korzeń nie ma ojca, stan O odpada
    return 0;
}`, [['7\n' + A_WE, '2']]),
    pod('Jak znaleźć właściwe stany'),
    tekst('Zadaj sobie pytanie: <strong>co ojciec musi wiedzieć o dziecku, żeby dalej podejmować dobre decyzje?</strong> Dwa poddrzewa, które z punktu widzenia ojca zachowują się tak samo, powinny być w tym samym stanie. Kilka częstych odpowiedzi:'),
    tabela(['zadanie mówi o…', 'stan'], [
        ['zakazie dla sąsiadów', 'czy v jest wybrany'],
        ['zasięgu k (strażnik widzi k krawędzi)', 'odległość do najbliższego strażnika w poddrzewie albo do najdalszego niepilnowanego wierzchołka'],
        ['wybranych, które dzieli więcej niż k krawędzi', 'odległość od v do najbliższego wybranego w poddrzewie'],
        ['kolorach lub typach', 'kolor wierzchołka v'],
        ['krawędziach wybieranych przy v', 'ile wybranych krawędzi wychodzi z v w dół'],
    ], 'luzna'),
    uwaga('Stany nie mogą mieć dziur', 'Wypisz wszystkie sytuacje, które mogą zajść w v, i sprawdź, czy każda trafia do któregoś stanu. Przy zliczaniu sprawdź też, czy żadna nie trafia do dwóch naraz.'),
    ...koniec(10),
);

// ================================================================== 11
const cz11 = czesc('c11', '11', 'Plecak na drzewie', 'Wybierz dokładnie k',
    tekst('Jabłoń ma gałęzie, a na każdej wisi trochę jabłek. Ogrodnik zostawi <strong>dokładnie q gałęzi</strong>, a resztę odetnie. Gałąź bez połączenia z pniem oczywiście spada. Ile jabłek może zostać?', 'Jedna liczba na wierzchołek nie wystarczy, bo nie wiemy, ile gałęzi wypada wydać w lewej części, a ile w prawej. Dziecko podaje więc <strong>całą tablicę</strong>:', wzorek('dp[v][j] = najwięcej jabłek, gdy pod v zostaje dokładnie j gałęzi')),
    pod('Dokładanie dzieci po kolei'),
    tekst('Mamy tablicę dla v z kilkoma pierwszymi dziećmi. Dokładamy dziecko u. Z j gałęzi część zostaje po staremu, a część idzie do u. Jeśli pod u ma zostać b gałęzi, to musi też zostać sama gałąź v–u, czyli razem <strong>b + 1</strong>.', wzorek('nowe[a + b + 1] = max(dp[v][a] + jabłka(v–u) + dp[u][b])'), 'Można też nie brać u wcale. Wtedy nowe[a] = dp[v][a].'),
    obok(rys(drz('1-2-5 1-3-2 2-4-1 3-5-9 3-6-4', { klk: { hl: '1-2 1-3 3-5' }, kl: { hl: '1 2 3 5' } }), 'q = 3. Najlepiej zostawić gałęzie 5, 2 i 9. Razem 16 jabłek.'),
        kod('jablon.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n, q;
vector<pair<int, int>> g[2001];

vector<int> dfs(int v, int ojciec) {
    vector<int> dp = {0};                 // zero gałęzi, zero jabłek
    for (auto [u, jablka] : g[v]) {
        if (u == ojciec) continue;
        vector<int> du = dfs(u, v);
        vector<int> nowe(dp.size() + du.size(), 0);
        for (int a = 0; a < (int)dp.size(); a++) {
            nowe[a] = max(nowe[a], dp[a]);                 // bez u
            for (int b = 0; b < (int)du.size(); b++) {
                nowe[a + b + 1] = max(nowe[a + b + 1], dp[a] + jablka + du[b]);
            }
        }
        dp = nowe;
    }
    return dp;                            // indeksy 0 … liczba gałęzi pod v
}

int main() {
    cin >> n >> q;
    for (int i = 0; i < n - 1; i++) {
        int a, b, j;
        cin >> a >> b >> j;
        g[a].push_back({b, j});
        g[b].push_back({a, j});
    }
    cout << dfs(1, 0)[q] << "\n";
    return 0;
}`, [['6 3\n1 2 5\n1 3 2\n2 4 1\n3 5 9\n3 6 4', '16']])),
    pod('Dlaczego to nie jest O(n³)'),
    tekst('W środku są dwie pętle, a łączeń jest n − 1. Wygląda na n · n². Ale tablice mają tylko tyle pól, ile jest gałęzi w poddrzewie. Łączenie kosztuje więc mniej więcej <strong>rozmiar lewej części razy rozmiar prawej</strong>.', 'A co oznacza taki iloczyn? To liczba par: jeden wierzchołek z lewej części i jeden z prawej. Każda para wierzchołków spotyka się w ten sposób <strong>tylko raz</strong>, w swoim najniższym wspólnym przodku. Wszystkich par jest n(n − 1) / 2, więc cały program działa w <strong>O(n²)</strong>.', 'Jeśli interesuje Cię tylko j ≤ k, obetnij tablice do k pól. Koszt spada wtedy do O(n · k).'),
    uwaga('Rozmiar tablicy ma znaczenie', 'Jeśli każda tablica będzie miała n pól i pętle zawsze pójdą do n, dostaniesz prawdziwe O(n³). To najczęstszy powód przekroczenia czasu w tym temacie. Pętle muszą iść tylko do rozmiaru poddrzewa.'),
    pod('Gdy wierzchołki mają różne ceny'),
    tekst('Jeśli wierzchołek kosztuje nie 1, ale na przykład 7, tablica po pieniądzach nie jest już ograniczona rozmiarem poddrzewa. Gdy wolno wziąć v tylko razem z jego ojcem, pomaga inna kolejność. Ustaw wierzchołki tak, jak odwiedza je DFS. Stojąc przy i-tym, masz dwie możliwości:', '<ul><li><strong>bierzesz go</strong> i przechodzisz do następnego na liście,</li><li><strong>nie bierzesz</strong> i przeskakujesz całe jego poddrzewo.</li></ul>', wzorek('f[i][w] = max(f[i + 1][w − cena] + wartość, f[i + rozmiar][w])'), 'Każde pole liczy się w O(1), więc całość kosztuje O(n · W), gdzie W to budżet.'),
    ...koniec(11),
);

// ================================================================== 12
const cz12 = czesc('c12', '12', 'Kolejność dzieci', 'Do którego dziecka najpierw?',
    tekst('W części 3 kolejność dzieci nie miała znaczenia. Czasem jednak zajmujemy się dziećmi <strong>jedno po drugim</strong> i to, które będzie pierwsze, zmienia wynik. Zacznijmy bez drzewa.'),
    pod('Trzy ciasta i jeden kucharz'),
    tekst('Każde ciasto trzeba najpierw przygotować, a potem samo się piecze. Kucharz przygotowuje jedno naraz, ale piec się może wiele. Kiedy najwcześniej wszystko będzie gotowe?'),
    tabela(['kolejność', 'gotowe ciasta (przygotowanie + pieczenie)', 'koniec'], [
        ['A (3, 2), B (2, 6), C (1, 4)', 'A: 3 + 2 = 5, B: 5 + 6 = 11, C: 6 + 4 = 10', '11'],
        ['B (2, 6), C (1, 4), A (3, 2)', 'B: 2 + 6 = 8, C: 3 + 4 = 7, A: 6 + 2 = 8', '<strong>8</strong>'],
    ], 'luzna'),
    tekst('Najpierw to, co <strong>najdłużej się piecze</strong>. Dlaczego? Zamieńmy miejscami dwa sąsiednie ciasta x i y, gdzie x piecze się co najmniej tak długo jak y. Gdy x jest pierwszy, żadne z nich nie skończy później niż po „przygotuj oba, a potem upiecz x”. Gdy x jest drugi, dokładnie tyle trzeba czekać. Zatem x pierwszy nigdy nie jest gorszy.'),
    zapamietajto('Metoda zamiany sąsiadów', 'Weź dwa sąsiednie elementy, porównaj „x przed y” z „y przed x” i sprawdź, od czego zależy, który układ jest lepszy. Jeśli od jednej liczby przypisanej do elementu, <strong>posortuj po tej liczbie</strong>.'),
    pod('To samo na drzewie'),
    tekst('Prezes przekazuje wiadomość. Rozmowa z podwładnym u trwa c minut, a jedna osoba prowadzi jedną rozmowę naraz. Niech t[v] to czas od chwili, gdy v zna wiadomość, do chwili, gdy zna ją całe poddrzewo v.', 'Dziecko u jest jak ciasto: „przygotowanie” to rozmowa (c minut), a „pieczenie” to czas, przez który wiadomość sama rozchodzi się niżej (t[u]). Sortujemy więc dzieci malejąco po t[u].'),
    kod('wiadomosc.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n;
vector<pair<int, long long>> g[200001];

long long dfs(int v, int ojciec) {
    vector<pair<long long, long long>> d;       // {t[u], czas rozmowy z u}
    for (auto [u, c] : g[v]) {
        if (u != ojciec) d.push_back({dfs(u, v), c});
    }
    sort(d.rbegin(), d.rend());                 // największe t najpierw
    long long teraz = 0, koniec = 0;
    for (auto [t, c] : d) {
        teraz += c;                             // rozmowa się skończyła
        koniec = max(koniec, teraz + t);        // jego poddrzewo skończy tutaj
    }
    return koniec;
}

int main() {
    cin >> n;
    for (int i = 0; i < n - 1; i++) {
        int a, b, c;
        cin >> a >> b >> c;
        g[a].push_back({b, c});
        g[b].push_back({a, c});
    }
    cout << dfs(1, 0) << "\n";
    return 0;
}`, [['6\n1 2 3\n1 3 2\n1 4 1\n3 5 6\n4 6 4', '8']]),
    tabela(['co minimalizujesz', 'po czym zwykle sortować'], [
        ['Chwilę, w której skończy się ostatni', 'czas „samodzielnego” dokończenia, malejąco'],
        ['Sumę czasów oczekiwania z wagami', 'stosunek czas / waga, rosnąco (porównuj mnożeniem, bez ułamków)'],
        ['Długość spaceru, który nie musi wracać do korzenia', 'jedno dziecko jest wyróżnione jako ostatnie, a kolejność reszty nie ma znaczenia'],
    ], 'luzna'),
    ...koniec(12),
);

// ================================================================== 13
const cz13 = czesc('c13', '13', 'Zgadnij wynik', 'Zgadnij wynik i sprawdź od liści',
    tekst('Zadania typu „największe ma być jak najmniejsze” są trudne wprost. Łatwiej odpowiedzieć na pytanie tak/nie: <strong>„czy da się z wynikiem najwyżej M?”</strong>. Jeśli da się dla M, to da się też dla M + 1. Dlatego najmniejsze dobre M znajdziemy wyszukiwaniem binarnym.', 'Przykład: w sieci dróg wolno zamknąć najwyżej k. Po zamknięciu najdłuższa trasa ma być jak najkrótsza. Trasę mierzymy liczbą dróg.'),
    pod('Sprawdzenie dla ustalonego M'),
    tekst('Teraz M jest znane. Pytanie brzmi: ile dróg <strong>trzeba</strong> zamknąć, żeby żadna trasa nie była dłuższa niż M? Idziemy od liści. W wierzchołku v spotykają się gałęzie od dzieci. Jeśli dwie najdłuższe razem mają więcej niż M, jedną z nich trzeba odciąć.', 'Którą? <strong>Najdłuższą.</strong> Każde cięcie kosztuje tyle samo, a po odcięciu najdłuższej do ojca idzie najkrótsza możliwa gałąź. To pomaga wszystkim wyżej i nikomu nie szkodzi.'),
    obok(rys(drz(A, { klk: { zle: '1-3' }, kl: { hl: '1 2 4 5', zm: '3 6 7' } }), 'k = 1. Po zamknięciu drogi 1–3 najdłuższa trasa w obu częściach ma 2 drogi.'),
        kod('zamykanie.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n, k, M, zamkniete;
vector<int> g[200001];

// najdłuższa gałąź, która zostaje przy v
int dfs(int v, int ojciec) {
    vector<int> d = {0};
    for (int u : g[v]) {
        if (u != ojciec) d.push_back(dfs(u, v) + 1);
    }
    sort(d.begin(), d.end());
    while (d.size() >= 2 && d.back() + d[d.size() - 2] > M) {
        d.pop_back();                     // zamykamy drogę do tej gałęzi
        zamkniete++;
    }
    return d.back();
}

bool daSie(int limit) {
    M = limit;
    zamkniete = 0;
    dfs(1, 0);
    return zamkniete <= k;
}

int main() {
    cin >> n >> k;
    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
    int l = 0, p = n - 1;                 // odpowiedź jest między l i p
    while (l < p) {
        int s = (l + p) / 2;
        if (daSie(s)) p = s;
        else l = s + 1;
    }
    cout << l << "\n";
    return 0;
}`, [['7 1\n' + A_WE, '2'], ['7 0\n' + A_WE, '5']])),
    tekst('Jedno sprawdzenie kosztuje O(n log n) przez sortowanie, a sprawdzeń jest około log n. Dla n = 200 000 to nadal ułamek sekundy.'),
    pod('Co jeszcze może zwracać dziecko'),
    tekst('Przy ustalonym M wynik dziecka bywa zaskakująco prosty:', '<ul><li>najmniejsza liczba potrzebnych cięć, ekip albo punktów,</li><li>„dług”, czyli to, czego dziecku zabrakło i co musi załatwić ojciec,</li><li>przedział dozwolonych wartości, a ojciec bierze część wspólną przedziałów od dzieci,</li><li>samo TAK albo NIE.</li></ul>'),
    zapamietajto('Kiedy próbować', 'Gdy w treści jest „najmniejsze możliwe największe”, „największe możliwe najmniejsze” albo „najwcześniejsza chwila”. Upewnij się tylko, że odpowiedzi układają się w kolejności NIE, NIE, …, TAK, TAK, a nie na przemian.'),
    ...koniec(13),
);

// ================================================================== 14
const cz14 = czesc('c14', '14', 'Rozłączne ścieżki', 'Drzewo pocięte na ścieżki',
    tekst('Miasto wiesza świąteczne girlandy. Każda ulica, na której wisi girlanda, ma swoją urodę. Girlandy mają tworzyć osobne ścieżki: <strong>z żadnego skrzyżowania nie mogą wychodzić więcej niż dwie</strong> ozdobione ulice. Które ulice ozdobić, żeby suma była największa?', 'W drzewie nie ma cykli. Jeśli więc każdy wierzchołek ma najwyżej dwie wybrane krawędzie, wybrane krawędzie zawsze układają się w rozłączne ścieżki.'),
    pod('Ścieżka otwarta i zamknięta'),
    tekst('Ojciec chce wiedzieć jedno: <strong>czy może przedłużyć ścieżkę</strong>, która dochodzi do dziecka? Może, gdy dziecko ma w dół najwyżej jedną wybraną krawędź.', wzorek('otwarta[v] — najlepiej, gdy z v wychodzi w dół najwyżej 1 krawędź'), wzorek('dowolna[v] — najlepiej, gdy z v wychodzą w dół najwyżej 2 krawędzie'), 'Najpierw zakładamy, że z v nie wychodzi nic: suma dowolna[u]. Potem liczymy, ile zyskamy, gdy <strong>podłączymy</strong> dziecko u:', wzorek('zysk(u) = otwarta[u] + uroda(v–u) − dowolna[u]'), 'Zostaje wziąć najlepszy dodatni zysk (dla otwartej) albo dwa najlepsze (dla dowolnej).'),
    obok(rys(drz('1-2-3 1-3-4 1-4-5 2-7-1 4-5-2 4-6-6', { klk: { hl: '1-2 1-3 2-7 4-5 4-6', szara: '1-4' } }), 'Jedno z najlepszych rozwiązań: rezygnujemy tylko z ulicy 1–4. Suma: 3 + 4 + 1 + 2 + 6 = 16.'),
        kod('girlandy.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int n;
long long otwarta[200001], dowolna[200001];
vector<pair<int, long long>> g[200001];

void dfs(int v, int ojciec) {
    long long baza = 0, z1 = 0, z2 = 0;    // dwa największe zyski
    for (auto [u, uroda] : g[v]) {
        if (u == ojciec) continue;
        dfs(u, v);
        baza += dowolna[u];
        long long z = otwarta[u] + uroda - dowolna[u];
        if (z > z1) {
            z2 = z1;
            z1 = z;
        } else {
            z2 = max(z2, z);
        }
    }
    otwarta[v] = baza + z1;
    dowolna[v] = baza + z1 + z2;
}

int main() {
    cin >> n;
    for (int i = 0; i < n - 1; i++) {
        int a, b, w;
        cin >> a >> b >> w;
        g[a].push_back({b, w});
        g[b].push_back({a, w});
    }
    dfs(1, 0);
    cout << dowolna[1] << "\n";
    return 0;
}`, [['7\n1 2 3\n1 3 4\n1 4 5\n2 7 1\n4 5 2\n4 6 6', '16']])),
    zapamietajto('Wzór „baza i zyski”', 'Najpierw ustaw wszystkie dzieci w najprostszym stanie i dodaj ich wyniki. Potem dla każdego dziecka policz, ile zyskasz, gdy zmienisz jego stan. Na koniec wybierz najlepsze zyski. Działa zawsze, gdy ograniczenie brzmi „najwyżej tyle dzieci może być w tym stanie”. Przy większym limicie posortuj zyski.'),
    pod('Gdy ścieżki są ponumerowane lub ograniczone'),
    tekst('Czasem ścieżek może być tylko kilka, na przykład dwie. Wtedy stan pamięta też, <strong>ile ścieżek już zamknięto</strong>, a dzieci łączy się jak w plecaku z części 11. Zwykle wystarczą stany: „zero zamkniętych”, „jedna zamknięta”, „jedna otwarta” i ich połączenia.'),
    ...koniec(14),
);
module.exports = { dalsze: [cz7, cz8, cz9, cz10, cz11, cz12, cz13, cz14] };
