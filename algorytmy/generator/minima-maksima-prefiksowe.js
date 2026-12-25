// Treść tematu 03 roadmapy na finalistę OIJ: „Minima i maksima prefiksowe”. Budowanie strony: node algorytmy/generator/buduj.js minima-maksima-prefiksowe
const S = require('./strona');
const { tekst, pod, uwaga, zapamietajto, ramka, wzorek, kod, obok, tab, zakres, opis, rysunek, tabela, quiz, kartka, cwiczenia, czesc, karty } = S;
const R = String.raw;
const ROADMAPA = '/net.html#rm-pref';
const APP = '../zadania-tematowe-app/zadania.html';
const PREFIKSOWE = 'sumy-prefiksowe.html';
const ROZNICOWE = 'tablice-roznicowe.html';
const SZKOPUL = (id) => `https://szkopul.edu.pl/problemset/problem/${id}/site/`;

const anim = (klasa, tytul, dane, srodek, przyciski = '') => `<div class="anim ${klasa} reveal" ${dane}>
<div class="anim-gora"><span class="anim-tytul">${tytul}</span>${przyciski ? `<div class="anim-przyciski">${przyciski}</div>` : ''}</div>
${srodek}
</div>`;
const guziki = (...l) => l.map(([a, t]) => `<button type="button" data-a="${a}">${t}</button>`).join('');
const suwak = (nazwa, klasa, min, max, wart, opisA) => `<label>${nazwa} = <b class="${klasa}-w">${wart}</b><input type="range" class="${klasa}" min="${min}" max="${max}" value="${wart}" aria-label="${opisA}"></label>`;
const STEROWANIE = guziki(['krok', 'Krok'], ['graj', 'Odtwórz'], ['reset', 'Od nowa'], ['nowe', 'Nowe liczby']);

// ================================================================== 00
const wstep = czesc('jak-sie-uczyc', '00', 'Zanim zaczniesz', 'Co już umiesz i czego się nauczysz',
    tekst(
        'To trzeci temat <a href="' + ROADMAPA + '">roadmapy na finalistę OIJ</a>. W <a href="' + PREFIKSOWE + '">sumach prefiksowych</a> pytaliśmy: „ile jest <strong>razem</strong> od początku do tego miejsca?”. Teraz pytanie będzie trochę inne: „jaka jest <strong>największa</strong> liczba od początku do tego miejsca?”. Albo najmniejsza.',
        'Zakładamy, że masz za sobą <a href="../materialy.html">lekcje C++ od podstaw</a> oraz dwa pierwsze tematy roadmapy: <a href="' + PREFIKSOWE + '">Sumy prefiksowe</a> i <a href="' + ROZNICOWE + '">Tablice różnicowe</a>. Najbardziej przydadzą się: <a href="../c++_logika/max-min.html">Max / Min</a>, <a href="../c++_logika/vector.html">Vector</a> i <a href="../c++_logika/zlozonosc-czasowa.html">Złożoność czasowa</a>. Samych maksimów prefiksowych <strong>nie musisz znać</strong>. Zaczynamy od zera i idziemy powoli.',
        'Cały temat mieści się w jednym zdaniu: <strong>idź od lewej i pamiętaj rekord</strong>. Brzmi banalnie? A jednak z tego jednego zdania wychodzą zadania z zawodów: najlepszy moment na zakup i sprzedaż, fragment o największej sumie, woda między murami. Zobaczysz, jak to się dzieje, krok po kroku.',
    ),
    karty([
        ['CZĘŚĆ 01–03', 'Rekordy', 'Największa i najmniejsza liczba do tej pory, od czego zacząć liczenie i to samo czytane od końca.'],
        ['CZĘŚĆ 04–05', 'Dwie strony i pary', 'Rekord z lewej razem z rekordem z prawej. Najlepsza para: najpierw kup, potem sprzedaj.'],
        ['CZĘŚĆ 06–07', 'Wzory i sumy', 'Rozbijanie wzoru na dwie osobne części oraz fragment o największej sumie w jednej pętli.'],
        ['CZĘŚĆ 08–09', 'Sztuczki olimpijskie', 'Rekord z gotowych wyników, dwa fragmenty naraz, oś cen, NWD, przedziały i plansza.'],
    ]),
    uwaga('Jak się uczyć z tej lekcji', 'Każdą część czytaj z kartką. Gdy widzisz tablicę, <strong>policz ją najpierw bez podglądania</strong>. Programy przepisuj, nie kopiuj. Po każdej części czeka pięć ćwiczeń: otwierają się w sprawdzarce, wklejasz tam cały program i klikasz <strong>Wyślij</strong>. Zrób co najmniej trzy z pięciu, zanim pójdziesz dalej. Jeśli jakaś część wyda Ci się trudna, wróć do niej następnego dnia — to normalne.'),
    pod('Mapa lekcji'),
    `<div class="spis reveal">
<!-- spis -->
<!-- /spis -->
<a class="spis-pozycja" href="#olimpiada"><span class="spis-nr">OIJ</span><span class="spis-nazwa">Prawdziwe zadania z olimpiad</span><span class="spis-liczba">12 zadań</span></a>
<a class="spis-pozycja" href="#porady"><span class="spis-nr">!</span><span class="spis-nazwa">Częste błędy i dobre praktyki</span><span class="spis-liczba">ściąga</span></a>
</div>`,
);

