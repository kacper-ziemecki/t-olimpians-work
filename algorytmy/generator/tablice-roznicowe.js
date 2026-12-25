// Treść tematu 02 roadmapy na finalistę OIJ: „Tablice różnicowe”. Budowanie strony: node algorytmy/generator/buduj.js tablice-roznicowe
const S = require('./strona');
const { tekst, pod, uwaga, zapamietajto, ramka, wzorek, kod, obok, tab, zakres, opis, rysunek, tabela, quiz, kartka, cwiczenia, czesc, karty } = S;
const R = String.raw;
const ROADMAPA = '/net.html#rm-pref';
const APP = '../zadania-tematowe-app/zadania.html';
const PREFIKSOWE = 'sumy-prefiksowe.html';
const SZKOPUL = (id) => `https://szkopul.edu.pl/problemset/problem/${id}/site/`;

const anim = (klasa, tytul, dane, srodek, przyciski = '') => `<div class="anim ${klasa} reveal" ${dane}>
<div class="anim-gora"><span class="anim-tytul">${tytul}</span>${przyciski ? `<div class="anim-przyciski">${przyciski}</div>` : ''}</div>
${srodek}
</div>`;
const guziki = (...l) => l.map(([a, t]) => `<button type="button" data-a="${a}">${t}</button>`).join('');
const suwak = (nazwa, klasa, min, max, wart, opisA) => `<label>${nazwa} = <b class="${klasa}-w">${wart}</b><input type="range" class="${klasa}" min="${min}" max="${max}" value="${wart}" aria-label="${opisA}"></label>`;

// ================================================================== 00
const wstep = czesc('jak-sie-uczyc', '00', 'Zanim zaczniesz', 'Co już umiesz i czego się nauczysz',
    tekst(
        'To drugi temat <a href="' + ROADMAPA + '">roadmapy na finalistę OIJ</a>. W pierwszym, o <a href="' + PREFIKSOWE + '">sumach prefiksowych</a>, ciąg stał w miejscu, a Ty odpowiadałeś na mnóstwo pytań. Teraz odwracamy sytuację: pytanie jest jedno, na samym końcu, za to <strong>ciąg cały czas się zmienia</strong>. I to nie po jednej liczbie, tylko całymi kawałkami.',
        'Zakładamy, że przerobiłeś <a href="../materialy.html">lekcje C++ od podstaw</a> oraz lekcję <a href="' + PREFIKSOWE + '">Sumy prefiksowe</a>. Najbardziej przydadzą się: <a href="../c++_logika/vector.html">Vector</a>, <a href="../c++_logika/zlozonosc-czasowa.html">Złożoność czasowa</a>, a w części 7 także <a href="../c++_logika/mapy.html">Mapy</a>. Samych tablic różnicowych <strong>nie musisz znać wcale</strong> — zaczynamy od zera i idziemy powoli.',
        'Cały temat stoi na jednym pomyśle: <strong>zamiast pamiętać liczby, pamiętaj, o ile różnią się od sąsiadów</strong>. Brzmi dziwnie i na razie nie widać, po co to komu. Już w drugiej części zobaczysz, że dzięki temu zmiana miliona liczb naraz to dokładnie <strong>dwa zapisy</strong>.',
    ),
    karty([
        ['CZĘŚĆ 01–02', 'Różnice i dwa zapisy', 'Czym jest różnica sąsiadów, jak wrócić z różnic do liczb i dlaczego zmiana całego kawałka rusza tylko dwa pola.'],
        ['CZĘŚĆ 03–04', 'Cały program', 'Tysiące operacji, a potem jedno odtworzenie. Do tego pułapki, przez które programy dostają „zły wynik”.'],
        ['CZĘŚĆ 05–07', 'Ile naraz?', 'Zliczanie, ilu jest gości, statków i dyżurów w każdej chwili. Pytania po zmianach i osie długie na miliard.'],
        ['CZĘŚĆ 08–09', 'Sztuczki olimpijskie', 'Najmniejsza liczba ruchów odczytana z różnic oraz schodki, czyli różnice różnic.'],
    ]),
    uwaga('Jak się uczyć z tej lekcji', 'Każdą część czytaj z kartką. Gdy widzisz tablicę, <strong>policz ją sam</strong>, zanim spojrzysz na wynik. Programy przepisuj, nie kopiuj — palce też się uczą. Po każdej części czeka pięć ćwiczeń: otwierają się w sprawdzarce, wklejasz tam cały program i klikasz <strong>Wyślij</strong>. Dopiero gdy zrobisz co najmniej trzy z pięciu, idź dalej.'),
    pod('Mapa lekcji'),
    `<div class="spis reveal">
<!-- spis -->
<!-- /spis -->
<a class="spis-pozycja" href="#olimpiada"><span class="spis-nr">OIJ</span><span class="spis-nazwa">Prawdziwe zadania z olimpiad</span><span class="spis-liczba">7 zadań</span></a>
<a class="spis-pozycja" href="#porady"><span class="spis-nr">!</span><span class="spis-nazwa">Częste błędy i dobre praktyki</span><span class="spis-liczba">ściąga</span></a>
</div>`,
);

