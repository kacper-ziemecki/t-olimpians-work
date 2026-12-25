// Druga połowa tematu „Minima i maksima prefiksowe”: części 5–9, baza zadań, zadania z olimpiad i porady.
module.exports = (T) => {
const { S, ROADMAPA, APP, PREFIKSOWE, ROZNICOWE, SZKOPUL, anim, guziki, suwak, STEROWANIE } = T;
const { tekst, pod, uwaga, zapamietajto, ramka, wzorek, kod, kodBlok, obok, tab, zakres, opis, rysunek, tabela, quiz, kartka, cwiczenia, czesc, sciaga, porady } = S;
const R = String.raw;

// ================================================================== 05
const CENY = [50, 70, 30, 45, 90, 20, 60];
const cz5 = czesc('para', '05', 'Najlepsza para', 'Najlepsza para: najpierw kup, potem sprzedaj',
    tekst(
        'Kolekcjoner klocków zna ceny rzadkiego zestawu z siedmiu dni. Może go raz <strong>kupić</strong>, a potem, w późniejszym dniu, raz <strong>sprzedać</strong>. Ile najwięcej zarobi?',
    ),
    rysunek(tab('cena', CENY, 1, { 3: 'hl', 5: 'zm' }), opis('Kup w dniu 3 za 30, sprzedaj w dniu 5 za 90. Zysk: 60.')),
    tekst(
        'Kusi, żeby wziąć największą cenę minus najmniejszą: 90 − 20 = 70. Tyle że cena 20 była <strong>po</strong> cenie 90. Nie da się sprzedać czegoś, czego jeszcze nie masz. Szukamy więc pary dni i &lt; j, dla której a[j] − a[i] jest największe.',
        'Sprawdzenie wszystkich par to n · (n − 1) / 2 kroków. Dla 200 000 dni wychodzi 20 miliardów. Za dużo.',
    ),
    pod('Ustal dzień sprzedaży'),
    obok([
        'Znowu pomaga ustalenie jednej rzeczy. Powiedzmy, że sprzedajesz <strong>w dniu 5</strong> za 90. Kiedy trzeba było kupić? Oczywiście wtedy, gdy było <strong>najtaniej do tej pory</strong>, czyli przed dniem 5.',
        'Najtaniej wśród dni 1–4 było 30. To przecież pn[4]!',
        wzorek('najlepszy zysk przy sprzedaży w dniu j = a[j] − pn[j − 1]'),
        'Zamiast sprawdzać wszystkie dni zakupu, <strong>czytasz jedną liczbę</strong>. Zostaje jedna pętla po dniach sprzedaży, a największy z zysków to odpowiedź.',
    ], rysunek(
        tab('a', CENY, 1, { ...zakres(1, 4, 'hl'), 5: 'zm' }), tab('pn', [50, 50, 30, 30, 30, 20, 20], 1, { 4: 'hl' }),
        opis('j = 5: zielone dni to możliwe dni zakupu, pn[4] = 30.'),
    )),
    tabela(['dzień j', 'cena', 'najtaniej wcześniej', 'zysk w dniu j', 'rekord zysku'], [
        ['2', '70', '50', '20', '<strong>20</strong>'],
        ['3', '30', '50', '−20', '20'],
        ['4', '45', '30', '15', '20'],
        ['5', '90', '30', '60', '<strong>60</strong>'],
        ['6', '20', '30', '−10', '60'],
        ['7', '60', '20', '40', '60'],
    ], 'slad'),
    obok(kod('kup_sprzedaj.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    int mini = a[1];               // najtaniej do tej pory
    int naj = a[2] - a[1];         // największy zysk
    for (int j = 2; j <= n; j++) {
        naj = max(naj, a[j] - mini);   // 1. sprzedaj dziś
        mini = min(mini, a[j]);        // 2. zapamiętaj cenę
    }
    cout << naj << "\n";
    return 0;
}`, [['7\n50 70 30 45 90 20 60', '60'], ['3\n9 7 4', '-2']]), [
        'W pętli są <strong>dwa rekordy naraz</strong>: najniższa cena i największy zysk. Drugi korzysta z pierwszego.',
        'Drugi przykład: ceny tylko spadają, a transakcja jest obowiązkowa. Najmniejsza strata to −2. Dlatego <code>naj</code> nie zaczyna od zera, tylko od zysku pierwszej możliwej pary.',
        'Jeśli zadanie mówi „możesz nic nie robić”, wtedy zacznij od 0. Zawsze sprawdź w treści, który to przypadek.',
    ]),
    pod('Najpierw pytaj, potem dopisz'),
    tekst(
        'Zamień miejscami dwie linijki w pętli i pomyśl, co się stanie. Najpierw dopisujesz dzisiejszą cenę do minimum, a potem liczysz zysk. Program może teraz kupić i sprzedać <strong>tego samego dnia</strong>, z zyskiem 0. Dla cen 9, 7, 4 wypisze 0 zamiast −2.',
    ),
    tabela(['co wolno', 'kolejność w pętli', 'przykład'], [
        ['i &lt; j, dwa <strong>różne</strong> miejsca', '<strong>pytaj</strong>, potem dopisz', 'sprzedaj w późniejszym dniu'],
        ['i ≤ j, może być <strong>to samo</strong> miejsce', '<strong>dopisz</strong>, potem pytaj', 'zupa i deser w tym samym barze'],
    ], 'luzna'),
    tekst('Klikaj „Krok”. Niebieska linia to najniższa cena <strong>przed</strong> dzisiejszym dniem. Zielony odcinek pokazuje dzisiejszy zysk.'),
    anim('w-para', 'Jeden przebieg, dwa rekordy', 'data-v="5,7,3,4,9,2,6"', '<div class="sl-rys"></div><div class="anim-zm"></div><div class="anim-stan" aria-live="polite"></div>', STEROWANIE),
    pod('Które dni? Zapamiętaj numery'),
    tekst(
        'Gdy trzeba podać też dni zakupu i sprzedaży, zamiast ceny minimalnej pamiętaj jej numer <code>gdzie</code>. W chwili, gdy pada rekord zysku, zapisz oba numery: <code>odkad = gdzie; dokad = j;</code>. Trzeba je zapisać <strong>od razu</strong>, bo za chwilę <code>gdzie</code> może przeskoczyć na inny dzień.',
        'W naszym przykładzie rekord zysku pada w dniu 5, gdy gdzie = 3. Dzień później gdzie zmienia się na 6 (cena 20). Gdybyś dopiero na końcu wypisał gdzie, wyszłoby, że kupujesz w dniu 6, a sprzedajesz w dniu 5.',
    ),
    pod('Odstęp: co najmniej k dni'),
    obok([
        'Ser musi dojrzewać co najmniej <strong>k</strong> dni: j − i ≥ k. Kiedy najpóźniej można było kupić, jeśli sprzedajesz w dniu j? W dniu <strong>j − k</strong>.',
        'Do minimum wolno więc wpuszczać ceny <strong>z opóźnieniem</strong>. W dniu j dopisujesz nie a[j], tylko a[j − k]. Nowsze ceny czekają jeszcze w kolejce.',
        'Teraz dopisujesz <strong>przed</strong> pytaniem, bo dzień j − k jest już dozwolony.',
        'Dla k = 1 wychodzi zwykła wersja i &lt; j.',
    ], kod('odstep.cpp', R`
int n, k;
cin >> n >> k;
vector<int> a(n + 1);
for (int i = 1; i <= n; i++) cin >> a[i];

int mini = 2000000000, naj = -2000000000;
for (int j = k + 1; j <= n; j++) {
    mini = min(mini, a[j - k]);    // ten dzień już dojrzał
    naj = max(naj, a[j] - mini);
}
cout << naj << "\n";`, [['6 2\n40 30 10 80 25 60', '50'], ['6 1\n40 30 10 80 25 60', '70']])),
    tabela(['j', 'dopisujemy a[j − 2]', 'mini', 'a[j]', 'zysk'], [
        ['3', '40', '40', '10', '−30'],
        ['4', '30', '30', '80', '<strong>50</strong>'],
        ['5', '10', '10', '25', '15'],
        ['6', '80', '10', '60', '<strong>50</strong>'],
    ], 'slad'),
    tekst(
        'Cena 10 z dnia 3 i cena 80 z dnia 4 dałyby 70, ale ser leżałby tylko jeden dzień. Dziesiątka wchodzi do gry dopiero przy j = 5.',
        '<strong>Uważaj na słowa.</strong> „Odstęp co najmniej 2 dni” to j − i ≥ 2. „Co najmniej 2 <em>pełne dni przerwy między</em>” to j − i ≥ 3. Weź mały przykład, policz na palcach i dopiero wtedy ustal k.',
    ),
    pod('Nie tylko odejmowanie'),
    obok([
        'Ten sam szkielet pasuje do wielu historii. Schronisko potrzebuje codziennie trochę wody. Butelki można kupić wcześniej i przechować. Ile zapłaci?',
        'Potrzeba dnia i jest stała, a kupić najlepiej po <strong>najniższej cenie do tej pory</strong>, razem z dzisiejszą. Koszt dnia to potrzeba · pn[i].',
        'Tu nie szukamy jednej najlepszej pary, tylko <strong>sumujemy</strong> odpowiedzi dla wszystkich dni.',
    ], rysunek(
        tab('ile', [4, 2, 6]), tab('cena', [5, 7, 3]), tab('pn', [5, 5, 3], 1, { 2: 'hl' }), tab('koszt', [20, 10, 18]),
        opis('Na dzień 2 kupujemy już w dniu 1, po 5. Razem 20 + 10 + 18 = 48.'),
    )),
    kartka('Poprowadź dwa rekordy', 'Ceny: <b>8, 5, 9, 6, 4, 11, 7</b>. Zrób tabelkę: dzień, najtaniej wcześniej, zysk, rekord zysku. Ile wynosi odpowiedź, jeśli między kupnem a sprzedażą muszą minąć co najmniej 3 dni (j − i ≥ 3)?',
        'Bez odstępu: zyski to −3, 4, 1, −1, <b>7</b>, 3, więc odpowiedź to 7 (kup za 4, sprzedaj za 11). Z odstępem 3: j = 4: 6 − 8 = −2; j = 5: 4 − 5 = −1; j = 6: 11 − 5 = <b>6</b>; j = 7: 7 − 5 = 2. Odpowiedź 6.'),
    quiz('W każdym pytaniu najpierw ustal, które i są dozwolone.', [
        { p: 'Ceny: 9, 7, 8, 4, 6. Największy zysk?', o: '2', d: 'Kup za 4, sprzedaj za 6. Para 7 → 8 daje tylko 1.' },
        { p: 'Odstęp ma być co najmniej 3 dni. Sprzedajesz w dniu 8. Jaki jest najpóźniejszy możliwy dzień zakupu?', o: 'dzień 5', d: '8 − 3 = 5.' },
        { p: 'Biegacz startuje w dniu 3, a potem musi mieć 2 pełne dni odpoczynku. Kiedy najwcześniej wystartuje znowu?', o: 'dzień 6', d: 'Odpoczywa w dniach 4 i 5. Warunek to j − i ≥ 3.' },
        { p: 'Co wypisze program? Zwróć uwagę na kolejność.', k: R`vector<int> a = {0, 5, 4, 3};
int m = 100, b = -100;
for (int i = 1; i <= 3; i++) {
    m = min(m, a[i]);
    b = max(b, a[i] - m);
}
cout << b;`, o: '0', d: 'Najpierw dopisuje, potem pyta, więc kupuje i sprzedaje tego samego dnia. Dla dwóch różnych dni powinno być −1.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 2, 6, 1, 4, 9};
int g = 1, b = -100, od = 0, dokad = 0;
for (int j = 2; j <= 5; j++) {
    if (a[j] - a[g] > b) { b = a[j] - a[g]; od = g; dokad = j; }
    if (a[j] < a[g]) g = j;
}
cout << od << " " << dokad << " " << b;`, o: '3 5 8', d: 'Najpierw rekordem jest 6 − 2 = 4 (dni 1 i 2). Od dnia 3 najtaniej jest za 1, więc w dniu 5 wychodzi 9 − 1 = 8.' },
    ]),
    cwiczenia(5),
);