// ================================================================== 01
const SKOKI = [210, 240, 225, 260, 250, 270, 265], REK = [210, 240, 240, 260, 260, 270, 270];
const cz1 = czesc('rekord', '01', 'Rekord', 'Rekord do tej pory',
    tekst(
        'Zosia trenuje skok w dal. Zapisuje w zeszycie długość każdego skoku w centymetrach. Obok, w drugiej kolumnie, trener dopisuje <strong>jej rekord</strong>, czyli najdłuższy skok <strong>do tej pory</strong>.',
    ),
    rysunek(tab('a', SKOKI), tab('rekord', REK, 1, { 1: 'ok', 2: 'ok', 4: 'ok', 6: 'ok' }), opis('Zielone pola: skoki, w których padł nowy rekord.')),
    tekst(
        'Prześledź to powoli, skok po skoku:',
        '<ul><li>Skok 1: 210. To pierwszy skok, więc od razu jest rekordem.</li><li>Skok 2: 240. Dalej niż 210, więc rekord rośnie do 240.</li><li>Skok 3: 225. Bliżej niż rekord. Rekord <strong>zostaje</strong>: 240.</li><li>Skok 4: 260. Nowy rekord.</li><li>Skok 5: 250. Rekord dalej wynosi 260.</li></ul>',
        'Druga kolumna to właśnie <strong>maksimum prefiksowe</strong>. „Maksimum” to największa liczba, a „prefiks” znasz z sum prefiksowych: to początkowy kawałek ciągu, od pierwszego miejsca do i-tego.',
    ),
    pod('Tablica pm'),
    obok([
        'Umówmy się na nazwę <strong>pm</strong> (prefiksowe maksimum):',
        wzorek('pm[i] = największa z liczb a[1], a[2], …, a[i]'),
        'Przeczytaj to tak: „pm[i] to rekord po i liczbach”.',
        'Na przykład pm[5] patrzy na pięć pierwszych liczb: 210, 240, 225, 260 i 250. Największa jest 260, więc pm[5] = 260. Liczby numer 6 i 7 jeszcze go nie obchodzą. One są w przyszłości.',
    ], rysunek(
        tab('a', SKOKI, 1, zakres(1, 5, 'hl')), tab('pm', REK, 1, { 5: 'ok' }),
        opis('pm[5] zależy tylko od zielonych pól a[1], …, a[5].'),
    )),
    pod('Sposób pierwszy, wolny'),
    obok(kod('wolno.cpp', R`
int n;
cin >> n;
vector<int> a(n + 1);
for (int i = 1; i <= n; i++) cin >> a[i];

for (int i = 1; i <= n; i++) {
    int rekord = a[1];
    for (int j = 1; j <= i; j++) {     // od nowa od początku!
        rekord = max(rekord, a[j]);
    }
    cout << rekord << " ";
}`, [['7\n210 240 225 260 250 270 265', '210 240 240 260 260 270 270']]), [
        'Dla każdego i oglądamy wszystkie liczby od początku. Wynik jest dobry, ale policzmy kroki: 1 + 2 + 3 + … + n, czyli około n² / 2.',
        'Dla n = 1000 to pół miliona i nic się nie dzieje. Dla n = 200 000 to już <strong>20 miliardów</strong> kroków, ponad trzy minuty czekania.',
        'A przecież trener Zosi nie ogląda całego zeszytu po każdym skoku! Patrzy tylko na <strong>ostatni wpisany rekord</strong>.',
    ]),
    pod('Sposób drugi: zapytaj poprzednika'),
    tekst(
        'Trener zna rekord po czterech skokach: 260. Zosia skacze piąty raz: 250. Jaki jest rekord po pięciu skokach? Wystarczy porównać <strong>dwie liczby</strong>: stary rekord i nowy skok. Większa z nich to nowy rekord.',
        wzorek('pm[i] = max(pm[i − 1], a[i])'),
        'Czy na pewno nic nam nie umknie? Nie. Wszystkie wcześniejsze skoki „siedzą” już w starym rekordzie. Jeśli któryś był dłuższy, to stary rekord jest co najmniej taki długi.',
    ),
    tabela(['i', 'a[i]', 'stary rekord pm[i − 1]', 'max(stary, a[i])', 'co się stało'], [
        ['1', '210', '—', '<strong>210</strong>', '<span class="ok-t">pierwszy skok</span>'],
        ['2', '240', '210', '<strong>240</strong>', '<span class="ok-t">nowy rekord</span>'],
        ['3', '225', '240', '<strong>240</strong>', 'bez zmian'],
        ['4', '260', '240', '<strong>260</strong>', '<span class="ok-t">nowy rekord</span>'],
        ['5', '250', '260', '<strong>260</strong>', 'bez zmian'],
        ['6', '270', '260', '<strong>270</strong>', '<span class="ok-t">nowy rekord</span>'],
        ['7', '265', '270', '<strong>270</strong>', 'bez zmian'],
    ], 'slad'),
    obok(kod('rekordy.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1), pm(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];

    for (int i = 1; i <= n; i++) {
        pm[i] = max(pm[i - 1], a[i]);
    }

    for (int i = 1; i <= n; i++) cout << pm[i] << " ";
    cout << "\n";
    return 0;
}`, [['7\n210 240 225 260 250 270 265', '210 240 240 260 260 270 270']]), [
        'Porównaj to z sumami prefiksowymi:',
        '<ul><li>suma: <code>P[i] = P[i - 1] + a[i];</code></li><li>rekord: <code>pm[i] = max(pm[i - 1], a[i]);</code></li></ul>',
        'Ten sam szkielet! Zamiast „dodaj” jest „weź większą”. Dlatego ten temat stoi na roadmapie tuż obok.',
        'Pole pm[0] = 0 to rekord, zanim cokolwiek się wydarzyło. Przy długościach skoków zero jest bezpieczne, bo każdy skok jest dłuższy. W części 2 zobaczysz, kiedy zero <strong>psuje</strong> wynik.',
        'Jedno porównanie na liczbę, razem n kroków. Dla 200 000 liczb to mgnienie oka.',
    ]),
    pod('Zobacz to w ruchu'),
    tekst('Klikaj „Krok” i za każdym razem <strong>najpierw powiedz na głos</strong>, jaki będzie nowy rekord. Pozioma linia to rekord. Zauważ, że nigdy nie opada.'),
    anim('w-rekord', 'Rekord idzie od lewej do prawej', 'data-v="4,2,5,3,3,7,6,8" data-tryb="max"', '<div class="sl-rys"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>', STEROWANIE),
    pod('Trzy rzeczy, które zawsze są prawdziwe'),
    tekst(
        'Popatrz na dowolną tablicę pm. Zawsze zobaczysz to samo:',
        '<ol><li><strong>Nigdy nie maleje.</strong> Rekord może stać w miejscu albo rosnąć. Wygląda jak schody, które idą tylko w górę.</li><li><strong>pm[i] jest co najmniej tak duże jak a[i].</strong> Rekord nie może być mniejszy od liczby, która właśnie przyszła.</li><li><strong>Ostatnie pole, pm[n], to maksimum całego ciągu.</strong></li></ol>',
        'Te trzy zdania to darmowy test. Jeśli Twoja tablica pm gdzieś <strong>maleje</strong>, w programie jest błąd i nie trzeba nawet sprawdzać liczb.',
    ),
    pod('Czasem wystarczy jedna zmienna'),
    obok(kod('jedna_zmienna.cpp', R`
int n, rekord = 0;
cin >> n;
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    rekord = max(rekord, x);
    cout << rekord << " ";
}`, [['7\n210 240 225 260 250 270 265', '210 240 240 260 260 270 270']]), [
        'Do policzenia następnego rekordu potrzebny jest tylko poprzedni. Całej tablicy wcale nie trzeba pamiętać.',
        'Kiedy więc robić tablicę? Wtedy, gdy będziesz <strong>wracać</strong> do rekordów z różnych miejsc: bo są pytania albo bo rekord z lewej trzeba połączyć z czymś z prawej (część 4).',
        'Zasada na start: jeśli odpowiedź wypisujesz od razu w pętli, wystarczy zmienna. Jeśli potem — zrób tablicę.',
    ]),
    pod('Pytania o początek ciągu'),
    obok([
        'Dziennikarze pytają: „jaki był rekord Zosi po k skokach?”. Pytań jest bardzo dużo, a k za każdym razem inne.',
        'Raz budujesz tablicę pm. Potem każda odpowiedź to <strong>jeden odczyt</strong>: pm[k]. Dokładnie jak przy sumach prefiksowych, tylko że nic nie trzeba odejmować.',
        'Razem n kroków na budowę i q na pytania, czyli O(n + q).',
    ], kod('pytania.cpp', R`
int n, q;
cin >> n >> q;
vector<int> pm(n + 1, 0);
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    pm[i] = max(pm[i - 1], x);
}
while (q--) {
    int k;
    cin >> k;
    cout << pm[k] << "\n";
}`, [['7 3\n210 240 225 260 250 270 265\n3\n1\n7', '240\n210\n270']])),
    pod('Kiedy dokładnie pada rekord?'),
    tekst(
        'Wiele zadań pyta nie o sam rekord, tylko o <strong>chwilę</strong>, w której padł. Nowa liczba bije rekord, gdy jest <strong>większa od wszystkich wcześniejszych</strong>. Czyli większa od starego rekordu:',
        wzorek('a[i] &gt; pm[i − 1]'),
        'Zwróć uwagę na dwa szczegóły. Porównujemy ze <strong>starym</strong> rekordem, czyli z pm[i − 1], a nie z pm[i]. Warunek a[i] &gt; pm[i] nigdy nie będzie prawdziwy, bo pm[i] już zawiera a[i]! I po drugie: znak jest ostry. Skok o długości równej rekordowi tylko go <strong>wyrównuje</strong>.',
    ),
    obok(kod('ile_rekordow.cpp', R`
