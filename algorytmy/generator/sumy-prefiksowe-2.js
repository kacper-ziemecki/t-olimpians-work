// Druga połowa tematu „Sumy prefiksowe”: części 5–8, baza zadań, zadania z olimpiad i porady.
module.exports = (T) => {
const { S, ROADMAPA, APP, SZKOPUL, anim, guziki, suwak } = T;
const { tekst, pod, uwaga, zapamietajto, ramka, wzorek, kod, obok, tab, zakres, opis, rysunek, tabela, quiz, kartka, cwiczenia, czesc, sciaga, porady } = S;
const R = String.raw;

// ================================================================== 05
const cz5 = czesc('zliczanie', '05', 'Zliczanie', 'Zliczanie: ile jest takich od l do r?',
    tekst(
        'Umiesz już sumować. Teraz sztuczka, która zamienia sumowanie w <strong>liczenie rzeczy</strong>. Pytania brzmią: ile dni padało od poniedziałku do czwartku? Ile samogłosek jest między literą 10 a 50? Ile liczb parzystych leży od l do r?',
        'W żadnym z tych pytań nie ma sumy. A jednak wystarczy ta sama tablica P.',
    ),
    pod('Zamień rzeczy na zera i jedynki'),
    obok([
        'Przez siedem dni mierzono deszcz w milimetrach: 0, 5, 0, 0, 12, 3, 0. Ile dni padało?',
        'Zapisz pod każdym dniem <strong>1, jeśli padało, i 0, jeśli nie</strong>. Teraz dodaj te zera i jedynki. Każdy deszczowy dzień dokłada 1, każdy suchy nic. Suma to dokładnie liczba deszczowych dni: 3.',
        'Skoro liczenie zamieniło się w sumowanie, to na zerach i jedynkach budujemy sumy prefiksowe. Nazwijmy tę tablicę <strong>C</strong> (od angielskiego <em>count</em>, licz). C[i] mówi, <strong>ile deszczowych dni było wśród pierwszych i</strong>.',
        'Od dnia 2 do dnia 5 padało C[5] − C[1] = 2 − 0 = 2 razy.',
    ], rysunek(
        tab('deszcz', [0, 5, 0, 0, 12, 3, 0]), tab('czy', [0, 1, 0, 0, 1, 1, 0], 1, { 2: 'hl', 5: 'hl', 6: 'hl' }), tab('C', [0, 0, 1, 1, 1, 2, 3, 3], 0, { 1: 'zm', 5: 'ok' }),
        opis('Tablica C rośnie o 1 dokładnie w tych miejscach, gdzie stoi jedynka.'),
    )),
    kod('deszcz.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    cin >> n >> q;
    vector<int> C(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        C[i] = C[i - 1];               // tyle samo co wcześniej…
        if (x > 0) C[i]++;             // …i jeden więcej, jeśli padało
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << C[r] - C[l - 1] << "\n";
    }
    return 0;
}`, [['7 3\n0 5 0 0 12 3 0\n1 7\n3 4\n2 5', '3\n0\n2']]),
    tekst(
        'Dwa wiersze ze środka można zapisać krócej, operatorem <code>?:</code> z lekcji o <a href="../c++_logika/if-else.html">if / else</a>:',
        wzorek('C[i] = C[i − 1] + (x > 0 ? 1 : 0)'),
        'Tablica C może być typu <code>int</code>: liczba rzeczy nigdy nie przekroczy n.',
    ),
    pod('Zmień pytanie — zmienisz tylko warunek'),
    tekst('Cały program zostaje taki sam. Wymieniasz jedynie to, <strong>kiedy wpisujesz jedynkę</strong>:'),
    tabela(['pytanie: ile jest od l do r…', 'jedynka, gdy'], [
        ['liczb parzystych', '<code>x % 2 == 0</code>'],
        ['liczb większych od 100', '<code>x &gt; 100</code>'],
        ['liter a', "<code>s[i - 1] == 'a'</code>"],
        ['cyfr w napisie', "<code>s[i - 1] &gt;= '0' &amp;&amp; s[i - 1] &lt;= '9'</code>"],
        ['kwadratów liczb', 'pierwiastek jest całkowity'],
    ], 'luzna'),
    uwaga('Napis numeruje od zera!', 'W stringu pierwszy znak to <code>s[0]</code>, a w tablicy C pierwsze miejsce ma numer 1. Dlatego litera numer i to <code>s[i - 1]</code>. Pisz tak: <code>for (int i = 1; i &lt;= n; i++) C[i] = C[i - 1] + (s[i - 1] == \'a\' ? 1 : 0);</code>'),
    tekst('Klikaj w pola, żeby zamieniać zera na jedynki i z powrotem. Patrz, które pola C się wtedy zmieniają — i dlaczego tylko te na prawo.'),
    anim('w-zerojeden', 'Zera, jedynki i tablica C', 'data-v="0,1,0,0,1,1,0,1"', `<div class="suwak-wiersz">${suwak('l', 'zj-l', 1, 8, 2, 'Początek przedziału l')}${suwak('r', 'zj-r', 1, 8, 6, 'Koniec przedziału r')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    pod('Czy są jakieś? Czy są wszystkie?'),
    tekst(
        'Z liczby rzeczy wynikają odpowiedzi na dwa inne pytania. Niech <code>ile = C[r] - C[l - 1]</code>:',
        '<ul><li><strong>Czy jest choć jedna?</strong> Sprawdź <code>ile &gt; 0</code>.</li><li><strong>Czy wszystkie są takie?</strong> Kawałek od l do r ma <code>r - l + 1</code> miejsc. Sprawdź <code>ile == r - l + 1</code>.</li></ul>',
        'Przykład: czy od dnia 5 do 6 padało codziennie? C[6] − C[4] = 3 − 1 = 2, a dni są 6 − 5 + 1 = 2. Tak.',
    ),
    pod('Kilka tablic naraz'),
    obok([
        'Mamy napis z liter A, B i C, a pytania brzmią: której litery jest najwięcej od l do r?',
        'Jedna tablica zlicza jedną rzecz. Dla trzech liter zrób <strong>trzy tablice</strong>: osobno dla A, dla B i dla C. Każda działa niezależnie od pozostałych.',
        'Dla całego alfabetu nikt nie pisze dwudziestu sześciu osobnych nazw. Robi się wtedy tablicę dwuwymiarową: <code>ile[k][i]</code> to liczba liter numer k wśród pierwszych i znaków. Numer litery dostaniesz z <code>s[i - 1] - \'a\'</code>: a to 0, b to 1, …, z to 25.',
        'Pamięć: 26 · (n + 1) liczb. Dla n = 10⁵ to 2,6 miliona intów, czyli około 10 MB. W porządku.',
    ], kod('litery.cpp', R`
string s;
int q;
cin >> s >> q;
int n = s.size();
vector<vector<int>> ile(26, vector<int>(n + 1, 0));
for (int k = 0; k < 26; k++) {
    for (int i = 1; i <= n; i++) {
        ile[k][i] = ile[k][i - 1];
        if (s[i - 1] - 'a' == k) ile[k][i]++;
    }
}
while (q--) {
    int l, r;
    char c;
    cin >> l >> r >> c;
    int k = c - 'a';
    cout << ile[k][r] - ile[k][l - 1] << "\n";
}`, [['abrakadabra 3\n1 11 a\n1 11 b\n5 8 a', '5\n2\n2']])),
    pod('Zliczanie sąsiadów — uwaga na początek'),
    tekst(
        'Czasem liczymy nie pojedyncze rzeczy, ale <strong>pary sąsiadów</strong>. Na przykład: ile razy pogoda się zmieniła, czyli dzień jest inny niż poprzedni?',
        'Jedynkę wpisujemy w miejscu i, gdy <code>s[i]</code> różni się od poprzednika. Jedynka w miejscu i opisuje więc parę (i − 1, i).',
        'Teraz pytanie o dni od l do r. Pierwsza para, która <strong>w całości</strong> mieści się w kawałku, to (l, l + 1), a jej jedynka stoi w miejscu <strong>l + 1</strong>. Jedynka z miejsca l dotyczy pary (l − 1, l), która wystaje poza kawałek, więc nie wolno jej liczyć!',
        'Sumujemy zatem miejsca od l + 1 do r. Ze zwykłego wzoru: Z[r] − Z[(l + 1) − 1] = <strong>Z[r] − Z[l]</strong>. Tu wyjątkowo nie ma „minus jeden”, ale dokładnie wiadomo dlaczego.',
    ),
    rysunek(tab('s', ['S', 'S', 'D', 'S', 'D', 'D'], 1, zakres(3, 6, 'hl')), tab('zmiana', [0, 0, 1, 1, 1, 0], 1, { 3: 'zm', 4: 'ok', 5: 'ok' }), opis('Dni od 3 do 6: D S D D. Zmiany są dwie (zielone). Pomarańczowa jedynka w miejscu 3 opisuje parę (2, 3) i się nie liczy.')),
    kartka('Zliczanie na palcach', 'Napis to <b>KOTEK</b>, liczymy literę K. Zapisz zera i jedynki, tablicę C i odpowiedz: ile liter K jest od 2 do 5?',
        'Zera i jedynki: 1, 0, 0, 0, 1. Tablica C: 0, 1, 1, 1, 1, 2. Od 2 do 5: C[5] − C[1] = 2 − 1 = <b>1</b>.'),
    quiz('Za każdym razem zapytaj siebie: gdzie stoją jedynki?', [
        { p: 'C[r] − C[l − 1] = 0. Co to znaczy?', o: 'od l do r nie ma ani jednej', d: 'Żadna jedynka nie stoi w tym kawałku.' },
        { p: 'Od l = 4 do r = 9 naliczyłeś 6 liczb parzystych. Ile jest nieparzystych?', o: '0', d: 'Miejsc jest 9 − 4 + 1 = 6, więc wszystkie są parzyste.' },
        { p: 'Co wypisze program?', k: R`string s = "abacaba";
vector<int> C(8, 0);
for (int i = 1; i <= 7; i++) C[i] = C[i - 1] + (s[i - 1] == 'a' ? 1 : 0);
cout << C[7] << " " << C[5] - C[1];`, o: '4 2', d: 'Liter a jest 4: na miejscach 1, 3, 5, 7. Od 2 do 5 są dwie: na miejscach 3 i 5.' },
        { p: 'Ile tablic prefiksowych potrzeba, żeby dla każdego pytania podać, ile jest od l do r każdej z cyfr 0–9?', o: '10', d: 'Po jednej na cyfrę, najwygodniej jako tablica dwuwymiarowa <code>ile[10][n + 1]</code>.' },
    ]),
    cwiczenia(5),
);

// ================================================================== 06
const cz6 = czesc('fragmenty', '06', 'Fragmenty i podziały', 'Fragmenty stałej długości i cięcie na dwie części',
    tekst('Do tej pory ktoś podawał Ci l i r. Teraz będziesz <strong>szukać</strong> najlepszego kawałka sam. Spójny kawałek ciągu, czyli kilka liczb stojących obok siebie, nazywamy <strong>fragmentem</strong>. Gdy sumę każdego fragmentu dostajesz jednym odejmowaniem, możesz sprawdzić ich naprawdę dużo.'),
    pod('Okno długości k'),
    obok([
        'Zadanie: znajdź trzy kolejne dni, w których zebrano najwięcej grzybów. Wyobraź sobie ramkę, przez którą widać dokładnie k = 3 liczby. Przesuwasz ją w prawo o jedno miejsce i za każdym razem patrzysz na sumę.',
        'Ramkę najłatwiej opisać jej <strong>końcem</strong> i. Kończy się w i, ma k liczb, więc zaczyna się w i − k + 1. Suma to P[i] − P[(i − k + 1) − 1], czyli:',
        wzorek('okno kończące się w i: P[i] − P[i − k]'),
        'Pierwsze okno kończy się w miejscu k (wcześniej nie zmieści się k liczb), a ostatnie w miejscu n. Wszystkich okien jest więc <strong>n − k + 1</strong>. Znowu płot i słupki.',
    ], tabela(['i', 'okno', 'P[i] − P[i − 3]', 'suma'], [
        ['3', '3 1 4', '8 − 0', '8'], ['4', '1 4 1', '9 − 3', '6'], ['5', '4 1 5', '14 − 4', '10'], ['6', '1 5 9', '23 − 8', '15'], ['7', '5 9 2', '25 − 9', '16'], ['8', '9 2 6', '31 − 14', '<span class="ok-t">17</span>'],
    ], 'slad')),
    anim('w-okno', 'Okno długości k', 'data-v="3,1,4,1,5,9,2,6"', `<div class="suwak-wiersz">${suwak('k', 'ok-k', 1, 8, 3, 'Długość okna k')}${suwak('i', 'ok-i', 3, 8, 3, 'Koniec okna i')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    obok(kod('najlepsze_okno.cpp', R`
int n, k;
cin >> n >> k;
vector<long long> P(n + 1, 0);
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    P[i] = P[i - 1] + x;
}
long long rekord = P[k] - P[0];      // pierwsze okno
int koniec = k;
for (int i = k + 1; i <= n; i++) {
    long long okno = P[i] - P[i - k];
    if (okno > rekord) {
        rekord = okno;
        koniec = i;
    }
}
cout << rekord << " " << koniec - k + 1 << "\n";`, [['8 3\n3 1 4 1 5 9 2 6', '17 6'], ['4 2\n-5 -1 -1 -9', '-2 2']]), [
        'Program wypisuje największą sumę i numer <strong>początku</strong> okna.',
        'Zwróć uwagę na start: rekord to suma pierwszego okna, a <strong>nie zero</strong>. Gdy wszystkie liczby są ujemne, jak w drugim przykładzie, każda suma jest mniejsza od zera. Rekord ustawiony na 0 nigdy by się nie zmienił i program wypisałby bzdurę.',
        'Znak <code>&gt;</code> sprawia, że przy remisie zostaje okno wcześniejsze. Z <code>&gt;=</code> wygrałoby późniejsze. W treści zadania zawsze sprawdź, o które chodzi.',
        'Na najmniejszą sumę program jest prawie taki sam, wystarczy odwrócić znak nierówności.',
    ]),
    pod('Cięcie na dwie części'),
    obok([
        'Drugi częsty motyw: przecinamy ciąg w jednym miejscu. Lewa część to pierwsze i liczb, prawa to cała reszta.',
        wzorek('lewa = P[i]&nbsp;&nbsp;&nbsp;&nbsp;prawa = P[n] − P[i]'),
        'Prawej części nie trzeba dodawać osobno. To „wszystko minus lewa”. Dzięki temu każde miejsce cięcia sprawdzasz w O(1), a wszystkich jest tylko n − 1.',
        'Jeśli obie części mają być niepuste, i przebiega od 1 do n − 1. Dla i = n prawa część byłaby pusta.',
        'Szczególny przypadek: obie części mają być równe, czyli P[i] = P[n] − P[i]. Przenosząc na jedną stronę: <strong>2 · P[i] = P[n]</strong>. Gdy P[n] jest nieparzyste, nie ma szans.',
    ], anim('w-ciecie', 'Przetnij ciąg', 'data-v="4,2,1,6,3,2,8"', `<div class="suwak-wiersz">${suwak('i', 'ci-i', 1, 6, 3, 'Miejsce cięcia i')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`)),
    kod('kiedy_lewa_wygrywa.cpp', R`
// Po ilu liczbach lewa część pierwszy raz jest większa od prawej?
int n;
cin >> n;
vector<long long> P(n + 1, 0);
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    P[i] = P[i - 1] + x;
}
for (int i = 1; i <= n; i++) {
    long long lewa = P[i];
    long long prawa = P[n] - P[i];
    if (lewa > prawa) {
        cout << i << ": " << lewa << " > " << prawa << "\n";
        break;
    }
}`, [['7\n4 2 1 6 3 2 8', '5: 16 > 10']]),
    tekst(
        'Podobnie działa pytanie o <strong>punkt równowagi</strong>: szukamy miejsca i, po którego obu stronach suma jest taka sama, a samo a[i] się nie liczy. Lewa strona to wszystko przed i, czyli P[i − 1]. Prawa to wszystko po i, czyli P[n] − P[i].',
    ),
    pod('Trochę z lewej, trochę z prawej'),
    obok([
        'Na stole leżą karty w rzędzie. Bierzesz dokładnie k kart, ale tylko z lewego albo z prawego końca. Jak zdobyć najwięcej punktów?',
        'Wydaje się, że możliwości jest mnóstwo: lewa, prawa, prawa, lewa… Kolejność nie ma jednak znaczenia. Liczy się tylko, <strong>ile kart</strong> wziąłeś z lewej. Jeśli i, to z prawej wziąłeś k − i. Możliwości jest zaledwie k + 1!',
        'Karty z lewej to prefiks: P[i]. Karty z prawej to końcówka ciągu, czyli <strong>sufiks</strong> długości k − i. Jego suma to P[n] − P[n − (k − i)].',
        'W tabelce ciąg 5, 1, 1, 7, 2 i k = 3. Najlepiej wziąć jedną kartę z lewej i dwie z prawej: 5 + 7 + 2 = 14. Zwykłe „bierz zawsze większą z dwóch skrajnych” dałoby tu też 14, ale nie zawsze się udaje: dla 3, 9, 1, 4 i k = 2 dałoby 4 + 3 = 7, a można mieć 12.',
    ], tabela(['z lewej i', 'z prawej', 'suma'], [
        ['0', '1, 7, 2', '0 + 10 = 10'], ['1', '7, 2', '5 + 9 = <span class="ok-t">14</span>'], ['2', '2', '6 + 2 = 8'], ['3', '—', '7 + 0 = 7'],
    ], 'slad')),
    pod('Wszystkie fragmenty po kolei'),
    obok([
        'A gdy długość fragmentu jest dowolna? Każdy fragment to para (l, r), gdzie l ≤ r. Jest ich <strong>n · (n + 1) / 2</strong>, czyli dla n = 5000 około 12,5 miliona. To jeszcze da się sprawdzić po kolei.',
        'Pętla po l, w niej pętla po r, a w środku… No właśnie. Jeśli w środku dodajesz liczby trzecią pętlą, wychodzi O(n³): dla n = 5000 ponad 20 miliardów kroków. Jeśli użyjesz P, w środku jest jedno odejmowanie i całość to O(n²).',
        'Program obok liczy, ile fragmentów ma parzystą sumę. Tak samo możesz sprawdzić każdy inny warunek: suma większa od S, suma równa k, suma podzielna przez 7.',
        'Dla n = 10⁵ nawet O(n²) to za dużo. Na to potrzebny jest sprytniejszy pomysł. Znajdziesz go w częściach 7 i 8.',
    ], kod('wszystkie_fragmenty.cpp', R`
int n;
cin >> n;
vector<long long> P(n + 1, 0);
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    P[i] = P[i - 1] + x;
}
long long ile = 0;
for (int l = 1; l <= n; l++) {
    for (int r = l; r <= n; r++) {
        long long suma = P[r] - P[l - 1];
        if (suma % 2 == 0) ile++;
    }
}
cout << ile << "\n";`, [['4\n1 2 3 4', '4']])),
    tabela(['n', 'trzy pętle ≈ n³ / 6', 'dwie pętle z P ≈ n² / 2'], [
        ['100', '170 tysięcy', '5 tysięcy'], ['1000', '<span class="granica-t">170 milionów</span>', '500 tysięcy'], ['5000', '<span class="zle-t">21 miliardów</span>', '<span class="ok-t">12,5 miliona</span>'], ['100 000', '<span class="zle-t">nie ma mowy</span>', '<span class="zle-t">5 miliardów</span>'],
    ]),
    quiz('Dla kawałków i cięć najwięcej błędów robi się na końcach. Sprawdzaj je.', [
        { p: 'Ile okien długości 4 ma ciąg o 10 liczbach?', o: '7', d: '10 − 4 + 1 = 7. Kończą się w miejscach 4, 5, …, 10.' },
        { p: 'P[n] = 30 i P[4] = 12. Tniemy po czwartej liczbie. O ile różnią się obie części?', o: '6', d: 'Lewa 12, prawa 30 − 12 = 18, różnica 6.' },
        { p: 'Bierzesz 5 kart z końców rzędu. Ile jest istotnie różnych możliwości?', o: '6', d: 'Z lewej 0, 1, 2, 3, 4 albo 5 kart.' },
        { p: 'Co wypisze program?', k: R`vector<int> P = {0, 2, 9, 10, 14, 20};
int k = 2, naj = 1000000;
for (int i = k; i <= 5; i++) naj = min(naj, P[i] - P[i - k]);
cout << naj;`, o: '5', d: 'Okna mają sumy 9, 8, 5 i 10. Najmniejsza to 14 − 9 = 5.' },
    ]),
    cwiczenia(6),
);

// ================================================================== 07
const cz7 = czesc('rowne', '07', 'Równe prefiksy', 'Równe prefiksy: suma zero i suma k',
    tekst('Ta część jest trudniejsza od poprzednich i zarazem najpiękniejsza. Czytaj ją powoli, najlepiej dwa razy. Pokażemy, jak znajdować fragmenty o wybranej sumie <strong>bez sprawdzania wszystkich par</strong> (l, r).'),
    pod('Kiedy fragment ma sumę zero?'),
    obok([
        'Wróćmy do turystki z części 1. Zapisuje, ile weszła w górę i ile zeszła w dół. Rano, po drugim odcinku, stała na wysokości 40 metrów. Po południu, po piątym odcinku, znowu stoi na 40 metrach. Co wiesz o odcinkach 3, 4 i 5?',
        'Nie wiesz, jakie były. Ale wiesz na pewno, że <strong>razem dały zero</strong>: ile weszła, tyle zeszła.',
        'To samo widać ze wzoru. Suma od l do r to P[r] − P[l − 1]. Różnica dwóch liczb jest zerem tylko wtedy, gdy są one równe:',
        wzorek('suma(l, r) = 0&nbsp;&nbsp;⟺&nbsp;&nbsp;P[r] = P[l − 1]'),
        'Zamiast szukać fragmentu o sumie zero, szukamy więc <strong>dwóch równych liczb w tablicy P</strong>. A to umiesz od dawna.',
    ], rysunek(
        tab('a', [4, -3, 1, 2, 7], 1, zakres(2, 4, 'hl')), tab('P', [0, 4, 1, 2, 4, 11], 0, { 1: 'ok', 4: 'ok' }),
        opis('P[1] = P[4] = 4. Fragment leży między nimi: od miejsca 2 do 4. Rzeczywiście −3 + 1 + 2 = 0.'),
    )),
    uwaga('Między równymi, ale od następnego', 'Jeśli P[i] = P[j] i i &lt; j, to fragment o sumie zero zaczyna się w miejscu <strong>i + 1</strong>, a kończy w miejscu j. Ma j − i liczb. Nie zapomnij też o P[0] = 0: gdy gdzieś dalej pojawi się zero, na przykład P[5] = 0, to pierwsze pięć liczb ma sumę zero.'),
    tekst('Zobacz to jako krajobraz. Kropki na tej samej wysokości to równe sumy prefiksowe. Klikaj + i −, żeby zmieniać liczby, i obserwuj, kiedy pojawiają się pary.'),
    anim('w-krajobraz', 'Krajobraz sum prefiksowych', 'data-v="2,1,-3,2,2,-1,-1,1"', '<div class="kr-rys"></div><div class="kr-liczby"></div><div class="anim-stan" aria-live="polite"></div>', guziki(['nowe', 'Nowe liczby'], ['reset', 'Przykład'])),
    pod('Szukamy powtórki: set albo mapa'),
    obok(kod('fragment_zero.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    map<long long, int> gdzie;     // suma -> miejsce, gdzie ją widzieliśmy
    gdzie[0] = 0;                  // P[0] = 0, pusty prefiks!
    long long suma = 0;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        suma += x;                 // to jest P[i]
        if (gdzie.count(suma)) {
            cout << "od " << gdzie[suma] + 1 << " do " << i << "\n";
            return 0;
        }
        gdzie[suma] = i;
    }
    cout << "NIE\n";
    return 0;
}`, [['5\n4 -3 1 2 7', 'od 2 do 4'], ['4\n1 2 -3 5', 'od 1 do 3'], ['3\n1 2 3', 'NIE']]), [
        'Idziemy od lewej i liczymy sumę na bieżąco. Dla każdej nowej sumy pytamy mapę: <strong>„widziałaś już taką?”</strong>. Jeśli tak, mamy fragment. Jeśli nie, zapisujemy ją razem z numerem miejsca.',
        'Tablicy P w ogóle tu nie ma! Mapa pamięta wszystkie wcześniejsze sumy, a bieżąca siedzi w jednej zmiennej.',
        'Gdy interesuje Cię samo TAK albo NIE, zamiast mapy wystarczy <code>set&lt;long long&gt;</code>.',
        'Najważniejszy wiersz to <code>gdzie[0] = 0</code>. Bez niego program nie znalazłby fragmentów, które zaczynają się od pierwszej liczby, jak w drugim przykładzie.',
        'Czas: n razy pytamy mapę, każde pytanie to O(log n). Razem O(n log n), czyli dla n = 10⁵ mniej niż 2 miliony kroków zamiast 5 miliardów.',
    ]),
    pod('Suma dokładnie k'),
    tekst(
        'Teraz szukamy fragmentów o sumie k, na przykład 5. Przestawmy wzór tak, żeby było widać, czego szukać wśród wcześniejszych sum:',
        '<ol><li>Chcemy: P[r] − P[l − 1] = k.</li><li>Przenosimy: P[l − 1] = P[r] − k.</li></ol>',
        'Czytaj to tak: stoję w miejscu r i mam sumę P[r]. Fragment kończący się tutaj ma sumę k, jeśli <strong>wcześniej była suma o k mniejsza</strong>. Turystka stoi na wysokości 90 i pyta: „kiedy byłam na 85?”. Od tamtej chwili weszła dokładnie 5 metrów.',
        'Gdy chcemy <strong>policzyć</strong> takie fragmenty, mapa pamięta, <strong>ile razy</strong> była każda suma. Bo jeśli na wysokości 85 była trzy razy, to są trzy różne fragmenty kończące się w tym miejscu. Przejdź przykład krok po kroku:',
    ),
    anim('w-mapa', 'Ile fragmentów ma sumę k?', 'data-v="2,3,-3,5,1,4" data-k="5"', '<div class="pr-tablice"></div><div class="anim-zm"></div><div class="anim-stan" aria-live="polite"></div>',
        '<span class="anim-etyk">k =</span><select class="mp-k" aria-label="Szukana suma k"></select>' + guziki(['krok', 'Krok'], ['graj', 'Odtwórz'], ['reset', 'Od nowa'])),
    zapamietajto('Najpierw pytaj, potem zapisuj', 'Dla każdego miejsca r kolejność jest zawsze taka: 1) policz nową sumę, 2) zapytaj mapę o <code>suma - k</code>, 3) dopiero teraz dopisz <code>suma</code> do mapy. Gdybyś dopisał za wcześnie, dla k = 0 suma znalazłaby samą siebie i policzyłbyś pusty fragment.'),
    pod('Tyle samo jednych co drugich: +1 i −1'),
    obok([
        'Napis składa się z liter O (orzeł) i R (reszka). Szukamy fragmentu, w którym orłów jest <strong>tyle samo</strong> co reszek. Gdzie tu suma?',
        'Zamień każde O na <strong>+1</strong>, a każde R na <strong>−1</strong>. Jeśli we fragmencie są trzy O i trzy R, to suma wynosi 3 − 3 = 0. I na odwrót: suma zero oznacza, że jednych i drugich było po równo.',
        'Znowu szukamy dwóch równych sum prefiksowych! Dla napisu OORRO sumy to 0, 1, 2, 1, 0, 1.',
        'Ta zamiana to jedna z najczęstszych sztuczek na olimpiadzie. Gdy widzisz słowa „tyle samo”, „po równo” albo „w równowadze”, pomyśl: <strong>+1 i −1</strong>.',
    ], rysunek(
        tab('s', ['O', 'O', 'R', 'R', 'O']), tab('±1', ['+1', '+1', '−1', '−1', '+1']), tab('P', [0, 1, 2, 1, 0, 1], 0, { 0: 'ok', 4: 'ok' }),
        opis('P[0] = P[4] = 0: pierwsze cztery rzuty to dwa orły i dwie reszki. Jedynka jest na miejscach 1, 3 i 5, co daje kolejne fragmenty.'),
    )),
    pod('Najdłuższy, najkrótszy, ile — co pamiętać?'),
    tekst('Program jest za każdym razem prawie taki sam. Zmienia się tylko to, <strong>co zapisujesz w mapie</strong> przy każdej sumie:'),
    tabela(['szukam', 'w mapie trzymam', 'dlaczego'], [
        ['czy istnieje', '<code>set</code> z sumami', 'wystarczy wiedzieć, że była'],
        ['ile jest fragmentów', 'liczbę wystąpień sumy', 'każde wystąpienie to osobny początek'],
        ['najdłuższego', '<strong>pierwsze</strong> miejsce sumy', 'im wcześniej początek, tym dłuższy fragment; raz zapisanego nie zmieniamy'],
        ['najkrótszego', '<strong>ostatnie</strong> miejsce sumy', 'im bliżej początek, tym krótszy fragment; zapisujemy za każdym razem'],
    ], 'luzna'),
    kod('najdluzszy_zero.cpp', R`
// Długość najdłuższego fragmentu o sumie 0 (0, gdy takiego nie ma)
int n;
cin >> n;
map<long long, int> pierwszy;
pierwszy[0] = 0;
long long suma = 0;
int naj = 0;
for (int i = 1; i <= n; i++) {
    long long x;
    cin >> x;
    suma += x;
    if (pierwszy.count(suma)) naj = max(naj, i - pierwszy[suma]);
    else pierwszy[suma] = i;          // zapisujemy tylko za pierwszym razem
}
cout << naj << "\n";`, [['8\n2 1 -3 2 2 -1 -1 1', '6'], ['3\n1 1 1', '0']]),
    kartka('Znajdź wszystkie pary', 'Ciąg to <b>1, −1, 2, −2, 3</b>. Zapisz P i policz, ile fragmentów ma sumę zero.',
        'P = 0, 1, 0, 2, 0, 3. Zero występuje trzy razy: na miejscach 0, 2 i 4. Z trzech miejsc można wybrać dwa na 3 sposoby, więc są <b>3</b> fragmenty: od 1 do 2, od 3 do 4 i od 1 do 4.'),
    quiz('Myśl o wysokościach: skąd wyszłam i gdzie jestem.', [
        { p: 'P = 0, 5, 2, 5, 7, 2. Ile fragmentów ma sumę zero?', o: '2', d: 'Równe pary to 5 i 5 (miejsca 1 i 3) oraz 2 i 2 (miejsca 2 i 5).' },
        { p: 'Bieżąca suma to 12, szukamy fragmentów o sumie k = 4. O jaką sumę pytasz mapę?', o: '8', d: 'P[r] − k = 12 − 4 = 8.' },
        { p: 'Ile fragmentów o sumie zero ma ciąg 0, 0, 0?', o: '6', d: 'P to 0, 0, 0, 0. Z czterech równych wartości wybieramy dwie na 4 · 3 / 2 = 6 sposobów. To wszystkie fragmenty tego ciągu.' },
        { p: 'Co wypisze program?', k: R`map<int, int> ile;
ile[0] = 1;
int s = 0, wynik = 0;
for (int x : {1, 2, 3}) {
    s += x;
    wynik += ile[s - 3];
    ile[s]++;
}
cout << wynik;`, o: '2', d: 'Sumy to 1, 3, 6, a k = 3. Dla 3 była wcześniej suma 0, dla 6 — suma 3. Fragmenty: 1 2 oraz samo 3.' },
    ]),
    cwiczenia(7),
);