// ================================================================== 01
const cz1 = czesc('roznice', '01', 'Różnice', 'Co to jest różnica? O ile się zmieniło?',
    tekst(
        'Pamiętasz skarbonkę z poprzedniej lekcji? Ktoś codziennie wrzucał monety, a my liczyliśmy, ile jest ich razem. Tym razem zeszyt wygląda inaczej. Nikt nie zapisał, ile wrzucał. Zapisano tylko, <strong>ile monet było w skarbonce każdego wieczoru</strong>:',
    ),
    rysunek(tab('a', [3, 4, 8, 9, 14]), opis('Po pierwszym dniu 3 monety, po drugim 4, po trzecim 8, po czwartym 9, po piątym 14.')),
    tekst(
        'Ile monet wrzucono trzeciego dnia? Drugiego wieczoru były 4, trzeciego już 8. Przybyło więc 8 − 4 = <strong>4</strong>. A czwartego dnia? 9 − 8 = <strong>1</strong>.',
        'Za każdym razem robisz to samo: bierzesz dzisiejszą liczbę i odejmujesz wczorajszą. Wynik mówi, <strong>o ile się zmieniło</strong>. Taką liczbę nazywamy <strong>różnicą</strong>.',
        'A pierwszy dzień? Wcześniej skarbonka była pusta, czyli „wczoraj” było 0. Różnica to 3 − 0 = 3.',
    ),
    pod('Tablica różnic D'),
    obok([
        'Różnice wszystkich dni zbieramy w drugiej tablicy. Będziemy ją nazywać <strong>D</strong> (od angielskiego <em>difference</em>, różnica):',
        wzorek('D[i] = a[i] − a[i − 1]'),
        'Przeczytaj to tak: „D[i] mówi, o ile liczba numer i jest <strong>większa od swojej lewej sąsiadki</strong>”.',
        'Pierwsza liczba nie ma sąsiadki z lewej. Umawiamy się, że stoi tam zero: <strong>a[0] = 0</strong>. Dlatego D[1] = a[1] − 0 = a[1]. Pierwsza różnica to po prostu pierwsza liczba.',
    ], rysunek(
        tab('a', [3, 4, 8, 9, 14], 1, { 2: 'zm', 3: 'hl' }), tab('D', [3, 1, 4, 1, 5], 1, { 3: 'ok' }),
        opis('D[3] = a[3] − a[2] = 8 − 4 = 4. Zielone minus pomarańczowe.'),
    )),
    tekst('Nie zawsze przybywa. Oto punkty Leny w grze po kolejnych rundach. W czwartej rundzie wpadła w pułapkę:'),
    obok(rysunek(
        tab('a', [5, 8, 8, 2, 6]), tab('D', [5, 3, 0, -6, 4], 1, { 2: 'ok', 3: 'hl', 4: 'zm', 5: 'ok' }),
        opis('8 − 5 = 3, potem 8 − 8 = 0, potem 2 − 8 = −6 i na koniec 6 − 2 = 4.'),
    ), [
        'Znak różnicy opowiada, co się stało:',
        '<ul><li><strong>dodatnia</strong> — liczba urosła,</li><li><strong>ujemna</strong> — liczba zmalała,</li><li><strong>zero</strong> — nic się nie zmieniło, jest tak samo jak przed chwilą.</li></ul>',
        'Uważaj na kolejność odejmowania. Zawsze <strong>nowa minus stara</strong>, czyli a[i] − a[i − 1]. Gdy odejmiesz na odwrót, każdy wzrost zamieni się w spadek.',
    ]),
    pod('Program'),
    obok(kod('roznice.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1, 0), D(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    for (int i = 1; i <= n; i++) {
        D[i] = a[i] - a[i - 1];
    }

    for (int i = 1; i <= n; i++) cout << D[i] << " ";
    cout << "\n";
    return 0;
}`, [['5\n5 8 8 2 6', '5 3 0 -6 4']]), [
        'Numerujemy od 1, tak samo jak przy sumach prefiksowych. Vector ma rozmiar n + 1, więc istnieje pole a[0], a dzięki <code>a(n + 1, 0)</code> jest w nim zero.',
        'To zero jest ważne: dla i = 1 program liczy a[1] − a[0] = 5 − 0 = 5. Nie potrzebujesz żadnego ifa na pierwszą liczbę.',
        'Jedno odejmowanie na pole, więc cała tablica D powstaje w O(n).',
    ]),
    pod('Różnice widzą tylko zmiany'),
    obok([
        'Popatrz na taki ciąg. Długo jest po 4, potem nagle po 9, a na końcu po 7.',
        'W tablicy D prawie wszędzie stoją <strong>zera</strong>. Wewnątrz równego kawałka każda liczba jest taka sama jak jej sąsiadka, więc nie ma czego notować. Coś widać tylko w trzech miejscach: na początku, tam gdzie 4 zmienia się w 9, i tam gdzie 9 zmienia się w 7.',
        'Zapamiętaj ten obrazek! <strong>Tablica różnic notuje wyłącznie miejsca, w których coś się zmienia.</strong> W następnej części właśnie to da nam całą szybkość.',
    ], rysunek(
        tab('a', [4, 4, 4, 9, 9, 9, 9, 7]), tab('D', [4, 0, 0, 5, 0, 0, 0, -2], 1, { 1: 'ok', 4: 'ok', 8: 'zm' }),
        opis('Osiem liczb, a tylko trzy niezerowe różnice.'),
    )),
    pod('Droga powrotna: z różnic do liczb'),
    tekst(
        'Teraz ktoś zgubił tablicę a, ale została tablica D = 5, 3, 0, −6, 4. Czy da się odzyskać liczby?',
        'Tak, i to łatwo. Zaczynasz od zera i idziesz w prawo, za każdym razem robiąc tyle, ile mówi różnica:',
        '<ul><li>a[1] = 0 + 5 = <strong>5</strong></li><li>a[2] = 5 + 3 = <strong>8</strong></li><li>a[3] = 8 + 0 = <strong>8</strong></li><li>a[4] = 8 − 6 = <strong>2</strong></li><li>a[5] = 2 + 4 = <strong>6</strong></li></ul>',
        'Przyjrzyj się. Dodajemy liczby z D po kolei i zapisujemy sumę po każdym dodaniu. Przecież to… <strong>sumy prefiksowe</strong> tablicy D!',
        wzorek('a[i] = D[1] + D[2] + … + D[i]'),
    ),
    zapamietajto('Dwa działania, które się cofają', 'Różnice i sumy prefiksowe to para, jak zawiązywanie i rozwiązywanie butów. Policz różnice, a potem sumy prefiksowe — wrócisz do tego samego ciągu. Policz sumy prefiksowe, a potem różnice — też wrócisz.'),
    obok(kod('powrot.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    int suma = 0;                  // a[0] = 0
    for (int i = 1; i <= n; i++) {
        int d;
        cin >> d;                  // kolejna różnica
        suma += d;
        cout << suma << " ";       // to jest a[i]
    }
    cout << "\n";
    return 0;
}`, [['5\n5 3 0 -6 4', '5 8 8 2 6']]), [
        'Znasz ten program: to skarbonka z poprzedniej lekcji. Wystarcza <strong>jedna zmienna</strong>.',
        'Dlaczego to działa zawsze? Dodajmy trzy pierwsze różnice:',
        '(a[1] − 0) + (a[2] − a[1]) + (a[3] − a[2])',
        'Liczba a[1] pojawia się raz z plusem i raz z minusem, więc znika. Tak samo a[2]. Zostaje samo a[3]. Po prostu: jeśli najpierw wejdziesz 5 schodów w górę, potem 3 w górę, a potem 6 w dół, to stoisz na schodku 5 + 3 − 6 = 2.',
    ]),
    pod('Pobaw się: jedna liczba, dwie różnice'),
    tekst('Zmieniaj wysokości słupków przyciskami + i −. Obserwuj tablicę D i policz, <strong>ile pól</strong> zmienia się po jednym kliknięciu. Które to pola? Dlaczego?'),
    anim('w-roznice', 'Słupki i ich różnice', 'data-v="3,3,5,5,2,4"', '<div class="sl-rys"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>', guziki(['nowe', 'Nowe liczby'], ['reset', 'Od nowa'])),
    tekst(
        'Po zmianie a[i] zmieniają się zawsze najwyżej dwie różnice: <strong>D[i]</strong>, bo i urosło względem lewej sąsiadki, oraz <strong>D[i + 1]</strong>, bo prawa sąsiadka porównuje się właśnie z a[i]. Gdy a[i] rośnie o 1, to D[i] rośnie o 1, a D[i + 1] maleje o 1. Zostaw to sobie w głowie na następną część.',
    ),
    pod('Przykład: czy da się wrócić z wycieczki?'),
    obok([
        'Turysta zapisał tylko zmiany wysokości na kolejnych odcinkach: +120, −40, 0, +60, −140. Czy na końcu stoi na tej samej wysokości, na której zaczął?',
        'Nie musisz znać wysokości startu! Zmiana całkowita to suma wszystkich różnic: 120 − 40 + 0 + 60 − 140 = <strong>0</strong>. Wrócił na swoją wysokość.',
        'Ogólnie: suma różnic od miejsca l + 1 do r to dokładnie a[r] − a[l]. Wszystko po drodze się skraca.',
    ], kod('wycieczka.cpp', R`
int n, razem = 0;
cin >> n;
for (int i = 0; i < n; i++) {
    int zmiana;
    cin >> zmiana;
    razem += zmiana;
}
if (razem == 0) cout << "TAK\n";
else cout << "NIE, inna o " << razem << "\n";`, [['5\n120 -40 0 60 -140', 'TAK'], ['3\n50 10 -20', 'NIE, inna o 40']])),
    uwaga('Nie nadpisuj a, idąc od lewej', 'Kusi, żeby zapisać różnice w tej samej tablicy: <code>for (i = 1; i &lt;= n; i++) a[i] = a[i] - a[i - 1];</code>. To błąd! Gdy liczysz a[3], pole a[2] jest już różnicą, a nie starą liczbą. Albo użyj drugiej tablicy D, albo idź <strong>od prawej do lewej</strong>: <code>for (i = n; i &gt;= 1; i--)</code>. Wtedy lewa sąsiadka jest jeszcze nietknięta.'),
    kartka('Tam i z powrotem', 'Policz różnice ciągu <b>7, 7, 4, 10, 0, 1</b>. Potem zasłoń ciąg i odtwórz go z samych różnic.',
        'Różnice: <b>7, 0, −3, 6, −10, 1</b>. Powrót: 7, 7 + 0 = 7, 7 − 3 = 4, 4 + 6 = 10, 10 − 10 = 0, 0 + 1 = 1. Zgadza się.'),
    quiz('Najpierw policz w głowie albo na kartce, dopiero potem kliknij „Pokaż odpowiedź”.', [
        { p: 'Ciąg to 6, 6, 6, 6. Jak wygląda tablica D?', o: '6 0 0 0', d: 'Pierwsza różnica to 6 − 0 = 6. Potem nic się nie zmienia, więc same zera.' },
        { p: 'D[4] = −3, a a[3] = 10. Ile wynosi a[4]?', o: '7', d: 'a[4] = a[3] + D[4] = 10 − 3 = 7.' },
        { p: 'Wszystkie różnice od D[2] do D[n] są dodatnie. Co wiesz o ciągu?', o: 'rośnie', d: 'Każda liczba jest większa od poprzedniej. Tak sprawdza się, czy ciąg jest ściśle rosnący.' },
        { p: 'Co wypisze program?', k: R`vector<int> D = {0, 2, 2, -1, 5};
int s = 0;
for (int i = 1; i <= 4; i++) {
    s += D[i];
    cout << s << " ";
}`, o: '2 4 3 8', d: 'Sumy prefiksowe: 2, potem 2 + 2 = 4, 4 − 1 = 3 i 3 + 5 = 8.' },
        { p: 'Co wypisze program? Uwaga, idzie od lewej w tej samej tablicy!', k: R`vector<int> a = {0, 1, 3, 6};
for (int i = 1; i <= 3; i++) a[i] = a[i] - a[i - 1];
cout << a[1] << " " << a[2] << " " << a[3];`, o: '1 2 4', d: 'Prawdziwe różnice to 1, 2, 3. Ostatnia wyszła źle: od 6 odjęto nowe a[2] = 2 zamiast starego 3.' },
    ]),
    cwiczenia(1),
);