int n, rekord = 0, ile = 0;
cin >> n;
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    if (x > rekord) {              // najpierw porównaj ze starym
        rekord = x;                // dopiero potem popraw
        ile++;
        cout << "skok " << i << ": nowy rekord " << x << "\n";
    }
}
cout << "razem: " << ile << "\n";`, [['6\n210 240 240 235 251 250', 'skok 1: nowy rekord 210\nskok 2: nowy rekord 240\nskok 5: nowy rekord 251\nrazem: 3']]), [
        'Skok 3 ma 240, czyli tyle samo co rekord. Warunek 240 &gt; 240 jest fałszywy, więc rekord się nie liczy.',
        'Gdyby zadanie mówiło „wyrównanie też się liczy”, wystarczy zmienić &gt; na &gt;=. Zawsze szukaj tego zdania w treści!',
        'Kolejność wewnątrz pętli jest święta: <strong>porównaj, potem popraw</strong>. Gdy zrobisz odwrotnie, każda liczba porówna się sama ze sobą.',
    ]),
    pod('Przykład: jak daleko do rekordu?'),
    obok([
        'Biegaczka na każdym treningu mierzy, ile kroków zrobiła. Chce wiedzieć, ile kroków brakuje jej danego dnia do rekordu.',
        'Odpowiedź dla dnia i to <strong>pm[i] − a[i]</strong>. Jeśli właśnie padł rekord, wychodzi 0.',
        'Te różnice pokażą się jeszcze wiele razy: przy zjazdach, przy wodzie między murami, przy dokładaniu cegieł. Zapamiętaj obrazek: to odległość słupka od poziomej linii rekordu.',
    ], rysunek(
        tab('a', [6, 9, 4, 7, 12, 10]), tab('pm', [6, 9, 9, 9, 12, 12]), tab('brak', [0, 0, 5, 2, 0, 2], 1, { 1: 'ok', 2: 'ok', 5: 'ok' }),
        opis('pm[3] − a[3] = 9 − 4 = 5.'),
    )),
    kartka('Policz rekordy', 'Ciąg: <b>5, 3, 8, 8, 2, 9, 1</b>. Wypisz tablicę pm. Ile razy padł rekord, jeśli wyrównanie się nie liczy? W którym miejscu liczba jest najdalej od rekordu?',
        'pm = <b>5, 5, 8, 8, 8, 9, 9</b>. Rekord padł <b>3 razy</b>: liczby 5, 8 i 9. Druga ósemka tylko wyrównuje. Najdalej od rekordu jest ostatnia liczba: 9 − 1 = 8.'),
    quiz('Najpierw policz w głowie albo na kartce, dopiero potem kliknij „Pokaż odpowiedź”.', [
        { p: 'pm[6] = 40, a[7] = 35. Ile wynosi pm[7]?', o: '40', d: 'max(40, 35) = 40. Rekord się nie zmienia.' },
        { p: 'Czy tablica 3, 5, 5, 4, 7 może być tablicą pm jakiegoś ciągu?', o: 'NIE', d: 'Po piątce stoi czwórka, a rekord nigdy nie maleje.' },
        { p: 'Ciąg jest malejący: 9, 7, 4, 2. Jak wygląda pm?', o: '9 9 9 9', d: 'Pierwsza liczba jest największa, więc rekord stoi w miejscu.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 2, 6, 6, 1, 7};
int r = 0, ile = 0;
for (int i = 1; i <= 5; i++) {
    if (a[i] > r) { r = a[i]; ile++; }
}
cout << r << " " << ile;`, o: '7 3', d: 'Rekordy: 2, 6 i 7. Druga szóstka nie jest większa od rekordu.' },
        { p: 'A teraz? Zmienił się tylko jeden znak.', k: R`vector<int> a = {0, 2, 6, 6, 1, 7};
int r = 0, ile = 0;
for (int i = 1; i <= 5; i++) {
    if (a[i] >= r) { r = a[i]; ile++; }
}
cout << r << " " << ile;`, o: '7 4', d: 'Znak >= liczy także wyrównanie rekordu, więc druga szóstka wchodzi do licznika.' },
    ]),
    cwiczenia(1),
);