// ================================================================== 08
const cz8 = czesc('reszty', '08', 'Reszty z dzielenia', 'Reszty: sumy podzielne przez k',
    tekst(
        'Ostatni pomysł tego tematu łączy sumy prefiksowe z lekcją o <a href="../c++_logika/modulo.html">modulo</a>. Pytanie: czy da się wybrać kilka kolejnych paczek cukierków tak, żeby rozdać je <strong>po równo</strong> siedmiorgu dzieciom? Czyli: czy jakiś fragment ma sumę podzielną przez 7?',
        'Sum podzielnych przez 7 jest nieskończenie wiele: 0, 7, 14, 21… Nie będziemy przecież pytać mapy o każdą z osobna. Na szczęście nie trzeba.',
    ),
    pod('Równe reszty, podzielna różnica'),
    obok([
        'Weź dwie liczby, które przy dzieleniu przez 7 dają tę samą resztę, na przykład 23 i 9. Obie dają resztę 2: 23 = 3 · 7 + <strong>2</strong> oraz 9 = 1 · 7 + <strong>2</strong>.',
        'Odejmij je: 23 − 9 = 14. Reszty skasowały się nawzajem i zostały same siódemki. <strong>Różnica liczb o tej samej reszcie zawsze jest podzielna.</strong>',
        'Znasz to z kalendarza. Jeśli dziś jest wtorek i za jakiś czas też jest wtorek, to minęła pełna liczba tygodni, czyli liczba dni podzielna przez 7.',
        'Suma fragmentu to różnica dwóch prefiksów, więc:',
        wzorek('suma(l, r) dzieli się przez k&nbsp;&nbsp;⟺&nbsp;&nbsp;P[r] % k = P[l − 1] % k'),
    ], tabela(['dwie liczby', 'reszty mod 7', 'różnica', 'podzielna?'], [
        ['23 i 9', '2 i 2', '14', '<span class="ok-t">tak</span>'], ['30 i 16', '2 i 2', '14', '<span class="ok-t">tak</span>'], ['21 i 0', '0 i 0', '21', '<span class="ok-t">tak</span>'], ['25 i 9', '4 i 2', '16', '<span class="zle-t">nie, reszta 2</span>'], ['20 i 17', '6 i 3', '3', '<span class="zle-t">nie, reszta 3</span>'],
    ], 'slad')),
    pod('Przykład krok po kroku'),
    tekst('Ciąg 3, 1, 4, 1, 5, 9, 2, 6 i k = 5. Pod tablicą P zapisujemy reszty z dzielenia przez 5 i szukamy takich samych:'),
    rysunek(tab('a', A8()), tab('P', [0, 3, 4, 8, 9, 14, 23, 25, 31], 0), tab('%5', [0, 3, 4, 3, 4, 4, 3, 0, 1], 0, { 0: 'ok', 7: 'ok', 1: 'zm', 3: 'zm', 6: 'zm', 2: 'hl', 4: 'hl', 5: 'hl' }), opis('Reszta 0: miejsca 0 i 7. Reszta 3: miejsca 1, 3, 6. Reszta 4: miejsca 2, 4, 5. Reszta 1: tylko miejsce 8.')),
    tekst(
        'Każda para równych reszt to jeden fragment podzielny przez 5:',
        '<ul><li>reszta 0, miejsca 0 i 7 → fragment od 1 do 7, suma 25</li><li>reszta 3, miejsca 1 i 3 → fragment od 2 do 3, suma 1 + 4 = 5</li><li>reszta 3, miejsca 1 i 6 → od 2 do 6, suma 20; miejsca 3 i 6 → od 4 do 6, suma 15</li><li>reszta 4, miejsca 2 i 4 → od 3 do 4, suma 5; miejsca 2 i 5 → od 3 do 5, suma 10; miejsca 4 i 5 → sama piątka</li></ul>',
        'Razem <strong>1 + 3 + 3 = 7</strong> fragmentów. Zauważ prawidłowość: jeśli jakaś reszta wystąpiła g razy, daje g · (g − 1) / 2 par.',
    ),
    anim('w-reszty', 'Reszty sum prefiksowych', 'data-v="3,1,4,1,5,9,2,6"', `<div class="suwak-wiersz">${suwak('k', 'rs-k', 1, 12, 5, 'Dzielnik k')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    pod('Program: ile fragmentów jest podzielnych przez k?'),
    obok(kod('podzielne.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> ile(k, 0);     // ile razy była reszta 0, 1, …, k-1
    ile[0] = 1;                      // P[0] = 0 daje resztę 0
    int reszta = 0;
    long long wynik = 0;
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        reszta = (reszta + x) % k;
        wynik += ile[reszta];        // tyle początków pasuje do tego końca
        ile[reszta]++;
    }
    cout << wynik << "\n";
    return 0;
}`, [['8 5\n3 1 4 1 5 9 2 6', '7'], ['3 10\n1 2 3', '0']]), [
        'To ten sam schemat co w części 7: zapytaj, potem zapisz. Zmieniły się dwie rzeczy.',
        '<strong>Zamiast mapy zwykły vector.</strong> Reszt jest tylko k: od 0 do k − 1, więc mogą być numerami w tablicy zliczeń. To szybsze: całość działa w O(n + k). Gdy k jest ogromne, na przykład 10⁹, wróć do mapy.',
        '<strong>Zamiast całej sumy sama reszta.</strong> Nie musimy pamiętać P[i], wystarczy P[i] % k. Dzięki temu liczby nigdy nie rosną.',
        'Wynik trzymamy w <code>long long</code>. Fragmentów może być n · (n + 1) / 2, a dla n = 10⁶ to 500 miliardów.',
    ]),
    pod('Liczby ujemne: napraw resztę'),
    obok([
        'W C++ reszta z liczby ujemnej też jest ujemna: <code>-7 % 4</code> daje −3. Matematycznie powinno być 1, bo −7 = −2 · 4 + 1.',
        'To podwójny kłopot. Po pierwsze, −3 nie może być numerem w tablicy. Po drugie, 1 i −3 to <strong>ta sama reszta</strong> zapisana na dwa sposoby, a program uznałby je za różne.',
        'Lekarstwo: dodaj k i jeszcze raz weź resztę.',
        wzorek('((x % k) + k) % k'),
        'Dla −7 i k = 4: −3 + 4 = 1, a 1 % 4 = 1. Dla dodatniego 7: 3 + 4 = 7, a 7 % 4 = 3 — nic się nie zepsuło.',
    ], kod('naprawiona_reszta.cpp', R`
int k = 4;
for (int x : {7, -7, -4, -1, 0}) {
    int zla = x % k;
    int dobra = ((x % k) + k) % k;
    cout << x << ": " << zla << " -> " << dobra << "\n";
}`, [['', '7: 3 -> 3\n-7: -3 -> 1\n-4: 0 -> 0\n-1: -1 -> 3\n0: 0 -> 0']])),
    pod('A gdy ma zostać reszta r?'),
    tekst(
        'Zmieniamy pytanie: chcemy fragmentów, których suma przy dzieleniu przez k daje <strong>resztę r</strong>, a nie zero. Rozumujemy tak samo jak przy sumie k.',
        'Stoję w miejscu, gdzie reszta prefiksu to t. Potrzebuję wcześniejszego prefiksu o reszcie <strong>t − r</strong>. Jeśli wyjdzie liczba ujemna, dodaję k — reszty chodzą w kółko, jak godziny na zegarze.',
        'Przykład: k = 5, r = 2. Bieżąca reszta to t = 1. Szukam reszty 1 − 2 = −1, czyli po dodaniu piątki 4. Sprawdzenie na liczbach: prefiksy 11 (reszta 1) i 4 (reszta 4) różnią się o 7, a 7 % 5 = 2. Zgadza się.',
    ),
    ramka('Ciekawostka: zawsze się da', 'Jeśli liczb jest co najmniej tyle, ile dzieci (n ≥ k), to fragment podzielny przez k <strong>istnieje zawsze</strong>, bez względu na liczby! Prefiksów jest n + 1, czyli więcej niż k, a różnych reszt tylko k. Dwa prefiksy muszą więc mieć tę samą resztę. To zasada szufladkowa: jeśli wkładasz 6 skarpetek do 5 szuflad, w którejś będą co najmniej dwie.'),
    quiz('Zapisuj reszty pod prefiksami. Bez tego łatwo się pomylić.', [
        { p: 'Prefiksy to 0, 4, 6, 9, 12, a k = 3. Ile fragmentów ma sumę podzielną przez 3?', o: '6', d: 'Reszty: 0, 1, 0, 0, 0. Zero występuje 4 razy, więc 4 · 3 / 2 = 6 par.' },
        { p: 'Ile wynosi naprawiona reszta z −10 przy k = 6?', o: '2', d: '−10 % 6 = −4, a −4 + 6 = 2. Sprawdzenie: −10 = −2 · 6 + 2.' },
        { p: 'Reszty prefiksów to 2, 0, 1, 1, 2, licząc bez P[0], a k = 3. Ile fragmentów jest podzielnych przez 3?', o: '3', d: 'Dopisz P[0] z resztą 0: mamy 0, 2, 0, 1, 1, 2. Każda reszta występuje dwa razy, więc 1 + 1 + 1 = 3.' },
        { p: 'Co wypisze program?', k: R`vector<int> ile(4, 0);
ile[0] = 1;
int s = 0, w = 0;
for (int x : {2, 2, 4}) {
    s = (s + x) % 4;
    w += ile[s];
    ile[s]++;
}
cout << w;`, o: '3', d: 'Reszty po kolei: 2, 0, 0. Dla pierwszego zera pasuje jeden początek, dla drugiego już dwa. Fragmenty: 2 2, samo 4 oraz 2 2 4.' },
    ]),
    cwiczenia(8),
);
function A8() { return [3, 1, 4, 1, 5, 9, 2, 6]; }