// ================================================================== 02
const A = [2, 5, 3, 3, 6, 1, 4, 4];
const D = [2, 3, -2, 0, 3, -5, 3, 0];
const cz2 = czesc('dwa-zapisy', '02', 'Dwa zapisy', 'Dwa zapisy: dodaj v na całym kawałku',
    tekst(
        'Czas na sedno całego tematu. Mamy ciąg i polecenie: <strong>„dodaj v do każdej liczby od miejsca l do miejsca r”</strong>. Na przykład: podnieś o 10 ceny wszystkich produktów od trzeciego do szóstego.',
        'Zwykły sposób to pętla od l do r. Jeśli kawałek ma milion liczb, robisz milion dodawań. Dla jednego polecenia to nic. Ale gdy poleceń jest sto tysięcy, wychodzi sto miliardów kroków, czyli ponad kwadrans czekania.',
        'Zobaczmy, co takie polecenie robi z <strong>tablicą różnic</strong>.',
    ),
    obok(rysunek(
        tab('a', A), tab('D', D),
        opis('Przed: ciąg i jego różnice.'),
        tab('a', [2, 5, 13, 13, 16, 11, 4, 4], 1, zakres(3, 6, 'hl')), tab('D', [2, 3, 8, 0, 3, -5, -7, 0], 1, { 3: 'ok', 7: 'zm' }),
        opis('Po dodaniu 10 na miejscach od 3 do 6.'),
    ), [
        'Porównaj obie tablice D, pole po polu. W ciągu a zmieniły się cztery liczby, a w tablicy D tylko <strong>dwie</strong>:',
        '<ul><li>D[3] urosło z −2 do 8, czyli o <strong>+10</strong>,</li><li>D[7] spadło z 3 do −7, czyli o <strong>−10</strong>.</li></ul>',
        'Reszta ani drgnęła. Dlaczego?',
    ]),
    pod('Dlaczego tylko dwa pola?'),
    tekst(
        'Różnica to porównanie dwóch sąsiadów. Sprawdźmy wszystkie możliwe pary:',
    ),
    tabela(['para sąsiadów', 'co się z nimi stało', 'co z ich różnicą'], [
        ['oboje poza kawałkiem', 'nic', 'bez zmian'],
        ['oboje <strong>w środku</strong> kawałka', 'oboje urośli o v', 'bez zmian! (13 − 13 to tyle samo co 3 − 3)'],
        ['lewy poza, prawy w środku: miejsca l − 1 i l', 'urósł tylko prawy', '<span class="ok-t">D[l] rośnie o v</span>'],
        ['lewy w środku, prawy poza: miejsca r i r + 1', 'urósł tylko lewy', '<span class="zle-t">D[r + 1] maleje o v</span>'],
    ], 'luzna'),
    tekst(
        'Wyobraź sobie rząd dzieci. Wszystkie od trzeciego do szóstego wchodzą na ławkę. Czy zmieniło się, o ile czwarte dziecko jest wyższe od piątego? Nie, bo <strong>oba</strong> stoją na ławce. Różnicę widać tylko na początku i na końcu ławki.',
        wzorek('D[l] += v&nbsp;&nbsp;&nbsp;&nbsp;D[r + 1] −= v'),
        'To jest najważniejszy wzór tej lekcji. Kawałek może mieć trzy liczby albo milion — zapisy są zawsze dwa.',
    ),
    pod('Ten sam pomysł inaczej: kran z wodą'),
    obok([
        'Niektórym łatwiej myśleć o tym jak o kranie. Idziesz wzdłuż ciągu od lewej do prawej z wiadrem na kolejne pola.',
        '<ul><li>Na polu <strong>l</strong> odkręcasz kran: od teraz każde pole dostaje v.</li><li>Na polu <strong>r + 1</strong> zakręcasz kran: od teraz nikt już nic nie dostaje.</li></ul>',
        'Tablica D to kartka z instrukcjami dla kranu. Same instrukcje nic nie nalewają. Woda pojawia się dopiero, gdy przejdziesz całą drogę z sumą prefiksową, czyli policzysz „ile teraz leci”.',
        'Dlatego zakręcamy na r + 1, a nie na r. Pole r <strong>jeszcze ma dostać</strong> swoją porcję.',
    ], rysunek(
        tab('D', [0, 0, 5, 0, 0, 0, -5, 0], 1, { 3: 'ok', 7: 'zm' }), tab('leci', [0, 0, 5, 5, 5, 5, 0, 0], 1, zakres(3, 6, 'hl')),
        opis('Kran odkręcony na polu 3, zakręcony na polu 7. Leci na polach 3, 4, 5 i 6.'),
    )),
    zapamietajto('Skąd „plus jeden”?', 'Liczba a[r] <strong>należy</strong> do kawałka, więc też ma urosnąć. Pierwsza liczba, która już nie rośnie, ma numer r + 1. Przy sumach prefiksowych było l − 1, tutaj jest r + 1. Nie ucz się tego na pamięć — za każdym razem zapytaj: „które pole jako pierwsze ma być już bez dodatku?”.'),
    pod('Poprzesuwaj suwaki'),
    tekst('Zielone pole w D dostaje +v, pomarańczowe −v. Sprawdź przypadki specjalne: l = r, l = 1, r = 8 oraz cały ciąg naraz. Ustaw też v ujemne.'),
    anim('w-dwa-zapisy', 'Dodaj v od l do r', 'data-v="2,5,3,3,6,1,4,4"', `<div class="suwak-wiersz">${suwak('l', 'dz-l', 1, 8, 3, 'Początek kawałka l')}${suwak('r', 'dz-r', 1, 8, 6, 'Koniec kawałka r')}${suwak('v', 'dz-v', -9, 9, 4, 'Dodawana liczba v')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    pod('Kawałek do samego końca'),
    obok([
        'Co, gdy r = n, czyli kawałek sięga do ostatniej liczby? Wtedy r + 1 = n + 1. Takiego pola w ciągu a nie ma!',
        'Możesz dopisać warunek <code>if (r + 1 &lt;= n)</code>. Jest jednak prostszy sposób: zrób tablicę D o jedno pole dłuższą. Pole D[n + 1] będzie „śmietnikiem”. Zapisujemy do niego, ale nigdy z niego nie czytamy, bo odtwarzanie kończy się na n.',
        'Numery od 0 do n + 1 to razem <strong>n + 2 pola</strong>. Stąd rozmiar, który od teraz będziesz pisać z przyzwyczajenia: <code>vector&lt;long long&gt; D(n + 2, 0)</code>.',
    ], rysunek(
        tab('D', [0, 0, 0, 7, 0, 0, -7], 1, { 4: 'ok', 7: 'szare' }), tab('a', [0, 0, 0, 7, 7, 7], 1, zakres(4, 6, 'hl')),
        opis('n = 6, dodajemy 7 od 4 do 6. Szare pole D[7] nikogo już nie obchodzi.'),
    )),
    pod('Program: jedna operacja'),
    obok(kod('jedna_operacja.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1, 0), D(n + 2, 0);
    for (int i = 1; i <= n; i++) {
        cin >> a[i];
        D[i] = a[i] - a[i - 1];
    }

    int l, r, v;
    cin >> l >> r >> v;
    D[l] += v;                     // tu wzrost się zaczyna
    D[r + 1] -= v;                 // tu już go nie ma

    int suma = 0;
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        cout << suma << " ";
    }
    cout << "\n";
    return 0;
}`, [['8\n2 5 3 3 6 1 4 4\n3 6 10', '2 5 13 13 16 11 4 4']]), [
        'Program ma trzy etapy. Zapamiętaj je, bo będą wracać do końca lekcji:',
        '<ol><li><strong>Zbuduj D</strong> z początkowego ciągu.</li><li><strong>Zapisz zmianę</strong>: dwa pola.</li><li><strong>Odtwórz</strong> ciąg sumą prefiksową.</li></ol>',
        'Na razie zysku nie ma: etapy 1 i 3 to dwie pętle po całym ciągu, więc zwykłe dodawanie w pętli byłoby nawet szybsze. Zysk pojawi się, gdy etap 2 powtórzymy tysiące razy, a pierwszy i trzeci dalej zrobimy tylko raz.',
    ]),
    pod('Gdy na początku są same zera'),
    tekst(
        'W wielu zadaniach na starcie nic nie ma: puste słoiki, sucha ziemia, zero punktów. Wtedy wszystkie różnice też są zerami i pierwszy etap znika. Wystarczy <code>vector&lt;long long&gt; D(n + 2, 0)</code> i od razu zapisujesz zmiany.',
        'Po jednej operacji na zerach w D stoją tylko dwie liczby: +v i −v. Umiesz więc czytać taką tablicę jak książkę. Gdy widzisz 0, 0, 6, 0, 0, −6, 0, to od razu wiesz: ktoś dodał 6 od pola 3 do pola 5.',
    ),
    pod('Dwa kawałki, które na siebie nachodzą'),
    obok([
        'Dodajemy 3 od pola 1 do 5, a potem 2 od pola 4 do 7. Na polach 4 i 5 działają obie operacje.',
        'Czy to psuje wzór? Ani trochę. Każda operacja robi swoje dwa zapisy i nie musi nic wiedzieć o innych.',
        'Przy odtwarzaniu suma na polu 4 to 3 + 2 = 5, bo oba krany są odkręcone. Na polu 6 pierwszy już zakręcono, zostaje 2. Na polu 8 zakręcony jest też drugi.',
    ], rysunek(
        tab('D', [3, 0, 0, 2, 0, -3, 0, -2], 1, { 1: 'ok', 4: 'ok', 6: 'zm', 8: 'zm' }), tab('a', [3, 3, 3, 5, 5, 2, 2, 0], 1, { ...zakres(1, 3, ''), 4: 'hl', 5: 'hl' }),
        opis('Zielone pola: oba kawałki naraz.'),
    )),
    obok(rysunek(
        tab('D', [4, 0, 0, 0, 0, -4], 1, { 1: 'ok', 4: 'hl', 6: 'zm' }), tab('a', [4, 4, 4, 4, 4, 0], 1),
        opis('Dodaj 4 od 1 do 3, potem dodaj 4 od 4 do 5. Na polu 4 spotkały się −4 i +4.'),
    ), [
        'Ciekawy przypadek: pierwszy kawałek kończy się na 3, drugi zaczyna na 4, a oba dodają tyle samo.',
        'Do pola D[4] trafia najpierw −4 (koniec pierwszego), a potem +4 (początek drugiego). Zostaje <strong>0</strong>. I bardzo dobrze: między polem 3 a 4 wysokość się nie zmienia, więc różnica ma być zerem.',
        'Wniosek: zawsze pisz <code>+=</code> i <code>-=</code>, nigdy samo <code>=</code>. W jednym polu może spotkać się wiele operacji.',
    ]),
    pod('Odejmowanie, jedno pole, cały ciąg'),
    tabela(['polecenie', 'zapisy', 'uwaga'], [
        ['odejmij v od l do r', '<code>D[l] -= v; D[r + 1] += v;</code>', 'to samo co „dodaj −v”'],
        ['dodaj v tylko na polu x', '<code>D[x] += v; D[x + 1] -= v;</code>', 'l = r = x'],
        ['dodaj v wszystkim', '<code>D[1] += v;</code>', 'drugi zapis trafia do śmietnika'],
        ['dodaj v od l do końca', '<code>D[l] += v;</code>', 'też nie trzeba zakręcać'],
        ['dodaj v od początku do r', '<code>D[1] += v; D[r + 1] -= v;</code>', 'l = 1'],
    ], 'luzna'),
    kartka('Zapisz i odtwórz', 'Na początku jest 7 zer. Wykonaj trzy operacje: dodaj 5 od 2 do 4, odejmij 1 od 1 do 7, dodaj 3 od 4 do 6. Zapisz końcową tablicę D (razem z polem 8), a potem ciąg a.',
        'D[2] += 5, D[5] −= 5. Potem D[1] −= 1, D[8] += 1. Na koniec D[4] += 3, D[7] −= 3. Wychodzi <b>D = −1, 5, 0, 3, −5, 0, −3, 1</b>. Odtwarzamy: <b>a = −1, 4, 4, 7, 2, 2, −1</b>. Sprawdź pole 4: 5 − 1 + 3 = 7. Zgadza się.'),
    quiz('W pytaniach 1–3 zacznij od samych zer.', [
        { p: 'n = 10. Dodajesz 8 od pola 3 do pola 9. Które pola D się zmienią i jak?', o: 'D[3] += 8, D[10] -= 8', d: 'Pierwsze pole bez dodatku to 9 + 1 = 10.' },
        { p: 'n = 5. Dodajesz 2 od pola 5 do pola 5. Jak wygląda D od 1 do 6?', o: '0 0 0 0 2 -2', d: 'l = r = 5, więc D[5] += 2 i D[6] −= 2.' },
        { p: 'W D stoi kolejno 0, 4, 0, −4, 0, 0. Jaka to była operacja?', o: 'dodaj 4 od 2 do 3', d: 'Plus na polu 2 to początek. Minus na polu 4 to r + 1, więc r = 3.' },
        { p: 'Kolega napisał <code>D[r] -= v</code> zamiast <code>D[r + 1] -= v</code>. Co się zepsuje?', o: 'pole r nie dostanie v', d: 'Kran zakręci się o jedno pole za wcześnie. Kawałek będzie krótszy o ostatnią liczbę.' },
        { p: 'Co wypisze program?', k: R`vector<int> D(8, 0);              // n = 6
D[1] += 2; D[4] -= 2;             // dodaj 2 od 1 do 3
D[3] += 5; D[7] -= 5;             // dodaj 5 od 3 do 6
int s = 0;
for (int i = 1; i <= 6; i++) { s += D[i]; cout << s << " "; }`, o: '2 2 7 5 5 5', d: 'Na polu 3 działają obie operacje: 2 + 5 = 7. Od pola 4 już tylko druga.' },
    ]),
    cwiczenia(2),
);

