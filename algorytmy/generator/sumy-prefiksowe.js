// Treść tematu 01 roadmapy na finalistę OIJ: „Sumy prefiksowe”. Budowanie strony: node algorytmy/generator/buduj.js sumy-prefiksowe
const S = require('./strona');
const { tekst, pod, uwaga, zapamietajto, ramka, wzorek, kod, obok, tab, zakres, opis, rysunek, tabela, quiz, kartka, cwiczenia, czesc, karty, sciaga, porady } = S;
const R = String.raw;
const ROADMAPA = '/net.html#rm-pref';
const APP = '../zadania-tematowe-app/zadania.html';
const SZKOPUL = (id) => `https://szkopul.edu.pl/problemset/problem/${id}/site/`;

const A = [3, 1, 4, 1, 5, 9, 2, 6];
const P = [0, 3, 4, 8, 9, 14, 23, 25, 31];
const anim = (klasa, tytul, dane, srodek, przyciski = '') => `<div class="anim ${klasa} reveal" ${dane}>
<div class="anim-gora"><span class="anim-tytul">${tytul}</span>${przyciski ? `<div class="anim-przyciski">${przyciski}</div>` : ''}</div>
${srodek}
</div>`;
const guziki = (...l) => l.map(([a, t]) => `<button type="button" data-a="${a}">${t}</button>`).join('');
const suwak = (nazwa, klasa, min, max, wart, opisA) => `<label>${nazwa} = <b class="${klasa}-w">${wart}</b><input type="range" class="${klasa}" min="${min}" max="${max}" value="${wart}" aria-label="${opisA}"></label>`;

// ================================================================== 00
const wstep = czesc('jak-sie-uczyc', '00', 'Zanim zaczniesz', 'Co już umiesz i czego się nauczysz',
    tekst(
        'To pierwszy temat <a href="' + ROADMAPA + '">roadmapy na finalistę OIJ</a> i zarazem jeden z najważniejszych: sumy prefiksowe pojawiają się na olimpiadzie prawie co roku — czasem jako całe zadanie, a częściej jako mały klocek w środku większego.',
        'Zakładamy, że przerobiłeś <a href="../materialy.html">lekcje C++ od podstaw</a>. Najbardziej przydadzą się: <a href="../c++_logika/for-loop.html">For loop</a>, <a href="../c++_logika/tablice.html">Tablice</a>, <a href="../c++_logika/vector.html">Vector</a>, <a href="../c++_logika/string.html">String</a> i <a href="../c++_logika/zlozonosc-czasowa.html">Złożoność czasowa</a>, a w częściach 7 i 8 także <a href="../c++_logika/zbior.html">Zbiór</a>, <a href="../c++_logika/mapy.html">Mapy</a> i <a href="../c++_logika/modulo.html">Modulo</a>. Sumy prefiksowe mignęły już w dwóch z tych lekcji. Jeśli nic z tego nie pamiętasz — nie szkodzi, tutaj <strong>zaczynamy całkiem od zera</strong> i idziemy powoli.',
        'Cały temat stoi na jednym pomyśle: <strong>policz coś raz, zapisz wynik i korzystaj z niego wiele razy</strong>. Najpierw zobaczysz go na skarbonce, potem na tablicy, a na końcu rozwiążesz nim zadania, w których na pierwszy rzut oka żadnych sum nie widać.',
    ),
    karty([
        ['CZĘŚĆ 01–02', 'Prefiks i tablica P', 'Czym jest początek ciągu, suma liczona na bieżąco i tablica, która pamięta wszystkie sumy od początku.'],
        ['CZĘŚĆ 03–04', 'Suma od l do r', 'Najważniejszy wzór: jedno odejmowanie zamiast pętli. Potem pułapki, które psują programy, i liczenie czasu.'],
        ['CZĘŚĆ 05–06', 'Zliczanie i fragmenty', 'Zera i jedynki zamiast liczb, kilka tablic naraz, okna stałej długości i cięcie ciągu na dwie części.'],
        ['CZĘŚĆ 07–08', 'Sztuczki olimpijskie', 'Równe sumy prefiksowe, mapa z sumami i reszty z dzielenia — to z tego układa się trudniejsze zadania.'],
    ]),
    uwaga('Jak się uczyć z tej lekcji', 'Każdą część czytaj z kartką. Gdy widzisz tablicę, <strong>policz ją sam</strong>, zanim spojrzysz na wynik. Programy przepisuj, nie kopiuj — palce też się uczą. Po każdej części czeka pięć ćwiczeń: otwierają się w sprawdzarce, wklejasz tam cały program i klikasz <strong>Wyślij</strong>. Dopiero gdy zrobisz co najmniej trzy z pięciu, idź dalej.'),
    pod('Mapa lekcji'),
    `<div class="spis reveal">
<!-- spis -->
<!-- /spis -->
<a class="spis-pozycja" href="#olimpiada"><span class="spis-nr">OIJ</span><span class="spis-nazwa">Prawdziwe zadania z olimpiad</span><span class="spis-liczba">11 zadań</span></a>
<a class="spis-pozycja" href="#porady"><span class="spis-nr">!</span><span class="spis-nazwa">Częste błędy i dobre praktyki</span><span class="spis-liczba">ściąga</span></a>
</div>`,
);