// ================================================================== 06
const PUNKTY = [3, 8, 1, 6, 7];
const cz6 = czesc('rozbij-wzor', '06', 'Rozbij wzór', 'Rozbij wzór: osobno i, osobno j',
    tekst(
        'W poprzedniej części wzór był prosty: a[j] − a[i]. Zwykle bywa trochę dłuższy. Wzdłuż drogi stoją punkty widokowe, każdy ma ocenę. Turysta lubi długie spacery, więc zadowolenie z wycieczki od punktu i do punktu j to',
        wzorek('ocena startu + ocena mety + długość drogi = a[i] + a[j] + (j − i)'),
        'Którą parę i &lt; j wybrać? Dla oceny 3, 8, 1, 6, 7 można sprawdzić dziesięć par. Dla stu tysięcy punktów par jest pięć miliardów.',
    ),
    pod('Przestaw składniki'),
    obok([
        'Popatrz na wzór i pokoloruj: co zależy od <strong>i</strong>, a co od <strong>j</strong>?',
        '<p>a[i] + a[j] + j − i</p>',
        'Dodawanie można przestawiać, więc zbierzmy kolory razem:',
        wzorek('(a[i] − i) + (a[j] + j)'),
        'Teraz pierwszy nawias zależy <strong>tylko od i</strong>, a drugi <strong>tylko od j</strong>. Ustalam j. Drugi nawias jest już stały. Pierwszy chcę mieć jak największy, a wybieram spośród wcześniejszych i. To jest po prostu maksimum prefiksowe liczb a[i] − i!',
    ], rysunek(
        tab('a', PUNKTY), tab('a[i]−i', [2, 6, -2, 2, 2], 1, { 2: 'hl' }), tab('a[j]+j', [4, 10, 4, 10, 12], 1, { 5: 'zm' }),
        opis('Najlepsza para: i = 2, j = 5. Razem 6 + 12 = 18. Sprawdzenie: 8 + 7 + 3 = 18.'),
    )),
    tabela(['j', 'najlepsze a[i] − i wcześniej', 'a[j] + j', 'razem', 'rekord'], [
        ['2', '2', '10', '12', '<strong>12</strong>'],
        ['3', '6', '4', '10', '12'],
        ['4', '6', '10', '16', '<strong>16</strong>'],
        ['5', '6', '12', '18', '<strong>18</strong>'],
    ], 'slad'),
    obok(kod('spacer.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    int lewa = a[1] - 1;           // największe a[i] - i
    int naj = -2000000000;
    for (int j = 2; j <= n; j++) {
        naj = max(naj, lewa + a[j] + j);
        lewa = max(lewa, a[j] - j);
    }
    cout << naj << "\n";
    return 0;
}`, [['5\n3 8 1 6 7', '18'], ['2\n-5 -4', '-8']]), [
        'To jest dokładnie program „kup i sprzedaj”, tylko z innymi liczbami w środku. Jedna pętla, dwa rekordy, najpierw pytaj, potem dopisz.',
        'Drugi przykład: −5 + (−4) + 1 = −8. Nie ma innej pary, więc odpowiedź jest ujemna.',
    ]),
    tekst('Wybierz dowolną parę suwakami. Zobacz, że oba sposoby liczenia dają to samo. Potem znajdź najlepszą parę, patrząc tylko na dwa dolne rzędy.'),
    anim('w-rozbij', 'Stary wzór i nowy wzór', 'data-v="3,8,1,6,7,2,9,4"', `<div class="suwak-wiersz">${suwak('i', 'rb-i', 1, 8, 2, 'Start i')}${suwak('j', 'rb-j', 1, 8, 5, 'Meta j')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    zapamietajto('Przepis na rozbijanie wzoru', '<strong>1.</strong> Wypisz wzór i usuń nawiasy (uważaj na minusy). <strong>2.</strong> Zbierz osobno to, co zależy od i, i to, co zależy od j. <strong>3.</strong> Dla części z i trzymaj rekord: maksimum, jeśli ją <em>dodajesz</em>, a minimum, jeśli <em>odejmujesz</em>. <strong>4.</strong> Jedna pętla po j.'),
    pod('Przykład: magazyn kosztuje'),
    obok([
        'Kupujesz w dniu i, sprzedajesz w dniu j, a każda doba w magazynie kosztuje <strong>c</strong> złotych. Zysk:',
        '<p>a[j] − a[i] − c · (j − i)</p>',
        'Usuwamy nawias. Minus przed nawiasem odwraca znaki w środku, więc przy c · i pojawia się <strong>plus</strong>:',
        '<p>a[j] − a[i] − c · j + c · i</p>',
        'I zbieramy:',
        wzorek('(a[j] − c · j) − (a[i] − c · i)'),
        'Oba nawiasy wyglądają tak samo! Wystarczy więc zrobić z cen nowy ciąg <strong>b[i] = a[i] − c · i</strong> i rozwiązać zwykłe „kup i sprzedaj” na ciągu b.',
    ], rysunek(
        tab('a', [20, 14, 25, 30, 28]), tab('4 · i', [4, 8, 12, 16, 20]), tab('b', [16, 6, 13, 14, 8], 1, { 2: 'hl', 4: 'zm' }),
        opis('c = 4. Na ciągu b najlepsza para to 6 → 14, zysk 8. Sprawdzenie: 30 − 14 − 4 · 2 = 8.'),
    )),
    uwaga('Najczęstsza pomyłka: minus przed nawiasem', 'Wyrażenie −c · (j − i) to −c · j <strong>+</strong> c · i. Po rozbiciu wzoru zawsze podstaw jedną prawdziwą parę do starego i do nowego wzoru. Jeśli wyniki są różne, zgubił się znak. To zajmuje pół minuty, a ratuje pół godziny.'),
    pod('Wartość bezwzględna: dwa przypadki'),
    tekst(
        'Co zrobić z |a[i] − a[j]|? Wartości bezwzględnej nie da się rozbić od razu. Ale jest prosta sztuczka: <strong>|x| to większa z liczb x oraz −x</strong>. Na przykład |−5| = max(−5, 5) = 5.',
        'Dla i &lt; j wyrażenie |a[i] − a[j]| + (j − i) to większa z dwóch liczb:',
        '<ul><li>a[j] − a[i] + j − i = <strong>(a[j] + j) − (a[i] + i)</strong></li><li>a[i] − a[j] + j − i = <strong>(a[i] − i) − (a[j] − j)</strong></li></ul>',
        'Szukamy największego wyniku, więc nie musimy wiedzieć, który przypadek zachodzi. Liczymy najlepszą parę w <strong>obu wersjach</strong> i bierzemy większą. Zły przypadek daje za małą liczbę i sam przegrywa.',
    ),
    obok(rysunek(
        tab('a', [4, 9, 3, 5]), tab('a+i', [5, 11, 6, 9]), tab('a−i', [3, 7, 0, 1], 1, { 2: 'hl', 3: 'zm' }),
        opis('Wersja 1: najlepiej 11 − 5 = 6. Wersja 2: 7 − 0 = 7. Odpowiedź 7, dla domów 2 i 3: |9 − 3| + 1.'),
    ), [
        'Sprawdźmy wprost kilka par: (1, 2) daje 5 + 1 = 6, (2, 3) daje 6 + 1 = 7, (2, 4) daje 4 + 2 = 6. Rzeczywiście 7 jest największe.',
        'Ta sama sztuczka działa dla dwóch wartości bezwzględnych naraz: wychodzą wtedy cztery wersje.',
        'Ważne: to działa tylko przy szukaniu <strong>największego</strong> wyniku. Przy najmniejszym zły przypadek by wygrywał.',
    ]),
    pod('Trójki: trzy rekordy po kolei'),
    tekst(
        'Rano jedna atrakcja, w południe druga, wieczorem trzecia, w trzech kolejnych miejscach na trasie: i &lt; j &lt; k. Szukamy największej sumy rano[i] + dzień[j] + wieczór[k]. Sposób z ustalonym środkiem już znasz. Drugi sposób to trzy rekordy w jednej pętli:',
        '<ul><li><strong>A</strong> — najlepszy sam poranek do tej pory,</li><li><strong>B</strong> — najlepszy poranek razem z południem,</li><li><strong>C</strong> — najlepszy cały dzień.</li></ul>',
        'Każdy rekord korzysta z poprzedniego. Żeby jedno miasto nie zostało użyte dwa razy, poprawiamy je <strong>od końca</strong>: najpierw C, potem B, na końcu A.',
    ),
    obok(kod('trzy_rekordy.cpp', R`
int n;
cin >> n;
vector<long long> x(n), y(n), z(n);
for (auto &v : x) cin >> v;
for (auto &v : y) cin >> v;
for (auto &v : z) cin >> v;

const long long INF = 1000000000000000LL;
long long A = -INF, B = -INF, C = -INF;
for (int t = 0; t < n; t++) {
    C = max(C, B + z[t]);          // wieczór w mieście t
    B = max(B, A + y[t]);          // południe w mieście t
    A = max(A, x[t]);              // ranek w mieście t
}
cout << C << "\n";`, [['4\n2 7 1 3\n5 1 6 2\n9 4 3 8', '21']]), [
        'Prześledź rekordy po każdym mieście:',
        '<ul><li>miasto 1: A = 2</li><li>miasto 2: B = 2 + 1 = 3, A = 7</li><li>miasto 3: C = 3 + 3 = 6, B = 7 + 6 = 13</li><li>miasto 4: C = 13 + 8 = <strong>21</strong></li></ul>',
        'Gdyby wolno było użyć tego samego miasta kilka razy (i ≤ j ≤ k), poprawiaj w kolejności A, B, C.',
        '−INF oznacza „jeszcze niemożliwe”. Do niemożliwego można bezpiecznie coś dodać i dalej jest bardzo małe, pod warunkiem że mieści się w long long.',
    ]),
    pod('Kiedy się nie da?'),
    tekst(
        'Nie każdy wzór się rozbija. min(a[i], a[j]) · (j − i) miesza obie strony tak, że nie da się ich rozdzielić. Do takich zadań służą inne metody (na przykład dwa wskaźniki albo stos).',
        'Czasem jednak nie trzeba rozbijać na sumę. Dla iloczynu a[i] · a[j] z liczbami <strong>dodatnimi</strong> wystarczy zauważyć: przy ustalonym j im większe a[i], tym lepiej. Zadaj więc sobie prostsze pytanie: „<strong>gdy j jest ustalone, jakie i jest najlepsze?</strong>”. Jeśli odpowiedź brzmi „to z największą (albo najmniejszą) liczbą, a j nie ma na to wpływu”, rekord wystarczy.',
    ),
    kartka('Rozbij i policz', 'Zysk to <b>2 · a[j] − a[i] − 3 · (j − i)</b> dla i &lt; j. a) Rozbij wzór na część z i oraz część z j. b) Jaki rekord trzeba trzymać? c) Policz odpowiedź dla a = 4, 1, 6, 5.',
        'a) (2 · a[j] − 3 · j) − (a[i] − 3 · i). b) <b>Minimum</b> liczb a[i] − 3 · i, bo tę część odejmujemy. c) a[i] − 3i: 1, −5, −3, −7. 2a[j] − 3j: 5, −4, 3, −2. j = 2: −4 − 1 = −5; j = 3: 3 + 5 = <b>8</b>; j = 4: −2 + 5 = 3. Odpowiedź 8. Sprawdzenie dla i = 2, j = 3: 12 − 1 − 3 = 8.'),
    quiz('Tu liczą się znaki. Nie spiesz się.', [
        { p: 'Wzór: a[i] + a[j] − (j − i). Która część zależy od i?', o: 'a[i] + i', d: 'Minus przed nawiasem zmienia −i na +i. Część z j to a[j] − j.' },
        { p: 'b[i] = a[i] − c · i, c = 3, a[4] = 10. Ile wynosi b[4]?', o: '-2', d: '10 − 12 = −2. Ujemne liczby w b to nic złego.' },
        { p: 'Szukasz największej wartości (część z j) − (część z i). Dla części z i trzymasz minimum czy maksimum?', o: 'minimum', d: 'Odejmujesz ją, więc ma być jak najmniejsza.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 2, 5, 1};
int L = a[1] + 1, naj = -100;
for (int j = 2; j <= 3; j++) {
    naj = max(naj, L + a[j] - j);
    L = max(L, a[j] + j);
}
cout << naj;`, o: '6', d: 'j = 2: 3 + 5 − 2 = 6. Potem L = 7. j = 3: 7 + 1 − 3 = 5. Rekord to 6.' },
        { p: 'Co wypisze program? Kolejność rekordów jest inna niż w lekcji.', k: R`vector<int> x = {4, 1, 3};
int A = -100, B = -100;
for (int v : x) {
    A = max(A, v);
    B = max(B, A + v);
}
cout << B;`, o: '8', d: 'Najpierw A, potem B, więc ta sama liczba może być użyta dwa razy: 4 + 4 = 8. Dla dwóch różnych miejsc byłoby 7.' },
    ]),
    cwiczenia(6),
);

// ================================================================== 07
const Z = [3, -4, 5, -1, 3, -6, 2], PZ = [0, 3, -1, 4, 3, 6, 0, 2];
const cz7 = czesc('sumy', '07', 'Minimum na sumach', 'Minimum na sumach prefiksowych',
    tekst(
        'Pora połączyć pierwszy temat roadmapy z trzecim. Sklepik szkolny zapisuje, ile zarobił albo stracił każdego dnia. Znajdź <strong>okres kolejnych dni</strong>, w którym zarobił najwięcej.',
    ),
    rysunek(tab('a', Z, 1, zakres(3, 5, 'hl')), opis('Dni od 3 do 5: 5 − 1 + 3 = 7. Dzień 4 był na minusie, ale opłaca się go wziąć, bo łączy dwa dobre dni.')),
    tekst(
        'Wszystkich okresów jest około n² / 2. Z sumami prefiksowymi każdy sprawdzisz jednym odejmowaniem, ale samych okresów jest za dużo. Trzeba czegoś sprytniejszego.',
    ),
    pod('Spójrz na wzór innymi oczami'),
    obok([
        'Suma od l do r to <strong>P[r] − P[l − 1]</strong>. Od liczby późniejszej odejmujemy wcześniejszą i chcemy, żeby wyszło jak najwięcej.',
        'Znasz to! „Sprzedaj” w chwili r, „kup” w jakiejś wcześniejszej chwili. Najlepszy okres w ciągu a to najlepsza transakcja na <strong>tablicy P</strong>.',
        'Dla ustalonego r chcemy odjąć jak najmniej:',
        wzorek('najlepiej kończący się w r = P[r] − min(P[0], …, P[r − 1])'),
        'Czyli zwykłe minimum prefiksowe, tylko liczone na sumach.',
    ], rysunek(
        tab('a', Z), tab('P', PZ, 0, { 2: 'hl', 5: 'zm' }),
        opis('Kup w chwili 2 (P = −1), sprzedaj w chwili 5 (P = 6). Zysk 7 to suma dni od 3 do 5.'),
    )),
    tekst(
        'Zwróć uwagę na numery. „Kupujemy” w chwili l − 1, więc okres zaczyna się <strong>dzień później</strong>. Najmniejsza suma stoi przy numerze 2, a okres trwa od dnia 3.',
        'I jeszcze jedno: na liście sum do odjęcia jest też <strong>P[0] = 0</strong>. Oznacza ono „zacznij od pierwszego dnia”. Zapomnienie o zerze to najczęstszy błąd w tym zadaniu.',
    ),
    tabela(['r', 'a[r]', 'P[r]', 'min z P[0…r − 1]', 'różnica', 'rekord'], [
        ['1', '3', '3', '0', '3', '<strong>3</strong>'],
        ['2', '−4', '−1', '0', '−1', '3'],
        ['3', '5', '4', '−1', '5', '<strong>5</strong>'],
        ['4', '−1', '3', '−1', '4', '5'],
        ['5', '3', '6', '−1', '7', '<strong>7</strong>'],
        ['6', '−6', '0', '−1', '1', '7'],
        ['7', '2', '2', '−1', '3', '7'],
    ], 'slad'),
    obok(kod('najlepszy_okres.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long suma = 0;            // P[r]
    long long mini = 0;            // najmniejsze z P[0..r-1]
    long long naj = -1000000000000000000LL;
    for (int r = 1; r <= n; r++) {
        long long x;
        cin >> x;
        suma += x;
        naj = max(naj, suma - mini);   // 1. pytaj
        mini = min(mini, suma);        // 2. dopisz
    }
    cout << naj << "\n";
    return 0;
}`, [['7\n3 -4 5 -1 3 -6 2', '7'], ['3\n-4 -2 -9', '-2']]), [
        'Trzy zmienne i jedna pętla. Nie trzeba nawet tablicy P.',
        '<code>mini = 0</code> na starcie to właśnie P[0]. Tutaj zero <strong>jest prawdziwą liczbą z danych</strong>, a nie wymyślonym rekordem, dlatego wolno od niego zacząć.',
        'Za to <code>naj</code> zaczyna od bardzo małej liczby. Gdy wszystkie dni są stratne, trzeba wybrać najmniej zły z nich: −2.',
        'A jeśli zadanie pozwala wybrać <strong>pusty</strong> okres, zacznij naj od 0.',
    ]),
    tekst('Wykres pokazuje sumy prefiksowe. Przesuwaj r i patrz, z którego najniższego punktu po lewej startuje okres.'),
    anim('w-sumy', 'Okres kończący się w dniu r', 'data-v="3,-4,5,-1,3,-6,2,4"', `<div class="suwak-wiersz">${suwak('r', 'sm-r', 1, 8, 5, 'Ostatni dzień okresu')}</div><div class="kr-rys"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>`, guziki(['nowe', 'Nowe liczby'], ['reset', 'Od nowa'])),
    ramka('To samo innymi słowami', 'W internecie znajdziesz ten program w innym przebraniu, pod nazwą <strong>algorytm Kadanego</strong>: <code>kon = max(kon, 0LL) + x; naj = max(naj, kon);</code>. Zmienna <code>kon</code> to najlepsza suma okresu kończącego się dokładnie dziś. Jeśli wczorajszy okres był na minusie, lepiej go porzucić i zacząć od nowa. To dokładnie suma − mini. Możesz używać tej wersji, którą lepiej rozumiesz.'),
    pod('A które to dni?'),
    tekst(
        'Razem z <code>mini</code> pamiętaj jej numer <code>gdzie</code>. Na początku gdzie = 0, bo P[0]. Kiedy pada rekord, zapisz: początek = <strong>gdzie + 1</strong>, koniec = r. To jedyna różnica w stosunku do „kup i sprzedaj”.',
        'Zadania często dopisują: „jeśli okresów jest kilka, wybierz ten, który najwcześniej się kończy”. Znak &gt; przy rekordzie zostawia pierwszy znaleziony koniec, a znak &lt; przy minimum — najwcześniejszy początek.',
    ),
    pod('Okres nie krótszy niż k dni'),
    obok([
        'Urlop musi trwać co najmniej k dni. Ile dni ma okres od l do r? r − l + 1. Warunek r − l + 1 ≥ k po przestawieniu daje:',
        wzorek('l − 1 ≤ r − k'),
        'Dla końca r wolno więc odejmować tylko P[0], P[1], …, P[r − k]. To znany już <strong>opóźniony</strong> rekord. Sumy wpuszczamy do minimum dopiero, gdy minie k dni.',
        kodBlok('petla.cpp', R`for (int r = k; r <= n; r++) {
    mini = min(mini, P[r - k]);
    naj = max(naj, P[r] - mini);
}`),
        'Tu przydaje się prawdziwa tablica P, bo sięgamy k pól wstecz.',
    ], rysunek(
        tab('a', Z, 1, zakres(1, 5, 'hl')), tab('P', PZ, 0, { 0: 'hl', 1: 'hl', 5: 'zm' }),
        opis('k = 4, r = 5. Wolno odjąć tylko P[0] albo P[1]. Najlepiej P[0] = 0: okres od 1 do 5 o sumie 6. Okres od 3 do 5 jest za krótki.'),
    )),
    pod('Najgorszy okres i zmiana znaku'),
    obok([
        'A gdyby szukać okresu o <strong>najmniejszej</strong> sumie? Wtedy odejmujemy jak najwięcej:',
        wzorek('P[r] − max(P[0], …, P[r − 1])'),
        'Wszystko się odwraca: minimum zamienia się w maksimum, a rekord szuka najmniejszej różnicy.',
        'Po co komu najgorszy okres? Załóżmy, że wolno Ci raz <strong>odwrócić znaki</strong> na wybranym kawałku. Kawałek o sumie s zamieni się w kawałek o sumie −s. Cała suma S zmieni się na <strong>S − 2 · s</strong>. Najlepiej więc wybrać s jak najmniejsze.',
    ], rysunek(
        tab('a', Z, 1, { 6: 'zm' }), opis('Suma całości: 2. Najgorszy okres to sam dzień 6: −6.'),
        tab('po', [3, -4, 5, -1, 3, 6, 2], 1, { 6: 'ok' }), opis('Po odwróceniu: 2 − 2 · (−6) = 14.'),
    )),
    pod('Gdy nie ma liczb, tylko znaki'),
    tekst(
        'Lampy świecą (1) albo nie (0). Jednym ruchem przełączasz dowolny spójny kawałek. Ile najwięcej lamp może świecić?',
        'Tu nie ma zysków ani strat, więc <strong>zrób je</strong>. Przełączenie zgaszonej lampy to zysk <strong>+1</strong>, a świecącej — strata <strong>−1</strong>. Napis 1 0 0 1 0 zamienia się w ciąg −1, +1, +1, −1, +1. Najlepszy okres ma sumę 2, więc przybędą dwie lampy.',
        'Ten pomysł, „zamień rzeczy na plus i minus jeden”, znasz z sum prefiksowych. Tam szukaliśmy dwóch jednakowych sum, tu szukamy największej różnicy.',
    ),
    kartka('Przejdź tabelkę', 'Ciąg: <b>−2, 4, −1, 3, −5, 2</b>. Wypisz P od 0 do 6. Dla każdego r podaj najmniejszą wcześniejszą sumę i różnicę. Jaka jest odpowiedź i które to dni?',
        'P = <b>0, −2, 2, 1, 4, −1, 1</b>. Najmniejsze wcześniejsze: 0, −2, −2, −2, −2, −2. Różnice: −2, 4, 3, <b>6</b>, 1, 3. Odpowiedź 6, okres od dnia 2 do dnia 4 (4 − 1 + 3).'),
    quiz('Pamiętaj o P[0].', [
        { p: 'P = 0, 4, 1, 6, 2. Jaka jest największa suma okresu?', o: '6', d: 'P[3] − P[0] = 6. Cały okres od dnia 1 do dnia 3.' },
        { p: 'Najmniejsza suma prefiksowa przed r = 9 to P[4]. Od którego dnia zaczyna się okres?', o: 'od dnia 5', d: 'l − 1 = 4, więc l = 5.' },
        { p: 'k = 4 i r = 9. Które sumy wolno odjąć?', o: 'od P[0] do P[5]', d: 'l − 1 ≤ r − k = 5.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {4, -6, 3, 2};
int s = 0, m = 0, b = -100;
for (int x : a) {
    s += x;
    b = max(b, s - m);
    m = min(m, s);
}
cout << b << " " << m;`, o: '5 -2', d: 'Sumy: 4, −2, 1, 3. Najmniejsza to −2, a 3 − (−2) = 5, czyli okres 3, 2.' },
        { p: 'Ktoś napisał <code>mini = 1000000000</code> zamiast <code>mini = 0</code>. Dla jakiego prostego ciągu wyjdzie zły wynik?', o: 'na przykład 5', d: 'Dla jednej liczby 5 program policzy 5 − 1 000 000 000. Zabrakło P[0] = 0, czyli okresu od pierwszego dnia.' },
    ]),
    cwiczenia(7),
);

// ================================================================== 08
const F = [4, -2, 3, -8, 5, -3, 6, -1];
const cz8 = czesc('najlepszy-wynik', '08', 'Rekord z wyników', 'Najlepszy wynik na prefiksie: dwa fragmenty',
    tekst(
        'Do tej pory rekordy liczyliśmy z liczb podanych w zadaniu. Teraz zrobimy krok dalej: policzymy rekord <strong>z gotowych odpowiedzi</strong>.',
        'Znasz największy zysk z całego ciągu. A jaki był największy zysk, gdyby świat skończył się w dniu i? Nazwijmy go <strong>L[i]</strong>: najlepszy wynik, jaki da się uzyskać, <strong>używając tylko miejsc od 1 do i</strong>.',
    ),
    obok([
        'Policzmy L dla cen. W dniu i są dwie możliwości:',
        '<ol><li>nic nowego się nie stało i dalej najlepszy jest wynik L[i − 1],</li><li>najlepiej sprzedać właśnie dziś: a[i] − najniższa cena wcześniej.</li></ol>',
        wzorek('L[i] = max(L[i − 1], wynik kończący się dokładnie w i)'),
        'To zwykłe maksimum prefiksowe, tylko że liczone z „wyników na dziś”. Tablica L oczywiście nigdy nie maleje.',
    ], rysunek(
        tab('a', [30, 50, 20, 60, 40, 10, 80]), tab('na dziś', [0, 20, -10, 40, 20, -10, 70]), tab('L', [0, 20, 20, 40, 40, 40, 70], 1, { 2: 'ok', 4: 'ok', 7: 'ok' }),
        opis('L[5] = 40: w dniach 1–5 najlepiej było kupić za 20 i sprzedać za 60.'),
    )),
    zapamietajto('Dwa różne pytania', '„Najlepszy fragment <strong>kończący się dokładnie w i</strong>” i „najlepszy fragment <strong>gdzieś w miejscach 1…i</strong>” to nie to samo. Pierwszy może skakać w górę i w dół. Drugi jest rekordem z pierwszego i nigdy nie maleje. Zanim napiszesz tablicę, dopisz w komentarzu, które z tych pytań ona rozumie.'),
    pod('Po co nam L? Dwa fragmenty'),
    tekst(
        'Zadanie: wybierz <strong>dwa rozłączne</strong> fragmenty o jak największej łącznej sumie. Par takich fragmentów jest około n⁴ / 24. Już dla n = 1000 to ponad 40 miliardów.',
        'Zauważ jednak: skoro fragmenty są rozłączne, to <strong>gdzieś między nimi można postawić kreskę</strong>. Pierwszy leży w całości na lewo od kreski, drugi w całości na prawo. Ustalmy kreskę po miejscu i. Lewy fragment ma być najlepszy w miejscach 1…i, a to jest L[i]. Prawy ma być najlepszy w miejscach i + 1…n. Nazwijmy to <strong>R[i + 1]</strong>.',
        wzorek('odpowiedź = największe z L[i] + R[i + 1]'),
        'Kresek jest n − 1, każda to jedno dodawanie. Z miliardów możliwości zostało n − 1.',
    ),
    rysunek(
        tab('a', F, 1, { ...zakres(1, 3, 'hl'), ...zakres(5, 7, 'zm') }), tab('L', [4, 4, 5, 5, 5, 5, 8, 8], 1, { 4: 'hl' }), tab('R', [8, 8, 8, 8, 8, 6, 6, -1], 1, { 5: 'zm' }),
        opis('Kreska po miejscu 4: L[4] + R[5] = 5 + 8 = 13. Fragmenty: 4 − 2 + 3 oraz 5 − 3 + 6.'),
    ),
    obok(kod('najlepszy_do_i.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    const long long INF = 1000000000000000LL;
    vector<long long> a(n + 2), L(n + 2, -INF);
    for (int i = 1; i <= n; i++) cin >> a[i];

    long long suma = 0, mini = 0;
    for (int i = 1; i <= n; i++) {
        suma += a[i];
        long long dzis = suma - mini;      // kończy się w i
        L[i] = max(L[i - 1], dzis);        // gdzieś w 1..i
        mini = min(mini, suma);
    }

    for (int i = 1; i <= n; i++) cout << L[i] << " ";
    cout << "\n";
    return 0;
}`, [['8\n4 -2 3 -8 5 -3 6 -1', '4 4 5 5 5 5 8 8']]), [
        'To program na najlepszy okres z części 7. Jedyna nowość: rekord zapisujemy <strong>po każdym kroku</strong> do tablicy L.',
        'Tablicę R robisz tak samo, tylko idziesz od n do 1. Wyzeruj sumę i mini, a potem R[i] = max(R[i + 1], dziś). Suma liczona od końca to suma sufiksu, ale rozumowanie jest identyczne.',
        'L[0] = −INF oznacza „w pustym kawałku nie da się wybrać fragmentu”. Jeśli zadanie pozwala na fragment pusty, wpisz tam 0.',
        'Dopisanie R i ostatniej pętli zostawiamy Tobie. Czeka w ćwiczeniu „Dwa dobre okresy”.',
    ]),
    tekst('Przesuwaj kreskę. Zielone pola to najlepszy fragment po lewej, pomarańczowe — po prawej. Gdzie suma jest największa?'),
    anim('w-ciecie', 'Kreska między dwoma fragmentami', 'data-v="4,-2,3,-8,5,-3,6,-1"', `<div class="suwak-wiersz">${suwak('kreska po', 'ci-i', 1, 7, 2, 'Kreska po miejscu i')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`, guziki(['nowe', 'Nowe liczby'], ['reset', 'Od nowa'])),
    pod('Okna o stałej długości'),
    obok([
        'Dwie ekipy filmowe. Jedna potrzebuje dokładnie A dni z rzędu, druga dokładnie B. Tu „wynikiem kończącym się w i” jest suma okna, czyli P[i] − P[i − A].',
        'Załóżmy, że ekipa A jest <strong>pierwsza</strong>. Dla każdego okna B kończącego się w r pierwsze okno musi skończyć się najpóźniej w r − B. Potrzebujemy więc rekordu sum okien A do miejsca r − B. Jedna zmienna wystarczy.',
        'A gdy pierwsza jest ekipa B? Napisz <strong>funkcję</strong> i wywołaj ją dwa razy, za drugim razem z zamienionymi długościami.',
        'Zapomnienie o drugiej kolejności to typowy błąd. Program przechodzi przykład z treści, a potem dostaje połowę punktów.',
    ], rysunek(
        tab('a', [5, 1, 1, 6, 6, 0, 4], 1, { 1: 'hl', 4: 'zm', 5: 'zm' }), opis('A = 1, B = 2. Najpierw A: 5 + (6 + 6) = 17.'),
        tab('a', [5, 1, 1, 6, 6, 0, 4], 1, { 7: 'hl', 4: 'zm', 5: 'zm' }), opis('Najpierw B: (6 + 6) + 4 = 16. Lepsza jest pierwsza kolejność.'),
    )),
    pod('Skreśl jedną liczbę'),
    tekst(
        'Szukasz fragmentu o największej sumie, ale wolno Ci wyrzucić z niego <strong>jedną</strong> liczbę. Gdy skreślasz liczbę numer i ze środka, zostają dwa kawałki, które się o nią <strong>opierają</strong>: jeden kończy się dokładnie w i − 1, drugi zaczyna się dokładnie w i + 1.',
        'Tym razem tablica L <strong>nie pasuje</strong>! L[i − 1] mogłoby wskazać fragment daleko na lewo, a wtedy między kawałkami byłaby dziura większa niż jedna liczba. Potrzebne są wyniki „dokładnie w”:',
    ),
    obok([
        '<ul><li><strong>kon[i]</strong> — największa suma fragmentu kończącego się dokładnie w i,</li><li><strong>pocz[i]</strong> — największa suma fragmentu zaczynającego się dokładnie w i.</li></ul>',
        wzorek('kon[i] = a[i] + max(0, kon[i − 1])'),
        'Przeczytaj: „muszę wziąć a[i], a to, co było wcześniej, dobieram tylko wtedy, gdy jest na plusie”. Dla pocz tak samo, od prawej.',
        'Po skreśleniu liczby i zostaje kon[i − 1] + pocz[i + 1]. Do porównania dorzuć wersję bez skreślania, czyli największe kon[i].',
    ], rysunek(
        tab('a', [2, 3, -7, 4, 1], 1, { 3: 'szare' }), tab('kon', [2, 5, -2, 4, 5], 1, { 2: 'hl' }), tab('pocz', [5, 3, -2, 5, 1], 1, { 4: 'zm' }),
        opis('Skreślamy −7: kon[2] + pocz[4] = 5 + 5 = 10. Bez skreślania najlepiej byłoby 5.'),
    )),
    kartka('Znajdź kreskę', 'Ciąg: <b>3, −5, 4, 2, −1, 6</b>. Wypisz L (najlepszy fragment w miejscach 1…i) oraz R (najlepszy fragment w miejscach i…6). Jaka jest największa suma dwóch rozłącznych, niepustych fragmentów?',
        'L = <b>3, 3, 4, 6, 6, 11</b>. R = <b>11, 11, 11, 7, 6, 6</b>. Kreski: 3 + 11 = <b>14</b>, 3 + 11 = 14, 4 + 7 = 11, 6 + 6 = 12, 6 + 6 = 12. Odpowiedź 14: fragment 3 i fragment 4, 2, −1, 6.'),
    quiz('Za każdym razem zapytaj: „dokładnie w” czy „gdzieś do”?', [
        { p: 'Najlepsze fragmenty kończące się dokładnie w i: 3, 1, 4, −2. Jak wygląda L?', o: '3 3 4 4', d: 'L to maksimum prefiksowe tych liczb.' },
        { p: 'L = 2, 5, 5, 9 oraz R = 9, 7, 7, 3 (numery od 1). Jaka jest odpowiedź dla dwóch fragmentów?', o: '12', d: 'Kreski: 2 + 7 = 9, 5 + 7 = 12, 5 + 3 = 8.' },
        { p: 'Ile jest ustawień dwóch ekip na 2 i na 3 dni, gdy dni jest dokładnie 5?', o: '2', d: 'Najpierw dwójka, potem trójka — albo odwrotnie.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, -1, 4, -6, 5};
int kon = 0, L = -100;
for (int i = 1; i <= 4; i++) {
    kon = a[i] + max(0, kon);
    L = max(L, kon);
    cout << kon << "/" << L << " ";
}`, o: '-1/-1 4/4 -2/4 5/5', d: 'kon skacze w górę i w dół, a L tylko rośnie albo stoi.' },
    ]),
    cwiczenia(8),
);

// ================================================================== 09
const cz9 = czesc('nie-tylko-rzad', '09', 'Nie tylko rząd', 'Nie tylko liczby w rzędzie',
    tekst(
        'Maksimum prefiksowe to pomysł, a nie jeden konkretny program. „Idź po kolei i pamiętaj najlepszy wynik” działa także na osi cen, dla wspólnych dzielników, dla przedziałów i na planszy. Zobaczmy cztery takie miejsca.',
    ),
    pod('Oś wartości: najtańszy hotel o ocenie co najmniej x'),
    obok([
        'Strona z hotelami. Każdy hotel ma ocenę od 1 do 10 i cenę. Tysiące osób pyta: „ile kosztuje najtańszy hotel z oceną <strong>co najmniej x</strong>?”.',
        'Hotele nie stoją w żadnym rzędzie. Ale możemy im go <strong>zrobić</strong>: numerem pola niech będzie <strong>ocena</strong>. W polu numer 7 zapisujemy najniższą cenę wśród hoteli z oceną dokładnie 7.',
        '„Ocena co najmniej x” to wszystkie pola od x do 10, czyli <strong>sufiks</strong>. Najtaniej na sufiksie to znane nam sn. Gdyby pytanie brzmiało „co najwyżej x złotych”, byłby to prefiks.',
    ], rysunek(
        tab('naj', ['∞', '∞', '∞', 120, '∞', 350, 300, 290, 500, '∞'], 1), tab('sn', [120, 120, 120, 120, 290, 290, 290, 290, 500, '∞'], 1, { 5: 'hl' }),
        opis('Ocena co najmniej 5: najtaniej 290, za hotel z oceną 8. ∞ znaczy „nie ma takiego hotelu”.'),
    )),
    obok(kod('hotele.cpp', R`
int n, q;
cin >> n >> q;
const int M = 10, INF = 2000000000;
vector<int> naj(M + 2, INF);
for (int i = 0; i < n; i++) {
    int ocena, cena;
    cin >> ocena >> cena;
    naj[ocena] = min(naj[ocena], cena);    // kilka hoteli z tą samą oceną
}
for (int x = M; x >= 1; x--) naj[x] = min(naj[x], naj[x + 1]);

while (q--) {
    int x;
    cin >> x;
    if (naj[x] == INF) cout << "BRAK\n";
    else cout << naj[x] << "\n";
}`, [['5 4\n7 300\n4 120\n9 500\n6 350\n8 290\n5\n9\n10\n1', '290\n500\nBRAK\n120']]), [
        'Tym razem nie robimy dwóch tablic. Tablica naj zmienia się w sn <strong>w miejscu</strong>. Wolno, bo pole x + 1 jest już gotowe i dokładnie takiego potrzebujemy.',
        'Pamiętaj o <code>min</code> przy wczytywaniu. Zwykłe przypisanie zostawiłoby ostatni hotel z daną oceną, a nie najtańszy.',
        'Rozmiar tablicy zależy od <strong>wartości</strong>, a nie od liczby hoteli. Dla cen do miliona to milion pól i jest dobrze. Dla cen do 10⁹ trzeba najpierw posortować i użyć wyszukiwania binarnego — to już następny temat roadmapy.',
    ]),
    tekst('Zobacz to samo w wersji „za najwyżej x złotych”. Każda kropka to rower: im wyżej, tym lepszy. Przesuwaj budżet.'),
    anim('w-os-cen', 'Najlepszy rower za najwyżej x', 'data-v="2-3,4-6,5-4,8-9,9-7,11-10" data-n="12"', `<div class="suwak-wiersz">${suwak('budżet x', 'oc-x', 1, 12, 6, 'Budżet klienta')}</div><div class="kr-rys"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>`),
    pod('Dwie rzeczy z jednego budżetu'),
    tekst(
        'Masz x złotych i chcesz kupić jedną książkę oraz jeden kubek. Gdy ustalisz książkę za c złotych, na kubek zostaje <strong>x − c</strong>. Najlepszy kubek za najwyżej tyle to jeden odczyt z rekordu na osi cen. Sprawdzasz więc każdą książkę raz i nie musisz łączyć jej ze wszystkimi kubkami.',
        'Widzisz schemat? <strong>Ustal jedną rzecz, a drugą odczytaj z rekordu.</strong> To dokładnie „ustal dzień sprzedaży”, tylko na innej osi.',
    ),
    pod('Bez jednej liczby: NWD'),
    obok([
        'Przypomnij sobie wzór z części 4: „bez a[i]” to lewa strona do i − 1 połączona z prawą od i + 1. Dla maksimum łączyliśmy je przez max. A gdyby łączyć przez <strong>NWD</strong>, największy wspólny dzielnik?',
        'Działa tak samo:',
        wzorek('NWD(L[i − 1], R[i + 1])'),
        'L[i] to wspólny dzielnik liczb od 1 do i, a R[i] — od i do końca. Pusta strona to <strong>0</strong>, bo NWD(0, x) = x. Zero jest tu wartownikiem, tak jak −∞ dla maksimum.',
        'W C++ jest gotowa funkcja <code>__gcd(a, b)</code>.',
    ], rysunek(
        tab('a', [12, 18, 7, 24], 1, { 3: 'szare' }), tab('L', [12, 6, 1, 1], 1, { 2: 'hl' }), tab('R', [1, 1, 1, 24], 1, { 4: 'zm' }),
        opis('Bez siódemki: NWD(6, 24) = 6.'),
    )),
    obok(kod('nwd_bez_i.cpp', R`
int n;
cin >> n;
vector<int> a(n + 2), L(n + 2, 0), Pr(n + 2, 0);
for (int i = 1; i <= n; i++) cin >> a[i];
for (int i = 1; i <= n; i++) L[i] = __gcd(L[i - 1], a[i]);
for (int i = n; i >= 1; i--) Pr[i] = __gcd(Pr[i + 1], a[i]);
for (int i = 1; i <= n; i++) {
    cout << __gcd(L[i - 1], Pr[i + 1]) << " ";
}
cout << "\n";`, [['4\n12 18 7 24', '1 1 6 1']]), [
        'Tylko jedna liczba psuła wspólny dzielnik. Bez niej wynik skacze z 1 na 6.',
        'NWD, podobnie jak maksimum, <strong>nie da się cofnąć</strong>. Z NWD całości i liczby a[i] nie odtworzysz NWD reszty. Dlatego dwie tablice są naprawdę potrzebne.',
    ]),
    tabela(['działanie', 'czy da się cofnąć?', 'pusta strona', 'bez jednej liczby'], [
        ['suma', '<span class="ok-t">tak, odejmowaniem</span>', '0', 'całość − a[i], jedna zmienna wystarczy'],
        ['maksimum', '<span class="zle-t">nie</span>', '−∞', 'max(pm[i − 1], sm[i + 1])'],
        ['minimum', '<span class="zle-t">nie</span>', '∞', 'min(pn[i − 1], sn[i + 1])'],
        ['NWD', '<span class="zle-t">nie</span>', '0', 'NWD(L[i − 1], R[i + 1])'],
        ['iloczyn modulo', '<span class="zle-t">nie, gdy trafi się zero</span>', '1', 'L[i − 1] · R[i + 1] modulo'],
    ], 'luzna'),
    pod('Wspólna część przedziałów'),
    obok([
        'Ania ma wolne od dnia 1 do 8, Bartek od 3 do 9, Celina od 7 do 12, a Darek od 2 do 6. Kiedy wszyscy mają wolne?',
        'Wspólny czas zaczyna się, gdy przyjdzie <strong>ostatni</strong>, czyli w największym l. Kończy się, gdy wyjdzie <strong>pierwszy</strong>, czyli w najmniejszym r. Tu największe l to 7, a najmniejsze r to 6. Koniec jest przed początkiem, więc wspólnego dnia nie ma.',
        'A gdyby jedna osoba zrezygnowała? Potrzebujemy największego l i najmniejszego r <strong>bez jednej osoby</strong>. To dwa razy ten sam, znany wzór.',
    ], rysunek(
        tab('l', [1, 3, 7, 2], 1, { 3: 'szare' }), tab('r', [8, 9, 12, 6], 1, { 3: 'szare' }),
        opis('Bez Celiny: największe l = 3, najmniejsze r = 6. Wspólne są dni 3, 4, 5, 6, czyli 6 − 3 + 1 = 4 dni.'),
    )),
    pod('Plansza: rekord w rogu'),
    obok([
        'Na planszy „prefiks” to prostokąt od lewego górnego rogu do pola (i, j). Niech pm[i][j] będzie największą liczbą w tym prostokącie. Składa się on z trzech części:',
        '<ul><li>prostokąt kończący się <strong>wiersz wyżej</strong>: pm[i − 1][j],</li><li>prostokąt kończący się <strong>kolumnę wcześniej</strong>: pm[i][j − 1],</li><li>samo pole a[i][j].</li></ul>',
        'Dwa pierwsze nachodzą na siebie. Przy sumach trzeba by to poprawić. Przy maksimum <strong>nic nie szkodzi</strong>, że ktoś startuje w konkursie dwa razy — rekord będzie ten sam.',
    ], kod('plansza.cpp', R`
int w, k;
cin >> w >> k;
vector<vector<int>> pm(w + 1, vector<int>(k + 1, 0));
for (int i = 1; i <= w; i++) {
    for (int j = 1; j <= k; j++) {
        int a;
        cin >> a;
        pm[i][j] = max(max(pm[i - 1][j], pm[i][j - 1]), a);
        cout << pm[i][j] << " ";
    }
    cout << "\n";
}`, [['3 4\n1 5 2 3\n4 2 8 1\n6 3 1 9', '1 5 5 5\n4 5 8 8\n6 6 8 9']])),
    tekst('Kliknij dowolne pole planszy po lewej. Zaznaczy się prostokąt od rogu, a obok zobaczysz, z czego powstaje jego rekord.'),
    anim('w-rog', 'Największa liczba od rogu do pola', 'data-v="1,5,2,3,4/4,2,8,1,3/6,3,1,9,2/2,7,5,4,6"', '<div class="rg-plansze"></div><div class="anim-stan" aria-live="polite"></div>', guziki(['nowe', 'Nowe liczby'])),
    kartka('Bez jednej osoby', 'Cztery osoby mają wolne w dniach: <b>[2, 9], [4, 7], [1, 5], [8, 12]</b>. Kto powinien zostać w domu, żeby pozostali mieli najwięcej wspólnych dni?',
        'Bez osoby 1: największe l = 8, najmniejsze r = 5, nic. Bez 2: l = 8, r = 5, nic. Bez 3: l = 8, r = 7, nic. Bez <b>osoby 4</b>: l = 4, r = 5, czyli <b>2 dni</b> (4 i 5).'),
    quiz('Ostatni quiz przed bazą zadań.', [
        { p: 'Ile wynosi NWD(0, 15)?', o: '15', d: 'Zero dzieli się przez wszystko, więc nie przeszkadza. Dlatego jest dobrym wartownikiem.' },
        { p: 'Przedziały [2, 9], [5, 12], [1, 7]. Ile jest wspólnych dni?', o: '3', d: 'Największe l = 5, najmniejsze r = 7. Dni 5, 6 i 7.' },
        { p: 'pm[i − 1][j] = 8, pm[i][j − 1] = 5, a[i][j] = 6. Ile wynosi pm[i][j]?', o: '8', d: 'Największa z trzech liczb. Niczego nie odejmujemy.' },
        { p: 'Pytania brzmią „największa waga paczki o numerze co najmniej x”. Prefiks czy sufiks?', o: 'sufiks', d: '„Co najmniej x” to pola od x do końca.' },
        { p: 'Co wypisze program?', k: R`vector<int> naj(6, 0);
vector<pair<int,int>> p = {{4, 7}, {2, 5}, {4, 3}};
for (auto [c, w] : p) naj[c] = max(naj[c], w);
for (int x = 1; x <= 5; x++) {
    naj[x] = max(naj[x], naj[x - 1]);
    cout << naj[x] << " ";
}`, o: '0 5 5 7 7', d: 'Za 1 zł nie ma nic. Od 2 zł jest rzecz o jakości 5, od 4 zł o jakości 7. Druga rzecz za 4 zł jest gorsza i przegrywa w max.' },
    ]),
    cwiczenia(9),
);

// ================================================================== 10
const baza = czesc('baza', '10', 'Baza zadań', 'Baza zadań: od rozgrzewki do finału',
    tekst(
        'Masz już wszystkie klocki: rekord z lewej i z prawej, wartownicy, dwie strony naraz, najlepsza para, rozbijanie wzoru, minimum na sumach, rekord z wyników i oś wartości. Teraz 30 zadań, które mieszają je na różne sposoby — także z tym, co znasz z wcześniejszych lekcji. Idą od najłatwiejszego do najtrudniejszego.',
        'Rób je po kolei. Jeśli utkniesz na dłużej niż 30 minut, zajrzyj do wskazówki w sprawdzarce, a zadanie zapisz sobie i <strong>wróć do niego za kilka dni</strong> bez podglądania. Zadań trudnych nie musisz zrobić od razu — to już poziom olimpiady.',
    ),
    pod('Ściąga: wszystkie schematy w jednym miejscu'),
    sciaga([
        ['Rekord do tej pory', 'pm[0] = -INF;   // albo 0\nfor (int i = 1; i <= n; i++)\n    pm[i] = max(pm[i-1], a[i]);', 'Minimum: <code>min</code> i <code>INF</code>. Jeśli wypisujesz od razu, wystarczy zmienna.'],
        ['Rekord od końca', 'sm[n+1] = -INF;\nfor (int i = n; i >= 1; i--)\n    sm[i] = max(sm[i+1], a[i]);', 'Pętla od n, tablica o rozmiarze <strong>n + 2</strong>.'],
        ['Bez jednej liczby', 'max(pm[i-1], sm[i+1])\nmin(pn[i-1], sn[i+1])\n__gcd(L[i-1], R[i+1])', 'Sama liczba i wypada, stąd i − 1 oraz i + 1.'],
        ['Kreska po i', 'if (pm[i] < sn[i+1]) ...\n// koszt podziału:\n(pm[i]-pn[i]) + (sm[i+1]-sn[i+1])', 'Nic nie wypada: i oraz i + 1. Kresek jest n − 1.'],
        ['Najlepsza para i < j', 'naj  = max(naj, a[j] - mini);\nmini = min(mini, a[j]);', '<strong>Najpierw pytaj, potem dopisz.</strong> Odstęp k: dopisuj <code>a[j - k]</code> przed pytaniem.'],
        ['Rozbij wzór', '// a[i] + a[j] + j - i\n// = (a[i] - i) + (a[j] + j)\nnaj  = max(naj, lewa + a[j] + j);\nlewa = max(lewa, a[j] - j);', 'Bezwzględna: policz dwie wersje i weź większą.'],
        ['Największa suma fragmentu', 'suma += a[r];\nnaj  = max(naj, suma - mini);\nmini = min(mini, suma);', 'mini startuje od <strong>0</strong>, bo P[0] = 0. Fragment zaczyna się w gdzie + 1.'],
        ['Dwa fragmenty', 'L[i] = max(L[i-1], konczy_sie_w_i);\nR[i] = max(R[i+1], zaczyna_sie_w_i);\nnaj  = max(naj, L[i] + R[i+1]);', 'L i R to rekordy z gotowych wyników.'],
        ['Oś wartości', 'naj[c] = max(naj[c], w);\n// za najwyżej x:\nnaj[x] = max(naj[x], naj[x-1]);', 'Rozmiar tablicy zależy od największej <strong>wartości</strong>.'],
    ]),
    ramka('Jak rozpoznać, że pomoże rekord prefiksowy?', '1) W treści jest „<strong>do tej pory</strong>”, „przed nim”, „od tego dnia do końca”. 2) Szukasz <strong>najlepszej pary</strong>, w której jedna rzecz musi być przed drugą. 3) Zadanie mówi „usuń jeden element” albo „podziel ciąg na dwie części”. 4) Szukasz fragmentu o największej sumie, a liczby bywają ujemne. 5) Twoje pierwsze rozwiązanie ma dwie pętle, a wewnętrzna <strong>szuka największej lub najmniejszej liczby</strong> spośród wcześniejszych. Wtedy tę wewnętrzną pętlę zastępuje jedna zmienna.'),
    `<div class="baza-gora reveal">
<span class="baza-licznik" data-baza-postep>0 zaliczonych</span>
<a class="baza-link" href="${APP}?temat=algorytmy-na-finaliste-oij/minima-i-maksima-prefiksowe/baza-zadan-podsumowanie-tematu" target="_blank" rel="noopener">Otwórz całą bazę w sprawdzarce →</a>
</div>`,
    '<!-- baza -->\n<!-- /baza -->',
);

// ================================================================== 11
const olimp = [
    ['Park', 'OIG V, etap I', 'vFeShEOnczXpanZEaYQpDnus'],
    ['Apteka', 'OIG VI, etap I', 'mZDGm1hDFvHQwi1VEXmkuIZs'],
    ['Redakcja', 'OIG XI, etap II, zawody próbne', 'uIyU0DBwEdBOI2YO4tKPtZ1V'],
    ['Kupiec', 'OIG IV, etap II', 'Geba-YXAmWHFnOUgimkYmoUT'],
    ['Tapczany', 'OIG VII, zawody drużynowe, etap II', 'Ip3IOhMhcNpRaPm6JqPsFE9D'],
    ['Szachy', 'OIG VII, zawody drużynowe, etap I', 'PYMT7rpMe58smb7RCkg1xH5X'],
    ['Podróżnik', 'OIG VI, etap I', 'Qb7DsMW4HAe7BkbT4DGed5HM'],
    ['Księgowy', 'OIG XI, etap I', '2crG-_mquBH3-t56F8OpCNlg'],
    ['Spóźnienia', 'OIJ XX, etap II', 'hte3joovUj2RnfMJEBU_PhIR'],
    ['Leśne zwierzęta', 'MOI XII, etap III', 'R-vfYfy9KfYrxIsJ0SHp-oOS'],
    ['Kieszonkowe', 'OIG VIII, etap I — dla odważnych', 'PJA7VC3zOTwh1qPU43Wu9O4v'],
    ['Naklejki', 'OIG VIII, zawody drużynowe, etap III — dla odważnych', 'osJUjzKhscSonquULO2-dBjk'],
];
const olimpiada = czesc('olimpiada', '11', 'Prawdziwe zadania', 'Prawdziwe zadania z olimpiad',
    tekst(
        'Te zadania naprawdę pojawiły się na zawodach. W każdym przydaje się minimum albo maksimum prefiksowe, czasem tylko jako mały kawałek rozwiązania. Nikt Ci tego w treści nie powie — trzeba to zobaczyć samemu. Treści i sprawdzarka są na Szkopule, do wysyłania potrzebne jest tam darmowe konto.',
        'Najpierw zrób średnie zadania z bazy powyżej. Dwa ostatnie wymagają więcej niż jednego pomysłu, więc zostaw je na koniec.',
    ),
    `<div class="cw-lista reveal">
${olimp.map(([n, o, id], i) => `<a class="cw-karta" href="${SZKOPUL(id)}" target="_blank" rel="noopener"><span class="cw-nr">${i + 1}</span><span class="cw-tresc"><span class="cw-gora"><span class="cw-tytul">${n}</span></span><span class="cw-opis">${o}</span></span><span class="cw-strzalka">Szkopuł <span aria-hidden="true">→</span></span></a>`).join('\n')}
</div>`,
);

// ================================================================== 12
const rady = `<section class="tips-section" id="porady">
<span class="section-label reveal">12 — Częste błędy</span>
<h2 class="reveal">Częste błędy i dobre praktyki</h2>
${porady([
    ['0️⃣', 'Rekord od zera', 'Minimum zaczęte od 0 prawie zawsze wychodzi 0. Maksimum też się psuje, gdy liczby są ujemne. Zacznij od pierwszej liczby albo od ±INF.'],
    ['🔁', 'Najpierw pytaj, potem dopisz', 'Gdy i ma być przed j, dzisiejsza liczba nie może trafić do rekordu przed pytaniem.'],
    ['↔️', 'i − 1, i czy i + 1?', '„Bez i”: pm[i − 1] oraz sm[i + 1]. „Kreska po i”: pm[i] oraz sm[i + 1]. „Woda nad i”: pm[i] oraz sm[i].'],
    ['⬅️', 'Sufiks liczymy od końca', 'Skoro czytasz pole i + 1, pętla musi iść od n do 1, a tablica mieć n + 2 pola.'],
    ['⚖️', 'Ostry czy nieostry znak', '<code>&lt;</code> zostawia pierwszy rekord, <code>&lt;=</code> ostatni. Szukaj w treści słowa „najwcześniejszy”.'],
    ['✂️', 'Nie odejmuj maksimów', 'max(l…r) nie da się dostać z pm[r] i pm[l − 1]. Z sumami można, z rekordami nie.'],
    ['🧮', 'Sprawdź rozbity wzór', 'Podstaw jedną parę do starego i do nowego wzoru. Minus przed nawiasem lubi gubić znak.'],
    ['💥', 'long long i INF', 'Do wartownika czasem coś dodajesz. INF ma być większy od danych, ale INF + a[i] musi się jeszcze mieścić.'],
    ['🧪', 'Porównaj z dwiema pętlami', 'Napisz obok wolny program sprawdzający wszystkie pary i porównaj wyniki dla małych danych, także ujemnych i z powtórkami.'],
])}
</section>

<div class="cta-banner reveal">
<span class="section-label" style="display:block;text-align:center;margin-bottom:12px;">Idź dalej</span>
<h2>Co dalej?</h2>
<p>Sumy prefiksowe, tablice różnicowe i rekordy prefiksowe to zestaw, który razem rozwiązuje ogromną część zadań z pierwszych etapów. Następne na roadmapie jest wyszukiwanie binarne, które świetnie dogaduje się z rekordami, bo tablica pm nigdy nie maleje. Ta lekcja jeszcze powstaje, a do tego czasu: baza zadań i prawdziwe zadania z olimpiad.</p>
<div class="hero-actions">
<a class="btn-primary" href="${ROADMAPA}">Wróć do roadmapy →</a>
<a class="btn-ghost" href="${PREFIKSOWE}">Sumy prefiksowe</a>
<a class="btn-ghost" href="${ROZNICOWE}">Tablice różnicowe</a>
</div>
</div>`;

return {
    plik: 'minima-maksima-prefiksowe',
    prefiks: 'pm-',
    tytul: 'Minima i maksima prefiksowe — idź i pamiętaj rekord',
    opis: 'Minima i maksima prefiksowe od zera, wolno i na przykładach: rekord do tej pory, sufiksy, dwie strony naraz, najlepsza para, rozbijanie wzoru i fragment o największej sumie. 75 zadań ze sprawdzarką C++ — temat 3 roadmapy na finalistę OIJ.',
    znaczek: 'Roadmapa na finalistę OIJ · Temat 03',
    h1: '<span>Minima i maksima prefiksowe</span> — idź i pamiętaj rekord',
    wstep: 'Kiedy najlepiej było kupić, a kiedy sprzedać? Który okres był najlepszy? Ile wody zostanie między murami? Zwykłe rozwiązanie sprawdza wszystkie pary i nie zdąży. Wystarczy jednak iść po kolei i <strong>pamiętać najlepszy wynik do tej pory</strong>. W tej lekcji zaczniesz od rekordu w skoku w dal i małymi krokami dojdziesz do zadań z olimpiad, a po każdej części od razu poćwiczysz w sprawdzarce.',
    roadmapa: ROADMAPA,
    stopka: 'Minima i maksima prefiksowe',
    czesci: [T.wstep, T.cz1, T.cz2, T.cz3, T.cz4, cz5, cz6, cz7, cz8, cz9, baza, olimpiada, rady],
};
};