// ================================================================== 03
const cz3 = czesc('duzo', '03', 'Dużo operacji', 'Dużo operacji: najpierw notuj, potem odtwórz',
    tekst(
        'Drukarka 3D nakłada warstwy plastiku na listwę podzieloną na n pól. Dostaje q poleceń, każde takie: „przejedź od pola l do pola r i nałóż v warstw”. Jak gruba będzie na końcu listwa w każdym miejscu?',
        'Pętla dla każdego polecenia to nawet n · q kroków. Z tablicą różnic każde polecenie to dwa zapisy. Zauważ jednak rzecz bardzo ważną: po drodze <strong>nikt nie pyta, jak wygląda listwa</strong>. Interesuje nas tylko koniec. Możemy więc spokojnie zbierać notatki w D i odtworzyć ciąg <strong>jeden raz</strong>, na samym końcu.',
    ),
    zapamietajto('Przepis na tablicę różnicową', '<strong>1.</strong> Utwórz <code>D</code> o rozmiarze n + 2, same zera. <strong>2.</strong> Dla każdej z q operacji zrób dwa zapisy: <code>D[l] += v</code> i <code>D[r + 1] -= v</code>. <strong>3.</strong> Jedną pętlą od 1 do n licz sumę prefiksową D — to jest gotowy ciąg.'),
    pod('Cały program'),
    obok(kod('drukarka.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> D(n + 2, 0);

    while (q--) {                  // najpierw WSZYSTKIE operacje
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }

    long long suma = 0;            // potem jedno odtwarzanie
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        cout << suma << " ";
    }
    cout << "\n";
    return 0;
}`, [['8 3\n2 5 3\n4 7 2\n1 4 1', '1 4 4 6 5 2 2 0']]), [
        'To <strong>najważniejszy program tej lekcji</strong>. Naucz się go pisać z pamięci, z zamkniętymi oczami.',
        'Zwróć uwagę na jego kształt: są dwie pętle, <strong>jedna po drugiej</strong>, a nie jedna w drugiej. Pierwsza robi q obrotów, druga n. Razem O(n + q).',
        'Zmienna <code>suma</code> to „ile teraz leci z kranów”. Kiedy pętla jest na polu i, suma to dokładnie liczba warstw na tym polu.',
    ]),
    pod('Prześledźmy to krok po kroku'),
    tekst('Na początku D to same zera. Po każdej operacji zmieniają się dwa pola:'),
    rysunek(
        tab('D', [0, 3, 0, 0, 0, -3, 0, 0, 0], 1, { 2: 'ok', 6: 'zm' }), opis('Po operacji 2 5 3: D[2] += 3, D[6] −= 3.'),
        tab('D', [0, 3, 0, 2, 0, -3, 0, -2, 0], 1, { 4: 'ok', 8: 'zm' }), opis('Po operacji 4 7 2: D[4] += 2, D[8] −= 2.'),
        tab('D', [1, 3, 0, 2, -1, -3, 0, -2, 0], 1, { 1: 'ok', 5: 'zm' }), opis('Po operacji 1 4 1: D[1] += 1, D[5] −= 1. Dziewiąte pole to zapas, czyli n + 1.'),
    ),
    tekst('Teraz odtwarzamy. Zapisz sobie na kartce kolejne sumy i porównaj z tabelą:'),
    tabela(['i', '1', '2', '3', '4', '5', '6', '7', '8'], [
        ['D[i]', '1', '3', '0', '2', '−1', '−3', '0', '−2'],
        ['suma', '<span class="zm">1</span>', '<span class="zm">4</span>', '<span class="zm">4</span>', '<span class="zm">6</span>', '<span class="zm">5</span>', '<span class="zm">2</span>', '<span class="zm">2</span>', '<span class="zm">0</span>'],
        ['kto tu drukował', '3.', '1. i 3.', '1. i 3.', 'wszyscy', '1. i 2.', '2.', '2.', 'nikt'],
    ], 'slad'),
    tekst('Pole 4: pierwsza operacja dała 3, druga 2, trzecia 1, razem 6. Zgadza się. Pobaw się teraz tą samą maszyną. Klikaj „Krok”: najpierw zobaczysz notatki, potem odtwarzanie. Przycisk „Nowe operacje” losuje inny zestaw.'),
    anim('w-operacje', 'Notatki, a potem odtwarzanie', 'data-n="8" data-v="2-5-3,4-7-2,1-4-1"', '<div class="anim-zm"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>',
        guziki(['krok', 'Krok'], ['graj', 'Odtwórz'], ['reset', 'Od nowa'], ['nowe', 'Nowe operacje'])),
    pod('Kolejność nie ma znaczenia'),
    tekst(
        'Zamień miejscami polecenia pierwsze i trzecie. Czy wynik się zmieni? Nie. Każde polecenie tylko coś <strong>dodaje</strong> do dwóch pól, a dodawać można w dowolnej kolejności: 3 + 2 + 1 to tyle samo co 1 + 2 + 3.',
        'Uważaj, bo nie każde polecenie tak ma. Gdyby brzmiało „ustaw na polach od l do r wartość v”, to ostatnie wygrywałoby z wcześniejszymi i sama tablica różnic by nie wystarczyła. Nasza metoda jest od <strong>dodawania i odejmowania</strong>.',
    ),
    pod('Gdy na początku coś już jest'),
    obok([
        'Ceny w sklepie nie zaczynają się od zera. Mamy ciąg a, a potem q podwyżek i obniżek. Są dwa dobre sposoby.',
        '<strong>Sposób 1: zmiany osobno.</strong> D trzyma tylko sumę zmian. Na końcu do każdej starej liczby dodajesz to, co się uzbierało: a[i] + suma. Nie musisz liczyć różnic początkowego ciągu.',
        '<strong>Sposób 2: różnice od razu.</strong> Na początku D[i] = a[i] − a[i − 1], jak w części 2. Potem odtwarzanie daje od razu gotowe liczby.',
        'Oba dają to samo. Polecamy pierwszy: jest krótszy i trudniej się w nim pomylić.',
    ], kod('zmiany_osobno.cpp', R`
int n, q;
cin >> n >> q;
vector<long long> a(n + 1), D(n + 2, 0);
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
    a[i] += zmiana;                // stara liczba + wszystkie zmiany
    cout << a[i] << " ";
}`, [['5 2\n100 200 300 400 500\n1 3 50\n3 5 -20', '150 250 330 380 480']])),
    tekst('Sprawdźmy: zmiany to 50, 50, 30, −20, −20. Trzeci produkt podrożał o 50, a potem staniał o 20, więc 300 + 30 = 330.'),
    pod('Odpowiadaj w trakcie odtwarzania'),
    obok(kod('najgrubsze_miejsce.cpp', R`