// ================================================================== 09
const baza = czesc('baza', '09', 'Baza zadań', 'Baza zadań: od rozgrzewki do finału',
    tekst(
        'Masz już wszystkie klocki: prefiks, tablicę P, wzór na sumę od l do r, zliczanie, okna, cięcie na części, równe prefiksy i reszty. Teraz 26 zadań, które łączą je na różne sposoby. Idą od najłatwiejszego do najtrudniejszego.',
        'Rób je po kolei. Jeśli utkniesz na dłużej niż 30 minut, zajrzyj do wskazówki w sprawdzarce, a zadanie zapisz sobie i <strong>wróć do niego za kilka dni</strong> bez podglądania. Zadań trudnych nie musisz zrobić od razu — to już poziom olimpiady.',
    ),
    pod('Ściąga: wszystkie schematy w jednym miejscu'),
    sciaga([
        ['Tablica P', 'vector<long long> P(n + 1, 0);\nfor (int i = 1; i <= n; i++)\n    P[i] = P[i-1] + a[i];', 'Rozmiar n + 1, P[0] = 0, typ <code>long long</code>.'],
        ['Suma od l do r', 'P[r] - P[l-1]\n// numeracja od 0:\nP[r+1] - P[l]', 'Wyrzucasz to, co <strong>przed</strong> l.'],
        ['Zliczanie', 'C[i] = C[i-1] + (warunek ? 1 : 0);\nile = C[r] - C[l-1];', 'Wszystkie takie? <code>ile == r - l + 1</code>.'],
        ['Okno długości k', 'for (int i = k; i <= n; i++)\n    okno = P[i] - P[i-k];', 'Rekord zacznij od pierwszego okna, nie od zera.'],
        ['Cięcie po miejscu i', 'lewa  = P[i];\nprawa = P[n] - P[i];', 'Obie niepuste: i od 1 do n − 1.'],
        ['Suma równa k', 'ile[0] = 1;\n// dla każdej liczby x:\nsuma += x;\nwynik += ile[suma - k];\nile[suma]++;', 'Najdłuższy: pierwsze miejsce. Najkrótszy: ostatnie.'],
        ['Suma podzielna przez k', 'reszta = (reszta + x) % k;\nwynik += ile[reszta];\nile[reszta]++;', 'Ujemne: <code>((x % k) + k) % k</code>.'],
        ['Tyle samo jednych co drugich', "x = (c == 'A' ? 1 : -1);\n// i szukaj sumy 0", 'Słowa klucze: po równo, tyle samo, w równowadze.'],
    ]),
    ramka('Jak rozpoznać, że pomogą sumy prefiksowe?', '1) Jest <strong>dużo pytań</strong> o ten sam ciąg, który się nie zmienia. 2) Szukasz <strong>spójnego fragmentu</strong> o sumie większej, mniejszej, równej albo podzielnej. 3) Zadanie mówi „tyle samo jednych co drugich”. 4) Coś się <strong>gromadzi po kolei</strong>: pieniądze, wysokość, liczba pasażerów. 5) Twoje pierwsze rozwiązanie ma w środku pętlę, która dodaje liczby od l do r.'),
    `<div class="baza-gora reveal">
<span class="baza-licznik" data-baza-postep>0 zaliczonych</span>
<a class="baza-link" href="${APP}?temat=algorytmy-na-finaliste-oij/sumy-prefiksowe/baza-zadan-podsumowanie-tematu" target="_blank" rel="noopener">Otwórz całą bazę w sprawdzarce →</a>
</div>`,
    '<!-- baza -->\n<!-- /baza -->',
);