// ================================================================== 01
const cz1 = czesc('prefiks', '01', 'Prefiks', 'Co to jest prefiks?',
    tekst(
        'Wyobraź sobie skarbonkę. Codziennie wieczorem wrzucasz do niej kilka monet i zapisujesz w zeszycie, ile wrzuciłeś. Po pięciu dniach zapiski wyglądają tak:',
    ),
    rysunek(tab('a', [3, 1, 4, 1, 5]), opis('Pierwszego dnia 3 monety, drugiego 1, trzeciego 4, czwartego 1, piątego 5. Małe liczby pod spodem to numery dni.')),
    tekst(
        'Mama pyta: „Ile monet było w skarbonce po trzecim dniu?”. Dodajesz trzy pierwsze liczby: 3 + 1 + 4 = <strong>8</strong>. Czwartego i piątego dnia nie ruszasz, bo wydarzyły się później.',
        'Właśnie policzyłeś <strong>sumę prefiksową</strong>. Brzmi poważnie, ale znaczy tylko tyle: suma od samego początku do pewnego miejsca.',
    ),
    pod('Prefiks to początek ciągu'),
    obok([
        '<strong>Prefiks</strong> to kawałek ciągu, który zaczyna się od pierwszego elementu. Możesz go skończyć, gdzie chcesz, ale zacząć musisz od początku i nie wolno niczego przeskakiwać.',
        'Ciąg 3, 1, 4, 1, 5 ma takie prefiksy:',
        '<ul><li>długości 1: 3</li><li>długości 2: 3, 1</li><li>długości 3: 3, 1, 4</li><li>długości 4: 3, 1, 4, 1</li><li>długości 5: 3, 1, 4, 1, 5 — cały ciąg też jest prefiksem</li></ul>',
        'Jest jeszcze jeden, o którym łatwo zapomnieć: prefiks <strong>pusty</strong>, długości 0. Nie ma w nim żadnej liczby, a jego suma to 0. Skarbonka pierwszego dnia rano. Ten pusty prefiks za chwilę okaże się bardzo ważny.',
    ], rysunek(
        tab('a', [3, 1, 4, 1, 5], 1, zakres(1, 3, 'hl')), opis('Zielone: prefiks długości 3. Jego suma to 8.'),
        tab('a', [3, 1, 4, 1, 5], 1, { 1: 'hl', 3: 'zm', 4: 'zm' }), opis('To nie jest prefiks: jest dziura na miejscu 2.'),
        tab('a', [3, 1, 4, 1, 5], 1, zakres(2, 4, 'zm')), opis('To też nie: kawałek 1, 4, 1 nie zaczyna się od początku.'),
    )),
    pod('Suma pierwszych k liczb'),
    tekst('Zacznijmy od najprostszego programu. Wczytuje n liczb i dodaje tylko k pierwszych. Resztę trzeba wczytać, ale nic z nią nie robimy.'),
    obok(kod('pierwsze_k.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    long long suma = 0;
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        if (i <= k) suma += x;
    }
    cout << suma << "\n";
    return 0;
}`, [['5 3\n3 1 4 1 5', '8']]), [
        'Zmienna <code>i</code> mówi, którą liczbę właśnie wczytaliśmy. Numerujemy od 1, bo wtedy „pierwsze k liczb” to po prostu <code>i &lt;= k</code>.',
        'Przeczytajmy program krok po kroku dla danych z przykładu. Na start suma = 0.',
        '<ul><li>i = 1, x = 3 → 1 ≤ 3, więc suma = 3</li><li>i = 2, x = 1 → 2 ≤ 3, więc suma = 4</li><li>i = 3, x = 4 → 3 ≤ 3, więc suma = 8</li><li>i = 4, x = 1 → 4 &gt; 3, nic się nie dzieje</li><li>i = 5, x = 5 → 5 &gt; 3, nic się nie dzieje</li></ul>',
        'Wynik: 8. Suma jest typu <code>long long</code>, bo sumy szybko robią się duże. Wrócimy do tego w części 4.',
    ]),
    pod('Suma na bieżąco'),
    tekst(
        'Teraz trochę inne pytanie: ile monet było w skarbonce <strong>po każdym dniu</strong>? Możesz dla każdego dnia dodawać wszystko od nowa:',
        '<ul><li>po dniu 1: 3</li><li>po dniu 2: 3 + 1 = 4</li><li>po dniu 3: 3 + 1 + 4 = 8</li><li>po dniu 4: 3 + 1 + 4 + 1 = 9</li><li>po dniu 5: 3 + 1 + 4 + 1 + 5 = 14</li></ul>',
        'Ale nikt tak nie robi. Skoro wiesz, że po trzecim dniu było 8, to po czwartym jest po prostu 8 + 1 = 9. Nie wysypujesz monet, żeby policzyć je od nowa. <strong>Dokładasz nową liczbę do starej sumy.</strong>',
    ),
    obok(kod('skarbonka.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long suma = 0;            // pusta skarbonka
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        suma += x;                 // dokładamy dzisiejsze monety
        cout << suma << " ";       // tyle jest po dniu i
    }
    cout << "\n";
    return 0;
}`, [['5\n3 1 4 1 5', '3 4 8 9 14']]), tabela(['dzień i', 'x', 'suma przed', 'suma po'], [
        ['1', '3', '0', '<span class="zm">3</span>'], ['2', '1', '3', '<span class="zm">4</span>'], ['3', '4', '4', '<span class="zm">8</span>'], ['4', '1', '8', '<span class="zm">9</span>'], ['5', '5', '9', '<span class="zm">14</span>'],
    ], 'slad')),
    tekst('Zwróć uwagę: „suma po” z jednego wiersza to „suma przed” z następnego. Wystarczy <strong>jedna zmienna</strong> i jedno przejście po danych, czyli O(n).'),
    pod('Przykład: kiedy uzbieram na grę?'),
    obok([
        'Gra kosztuje 9 złotych. Codziennie odkładasz trochę pieniędzy. Po którym dniu pierwszy raz masz <strong>co najmniej</strong> 9 złotych?',
        'Liczysz sumę na bieżąco i po każdym dniu pytasz: czy to już wystarczy? Gdy tak — wypisujesz numer dnia i kończysz pętlę przez <code>break</code>. Bez <code>break</code> program wypisałby też wszystkie następne dni.',
        'Dla 3, 1, 4, 1, 5 sumy to 3, 4, 8, <strong>9</strong>, 14. Dziewiątka pojawia się po dniu 4.',
        'A jeśli pieniędzy zabraknie? Zmienna <code>dzien</code> zostaje równa 0 i po tym poznajemy, że się nie udało.',
    ], kod('na_gre.cpp', R`
int n;
long long cena, suma = 0;
cin >> n >> cena;
int dzien = 0;                  // 0 = jeszcze nie uzbierałem
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    suma += x;
    if (suma >= cena) {
        dzien = i;
        break;                  // pierwszy taki dzień, więc koniec
    }
}
if (dzien > 0) cout << dzien << "\n";
else cout << "NIE\n";`, [['5 9\n3 1 4 1 5', '4'], ['5 20\n3 1 4 1 5', 'NIE']])),
    pod('Przykład: najwyższy punkt wycieczki'),
    obok([
        'Liczby w ciągu mogą być też ujemne. Turystka zapisuje, o ile metrów weszła w górę (liczba dodatnia) albo zeszła w dół (ujemna) na kolejnych odcinkach. Zaczyna na wysokości 0. Jaka była jej największa wysokość?',
        'Wysokość po i odcinkach to suma pierwszych i liczb — znowu prefiks! Szukamy więc <strong>największej sumy prefiksowej</strong>.',
        'Dla 40, 30, −50, 60, −10 wysokości to: 40, 70, 20, <strong>80</strong>, 70. Najwyżej była na 80 metrach, choć na końcu wycieczki stoi niżej.',
        'Rekord zaczynamy od 0, bo na starcie turystka stoi na wysokości 0 — to ten pusty prefiks. Gdyby od razu schodziła w dół, najwyższym punktem byłby właśnie start.',
    ], kod('wycieczka.cpp', R`
int n;
cin >> n;
long long wysokosc = 0, rekord = 0;
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    wysokosc += x;
    rekord = max(rekord, wysokosc);
}
cout << rekord << "\n";`, [['5\n40 30 -50 60 -10', '80'], ['3\n-5 -10 -2', '0']])),
    kartka('Policz sam', 'Dla ciągu <b>2, 7, −3, 4, 0, 5</b> zapisz sumy wszystkich prefiksów, zaczynając od pustego. Ile ich jest? Która suma jest największa?',
        'Sumy: <b>0, 2, 9, 6, 10, 10, 15</b>. Jest ich 7, czyli o jedną więcej niż liczb. Największa to 15 — cały ciąg. Dwie dziesiątki obok siebie to skutek zera na piątym miejscu: dołożenie zera nic nie zmienia.'),
    quiz('Najpierw policz w głowie albo na kartce, dopiero potem kliknij „Pokaż odpowiedź”.', [
        { p: 'Ile wynosi suma prefiksu długości 4 ciągu 5, 0, 2, 8, 1?', o: '15', d: '5 + 0 + 2 + 8 = 15. Ostatniej jedynki nie dodajemy.' },
        { p: 'Ciąg ma 10 liczb. Ile ma prefiksów, licząc z pustym?', o: '11', d: 'Długości 0, 1, 2, …, 10 — to 11 możliwości.' },
        { p: 'Co wypisze program?', k: R`int t[] = {4, -1, 2, 2};
int s = 0;
for (int x : t) {
    s += x;
    cout << s << " ";
}`, o: '4 3 5 7', d: '4, potem 4 − 1 = 3, 3 + 2 = 5 i 5 + 2 = 7.' },
        { p: 'Co wypisze program?', k: R`int t[] = {2, 5, 1, 9}, s = 0;
for (int i = 0; i < 4; i++) {
    s += t[i];
    if (s > 6) { cout << i + 1; break; }
}`, o: '2', d: 'Po dwóch liczbach suma to 7, a 7 &gt; 6. Indeks i jest wtedy równy 1, więc numer „po ludzku” to i + 1 = 2.' },
    ]),
    cwiczenia(1),
);