int n, q;
cin >> n >> q;
vector<long long> D(n + 2, 0);
while (q--) {
    int l, r, v;
    cin >> l >> r >> v;
    D[l] += v;
    D[r + 1] -= v;
}
long long suma = 0, rekord = -1;
int gdzie = 0, puste = 0;
for (int i = 1; i <= n; i++) {
    suma += D[i];
    if (suma == 0) puste++;
    if (suma > rekord) {
        rekord = suma;
        gdzie = i;
    }
}
cout << "najwiecej " << rekord << " na polu " << gdzie << "\n";
cout << "pustych: " << puste << "\n";`, [['8 3\n2 5 3\n4 7 2\n1 4 1', 'najwiecej 6 na polu 4\npustych: 1']]), [
        'Rzadko trzeba wypisać cały ciąg. Zwykle pytają: gdzie jest najwięcej? ile pól jest pustych? ile ma co najmniej 100?',
        'Nie musisz wtedy zapamiętywać odtworzonych liczb. Pętla i tak odwiedza każde pole, więc sprawdzaj warunek <strong>po drodze</strong>.',
        'Rekord zaczynamy od −1, bo grubość nie może być ujemna. Gdyby operacje odejmowały i wyniki mogły spaść poniżej zera, rekord zacznij od pierwszego pola.',
        'Znak <code>&gt;</code>, a nie <code>&gt;=</code>, sprawia, że przy remisie zostaje <strong>pierwsze</strong> takie miejsce.',
    ]),
    tekst(
        'A jeśli po wszystkich operacjach ktoś zada wiele pytań o pojedyncze pola? Wtedy zapisz odtworzone liczby do tablicy: <code>a[i] = a[i - 1] + D[i]</code>. Każda odpowiedź to potem jeden odczyt.',
    ),
    uwaga('Kiedy to nie zadziała', 'Tablica różnicowa jest świetna, gdy <strong>najpierw są wszystkie zmiany, a potem wszystkie pytania</strong>. Jeśli pytania przeplatają się ze zmianami — zmiana, pytanie, zmiana, pytanie — musiałbyś odtwarzać ciąg po każdej zmianie i cały zysk przepada. Na takie zadania są drzewa przedziałowe. Poznasz je znacznie później.'),
    kartka('Policz drukarkę', 'n = 6, trzy operacje: „1 6 2”, „3 4 5”, „4 6 1”. Zapisz końcowe D (pola od 1 do 7) i odtwórz listwę. Gdzie jest najgrubsza?',
        '<b>D = 2, 0, 5, 1, −5, 0, −3</b>. Na polu 7 spotkały się −2 i −1. Listwa: <b>2, 2, 7, 8, 3, 3</b>. Najgrubsza jest na polu 4: 2 + 5 + 1 = 8.'),
    quiz('Myśl o dwóch osobnych etapach: notatki i odtwarzanie.', [
        { p: 'n = 100 000, q = 50 000. Ile zapisów do tablicy D zrobi program w pierwszym etapie?', o: '100 000', d: 'Dwa na każdą operację, bez względu na długość kawałków.' },
        { p: 'Dziesięć osób dodało po 1 od pola 1 do pola 3. Ile jest w D[1], a ile w D[4]?', o: '10 i -10', d: 'Każda osoba dokłada do tych samych dwóch pól.' },
        { p: 'Dlaczego nie można wypisywać ciągu w pierwszej pętli, zaraz po każdym zapisie?', o: 'bo to jeszcze nie koniec zmian', d: 'Późniejsza operacja może zmienić pole 1. Poza tym odtwarzanie po każdej operacji kosztuje n kroków, więc wracamy do n · q.' },
        { p: 'Co wypisze program?', k: R`int n = 5;