// ================================================================== 10
const olimp = [
    ['Zapałki', 'OIG V, etap I', 'ZLG7FB_afACLMh8-zsupw5zV'],
    ['Kalendarze', 'OIG III, etap II', 'LWpMcXylQBa6wHzcJ6U7axzK'],
    ['Porachunki', 'OIG IV, etap I', 'xApOd_fcsVrm_DV7HljFbLWq'],
    ['Drzewa', 'OIG VIII, etap II', 'h7P1F1yz9gBplZVMII4a442e'],
    ['Trening Stefana', 'OIG X, zawody drużynowe', 'HC2jhcJx97uqKq3bNo1EXKYq'],
    ['Zepsuta kierownica', 'OIG XI, zawody drużynowe', '5dKm4AwObvF4a1Vh9mdTC8Wc'],
    ['Trójkąt', 'OIG XI, etap II', 'B_g59y5Mjtj4o5HUUC0pzShh'],
    ['Próg kwalifikacyjny', 'OIJ XIV, etap I', '1O7x62PkwWamYGZjSs_3McJe'],
    ['…albo psikus!', 'OIJ XV, etap I', 'PmGw6Q605yIN6OgzW1VXc1cS'],
    ['Bity', 'OIJ XVIII, etap III, zawody próbne', 'Sw51M4n8a9sGQ4QF2zG7NxRv'],
    ['Podzielność', 'XXIV OI — dla odważnych', 'cSnlafnvkbirhnQrS9CQ9MEw'],
];
const olimpiada = czesc('olimpiada', '10', 'Prawdziwe zadania', 'Prawdziwe zadania z olimpiad',
    tekst(
        'Te zadania naprawdę pojawiły się na olimpiadach. W każdym przydają się sumy prefiksowe, ale nikt Ci tego w treści nie powie — trzeba to zobaczyć samemu. Treści i sprawdzarka są na Szkopule, do wysyłania potrzebne jest tam darmowe konto.',
        'Najpierw zrób średnie zadania z bazy powyżej. Potem próbuj po jednym zadaniu na raz.',
    ),
    `<div class="cw-lista reveal">
${olimp.map(([n, o, id], i) => `<a class="cw-karta" href="${SZKOPUL(id)}" target="_blank" rel="noopener"><span class="cw-nr">${i + 1}</span><span class="cw-tresc"><span class="cw-gora"><span class="cw-tytul">${n}</span></span><span class="cw-opis">${o}</span></span><span class="cw-strzalka">Szkopuł <span aria-hidden="true">→</span></span></a>`).join('\n')}
</div>`,
);