// ================================================================== 02
const cz2 = czesc('budowa', '02', 'Tablica P', 'Budujemy tablicę P: zapamiętaj wszystkie sumy',
    tekst(
        'W skarbonce wystarczała jedna zmienna, bo pytania przychodziły po kolei: dzień 1, dzień 2, dzień 3… A co, jeśli ktoś pyta na wyrywki?',
        '— Ile było po dniu 700? — A po dniu 12? — A po 699? — A po dniu 700, bo zapomniałem?',
        'Możesz za każdym razem dodawać od początku. Przy trzech pytaniach nic się nie stanie. Ale przy <strong>milionie dni i milionie pytań</strong> to nawet 10⁶ · 10⁶ = 10¹² dodawań. Komputer robi około 10⁸ prostych kroków na sekundę, więc liczyłby prawie trzy godziny.',
        'Zauważ, jaka to głupia praca: wciąż dodajesz te same liczby. Człowiek zrobiłby inaczej — obok każdego dnia <strong>zapisałby ołówkiem, ile monet jest razem</strong>. Potem odpowiada, rzucając okiem na kartkę. Ta kartka to tablica sum prefiksowych.',
    ),
    pod('Definicja'),
    obok([
        'Mamy ciąg a[1], a[2], …, a[n]. Tablicę sum prefiksowych nazywamy zwykle <strong>P</strong>:',
        wzorek('P[i] = a[1] + a[2] + … + a[i]'),
        'Czyli P[i] to <strong>suma pierwszych i liczb</strong>. Przeczytaj to na głos kilka razy — to zdanie jest kluczem do całego tematu.',
        'Szczególny jest początek: <strong>P[0] = 0</strong>, bo suma zera liczb to 0. Dlatego P ma o jedno pole więcej niż a: numery od 0 do n, razem n + 1 pól.',
    ], rysunek(
        tab('a', A), tab('P', P, 0, { 0: 'zm' }),
        opis('Na przykład P[3] = 3 + 1 + 4 = 8, a P[8] = 31 to suma wszystkiego. Pomarańczowe P[0] = 0 to pusty prefiks.'),
    )),
    pod('Jak ją policzyć szybko'),
    tekst(
        'Znasz już ten ruch ze skarbonki: suma pierwszych i liczb to suma pierwszych i − 1 liczb plus liczba numer i. Zapisane wzorem:',
        wzorek('P[i] = P[i − 1] + a[i]'),
        'Każde pole powstaje z <strong>poprzedniego pola P</strong> i <strong>jednej liczby z a</strong>. Jedno dodawanie na pole, więc cała tablica to O(n). Kliknij „Krok” kilka razy i przed każdym kliknięciem spróbuj zgadnąć następną liczbę.',
    ),
    anim('w-budowa', 'Budujemy P krok po kroku', 'data-v="3,1,4,1,5,9,2,6"', '<div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>',
        guziki(['krok', 'Krok'], ['graj', 'Odtwórz'], ['reset', 'Od nowa'], ['nowe', 'Nowe liczby'])),
    pod('Program'),
    obok(kod('tablica_p.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n + 1), P(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    P[0] = 0;
    for (int i = 1; i <= n; i++) {
        P[i] = P[i - 1] + a[i];
    }

    for (int i = 0; i <= n; i++) cout << P[i] << " ";
    cout << "\n";
    return 0;
}`, [['8\n3 1 4 1 5 9 2 6', '0 3 4 8 9 14 23 25 31']]), [
        'Omówmy trzy miejsca, które na początku dziwią.',
        '<strong>Dlaczego n + 1?</strong> Chcemy używać numerów od 0 do n. Vector o rozmiarze n ma numery tylko do n − 1, więc P[n] byłoby poza tablicą. Rozmiar n + 1 to dokładnie numery 0, 1, …, n.',
        '<strong>Dlaczego liczby od 1?</strong> Żeby P[i − 1] zawsze istniało. Dla i = 1 sięgamy do P[0], które jest zerem. Gdybyśmy zaczynali od 0, trzeba by sięgnąć do P[−1], a takiego pola nie ma.',
        '<strong>Dlaczego long long?</strong> Same liczby mogą być małe, ale suma dużej ich liczby już nie. Bezpieczny nawyk: P zawsze w <code>long long</code>.',
    ]),
    tekst('Często same liczby nie są potem potrzebne. Wtedy możesz je dodawać od razu przy wczytywaniu i nie trzymać tablicy a. Vector i tak na początku jest wypełniony zerami, więc P[0] = 0 mamy za darmo:'),
    kod('krotko.cpp', R`
int n;
cin >> n;
vector<long long> P(n + 1, 0);
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    P[i] = P[i - 1] + x;
}
cout << P[n] << "\n";          // suma wszystkich liczb`, [['4\n10 20 5 7', '42']]),
    pod('Odpowiadamy na pytania'),
    obok(kod('pytania.cpp', R`
int n, q;
cin >> n >> q;
vector<long long> P(n + 1, 0);
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    P[i] = P[i - 1] + x;
}
while (q--) {
    int k;
    cin >> k;
    cout << P[k] << "\n";      // gotowe, bez pętli
}`, [['5 4\n3 1 4 1 5\n3\n5\n0\n3', '8\n14\n0\n8']]), [
        'Teraz każde pytanie „ile było po dniu k?” to jedno spojrzenie do tablicy: <code>P[k]</code>. Czas O(1).',
        'Dla miliona dni i miliona pytań robimy około miliona dodawań i miliona odczytów, razem 2 · 10⁶ kroków. Zamiast trzech godzin — ułamek sekundy.',
        'Zapis <code>while (q--)</code> powtarza coś q razy: sprawdza, czy q jest różne od zera, i od razu zmniejsza je o 1. Spotkasz go w prawie każdym programie z pytaniami.',
    ]),
    pod('Co widać w tablicy P?'),
    tekst('Spójrz na P jak na historię skarbonki. Można z niej wyczytać więcej, niż się wydaje.'),
    tabela(['chcę wiedzieć', 'jak to odczytać', 'przykład'], [
        ['sumę wszystkiego', '<code>P[n]</code>', 'P[8] = 31'],
        ['sumę pierwszych i liczb', '<code>P[i]</code>', 'P[5] = 14'],
        ['sumę wszystkiego po miejscu i', '<code>P[n] - P[i]</code>', '31 − 14 = 17, czyli 9 + 2 + 6'],
        ['liczbę na miejscu i', '<code>P[i] - P[i - 1]</code>', 'P[6] − P[5] = 23 − 14 = 9'],
    ], 'luzna'),
    obok([
        'Ostatni wiersz jest ciekawy: z samej tablicy P da się <strong>odtworzyć cały ciąg</strong>. Skoro po piątym dniu było 14, a po szóstym 23, to szóstego dnia musiało przybyć 9.',
        'A co z liczbami ujemnymi? Wzór działa bez zmian. Dodatnia liczba podnosi P, ujemna obniża, a zero zostawia bez zmian. Po prawej P najpierw rośnie, potem spada, a w jednym miejscu stoi.',
        'Zapamiętaj też odwrotność: jeśli w ciągu nie ma liczb ujemnych, to P <strong>nigdy nie maleje</strong> — jest posortowana. W bazie zadań użyjesz na niej <code>lower_bound</code>.',
    ], rysunek(tab('a', [5, -2, 0, -4, 3]), tab('P', [0, 5, 3, 3, -1, 2], 0, { 2: 'zm', 3: 'ok', 4: 'zm' }), opis('5 → 3 (spadek o 2) → 3 (zero) → −1 (spadek o 4) → 2 (wzrost o 3).'))),
    kartka('Odtwórz zapiski', 'Ktoś zgubił ciąg a, ale została tablica <b>P = 0, 6, 6, 10, 7, 12</b>. Jaki był ciąg?',
        'Odejmujemy sąsiadów: 6 − 0 = 6, 6 − 6 = 0, 10 − 6 = 4, 7 − 10 = −3, 12 − 7 = 5. Ciąg to <b>6, 0, 4, −3, 5</b>. Sprawdzenie: suma 6 + 0 + 4 − 3 + 5 = 12, czyli tyle, ile P[5].'),
    uwaga('Najczęstsza literówka', 'Zamiast <code>P[i] = P[i - 1] + a[i]</code> łatwo napisać <code>P[i] = P[i - 1] + P[i]</code> albo <code>P[i] = a[i - 1] + a[i]</code>. Program się skompiluje i wypisze bzdury. Zawsze po zbudowaniu P wypisz ją dla małego przykładu i porównaj z kartką.'),
    quiz('Dla ułatwienia: ciąg z tej części to 3, 1, 4, 1, 5, 9, 2, 6.', [
        { p: 'Ciąg to 2, 2, 2, 2. Jak wygląda cała tablica P?', o: '0 2 4 6 8', d: 'Pięć pól: na początku 0, a potem za każdym razem o 2 więcej.' },
        { p: 'Ciąg ma n = 100 liczb. Jaki rozmiar ma mieć vector P?', o: '101', d: 'Numery od 0 do 100 to 101 pól.' },
        { p: 'P[7] = 50, a P[6] = 58. Ile wynosi a[7]?', o: '-8', d: 'a[7] = P[7] − P[6] = 50 − 58 = −8. Suma spadła, więc liczba była ujemna.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 4, 6, 1};
vector<int> P(4, 0);
for (int i = 1; i <= 3; i++) P[i] = P[i - 1] + a[i];
cout << P[3] - P[1];`, o: '7', d: 'P to 0, 4, 10, 11. P[3] − P[1] = 11 − 4 = 7. To suma liczb numer 2 i 3: 6 + 1. O tym jest następna część!' },
    ]),
    cwiczenia(2),
);

// ================================================================== 03
const cz3 = czesc('przedzial', '03', 'Suma od l do r', 'Suma od l do r jednym odejmowaniem',
    tekst(
        'Dotąd każde pytanie zaczynało się od początku. Teraz najważniejsze pytanie w całym temacie: ile wynosi suma <strong>od miejsca l do miejsca r</strong>, gdzieś w środku ciągu?',
        'Litery l i r to skróty od <em>left</em> (lewy) i <em>right</em> (prawy). Takich pytań może być bardzo dużo, każde o inny kawałek.',
    ),
    pod('Pomysł: słupki przy autostradzie'),
    obok([
        'Przy autostradzie stoją słupki z liczbą kilometrów od początku drogi. Wjeżdżasz przy słupku 40, zjeżdżasz przy słupku 100. Ile przejechałeś?',
        'Nie dodajesz kilometr po kilometrze. Odejmujesz: 100 − 40 = <strong>60</strong>.',
        'Tablica P to właśnie takie słupki. P[i] mówi, ile uzbierało się od początku. Żeby dowiedzieć się, ile uzbierało się <strong>między</strong> dwoma miejscami, odejmujesz dwie liczby z P.',
    ], rysunek(
        tab('a', A, 1, zakres(3, 6, 'hl')), opis('Chcemy sumę zielonego kawałka: od l = 3 do r = 6. To 4 + 1 + 5 + 9 = 19.'),
        tab('a', A, 1, { ...zakres(1, 2, 'zm'), ...zakres(3, 6, 'hl'), 7: 'szare', 8: 'szare' }), opis('P[6] = 23 to pomarańczowe i zielone razem. P[2] = 4 to samo pomarańczowe. Zielone: 23 − 4 = 19.'),
    )),
    pod('Wzór i skąd się bierze'),
    tekst(
        'Powoli, krok po kroku. Chcemy: a[3] + a[4] + a[5] + a[6].',
        '<ol><li>Weź P[6]. To a[1] + a[2] + a[3] + a[4] + a[5] + a[6]. Jest tam wszystko, czego chcemy, ale są też dwie liczby za dużo: a[1] i a[2].</li><li>Te dwie za duże liczby razem to… P[2].</li><li>Odejmij: P[6] − P[2]. Zostaje a[3] + a[4] + a[5] + a[6].</li></ol>',
        'Dla dowolnych l i r jest tak samo. P[r] zawiera wszystko do r. Za dużo jest tego, co <strong>przed l</strong>, czyli liczb od 1 do l − 1. Ich suma to P[l − 1].',
        wzorek('suma(l, r) = P[r] − P[l − 1]'),
    ),
    zapamietajto('Skąd to „minus jeden”?', 'Liczba a[l] <strong>należy</strong> do naszego kawałka, więc nie wolno jej wyrzucić. Wyrzucamy tylko to, co stoi przed nią. Ostatnia wyrzucana liczba ma numer l − 1. Gdybyś odjął P[l], zniknęłaby pierwsza liczba kawałka — to najczęstszy błąd w całym temacie.'),
    tekst('Poprzesuwaj suwaki. Zielone pole w P to P[r], pomarańczowe to P[l − 1]. Sprawdź też przypadki brzegowe: l = 1, l = r i cały ciąg.'),
    anim('w-przedzial', 'Suma od l do r', 'data-v="3,1,4,1,5,9,2,6"', `<div class="suwak-wiersz">${suwak('l', 'pr-sl', 1, 8, 3, 'Początek przedziału l')}${suwak('r', 'pr-sr', 1, 8, 6, 'Koniec przedziału r')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    pod('Program z pytaniami'),
    obok(kod('od_l_do_r.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << P[r] - P[l - 1] << "\n";
    }
    return 0;
}`, [['8 4\n3 1 4 1 5 9 2 6\n3 6\n1 8\n5 5\n1 1', '19\n31\n5\n3']]), [
        'To jest <strong>najważniejszy program tej lekcji</strong>. Naucz się go pisać z pamięci. Ma trzy części: wczytaj n i q, zbuduj P, odpowiedz na pytania.',
        'Prześledźmy odpowiedzi:',
        '<ul><li>3 6 → P[6] − P[2] = 23 − 4 = 19</li><li>1 8 → P[8] − P[0] = 31 − 0 = 31, cały ciąg</li><li>5 5 → P[5] − P[4] = 14 − 9 = 5, jedna liczba</li><li>1 1 → P[1] − P[0] = 3 − 0 = 3</li></ul>',
        'Widzisz, po co było P[0] = 0? Gdy l = 1, wzór sięga do P[0]. Dzięki temu <strong>nie potrzebujesz żadnego ifa</strong> na początek ciągu.',
    ]),
    pod('Przykład: pogoda na wakacjach'),
    obok([
        'Termometr zapisał temperatury z siedmiu dni: −2, 4, 5, −1, 0, 3, 6. Jaka była suma temperatur od dnia 2 do dnia 5? A od 4 do 7?',
        'Najpierw budujemy P: 0, −2, 2, 7, 6, 6, 9, 15.',
        '<ul><li>od 2 do 5: P[5] − P[1] = 6 − (−2) = 6 + 2 = <strong>8</strong>. Sprawdzenie: 4 + 5 − 1 + 0 = 8.</li><li>od 4 do 7: P[7] − P[3] = 15 − 7 = <strong>8</strong>. Sprawdzenie: −1 + 0 + 3 + 6 = 8.</li></ul>',
        'Liczby ujemne nic nie psują. Uważaj tylko na kartce: odjąć −2 to dodać 2.',
    ], rysunek(tab('a', [-2, 4, 5, -1, 0, 3, 6], 1, zakres(2, 5, 'hl')), tab('P', [0, -2, 2, 7, 6, 6, 9, 15], 0, { 1: 'zm', 5: 'ok' }), opis('Suma zielonego kawałka to zielone P[5] minus pomarańczowe P[1].'))),
    pod('Wygodniej: funkcja suma(l, r)'),
    obok(kod('funkcja_suma.cpp', R`
#include <bits/stdc++.h>
using namespace std;

vector<long long> P;

long long suma(int l, int r) {
    if (l > r) return 0;          // pusty kawałek
    return P[r] - P[l - 1];
}

int main() {
    int n;
    cin >> n;
    P.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        P[i] = P[i - 1] + x;
    }
    cout << suma(3, 6) << "\n";
    cout << suma(1, 2) + suma(7, 8) << "\n";
    cout << P[n] - suma(3, 6) << "\n";
    return 0;
}`, [['8\n3 1 4 1 5 9 2 6', '19\n12\n12']]), [
        'Gdy w zadaniu potrzebujesz kilku kawałków naraz, wzór powtarza się w kółko i łatwo pomylić indeks. Wtedy schowaj go do funkcji. Minus jeden piszesz <strong>raz</strong>, a potem myślisz już tylko o tym, który kawałek Cię interesuje.',
        'Tablica P jest tu zmienną globalną, żeby funkcja ją widziała. <code>P.assign(n + 1, 0)</code> ustawia rozmiar n + 1 i wypełnia zerami.',
        'Dwa ostatnie wiersze liczą to samo na dwa sposoby: sumę wszystkiego <strong>oprócz</strong> kawałka od 3 do 6. Można dodać lewą i prawą stronę, a można od całości odjąć środek. Drugi sposób jest krótszy.',
    ]),
    pod('Gdy kawałek wystaje poza ciąg'),
    tekst(
        'Częsta sytuacja: „policz sumę liczb w odległości najwyżej k od miejsca x”. Naturalnie wychodzi kawałek od x − k do x + k. Ale dla x = 2 i k = 5 początek to −3, a takiego miejsca nie ma!',
        'Trzeba <strong>przyciąć</strong> kawałek do ciągu: początek nie może być mniejszy niż 1, a koniec większy niż n.',
        wzorek('l = max(1, x − k)&nbsp;&nbsp;&nbsp;&nbsp;r = min(n, x + k)'),
        'Przykład dla n = 8: x = 2, k = 5 daje l = max(1, −3) = 1 oraz r = min(8, 7) = 7. Znasz to przycinanie z lekcji o <a href="../c++_logika/max-min.html">max i min</a>.',
    ),
    kartka('Policz bez programu', 'Ciąg to <b>7, 2, 0, 5, 1, 8</b>. Zbuduj P, a potem odpowiedz na pytania: suma od 2 do 4, suma od 4 do 6, suma od 3 do 3, suma wszystkiego poza kawałkiem od 2 do 5.',
        'P = 0, 7, 9, 9, 14, 15, 23. Od 2 do 4: P[4] − P[1] = 14 − 7 = <b>7</b>. Od 4 do 6: P[6] − P[3] = 23 − 9 = <b>14</b>. Od 3 do 3: P[3] − P[2] = 9 − 9 = <b>0</b>. Poza kawałkiem od 2 do 5: 23 − (P[5] − P[1]) = 23 − 8 = <b>15</b>, czyli 7 + 8.'),
    quiz('Zapisz sobie na boku P = 0, 3, 4, 8, 9, 14, 23, 25, 31. To tablica dla ciągu 3, 1, 4, 1, 5, 9, 2, 6.', [
        { p: 'Które dwa pola P odejmujesz, żeby poznać sumę od 4 do 7? Ile to jest?', o: 'P[7] - P[3] = 25 - 8 = 17', d: 'Sprawdzenie: 1 + 5 + 9 + 2 = 17.' },
        { p: 'P[r] − P[l − 1] dla l = 1 i r = 5 to…', o: 'P[5] - P[0] = 14', d: 'Zwykły prefiks długości 5. Odejmujemy zero.' },
        { p: 'Kolega napisał <code>P[r] - P[l]</code> i dla pytania 3 6 dostał 15 zamiast 19. Której liczby brakuje?', o: 'a[3] = 4', d: 'Odejmując P[3], wyrzucił też a[3]. 15 + 4 = 19.' },
        { p: 'Co wypisze program?', k: R`vector<int> P = {0, 5, 5, 9, 20};
int l = 2, r = 4;
cout << P[r] - P[l - 1] << " " << P[4] - (P[r] - P[l - 1]);`, o: '15 5', d: '20 − 5 = 15 to suma od 2 do 4. Poza nią zostaje 20 − 15 = 5, czyli pierwsza liczba.' },
        { p: 'n = 10, x = 9, k = 3. Jaki kawałek trzeba zsumować po przycięciu?', o: 'od 6 do 10', d: 'l = max(1, 6) = 6, r = min(10, 12) = 10.' },
    ]),
    cwiczenia(3),
);

// ================================================================== 04
const cz4 = czesc('pulapki', '04', 'Pułapki i szybkość', 'Pułapki: minus jeden, long long i czas',
    tekst('Wzór jest krótki, a mimo to programy z sumami prefiksowymi bardzo często dostają „zły wynik”. Prawie zawsze winna jest jedna z czterech rzeczy opisanych niżej. Warto poznać je teraz, a nie na zawodach.'),
    pod('Pułapka 1: numerowanie od zera'),
    obok([
        'W wielu zadaniach miejsca numeruje się od 0: pierwsza liczba ma numer 0, ostatnia n − 1. Wzór z „minus jeden” nagle przestaje pasować.',
        'Najbezpieczniej jest <strong>przesunąć pytanie</strong>, a nie zmieniać wzór. Wczytujesz l i r w numeracji od zera i od razu dodajesz do obu 1: <code>l++; r++;</code>. Od tej chwili wszystko jest po staremu.',
        'Przykład: ciąg 10, 20, 30, 40, 50 i pytanie „od 1 do 3” w numeracji od zera. Chodzi o 20, 30, 40. Po przesunięciu to miejsca od 2 do 4: P[4] − P[1] = 100 − 10 = 90.',
        'Jeśli wolisz jeden wzór, to po przesunięciu P[r + 1] − P[l + 1 − 1] upraszcza się do <code>P[r + 1] - P[l]</code>. Oba sposoby są dobre, byle <strong>nie mieszać ich</strong> w jednym programie.',
    ], kod('od_zera.cpp', R`
int n, q;
cin >> n >> q;
vector<long long> P(n + 1, 0);
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    P[i] = P[i - 1] + x;
}
while (q--) {
    int l, r;
    cin >> l >> r;
    l++; r++;                  // z numeracji od 0 na numerację od 1
    cout << P[r] - P[l - 1] << "\n";
}`, [['5 3\n10 20 30 40 50\n1 3\n0 0\n0 4', '90\n10\n150']])),
    pod('Pułapka 2: suma nie mieści się w int'),
    obok([
        'Typ <code>int</code> mieści liczby do około 2,1 miliarda (dokładnie 2 147 483 647). Jedna liczba z treści, na przykład 10⁹, mieści się bez problemu. Trzy takie liczby razem to 3 000 000 000 — <strong>już nie</strong>.',
        'Program się nie zatrzyma i nie ostrzeże. Po cichu wypisze coś bez sensu, często liczbę ujemną.',
        'Zanim napiszesz program, pomnóż: <strong>największe n razy największa liczba</strong>. Dla n = 10 000 i liczb do 10⁹ wychodzi 10¹³. W long long mieści się około 9 · 10¹⁸, więc jest ogromny zapas.',
        'Uwaga na ukryte miejsce: wynik działania na dwóch intach też jest intem. W <code>P[i] = P[i - 1] + x</code> wystarczy, że P jest typu long long — wtedy całe dodawanie dzieje się w long long.',
    ], kod('za_maly_int.cpp', R`
int n;
cin >> n;
int zle = 0;
long long dobrze = 0;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    zle += x;
    dobrze += x;
}
cout << zle << "\n" << dobrze << "\n";`, [['3\n1000000000 1000000000 1000000000', '-1294967296\n3000000000']])),
    pod('Pułapka 3: za mała tablica'),
    tekst(
        'Vector <code>P(n)</code> ma pola od 0 do n − 1. Pole P[n] nie istnieje, a my zapisujemy w nim najważniejszą liczbę — sumę całości. Program może się wysypać, a może przez przypadek zadziałać u Ciebie i wysypać się dopiero w sprawdzarce.',
        'Zawsze pisz <code>vector&lt;long long&gt; P(n + 1, 0)</code>. Jeśli lubisz mieć zapas, <code>n + 5</code> też jest w porządku.',
    ),
    pod('Pułapka 4: budowanie P w środku pytań'),
    obok(kod('wolno.cpp', R`
while (q--) {
    int l, r;
    cin >> l >> r;
    vector<long long> P(n + 1, 0);        // dla każdego pytania od nowa!
    for (int i = 1; i <= n; i++) P[i] = P[i - 1] + a[i];
    cout << P[r] - P[l - 1] << "\n";
}`), [
        'Ten program daje poprawne wyniki. Ale tablicę P buduje <strong>q razy</strong>, choć ciąg się nie zmienia. Cały zysk przepadł: znowu jest O(n · q).',
        'Zasada: przygotowanie <strong>przed</strong> pętlą z pytaniami, w pętli tylko odejmowanie. Policz raz, korzystaj wiele razy.',
        'Kiedy P trzeba jednak zbudować od nowa? Gdy ciąg się zmienił. Na częste zmiany w środku ciągu są inne narzędzia, na przykład drzewo przedziałowe. Poznasz je później.',
    ]),
    pod('Ile to daje? Policzmy'),
    tekst('Wolny sposób: dla każdego z q pytań pętla od l do r, czyli do n obrotów. Razem do n · q. Szybki sposób: n obrotów na przygotowanie i 1 krok na pytanie, razem n + q. Przesuń suwaki i zobacz różnicę.'),
    anim('w-tempo', 'Pętla dla każdego pytania kontra tablica P', '', `<div class="suwak-wiersz">${suwak('n', 'tm-n', 2, 7, 5, 'Liczba danych, potęga dziesięciu')}${suwak('q', 'tm-q', 1, 6, 5, 'Liczba pytań, potęga dziesięciu')}</div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    tabela(['n', 'q', 'pętla: n · q', 'tablica P: n + q', 'wniosek'], [
        ['100', '10', '1000', '110', 'wszystko jedno'],
        ['10 000', '1000', '10⁷', '11 000', 'pętla jeszcze zdąży'],
        ['100 000', '100 000', '<span class="zle-t">10¹⁰ — ok. 100 s</span>', '<span class="ok-t">200 000</span>', 'tylko P'],
        ['1 000 000', '1 000 000', '<span class="zle-t">10¹² — ok. 3 godz.</span>', '<span class="ok-t">2 000 000</span>', 'tylko P'],
    ]),
    ramka('Dużo danych? Przyspiesz wczytywanie', 'Gdy program wczytuje setki tysięcy liczb, na początku funkcji main dopisz <code>ios::sync_with_stdio(false); cin.tie(nullptr);</code> i kończ wiersze znakiem <code>"\\n"</code>, a nie <code>endl</code>. W sprawdzarce duże dane często powstają też z <strong>generatora</strong>, który znasz z lekcji o <a href="../c++_logika/zlozonosc-czasowa.html#czy-zdazy">złożoności czasowej</a>: x₁ = s, a każda następna liczba to (poprzednia · a + b) mod m.'),
    pod('Coś więcej: suma z wagami'),
    tekst(
        'Czasem w pytaniu każda liczba ma swoją wagę. Przykład: kurier jedzie przez domy od l do r i dostaje tym więcej, im dalej zawiezie paczkę. Za paczkę do pierwszego domu na trasie <strong>1 zł</strong>, do drugiego <strong>2 zł</strong>, do trzeciego 3 zł i tak dalej. W domu numer i czeka się na a[i] paczek, więc zarobek to 1 · a[l] + 2 · a[l + 1] + 3 · a[l + 2] + …',
        'Kłopot: waga domu zależy od pytania, bo dom numer 5 raz jest pierwszy, a raz trzeci. Tablica P nie wystarczy. Ale wystarczą <strong>dwie tablice</strong>.',
        'Druga tablica, Q, sumuje liczby pomnożone przez ich <strong>stały numer</strong>: Q[i] = 1 · a[1] + 2 · a[2] + … + i · a[i].',
    ),
    obok(rysunek(
        tab('a', [2, 1, 3, 5, 4], 1, zakres(3, 5, 'hl')),
        tab('i·a', [2, 2, 9, 20, 20], 1, zakres(3, 5, 'hl')),
        tab('P', [0, 2, 3, 6, 11, 15], 0, { 2: 'zm', 5: 'ok' }),
        tab('Q', [0, 2, 4, 13, 33, 53], 0, { 2: 'zm', 5: 'ok' }),
        opis('Pytanie od 3 do 5. Szukamy 1·3 + 2·5 + 3·4 = 25.'),
    ), [
        'Z tablicy Q dostajemy Q[5] − Q[2] = 53 − 4 = 49, czyli 3·3 + 4·5 + 5·4. Wagi to 3, 4, 5, a powinny być 1, 2, 3. Każda jest <strong>za duża o 2</strong>, czyli o l − 1.',
        'Skoro każda liczba policzyła się o 2 razy za dużo, to razem za dużo jest 2 · (3 + 5 + 4), a suma w nawiasie to zwykłe P[5] − P[2] = 12. Zostaje 49 − 2 · 12 = <strong>25</strong>. Zgadza się!',
        wzorek('(Q[r] − Q[l−1]) − (l−1) · (P[r] − P[l−1])'),
        'Nie ucz się tego wzoru na pamięć. Zapamiętaj sposób: policz ze stałymi wagami, a potem odejmij nadmiar.',
    ]),
    quiz('Tu wszystko kręci się wokół pułapek. Czytaj uważnie.', [
        { p: 'Numeracja od zera, pytanie „od 0 do 2”. Jakie pola P odejmiesz?', o: 'P[3] - P[0]', d: 'Po przesunięciu to miejsca od 1 do 3, więc P[3] − P[0].' },
        { p: 'n ≤ 50 000, liczby do 100 000. Czy suma zmieści się w int?', o: 'NIE', d: '50 000 · 100 000 = 5 000 000 000, a int kończy się przy około 2 147 000 000. Potrzebny long long.' },
        { p: 'n = 200 000 i q = 200 000. Ile mniej więcej kroków zrobi program z tablicą P?', o: 'około 400 000', d: 'n na zbudowanie i q na odpowiedzi. Pętla dla każdego pytania to nawet 40 miliardów kroków.' },
        { p: 'Co wypisze program?', k: R`vector<int> t = {4, 7, 1, 3};       // numery od 0
vector<int> P(5, 0);
for (int i = 0; i < 4; i++) P[i + 1] = P[i] + t[i];
cout << P[4] - P[1];`, o: '11', d: 'P to 0, 4, 11, 12, 15. P[4] − P[1] = 11, czyli suma t[1], t[2] i t[3].' },
    ]),
    cwiczenia(4),
);

module.exports = { S, ROADMAPA, APP, SZKOPUL, anim, guziki, suwak, wstep, cz1, cz2, cz3, cz4 };
Object.assign(module.exports, require('./sumy-prefiksowe-2')(module.exports));