// ================================================================== 02
const MROZ = [-3, -7, -5, -12, -8];
const cz2 = czesc('minimum', '02', 'Minimum i start', 'Minimum, wartość startowa i miejsce rekordu',
    tekst(
        'Rekord nie musi oznaczać „najwięcej”. Najniższa cena, najszybszy bieg, najzimniejsza noc — to też rekordy, tylko szukamy <strong>najmniejszej</strong> liczby. Tablicę takich rekordów nazwiemy <strong>pn</strong> (prefiksowe najmniejsze).',
        wzorek('pn[i] = min(pn[i − 1], a[i])'),
        'Zmieniło się jedno słowo: max na min. Reszta zostaje. Tablica pn <strong>nigdy nie rośnie</strong>: to schody, które idą tylko w dół.',
    ),
    rysunek(tab('cena', [80, 95, 70, 75, 60, 90]), tab('pn', [80, 80, 70, 70, 60, 60], 1, { 1: 'ok', 3: 'ok', 5: 'ok' }), opis('Najniższa cena do tej pory. Zielone: dni, w których padła nowa najniższa cena.')),
    pod('Pułapka: od czego zacząć?'),
    tekst(
        'W poprzedniej części pisaliśmy <code>rekord = 0</code>. Zróbmy to samo dla minimum i zobaczmy, co się stanie.',
    ),
    obok(kod('zle_minimum.cpp', R`
int n, mini = 0;                   // źle!
cin >> n;
for (int i = 1; i <= n; i++) {
    int x;
    cin >> x;
    mini = min(mini, x);
    cout << mini << " ";
}`, [['6\n80 95 70 75 60 90', '0 0 0 0 0 0']], { zle: true }), [
        'Same zera! Program porównał 80 z zerem i uznał, że zero jest mniejsze. Tyle że <strong>zera nie było w danych</strong>. Program znalazł „rekord”, którego nikt nie ustanowił.',
        'To samo dzieje się z maksimum, gdy liczby mogą być ujemne. Temperatury −3, −7, −5: największa to −3. Program zaczynający od zera powie, że 0.',
        'Wniosek: <strong>wartość startowa nie może wygrać z prawdziwymi liczbami</strong>.',
    ]),
    pod('Dwa bezpieczne sposoby'),
    obok([
        '<strong>Sposób 1. Zacznij od pierwszej liczby.</strong> Po jednej liczbie rekordem jest ona sama i nie da się pomylić.',
        '<strong>Sposób 2. Zacznij od „nieskończoności”.</strong> Dla minimum weź liczbę większą niż wszystko, co może się pojawić, a dla maksimum mniejszą niż wszystko. Pierwsza prawdziwa liczba od razu ją pobije.',
        'Sposób 2 jest wygodniejszy, gdy potrzebujesz pola numer 0, na przykład pn[0]. Taką sztuczną liczbę na brzegu nazywa się <strong>wartownikiem</strong>. Stoi na straży i sprawia, że nie musisz pisać osobnego ifa na pierwszy element.',
    ], kod('dwa_starty.cpp', R`
int n;
cin >> n;
vector<int> a(n + 1);
for (int i = 1; i <= n; i++) cin >> a[i];

int mini = a[1];                   // sposób 1
for (int i = 2; i <= n; i++) mini = min(mini, a[i]);

const int INF = 2000000000;        // sposób 2
vector<int> pn(n + 1, INF);
for (int i = 1; i <= n; i++) pn[i] = min(pn[i - 1], a[i]);

cout << mini << " " << pn[n] << "\n";`, [['6\n80 95 70 75 60 90', '60 60'], ['3\n-3 -7 -5', '-7 -7']])),
    tabela(['szukasz', 'liczby w zadaniu', 'dobry start', 'zły start'], [
        ['maksimum', 'od 0 w górę', '<code>0</code>, a[1] albo −INF', '—'],
        ['maksimum', 'mogą być ujemne', '<code>-INF</code> albo a[1]', '<span class="zle-t">0</span>'],
        ['minimum', 'jakiekolwiek', '<code>INF</code> albo a[1]', '<span class="zle-t">0</span>'],
        ['minimum', 'do 10¹⁸ (long long)', '<code>4000000000000000000LL</code>', '<span class="zle-t">2 000 000 000</span>'],
    ], 'luzna'),
    uwaga('INF też ma swoje granice', 'Liczba 2 000 000 000 mieści się jeszcze w int, ale <code>INF + INF</code> już nie. Jeśli będziesz do wartownika coś dodawać, trzymaj wszystko w <code>long long</code>. I zawsze sprawdź w treści, jak duże mogą być liczby: wartownik musi być <strong>większy od każdej z nich</strong>.'),
    tekst('Pobaw się wartością startową. Ustaw ją na zero i zobacz, co wychodzi. Potem znajdź największą, która jeszcze niczego nie psuje.'),
    anim('w-start', 'Maksimum prefiksowe z różnym startem', 'data-v="-3,-7,-5,-1,-8,-2"', `<div class="suwak-wiersz">${suwak('start', 'st-s', -12, 6, 0, 'Wartość startowa')}</div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>`),
    pod('Najniższa i najwyższa naraz'),
    obok([
        'Nic nie stoi na przeszkodzie, żeby w jednej pętli prowadzić <strong>dwa rekordy</strong>. Ich różnica to <strong>rozstęp</strong>: jak bardzo liczby różniły się do tej pory.',
        'Temperatury z pięciu nocy: −3, −7, −5, −12, −8. Po każdej nocy znamy najcieplejszą i najzimniejszą.',
        'Rozstęp też nigdy nie maleje. Maksimum idzie tylko w górę, minimum tylko w dół, więc mogą się od siebie wyłącznie oddalać.',
    ], rysunek(
        tab('a', MROZ), tab('pm', [-3, -3, -3, -3, -3]), tab('pn', [-3, -7, -7, -12, -12]), tab('pm−pn', [0, 4, 4, 9, 9], 1, { 5: 'ok' }),
        opis('−3 − (−12) = 9 stopni różnicy.'),
    )),
    pod('Gdzie padł rekord?'),
    tekst('Często oprócz samej liczby potrzebny jest jej <strong>numer</strong>: który dzień, który zawodnik. Dokładamy drugą zmienną. Trzeba ją poprawiać <strong>razem</strong> z rekordem, w tym samym ifie.'),
    obok(kod('gdzie_rekord.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    int gdzie = 1;                 // numer najniższej ceny
    for (int i = 2; i <= n; i++) {
        if (a[i] < a[gdzie]) gdzie = i;
    }
    cout << a[gdzie] << " w dniu " << gdzie << "\n";
    return 0;
}`, [['6\n80 60 70 75 60 90', '60 w dniu 2']]), [
        'Sprytnie: wystarczy pamiętać <strong>sam numer</strong>. Wartość odczytasz jako a[gdzie].',
        'Cena 60 była dwa razy, w dniu 2 i w dniu 5. Program podał dzień 2. Dlaczego? Bo znak &lt; jest ostry: w dniu 5 mamy 60 &lt; 60, czyli fałsz.',
        '<ul><li><code>&lt;</code> zostawia <strong>pierwszy</strong> rekord,</li><li><code>&lt;=</code> przeskakuje na <strong>ostatni</strong>.</li></ul>',
        'Zdanie „jeśli jest kilka, wybierz najwcześniejszy” albo „…najpóźniejszy” to właśnie wybór między tymi dwoma znakami.',
    ]),
    pod('Rekord przed dniem i'),
    tekst(
        'Czasem dzisiejsza liczba <strong>nie ma prawa</strong> brać udziału w porównaniu. „Skoczek dostaje premię, jeśli pobije rekord sprzed swojego skoku”. „Gość siada obok najmłodszej osoby, która przyszła <em>przed nim</em>”. Wtedy interesuje nas pn[i − 1] albo pm[i − 1], a nie pole numer i.',
    ),
    obok(rysunek(
        tab('a', [30, 25, 40, 22]), tab('pn', ['INF', 30, 25, 25, 22], 0, { 2: 'hl' }),
        opis('Dla i = 3 najmniejsza liczba <b>przed</b> nim to pn[2] = 25.'),
    ), [
        'Z tablicą to proste: czytasz pole o jeden wcześniejsze.',
        'Z jedną zmienną wszystko zależy od <strong>kolejności w pętli</strong>:',
        '<ol><li>najpierw <strong>użyj</strong> zmiennej mini (siedzi w niej rekord bez dzisiejszej liczby),</li><li>potem ją <strong>popraw</strong>: <code>mini = min(mini, a[i])</code>.</li></ol>',
        'Zapamiętaj to jako „<strong>najpierw pytaj, potem dopisz</strong>”. To zdanie będzie wracać do końca lekcji.',
    ]),
    pod('Czego nie da się zrobić: maksimum od l do r'),
    tekst(
        'Sumę od l do r dostawaliśmy odejmowaniem: P[r] − P[l − 1]. Czy maksimum od l do r to jakieś działanie na pm[r] i pm[l − 1]? <strong>Nie.</strong> Zobacz dlaczego.',
    ),
    obok(rysunek(
        tab('a', [9, 2, 5, 3], 1, zakres(2, 4, 'hl')), tab('pm', [9, 9, 9, 9], 1),
        opis('Pytanie o maksimum od 2 do 4.'),
        tab('a', [9, 8, 1, 7], 1, zakres(2, 4, 'hl')), tab('pm', [9, 9, 9, 9], 1),
        opis('Inny ciąg, ta sama tablica pm.'),
    ), [
        'Oba ciągi mają identyczną tablicę pm: same dziewiątki. A odpowiedzi są różne: 5 i 8.',
        'Skoro z tej samej tablicy miałyby wyjść dwie różne odpowiedzi, to żaden wzór nie pomoże. Informacja <strong>zginęła</strong>. Duża dziewiątka z przodu zasłoniła wszystko, co było za nią.',
        'Dodawanie da się cofnąć odejmowaniem. „Weź większą” cofnąć się nie da.',
        'Maksima prefiksowe odpowiadają tylko na pytania <strong>od samego początku</strong> (albo, w części 3, do samego końca). Na dowolne przedziały są inne narzędzia, które poznasz dużo później. Zdziwisz się jednak, jak wiele zadań obywa się bez nich.',
    ]),
    kartka('Wybierz start i znak', 'Dla każdego zadania podaj bezpieczną wartość startową i znak porównania: a) największa głębokość jeziora w metrach pod poziomem morza, zapisana liczbami ujemnymi (szukasz najmniejszej liczby), pierwszy taki pomiar; b) najlepszy wynik testu od 0 do 100, ostatnia osoba z takim wynikiem.',
        'a) Minimum: start od <b>INF</b> albo pierwszej liczby, znak <b>&lt;</b> (pierwszy). Zero też by przeszło, bo wszystkie liczby są ujemne, ale to proszenie się o kłopoty. b) Maksimum: start od <b>−1</b> albo pierwszej liczby, znak <b>&gt;=</b> (ostatni).'),
    quiz('Uważaj na wartości startowe i na znaki.', [
        { p: 'Ciąg: 4, −2, 6, −2, −5. Jak wygląda pn?', o: '4 -2 -2 -2 -5', d: 'Minimum nigdy nie rośnie, więc szóstka niczego nie zmienia.' },
        { p: 'pm[5] = 12 i pm[8] = 12. Czy maksimum liczb od 6 do 8 to na pewno 12?', o: 'NIE', d: 'Dwunastka mogła stać wśród pierwszych pięciu liczb, a dalej mogły być same jedynki.' },
        { p: 'pm[5] = 12 i pm[8] = 20. Jakie jest maksimum liczb od 6 do 8?', o: '20', d: 'Rekord wzrósł dopiero po piątej liczbie, więc dwudziestka musi stać na miejscu 6, 7 albo 8. Gdy rekord urósł, odpowiedź znamy.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 5, 2, 7, 2, 9};
int g = 1;
for (int i = 2; i <= 5; i++) if (a[i] <= a[g]) g = i;
cout << g;`, o: '4', d: 'Dwójka stoi na miejscach 2 i 4. Znak <= przeskakuje na późniejszą.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 8, 6, 9, 5};
int mini = 1000;
for (int i = 1; i <= 4; i++) {
    if (a[i] < mini) cout << "T";
    else cout << "N";
    mini = min(mini, a[i]);
}`, o: 'TTNT', d: 'Najpierw pytamy, potem dopisujemy. Rekordy zimna: 8, 6 i 5. Dziewiątka nie jest mniejsza od 6.' },
    ]),
    cwiczenia(2),
);

// ================================================================== 03
const BILET = [90, 85, 99, 87, 92, 95];
const cz3 = czesc('sufiksy', '03', 'Od końca', 'Rekord od końca: sufiksy',
    tekst(
        'Chcesz kupić konsolę. Pieniądze będziesz mieć od dnia 3. Znasz ceny na wszystkie sześć dni. Ile najmniej zapłacisz? Dni 1 i 2 już przepadły. Interesuje Cię najniższa cena <strong>od dnia 3 do końca</strong>.',
    ),
    obok(rysunek(
        tab('a', BILET, 1, zakres(3, 6, 'hl')), opis('Od dnia 3: 99, 87, 92, 95. Najtaniej: 87.'),
    ), [
        'Kawałek od i do końca nazywa się <strong>sufiksem</strong>. Prefiks to początek ciągu, sufiks to jego koniec. (Tak samo w języku: w słowie „kotek” prefiksem jest „kot”, a sufiksem „tek”).',
        'Tablica pn tu nie pomoże: ona patrzy zawsze od początku i uparcie pamięta cenę 85, której już nie można dostać.',
        'Potrzebujemy tablicy, która patrzy <strong>w drugą stronę</strong>.',
    ]),
    pod('Tablice sm i sn'),
    tekst(
        'Nazwijmy <strong>sm[i]</strong> największą, a <strong>sn[i]</strong> najmniejszą liczbę spośród a[i], a[i + 1], …, a[n].',
        wzorek('sm[i] = max(sm[i + 1], a[i])&nbsp;&nbsp;&nbsp;&nbsp;sn[i] = min(sn[i + 1], a[i])'),
        'Porównaj ze zwykłą wersją. Prefiks pyta sąsiada z <strong>lewej</strong> (i − 1). Sufiks pyta sąsiada z <strong>prawej</strong> (i + 1). Skoro sm[i] potrzebuje sm[i + 1], to tamto pole musi być gotowe wcześniej. Dlatego pętla idzie <strong>od n do 1</strong>.',
    ),
    obok(kod('od_konca.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    cin >> n >> q;
    const int INF = 2000000000;
    vector<int> a(n + 2), sn(n + 2, INF);
    for (int i = 1; i <= n; i++) cin >> a[i];

    for (int i = n; i >= 1; i--) {     // od końca!
        sn[i] = min(sn[i + 1], a[i]);
    }

    while (q--) {
        int k;
        cin >> k;
        cout << sn[k] << "\n";
    }
    return 0;
}`, [['6 3\n90 85 99 87 92 95\n1\n3\n6', '85\n87\n95']]), [
        'Trzy różnice w porównaniu z prefiksem:',
        '<ol><li>pętla <code>for (int i = n; i &gt;= 1; i--)</code>,</li><li>w środku <code>i + 1</code> zamiast <code>i - 1</code>,</li><li>rozmiar tablicy <strong>n + 2</strong>, bo dla i = n czytamy pole n + 1.</li></ol>',
        'Pole sn[n + 1] to znowu wartownik. „Najtaniej po ostatnim dniu” nie istnieje, więc wpisujemy INF. Dla maksimów z liczb nieujemnych wystarczy tam 0.',
    ]),
    tabela(['i (od końca)', 'a[i]', 'sn[i + 1]', 'sn[i]'], [
        ['6', '95', 'INF', '<strong>95</strong>'],
        ['5', '92', '95', '<strong>92</strong>'],
        ['4', '87', '92', '<strong>87</strong>'],
        ['3', '99', '87', '<strong>87</strong>'],
        ['2', '85', '87', '<strong>85</strong>'],
        ['1', '90', '85', '<strong>85</strong>'],
    ], 'slad'),
    pod('Zobacz różnicę'),
    tekst('Te same liczby co w części 1, ale teraz rekord wędruje od prawej do lewej. Przed każdym kliknięciem powiedz, co wpiszemy w następne pole.'),
    anim('w-rekord', 'Rekord idzie od prawej do lewej', 'data-v="4,8,5,7,3,3,6,2" data-tryb="smax"', '<div class="sl-rys"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>', STEROWANIE),
    obok([
        'Zestawmy obie tablice maksimów dla jednego ciągu.',
        '<ul><li>pm od lewej do prawej <strong>rośnie</strong> (albo stoi),</li><li>sm od lewej do prawej <strong>maleje</strong> (albo stoi).</li></ul>',
        'Oba rekordy spotykają się w największej liczbie całego ciągu. Tu jest nią 8 na miejscu 2: od tego miejsca pm ma już same ósemki, a sm do tego miejsca też ma ósemki.',
        'Ta wiedza przyda się w zadaniach, w których palec może iść tylko w jedną stronę.',
    ], rysunek(
        tab('a', [4, 8, 5, 7, 3, 3, 6, 2], 1, { 2: 'hl' }), tab('pm', [4, 8, 8, 8, 8, 8, 8, 8], 1, zakres(2, 8, 'ok')), tab('sm', [8, 8, 7, 7, 6, 6, 6, 2], 1, zakres(1, 2, 'ok')),
        opis('pm to schody w górę, sm to schody w dół.'),
    )),
    pod('Przykład: kto widzi morze?'),
    obok([
        'Bloki stoją w rzędzie, a morze jest po prawej. Z bloku i widać morze, gdy jest <strong>wyższy od wszystkich na prawo</strong>, czyli gdy jest wyższy od najwyższego z nich:',
        wzorek('a[i] &gt; sm[i + 1]'),
        'Uwaga na numer! Nie sm[i], bo sm[i] zawiera już sam blok i. To ta sama pułapka, co przy pm[i − 1], tylko w lustrze.',
        'Ostatni blok zawsze widzi morze: sm[n + 1] = 0, a każdy blok ma więcej niż 0 pięter.',
    ], kod('morze.cpp', R`
int n;
cin >> n;
vector<int> a(n + 2), sm(n + 2, 0);
for (int i = 1; i <= n; i++) cin >> a[i];
for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);

for (int i = 1; i <= n; i++) {
    if (a[i] > sm[i + 1]) cout << i << " ";
}
cout << "\n";`, [['6\n3 9 5 7 7 4', '2 5 6']])),
    tekst(
        'Prześledźmy: blok 2 ma 9 pięter, na prawo najwyższy ma 7, więc widzi. Blok 4 ma 7, ale blok 5 też ma 7 i zasłania, bo 7 &gt; 7 to fałsz. Blok 5: na prawo jest tylko 4, widzi. Blok 6 stoi na końcu, widzi.',
    ),
    pod('Czy da się bez tablicy?'),
    obok([
        'Przy prefiksach czasem wystarczała jedna zmienna. Tu też, ale trzeba <strong>iść od końca</strong>, a do tego liczby muszą być już wczytane. Tablica a zostaje, tablica sm może zniknąć.',
        'Jest haczyk: idąc od końca, znajdujesz odpowiedzi w <strong>odwrotnej kolejności</strong>. Program obok wypisuje bloki od prawej do lewej.',
        'Jeśli zadanie chce je rosnąco, zapisz je do vectora i na końcu odwróć: <code>reverse(w.begin(), w.end())</code>.',
    ], kod('morze_jedna_zmienna.cpp', R`
int n;
cin >> n;
vector<int> a(n + 1);
for (int i = 1; i <= n; i++) cin >> a[i];

int najwyzszy = 0;                 // na prawo od i
for (int i = n; i >= 1; i--) {
    if (a[i] > najwyzszy) cout << i << " ";
    najwyzszy = max(najwyzszy, a[i]);
}
cout << "\n";`, [['6\n3 9 5 7 7 4', '6 5 2']])),
    pod('Przykład: na którą okazję spóźnił się klient?'),
    tekst(
        'Klient z dnia i zna przyszłe ceny i kupi w najtańszym dniu od i do końca. Zapłaci sn[i]. Najniższa cena w całym ciągu to sn[1]. Jeśli sn[i] &gt; sn[1], klient <strong>przyszedł za późno</strong>: najlepsza okazja była przed nim.',
        'Zauważ, że sn[1] i pn[n] to ta sama liczba. Obie patrzą na cały ciąg, tylko z różnych stron.',
    ),
    uwaga('Najczęstszy błąd w tej części', 'Pętla od 1 do n z wnętrzem <code>sm[i] = max(sm[i + 1], a[i])</code>. Program się skompiluje i nawet coś wypisze, ale pole sm[i + 1] nie jest jeszcze policzone, stoi w nim wartownik. Wyjdzie sm[i] = a[i]. Zapamiętaj: <strong>czytam i + 1, więc idę od końca</strong>.'),
    kartka('Dwie tablice z jednego ciągu', 'Ciąg: <b>6, 2, 9, 4, 7, 1</b>. Wypisz sm oraz sn. Które bloki widzą morze po prawej?',
        'sm = <b>9, 9, 9, 7, 7, 1</b>. sn = <b>1, 1, 1, 1, 1, 1</b>, bo jedynka stoi na samym końcu. Morze widzą bloki o numerach <b>3, 5 i 6</b> (wysokości 9, 7, 1).'),
    quiz('W głowie zawsze zaczynaj od ostatniej liczby.', [
        { p: 'sm[8] = 15, a[7] = 20. Ile wynosi sm[7]?', o: '20', d: 'max(15, 20) = 20.' },
        { p: 'Ciąg rosnący: 1, 3, 4, 8. Jak wygląda sm?', o: '8 8 8 8', d: 'Największa liczba stoi na końcu, więc należy do każdego sufiksu.' },
        { p: 'n = 10. Jaki rozmiar musi mieć vector sm, żeby czytanie sm[n + 1] było bezpieczne?', o: '12', d: 'Pola od 0 do 11 to razem 12, czyli n + 2.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 4, 1, 3, 2};
int m = 100;
for (int i = 4; i >= 1; i--) {
    m = min(m, a[i]);
    cout << m << " ";
}`, o: '2 2 1 1', d: 'Idziemy od końca: 2, potem min(2, 3) = 2, min(2, 1) = 1, min(1, 4) = 1. W tablicy sn te liczby stałyby w odwrotnej kolejności: 1 1 2 2.' },
        { p: 'Co wypisze program? Pętla idzie w złą stronę!', k: R`vector<int> a = {0, 4, 1, 3, 2, 0}, sm(6, 0);
for (int i = 1; i <= 4; i++) sm[i] = max(sm[i + 1], a[i]);
cout << sm[1] << " " << sm[2] << " " << sm[3] << " " << sm[4];`, o: '4 1 3 2', d: 'Prawy sąsiad jest jeszcze zerem, więc wychodzi po prostu ciąg a. Dobrze byłoby 4 3 3 2.' },
    ]),
    cwiczenia(3),
);

// ================================================================== 04
const POMIAR = [7, 3, 9, 4, 6, 5];
const cz4 = czesc('dwie-strony', '04', 'Dwie strony', 'Dwie strony naraz: z lewej i z prawej',
    tekst(
        'Masz rekord z lewej i rekord z prawej. Osobno każdy odpowiada na proste pytania. Razem potrafią dużo więcej, bo stojąc w dowolnym miejscu, <strong>od ręki wiesz, co jest największe przed Tobą i co za Tobą</strong>.',
    ),
    pod('Największa liczba bez jednej'),
    obok([
        'Zadanie: dla każdego i powiedz, jaka jest największa liczba, gdy <strong>pominiemy a[i]</strong>.',
        'Po wyjęciu a[i] zostają dwa kawałki: prefiks od 1 do i − 1 oraz sufiks od i + 1 do n. Największa liczba z całości to większa z dwóch największych:',
        wzorek('max(pm[i − 1], sm[i + 1])'),
        'Dla i = 3 z lewej najwięcej jest 7, z prawej 6. Bez dziewiątki największa jest więc siódemka.',
    ], rysunek(
        tab('a', POMIAR, 1, { 1: 'hl', 2: 'hl', 3: 'szare', 4: 'zm', 5: 'zm', 6: 'zm' }), tab('pm', [7, 7, 9, 9, 9, 9], 1, { 2: 'hl' }), tab('sm', [9, 9, 9, 6, 6, 5], 1, { 4: 'zm' }),
        opis('i = 3. Zielone: lewa strona, pm[2] = 7. Pomarańczowe: prawa strona, sm[4] = 6.'),
    )),
    obok(kod('bez_jednej.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n + 2), pm(n + 2, 0), sm(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
    for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
    for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);

    for (int i = 1; i <= n; i++) {
        cout << max(pm[i - 1], sm[i + 1]) << " ";
    }
    cout << "\n";
    return 0;
}`, [['6\n7 3 9 4 6 5', '9 9 7 9 9 9']]), [
        'Trzy pętle po n kroków. Nie zagnieżdżone, tylko jedna pod drugą, więc razem 3n, czyli O(n).',
        'Brzegi robią się same. Dla i = 1 lewa strona jest pusta: pm[0] = 0. Dla i = n pusta jest prawa: sm[n + 1] = 0. Wartownicy pilnują, żebyś nie musiał pisać ifów.',
        'Znasz może inny sposób: zapamiętać dwie największe liczby. Działa, ale tylko dla maksimum i minimum. Sposób „lewa strona + prawa strona” zadziała też dla NWD, przedziałów i wielu innych rzeczy (część 9).',
    ]),
    tekst('Przesuwaj suwak i sprawdzaj, które dwa pola łączymy. Zatrzymaj się na największej liczbie: tylko wtedy wynik się zmienia.'),
    anim('w-bez-jednego', 'Wyjmij liczbę numer i', 'data-v="7,3,9,4,6,5,8,2"', `<div class="suwak-wiersz">${suwak('i', 'bj-i', 1, 8, 3, 'Numer wyjmowanej liczby')}</div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`, guziki(['nowe', 'Nowe liczby'], ['reset', 'Od nowa'])),
    pod('Cięcie: wszystko z lewej mniejsze niż wszystko z prawej'),
    obok([
        'Dzieci stoją w rzędzie. Gdzie można postawić kreskę, żeby <strong>każde</strong> dziecko z lewej było niższe od <strong>każdego</strong> z prawej?',
        'Brzmi jak porównywanie wszystkich par, ale wystarczy jedno porównanie. Jeśli nawet <strong>najwyższe z lewej</strong> jest niższe od <strong>najniższego z prawej</strong>, to wszystkie pary są w porządku:',
        wzorek('pm[i] &lt; sn[i + 1]'),
        'Kreska „po i” dzieli ciąg na 1…i oraz i + 1…n. Tu nic nie wypada, więc używamy pm[i], a nie pm[i − 1]. Możliwych kresek jest <strong>n − 1</strong>: po pierwszym, po drugim, …, po przedostatnim.',
    ], rysunek(
        tab('a', [2, 4, 3, 7, 6, 9]), tab('pm', [2, 4, 4, 7, 7, 9], 1, { 3: 'hl' }), tab('sn', [2, 3, 3, 6, 6, 9], 1, { 4: 'zm' }),
        opis('Kreska po trzecim dziecku: pm[3] = 4 &lt; sn[4] = 6, więc wolno.'),
    )),
    tabela(['kreska po i', 'pm[i]', 'sn[i + 1]', 'pm[i] < sn[i + 1]?'.replace('<', '&lt;')], [
        ['1', '2', '3', '<span class="ok-t">tak</span>'],
        ['2', '4', '3', '<span class="zle-t">nie, trójka jest po złej stronie</span>'],
        ['3', '4', '6', '<span class="ok-t">tak</span>'],
        ['4', '7', '6', '<span class="zle-t">nie, szóstka jest po złej stronie</span>'],
        ['5', '7', '9', '<span class="ok-t">tak</span>'],
    ], 'slad'),
    zapamietajto('Jedno pytanie zamiast wielu', 'Kiedy zadanie mówi „<strong>każdy</strong> z lewej jest mniejszy od…”, wystarczy sprawdzić <strong>największego</strong> z lewej. Kiedy mówi „<strong>istnieje</strong> z lewej ktoś mniejszy od…”, wystarczy sprawdzić <strong>najmniejszego</strong> z lewej. Zamiast pytać wszystkich, pytasz tego, kto ma największą szansę zepsuć albo uratować sprawę.'),
    pod('Ustal środek'),
    tekst(
        'Narciarz zjeżdża z punktu i na dno doliny j, a potem wchodzi na punkt k, gdzie i &lt; j &lt; k. Chce, żeby zjazd i podejście były razem jak największe: (a[i] − a[j]) + (a[k] − a[j]). Trójek jest około n³ / 6. Dla tysiąca punktów to już ponad sto milionów.',
        'Sztuczka: <strong>ustal środek j</strong>. Kiedy dno doliny jest wybrane, start ma być po prostu najwyższym punktem z lewej, a koniec — najwyższym z prawej. Nic więcej nie trzeba sprawdzać!',
        wzorek('wynik dla j = pm[j − 1] + sm[j + 1] − 2 · a[j]'),
        'Zostaje jedna pętla po j. Ta sztuczka działa zawsze, gdy lewy i prawy element <strong>nic o sobie nie wiedzą</strong>: każdy ma warunek tylko względem środka.',
    ),
    obok(kod('dolina.cpp', R`
int n;
cin >> n;
const long long INF = 1000000000000LL;
vector<long long> a(n + 2), pm(n + 2, -INF), sm(n + 2, -INF);
for (int i = 1; i <= n; i++) cin >> a[i];
for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);

long long naj = -INF;
for (int j = 2; j <= n - 1; j++) {
    naj = max(naj, pm[j - 1] + sm[j + 1] - 2 * a[j]);
}
cout << naj << "\n";`, [['7\n40 70 20 60 10 50 30', '100'], ['3\n1 9 5', '-12']]), [
        'Środek nie może stać na brzegu, dlatego j idzie od 2 do n − 1.',
        'Pierwszy przykład: dno 10, z lewej najwyżej jest 70, z prawej 50. Wychodzi 70 + 50 − 20 = 100.',
        'Drugi: jedyna trójka to 1, 9, 5. Wynik 1 + 5 − 18 = −12 jest <strong>ujemny</strong>. Gdyby rekord startował od zera, program wypisałby 0, czyli bzdurę. Dlatego naj zaczyna od −INF.',
    ]),
    pod('Woda między murami'),
    obok([
        'Rząd słupków i ulewa. Ile wody stanie nad słupkiem i?',
        'Woda po lewej stronie wspiera się na najwyższym słupku z lewej, a po prawej na najwyższym z prawej. Podnosi się, dopóki któryś brzeg nie zacznie przeciekać. Pierwszy przecieka <strong>niższy</strong>:',
        wzorek('lustro = min(pm[i], sm[i])&nbsp;&nbsp;&nbsp;&nbsp;głębokość = lustro − a[i]'),
        'Tu bierzemy pm[i] i sm[i] razem z samym słupkiem i. Dzięki temu głębokość nigdy nie wyjdzie ujemna: oba rekordy są co najmniej tak wysokie jak a[i].',
    ], rysunek(
        tab('a', [2, 5, 1, 3, 0, 4, 1, 2]), tab('pm', [2, 5, 5, 5, 5, 5, 5, 5]), tab('sm', [5, 5, 4, 4, 4, 4, 2, 2]), tab('woda', [0, 0, 3, 1, 4, 0, 1, 0], 1, { 3: 'hl', 4: 'hl', 5: 'hl', 7: 'hl' }),
        opis('Słupek 5: min(5, 4) − 0 = 4. Słupek 7: min(5, 2) − 1 = 1.'),
    )),
    tekst('Zbuduj własne mury. Spróbuj zrobić takie, które zatrzymają jak najwięcej wody. A potem obniż jeden brzeg i zobacz, jak wszystko się wylewa.'),
    anim('w-woda', 'Mury i woda', 'data-v="2,5,1,3,0,4,1,2"', '<div class="sl-rys"></div><div class="kr-liczby"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>', guziki(['nowe', 'Nowe mury'], ['reset', 'Od nowa'])),
    obok(kod('woda.cpp', R`
int n;
cin >> n;
vector<long long> a(n + 2), pm(n + 2, 0), sm(n + 2, 0);
for (int i = 1; i <= n; i++) cin >> a[i];
for (int i = 1; i <= n; i++) pm[i] = max(pm[i - 1], a[i]);
for (int i = n; i >= 1; i--) sm[i] = max(sm[i + 1], a[i]);

long long razem = 0;
for (int i = 1; i <= n; i++) {
    razem += min(pm[i], sm[i]) - a[i];
}
cout << razem << "\n";`, [['8\n2 5 1 3 0 4 1 2', '9'], ['4\n1 3 3 2', '0']]), [
        'Razem 3 + 1 + 4 + 1 = 9.',
        'Drugi przykład to zwykły pagórek. Każda kropla spływa na którąś stronę, więc wody nie ma wcale.',
        'To zadanie pojawia się w różnych przebraniach na wielu zawodach. Zapamiętaj je dobrze: minimum z dwóch maksimów, minus wysokość.',
    ]),
    kartka('Który numer?', 'Dla każdego pytania wpisz właściwe pola: a) najmniejsza liczba po usunięciu a[4]; b) kreska po czwartym elemencie: największa z lewej i największa z prawej; c) czy a[4] jest większe od wszystkich przed nim i mniejsze od wszystkich po nim?',
        'a) <b>min(pn[3], sn[5])</b> — a[4] wypada. b) <b>pm[4]</b> i <b>sm[5]</b> — nic nie wypada. c) <b>pm[3] &lt; a[4]</b> oraz <b>a[4] &lt; sn[5]</b>.'),
    quiz('Zanim odpowiesz, narysuj sobie, które elementy są z lewej, a które z prawej.', [
        { p: 'Ciąg: 5, 1, 8, 3. Największa liczba po usunięciu a[3]?', o: '5', d: 'pm[2] = 5, sm[4] = 3. Większa jest piątka.' },
        { p: 'Ile jest miejsc na kreskę w ciągu 10 liczb, jeśli obie strony mają być niepuste?', o: '9', d: 'Po pierwszej, po drugiej, …, po dziewiątej.' },
        { p: 'pm[4] = 6, sm[4] = 9, a[4] = 2. Ile wody stoi nad słupkiem 4?', o: '4', d: 'min(6, 9) = 6, a 6 − 2 = 4.' },
        { p: 'Chcesz sprawdzić, czy na lewo od j jest liczba <strong>mniejsza</strong> od a[j]. Porównujesz a[j] z pm[j − 1] czy z pn[j − 1]?', o: 'z pn[j - 1]', d: '„Czy istnieje mniejsza” — pytaj najmniejszą. Jeśli nawet ona nie jest mniejsza, to żadna nie jest.' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 3, 1, 4, 2, 6, 5}, pm(8, 0), sn(8, 100);
for (int i = 1; i <= 6; i++) pm[i] = max(pm[i - 1], a[i]);
for (int i = 6; i >= 1; i--) sn[i] = min(sn[i + 1], a[i]);
for (int i = 1; i < 6; i++) if (pm[i] < sn[i + 1]) cout << i << " ";`, o: '4', d: 'Jedyna dobra kreska jest po czwartej liczbie: z lewej 3, 1, 4, 2 (największa 4), z prawej 6, 5 (najmniejsza 5).' },
    ]),
    cwiczenia(4),
);

module.exports = { S, ROADMAPA, APP, PREFIKSOWE, ROZNICOWE, SZKOPUL, anim, guziki, suwak, STEROWANIE, wstep, cz1, cz2, cz3, cz4 };
Object.assign(module.exports, require('./minima-maksima-prefiksowe-2')(module.exports));