vector<int> a = {0, 10, 20, 30, 40, 50}, D(7, 0);
D[2] += 3; D[5] -= 3;
D[4] -= 1; D[6] += 1;
int z = 0;
for (int i = 1; i <= n; i++) { z += D[i]; cout << a[i] + z << " "; }`, o: '10 23 33 42 49', d: 'Zmiany to 0, 3, 3, 2, −1. Pierwsza operacja: +3 od 2 do 4. Druga: −1 od 4 do 5.' },
    ]),
    cwiczenia(3),
);

// ================================================================== 04
const cz4 = czesc('pulapki', '04', 'Pułapki i szybkość', 'Pułapki: r + 1, long long i czas',
    tekst('Dwa zapisy i jedna pętla. Co tu można zepsuć? Okazuje się, że całkiem sporo. Poniższe siedem pułapek odpowiada za prawie wszystkie „złe wyniki” przy tablicach różnicowych.'),
    pod('Pułapka 1: minus na polu r'),
    obok(kod('o_jeden_za_malo.cpp', R`
int n = 6, l = 2, r = 5, v = 4;
vector<int> zle(n + 2, 0), dobrze(n + 2, 0);
zle[l] += v;     zle[r] -= v;          // błąd
dobrze[l] += v;  dobrze[r + 1] -= v;
int a = 0, b = 0;
for (int i = 1; i <= n; i++) { a += zle[i]; cout << a << " "; }
cout << "\n";
for (int i = 1; i <= n; i++) { b += dobrze[i]; cout << b << " "; }`, [['', '0 4 4 4 0 0\n0 4 4 4 4 0']]), [
        'W pierwszym wierszu pole 5 nie dostało swojej czwórki. Program się skompilował, nie ostrzegł i wypisał prawie dobry wynik.',
        '<strong>Szybki test:</strong> sprawdź w głowie operację na jednym polu, l = r. Z błędnym wzorem +v i −v trafiają na to samo pole i znikają, jakby operacji nie było. Z dobrym pole l dostaje v.',
    ]),
    pod('Pułapka 2: za mała tablica'),
    tekst(
        'Gdy r = n, zapisujesz do <code>D[n + 1]</code>. Vector o rozmiarze n + 1 ma pola tylko do n. Program może się wysypać, a może przypadkiem zadziałać u Ciebie i wysypać się dopiero w sprawdzarce.',
        'Pisz zawsze <code>D(n + 2, 0)</code>. Kto lubi zapas, może dać <code>n + 5</code>.',
    ),
    pod('Pułapka 3: numerowanie od zera'),
    obok([
        'W części zadań pola mają numery od 0 do n − 1. Dobra wiadomość: wzór <code>D[l] += v; D[r + 1] -= v;</code> <strong>działa bez żadnej zmiany</strong>. Pierwszym polem bez dodatku dalej jest r + 1.',
        'Zmienia się tylko pętla odtwarzająca: idzie od 0 do n − 1. A rozmiar? Największy zapis to D[n], więc wystarczy n + 1. Nasze n + 2 też jest dobre.',
        'Nie dodawaj więc „na wszelki wypadek” jedynki do l i r. A jeśli dodasz, zrób to konsekwentnie: do obu i przy odtwarzaniu od 1. Najgorsze jest mieszanie obu sposobów.',
    ], kod('od_zera.cpp', R`