// ================================================================== 11
const rady = `<section class="tips-section" id="porady">
<span class="section-label reveal">11 — Częste błędy</span>
<h2 class="reveal">Częste błędy i dobre praktyki</h2>
${porady([
    ['✂️', 'P[r] − P[l] to błąd', 'Gubisz pierwszą liczbę kawałka. Dobrze jest <code>P[r] - P[l - 1]</code>. Sprawdź na l = r: powinna wyjść jedna liczba, a nie zero.'],
    ['📏', 'Rozmiar n + 1', 'P ma pola od 0 do n. Vector o rozmiarze n nie ma pola P[n] i program może się wysypać.'],
    ['💥', 'long long z przyzwyczajenia', 'Pomnóż największe n przez największą liczbę. Jeśli przekracza 2 miliardy, int nie wystarczy. Bezpieczniej zawsze pisać <code>long long</code>.'],
    ['0️⃣', 'Pusty prefiks', '<code>P[0] = 0</code>, <code>ile[0] = 1</code>, <code>pierwszy[0] = 0</code>. Bez tego gubisz fragmenty, które zaczynają się od pierwszej liczby.'],
    ['🔢', 'Numeracja', 'Od 0 czy od 1? Sprawdź w treści i przelicz pytanie zaraz po wczytaniu. W napisie litera numer i to <code>s[i - 1]</code>.'],
    ['🏁', 'Rekord nie od zera', 'Gdy liczby mogą być ujemne, rekord zaczynaj od pierwszego okna albo od bardzo małej liczby, nigdy od 0.'],
    ['🔁', 'Najpierw pytaj, potem zapisuj', 'Zapytaj mapę o wcześniejszą sumę, a dopiero później dopisz bieżącą. Inaczej policzysz puste fragmenty.'],
    ['➖', 'Ujemne reszty', 'W C++ <code>-7 % 4</code> to −3. Napraw: <code>((x % k) + k) % k</code>.'],
    ['🧪', 'Porównaj z pętlą', 'Napisz obok wolny program, który dodaje pętlą, i porównaj wyniki dla małych danych. Błąd o jeden wychodzi od razu.'],
])}
</section>

<div class="cta-banner reveal">
<span class="section-label" style="display:block;text-align:center;margin-bottom:12px;">Idź dalej</span>
<h2>Co dalej?</h2>
<p>Następny temat na roadmapie to tablice różnicowe, czyli sumy prefiksowe puszczone w drugą stronę: zamiast pytać o wiele kawałków, będziemy wiele kawałków <strong>zmieniać</strong>. Potem minima i maksima prefiksowe. Te lekcje jeszcze powstają. A do tego czasu: baza zadań i prawdziwe zadania z olimpiad.</p>
<div class="hero-actions">
<a class="btn-primary" href="${ROADMAPA}">Wróć do roadmapy →</a>
<a class="btn-ghost" href="#baza">Baza zadań</a>
<a class="btn-ghost" href="/zapisy.html">Dołącz do nas</a>
</div>
</div>`;