int n, q;
cin >> n >> q;
vector<int> D(n + 2, 0);
while (q--) {
    int l, r;
    cin >> l >> r;                 // numery od 0
    D[l]++;
    D[r + 1]--;
}
int suma = 0;
for (int i = 0; i < n; i++) {      // też od 0
    suma += D[i];
    cout << suma << " ";
}`, [['5 2\n0 1\n1 4', '1 2 1 1 1']])),
    pod('Pułapka 4: kawałek wystaje poza ciąg'),
    obok([
        'Lampa stoi na polu x i świeci na odległość k w obie strony. Oświetla pola od x − k do x + k. Dla x = 2, k = 5 początek wychodzi −3, a D[−3] to pisanie po cudzej pamięci!',
        'Przytnij kawałek, zanim cokolwiek zapiszesz. Znasz to z sum prefiksowych:',
        wzorek('l = max(1, x − k)&nbsp;&nbsp;&nbsp;&nbsp;r = min(n, x + k)'),
        'Uważaj też na duże k. Gdy k może mieć 10⁹, a x też, suma x + k nie zmieści się w int. Wczytaj je jako <code>long long</code>, a przy <code>min</code> pamiętaj o jednakowych typach: <code>min&lt;long long&gt;(n, x + k)</code>.',
    ], kod('lampy.cpp', R`
int n, q;
cin >> n >> q;
vector<int> D(n + 2, 0);
while (q--) {
    long long x, k;
    cin >> x >> k;
    long long l = max<long long>(1, x - k);
    long long r = min<long long>(n, x + k);
    D[l]++;
    D[r + 1]--;
}
int ile = 0;
for (int i = 1; i <= n; i++) {
    ile += D[i];
    cout << ile << " ";
}`, [['7 3\n2 5\n6 1\n4 0', '1 1 1 2 2 2 2'], ['3 1\n2 1000000000', '1 1 1']])),
    pod('Pułapka 5: koniec, który się nie liczy'),
    tekst(
        'Pożyczasz rower od godziny 10 do godziny 13. Zajmujesz go w godzinie dziesiątej, jedenastej i dwunastej, ale o trzynastej ktoś inny może już na nim jechać. Koniec <strong>nie należy</strong> do kawałka.',
        'Wtedy pierwszym polem bez dodatku jest samo b, a nie b + 1. Czytaj treść bardzo uważnie i za każdym razem zadaj to samo pytanie: <strong>gdzie jest pierwsze pole, które już się nie liczy?</strong> Tam idzie minus.',
    ),
    tabela(['treść zadania', 'pierwsze pole, które się nie liczy', 'zapisy'], [
        ['od l do r <strong>włącznie</strong>', 'r + 1', '<code>D[l]++; D[r + 1]--;</code>'],
        ['wsiada na a, <strong>wysiada na b</strong>', 'b', '<code>D[a]++; D[b]--;</code>'],
        ['zaczyna w a, trwa <strong>t dni</strong>', 'a + t', '<code>D[a]++; D[a + t]--;</code>'],
        ['przyjeżdża w dniu a, wyjeżdża w dniu b, ale <strong>dzień b też się liczy</strong>', 'b + 1', '<code>D[a]++; D[b + 1]--;</code>'],
    ], 'luzna'),
    pod('Pułapka 6: int nie wystarcza'),
    obok([
        'Każda operacja dodaje najwyżej 10⁹ — to mieści się w int. Ale na jedno pole może trafić tysiąc operacji. Razem 10¹², czyli 500 razy za dużo.',
        'Zanim wybierzesz typ, pomnóż: <strong>liczba operacji razy największe v</strong>. Jeśli wychodzi więcej niż 2 miliardy, potrzebujesz <code>long long</code>.',
        'Uwaga: za duża może być nie tylko suma przy odtwarzaniu, ale i <strong>samo pole D</strong>. Gdy wszystkie operacje zaczynają się w tym samym miejscu, D[l] zbiera całe 10¹². Dlatego <strong>i D, i suma</strong> mają być typu long long.',
    ], kod('za_maly_int.cpp', R`
vector<int> zle(5, 0);
vector<long long> dobrze(5, 0);
for (int k = 0; k < 3; k++) {      // trzy razy dodaj miliard od 1 do 2
    zle[1] += 1000000000;
    dobrze[1] += 1000000000;
}
cout << zle[1] << "\n" << dobrze[1] << "\n";`, [['', '-1294967296\n3000000000']])),
    pod('Pułapka 7: odtwarzanie w środku pętli'),
    obok(kod('wolno.cpp', R`
while (q--) {
    int l, r, v;
    cin >> l >> r >> v;
    D[l] += v;
    D[r + 1] -= v;
    long long suma = 0;            // po każdej operacji od nowa!
    for (int i = 1; i <= n; i++) {
        suma += D[i];
        a[i] = suma;
    }
}`), [
        'Wynik jest dobry, ale ciąg odtwarzamy <strong>q razy</strong>, choć potrzebny jest tylko na końcu. Znowu n · q kroków, czyli tyle samo, co bez żadnej tablicy różnicowej.',
        'Zasada: w pętli z operacjami są <strong>tylko dwa zapisy</strong>. Odtwarzanie stoi pod nią, już po klamrze.',
        'Jeśli Twój program jest poprawny, ale za wolny, najpierw sprawdź, czy klamra <code>}</code> zamykająca <code>while</code> stoi we właściwym miejscu.',
    ]),
    pod('Ile to daje? Policzmy'),
    tekst('Pętla dla każdej operacji: do n · q kroków. Tablica różnicowa: q operacji po dwa zapisy i n kroków odtwarzania, czyli rzędu n + q. Przesuń suwaki.'),
    anim('w-tempo', 'Pętla dla każdej operacji kontra tablica różnicowa', '', `<div class="suwak-wiersz">${suwak('n', 'tm-n', 2, 7, 5, 'Liczba pól, potęga dziesięciu')}${suwak('q', 'tm-q', 1, 6, 5, 'Liczba operacji, potęga dziesięciu')}</div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`),
    tabela(['n', 'q', 'pętla: n · q', 'różnice: n + q', 'wniosek'], [
        ['1000', '1000', '10⁶', '2000', 'obie wersje zdążą'],
        ['100 000', '1000', '10⁸', '101 000', 'pętla na granicy'],
        ['100 000', '100 000', '<span class="zle-t">10¹⁰ — ok. 100 s</span>', '<span class="ok-t">200 000</span>', 'tylko różnice'],
        ['1 000 000', '1 000 000', '<span class="zle-t">10¹² — ok. 3 godz.</span>', '<span class="ok-t">2 000 000</span>', 'tylko różnice'],
    ]),
    ramka('Dużo danych? Przyspiesz wczytywanie', 'Gdy program wczytuje setki tysięcy liczb, na początku funkcji main dopisz <code>ios::sync_with_stdio(false); cin.tie(nullptr);</code> i kończ wiersze znakiem <code>"\\n"</code>, a nie <code>endl</code>. W sprawdzarce duże dane często powstają też z <strong>generatora</strong>, który znasz z lekcji o <a href="../c++_logika/zlozonosc-czasowa.html#czy-zdazy">złożoności czasowej</a>: x₁ = s, a każda następna liczba to (poprzednia · a + b) mod m.'),
    kartka('Znajdź pierwsze pole bez dodatku', 'Zapisz oba pola D dla każdej sytuacji: a) film trwa od minuty 20 do minuty 110, a w minucie 110 sala jest już pusta; b) kot śpi od dnia 3 przez 4 dni; c) zakaz parkowania od domu 7 do domu 12 włącznie.',
        'a) <b>D[20]++, D[110]−−</b>. b) Śpi w dniach 3, 4, 5, 6, więc pierwszy dzień bez spania to 7: <b>D[3]++, D[7]−−</b>. c) <b>D[7]++, D[13]−−</b>.'),
    quiz('Tu wszystko kręci się wokół pułapek. Czytaj uważnie.', [
        { p: 'n = 8, numeracja od 0. Dodajesz 1 od pola 5 do pola 7 (ostatniego). Do którego pola idzie minus?', o: 'D[8]', d: 'r + 1 = 8. W ciągu takiego pola nie ma, więc D musi mieć co najmniej 9 pól.' },
        { p: 'x = 3, k = 4, n = 10, pola od 1. Jaki kawałek oświetla lampa po przycięciu?', o: 'od 1 do 7', d: 'l = max(1, −1) = 1, r = min(10, 7) = 7.' },
        { p: 'q ≤ 100 000, v ≤ 10 000. Czy int wystarczy na wynik?', o: 'TAK', d: '100 000 · 10 000 = 10⁹, a int sięga ponad 2 · 10⁹. Jest niewielki zapas, ale long long nie zaszkodzi.' },
        { p: 'Co wypisze program?', k: R`vector<int> D(12, 0);
int a = 4, t = 3;                  // zaczyna w dniu 4, trwa 3 dni
D[a]++;
D[a + t]--;
int s = 0;
for (int i = 1; i <= 10; i++) { s += D[i]; if (s > 0) cout << i << " "; }`, o: '4 5 6', d: 'Trzy dni: 4, 5 i 6. Minus stoi na 4 + 3 = 7.' },
    ]),
    cwiczenia(4),
);

module.exports = { S, ROADMAPA, APP, PREFIKSOWE, SZKOPUL, anim, guziki, suwak, wstep, cz1, cz2, cz3, cz4 };
Object.assign(module.exports, require('./tablice-roznicowe-2')(module.exports));