return {
    plik: 'sumy-prefiksowe',
    prefiks: 'sp-',
    tytul: 'Sumy prefiksowe — suma dowolnego kawałka jednym odejmowaniem',
    opis: 'Sumy prefiksowe od zera, wolno i na przykładach: tablica P, suma od l do r, pułapki, zliczanie, okna, równe prefiksy i reszty z dzielenia. 66 zadań ze sprawdzarką C++ — temat 1 roadmapy na finalistę OIJ.',
    znaczek: 'Roadmapa na finalistę OIJ · Temat 01',
    h1: '<span>Sumy prefiksowe</span> — policz raz, odpowiadaj od ręki',
    wstep: 'Masz ciąg miliona liczb i milion pytań: ile wynosi suma od tego miejsca do tamtego? Zwykła pętla liczyłaby to godzinami. Z jedną dodatkową tablicą każda odpowiedź to <strong>jedno odejmowanie</strong>. W tej lekcji zbudujesz tę tablicę krok po kroku, zobaczysz dziesiątki przykładów, a po każdej części od razu przećwiczysz ją w sprawdzarce.',
    roadmapa: ROADMAPA,
    stopka: 'Sumy prefiksowe',
    czesci: [T.wstep, T.cz1, T.cz2, T.cz3, T.cz4, cz5, cz6, cz7, cz8, baza, olimpiada, rady],
};
};
