// Druga połowa tematu „Tablice różnicowe”: części 5–9, baza zadań, zadania z olimpiad i porady.
module.exports = (T) => {
const { S, ROADMAPA, APP, PREFIKSOWE, SZKOPUL, anim, guziki, suwak } = T;
const { tekst, pod, uwaga, zapamietajto, ramka, wzorek, kod, obok, tab, zakres, opis, rysunek, tabela, quiz, kartka, cwiczenia, czesc, sciaga, porady } = S;
const R = String.raw;

// ================================================================== 05
const cz5 = czesc('ile-naraz', '05', 'Ile naraz?', 'Ile naraz? Plus jeden na wejściu, minus jeden po wyjściu',
    tekst(
        'Do tej pory coś dosypywaliśmy: warstwy, punkty, złotówki. Teraz wszystkie operacje będą dodawać <strong>jedynkę</strong>. Wygląda to na uproszczenie, a otwiera zupełnie nowy rodzaj zadań: <strong>ile rzeczy dzieje się w tej samej chwili?</strong>',
        'Ilu gości jest w hotelu? Ile samolotów jest w powietrzu? Ile filmów leci jednocześnie? Za każdym razem masz listę przedziałów „od — do” i pytasz, ile z nich <strong>przykrywa</strong> dany punkt.',
    ),
    pod('Wypożyczalnia kajaków'),
    obok([
        'Cztery osoby wypożyczyły kajaki. Pierwsza pływała od dnia 1 do 3, druga od 2 do 6, trzecia od 5 do 8, a czwarta tylko w dniu 6. Ile kajaków było na wodzie każdego dnia?',
        'Każda osoba dokłada <strong>1</strong> do każdego swojego dnia. To przecież operacja „dodaj 1 od l do r”:',
        wzorek('D[l]++&nbsp;&nbsp;&nbsp;&nbsp;D[r + 1]−−'),
        'Wyobraź sobie bramkę z licznikiem. Kto wchodzi, podbija licznik o 1. Kto wychodzi, zmniejsza go o 1. Tablica D zapisuje, <strong>co dzieje się przy bramce</strong> danego dnia, a suma prefiksowa mówi, <strong>ile osób jest w środku</strong>.',
    ], rysunek(
        tab('D', [1, 1, 0, -1, 1, 1, -2, 0, -1], 1, { 1: 'ok', 2: 'ok', 4: 'zm', 5: 'ok', 6: 'ok', 7: 'zm', 9: 'zm' }),
        tab('ile', [1, 2, 2, 1, 2, 3, 1, 1, 0], 1, { 6: 'hl' }),
        opis('D[7] = −2, bo dnia 7 na wodzie nie ma już ani drugiej, ani czwartej osoby. Najwięcej, 3 kajaki, było w dniu 6.'),
    )),
    obok(kod('kajaki.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;
    }
    int ile = 0, rekord = 0, dzien = 0;
    for (int i = 1; i <= n; i++) {
        ile += D[i];
        if (ile > rekord) {
            rekord = ile;
            dzien = i;
        }
    }
    cout << rekord << " " << dzien << "\n";
    return 0;
}`, [['9 4\n1 3\n2 6\n5 8\n6 6', '3 6']]), [
        'Rekord ma tu bardzo praktyczne znaczenie: to <strong>najmniejsza liczba kajaków, która wystarczy</strong>. Dwa by nie wystarczyły, bo dnia 6 potrzebne są trzy naraz.',
        'Tak samo policzysz, ile sal potrzebuje szkoła, ile peronów dworzec i ile pokoi hotel. Ilekroć zobaczysz pytanie „ile wystarczy, żeby starczyło dla wszystkich”, pomyśl o największym tłoku.',
        'Tutaj int w zupełności wystarcza: licznik nigdy nie przekroczy liczby przedziałów q.',
    ]),
    pod('Zmień pytanie — zmienisz tylko warunek'),
    tekst('Pętla odtwarzająca zawsze wygląda tak samo. Zmienia się jedno zdanie w środku:'),
    tabela(['pytanie', 'warunek w pętli', 'dla kajaków'], [
        ['ile dni nikt nie pływał?', '<code>ile == 0</code>', '1 (dzień 9)'],
        ['ile dni ktoś pływał?', '<code>ile &gt; 0</code>', '8'],
        ['kiedy pływała dokładnie jedna osoba?', '<code>ile == 1</code>', 'dni 1, 4, 7, 8'],
        ['kiedy na wodzie było co najmniej k kajaków?', '<code>ile &gt;= k</code>', 'dla k = 2: dni 2, 3, 5, 6'],
        ['kiedy pływali <strong>wszyscy</strong>?', '<code>ile == q</code>', 'nigdy'],
    ], 'luzna'),
    tekst('Ostatni wiersz jest sprytny. Zamiast sprawdzać każdą osobę, pytasz tylko, czy licznik doszedł do q. Skoro osób jest q, a licznik pokazuje q, to nikogo nie brakuje.'),
    tekst('Przesuń suwak k i zobacz, które dni przechodzą. Paski to osoby, a dolny rząd to licznik.'),
    anim('w-naraz', 'Ile przedziałów naraz?', 'data-n="9" data-v="1-3,2-6,5-8,6-6"', `<div class="suwak-wiersz">${suwak('k', 'nr-k', 1, 4, 2, 'Próg k')}</div><div class="nr-paski"></div><div class="pr-tablice"></div><div class="kafle"></div><div class="anim-stan" aria-live="polite"></div>`, guziki(['nowe', 'Nowe przedziały'], ['reset', 'Od nowa'])),
    pod('Najdłuższa seria'),
    obok([
        'Kolejne częste pytanie: <strong>jak długo bez przerwy</strong> coś trwało? Na przykład: ile najwięcej dni z rzędu na wodzie były co najmniej 2 kajaki?',
        'Trzymaj drugi licznik: <code>seria</code>. Jeśli dzisiejszy dzień jest dobry, seria rośnie o 1. Jeśli zły, spada do zera. Po każdym dniu porównujesz serię z rekordem.',
        'Dla kajaków i k = 2 dobre są dni 2, 3, 5, 6. Seria idzie tak: 0, 1, 2, 0, 1, 2, 0, 0, 0. Rekord to <strong>2</strong>. Dla k = 1 dobre są dni od 1 do 8, więc rekord to 8.',
        'Rekord aktualizuj <strong>w środku pętli</strong>, za każdym razem. Jeśli zrobisz to dopiero, gdy seria się urywa, zgubisz serię, która trwa do samego końca.',
    ], kod('seria.cpp', R`
int n, q, k;
cin >> n >> q >> k;
vector<int> D(n + 2, 0);
while (q--) {
    int l, r;
    cin >> l >> r;
    D[l]++;
    D[r + 1]--;
}
int ile = 0, seria = 0, rekord = 0;
for (int i = 1; i <= n; i++) {
    ile += D[i];
    if (ile >= k) seria++;
    else seria = 0;
    rekord = max(rekord, seria);
}
cout << rekord << "\n";`, [['9 4 2\n1 3\n2 6\n5 8\n6 6', '2'], ['9 4 1\n1 3\n2 6\n5 8\n6 6', '8']])),
    pod('Numery ujemne: przesuń wszystko'),
    obok(kod('pietra.cpp', R`
const int Z = 100;                 // przesunięcie
int q;
cin >> q;
vector<int> D(2 * Z + 2, 0);       // piętra od -100 do 100
while (q--) {
    int a, b;
    cin >> a >> b;
    D[a + Z]++;
    D[b + 1 + Z]--;
}
int ile = 0;
for (int p = -Z; p <= Z; p++) {
    ile += D[p + Z];
    if (ile > 0) cout << "pietro " << p << ": " << ile << "\n";
}`, [['2\n-3 0\n-1 1', 'pietro -3: 1\npietro -2: 1\npietro -1: 2\npietro 0: 2\npietro 1: 1']]), [
        'Ekipy sprzątają biurowiec z podziemnym garażem. Pierwsza bierze piętra od −3 do 0, druga od −1 do 1. Pole D[−3] nie istnieje. Co robić?',
        'Dodaj do każdego numeru tę samą liczbę, tak dużą, żeby najmniejszy numer zrobił się zerem. Gdy piętra są od −100, dodaj <strong>Z = 100</strong>. Piętro −3 trafia do pola 97, piętro 0 do pola 100.',
        'Pilnuj jednej rzeczy: <code>+ Z</code> piszesz przy <strong>każdym</strong> sięgnięciu do tablicy, a przy wypisywaniu podajesz prawdziwy numer p, bez przesunięcia.',
        'Rozmiar: numerów od −100 do 100 jest 201, plus jedno pole na r + 1. Razem 2 · Z + 2.',
    ]),
    pod('Dużo pytań „ile dobrych dni od x do y?”'),
    tekst(
        'Połączmy to z poprzednim tematem. Znamy licznik dla każdego dnia. Teraz przychodzi tysiące pytań: ile było <strong>dobrych dni</strong> (co najmniej k kajaków) od dnia x do dnia y?',
        'Pamiętasz <a href="' + PREFIKSOWE + '#zliczanie">zera i jedynki</a>? Zapisz 1 przy dobrym dniu, 0 przy złym i policz sumy prefiksowe C. Odpowiedź to C[y] − C[x − 1].',
    ),
    obok(rysunek(
        tab('D', [1, 1, 0, -1, 1, 1, -2, 0, -1]), tab('ile', [1, 2, 2, 1, 2, 3, 1, 1, 0], 1, { 2: 'hl', 3: 'hl', 5: 'hl', 6: 'hl' }),
        tab('czy', [0, 1, 1, 0, 1, 1, 0, 0, 0]), tab('C', [0, 1, 2, 2, 3, 4, 4, 4, 4], 1, { 1: 'zm', 5: 'ok' }),
        opis('k = 2. Dobre dni od 2 do 5: C[5] − C[1] = 3 − 0 = 3. To dni 2, 3 i 5.'),
    ), [
        'Zauważ, że sumę prefiksową liczymy tu <strong>dwa razy</strong>, za każdym razem w innym celu:',
        '<ol><li>z D do licznika „ile” — bo tak odtwarza się ciąg z różnic,</li><li>z „czy” do C — żeby szybko odpowiadać na pytania.</li></ol>',
        'Obie robisz w <strong>jednej pętli</strong>, bo C[i] potrzebuje tylko licznika z dnia i. Program napiszesz sam w ćwiczeniu „Dobra kawa”.',
    ]),
    kartka('Trzy filmy', 'Kino gra trzy filmy: w godzinach 2–5, 4–7 i 7–8 (razem z końcami, godziny od 1 do 9). Zapisz D, policz „ile” i odpowiedz: ile sal wystarczy? Przez ile godzin kino jest puste? Jaka jest najdłuższa seria godzin, w których coś gra?',
        'D[2]++, D[6]−−, D[4]++, D[8]−−, D[7]++, D[9]−−. <b>D = 0, 1, 0, 1, 0, −1, 1, −1, −1</b>. Licznik: <b>0, 1, 1, 2, 2, 1, 2, 1, 0</b>. Wystarczą <b>2 sale</b>. Pusto jest w godzinach 1 i 9, czyli przez 2 godziny. Najdłuższa seria to godziny 2–8: <b>7</b>.'),
    quiz('Każdy przedział dokłada jedynkę. Resztę robi warunek.', [
        { p: 'Licznik w kolejnych dniach: 0, 2, 3, 3, 1, 0, 1. Ile dni miało licznik co najmniej 2?', o: '3', d: 'Dni 2, 3 i 4.' },
        { p: 'Suma wszystkich pól D (razem z D[n + 1]) po samych operacjach +1 zawsze wynosi…', o: '0', d: 'Każda operacja dokłada jedno +1 i jedno −1. To dobry sposób na sprawdzenie, czy niczego nie zgubiłeś.' },
        { p: 'Temperatury od −50 do 50. Do którego pola trafi −20, gdy przesunięcie to 50?', o: '30', d: '−20 + 50 = 30.' },
        { p: 'Co wypisze program?', k: R`vector<int> D = {0, 1, 1, -1, 1, -2, 0};
int ile = 0, w = 0;
for (int i = 1; i <= 6; i++) {
    ile += D[i];
    if (ile == 2) w++;
}
cout << w;`, o: '2', d: 'Licznik: 1, 2, 1, 2, 0, 0. Dwójka pojawia się dwa razy.' },
    ]),
    cwiczenia(5),
);

// ================================================================== 06
const cz6 = czesc('potem-pytania', '06', 'Zmiany, potem pytania', 'Najpierw zmiany, potem pytania',
    tekst(
        'W olimpijskich zadaniach te dwa tematy często chodzą parami. Najpierw jest dużo zmian na kawałkach (tablica różnicowa), a potem dużo pytań o sumy kawałków (sumy prefiksowe). Zobaczysz teraz, że łączą się jak klocki.',
    ),
    pod('Trzy tablice: D → a → P'),
    obok([
        'Mamy 6 pustych pól i dwie zmiany: dodaj 4 od pola 1 do 3, dodaj 1 od pola 2 do 6. Potem pytanie: ile jest razem od pola 2 do 4?',
        '<ol><li><strong>D</strong> zbiera zmiany, po dwa zapisy na każdą.</li><li><strong>a</strong> to sumy prefiksowe D. Mówi, ile jest na każdym polu.</li><li><strong>P</strong> to sumy prefiksowe a. Mówi, ile jest razem od początku.</li></ol>',
        'Odpowiedź: P[4] − P[1] = 15 − 4 = <strong>11</strong>. Sprawdzenie: 5 + 5 + 1 = 11.',
        'Każda strzałka to ta sama czynność: idź od lewej i dodawaj.',
    ], rysunek(
        tab('D', [4, 1, 0, -4, 0, 0]), tab('a', [4, 5, 5, 1, 1, 1], 1, zakres(2, 4, 'hl')), tab('P', [0, 4, 9, 14, 15, 16, 17], 0, { 1: 'zm', 4: 'ok' }),
        opis('Z każdej tablicy powstaje następna. P[0] = 0, jak zawsze.'),
    )),
    obok(kod('trzy_tablice.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q, p;
    cin >> n >> q >> p;
    vector<long long> D(n + 2, 0), a(n + 1, 0), P(n + 1, 0);

    while (q--) {                       // zmiany
        int l, r, v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
    for (int i = 1; i <= n; i++) {      // dwie sumy prefiksowe
        a[i] = a[i - 1] + D[i];
        P[i] = P[i - 1] + a[i];
    }
    while (p--) {                       // pytania
        int l, r;
        cin >> l >> r;
        cout << P[r] - P[l - 1] << "\n";
    }
    return 0;
}`, [['6 2 2\n1 3 4\n2 6 1\n2 4\n1 6', '11\n17']]), [
        'Trzy pętle jedna po drugiej: q + n + p kroków. Dla stu tysięcy zmian i stu tysięcy pytań to mgnienie oka.',
        '<strong>Dwa wzory, dwa różne brzegi.</strong> Łatwo je pomylić, bo są blisko siebie:',
        '<ul><li>przy zmianie: minus idzie na <strong>r + 1</strong>,</li><li>przy pytaniu: odejmujesz pole <strong>l − 1</strong>.</li></ul>',
        'Jeśli na początku coś już leży na polach, zmień jeden wiersz: najpierw policz zmianę, a do P dodaj <code>start[i] + zmiana</code>.',
        'Suma sum rośnie bardzo szybko. Tu <code>long long</code> jest prawie zawsze konieczny.',
    ]),
    pod('Okna i cięcia też działają'),
    tekst(
        'Gdy masz już tablicę P, możesz użyć <strong>wszystkiego</strong> z poprzedniej lekcji. Najlepsze k kolejnych dni? Okno: P[i] − P[i − k]. Podział na dwie części? P[i] i P[n] − P[i]. Fragment o sumie podzielnej przez k? Reszty prefiksów.',
        'Dlatego trudne zadanie często rozpada się na dwa łatwe: <strong>(1)</strong> odtwórz ciąg z różnic, <strong>(2)</strong> rozwiąż znane zadanie o ciągu. Najpierw nazwij te dwa etapy na kartce, a dopiero potem pisz program.',
    ),
    pod('Kiedy pola tworzą kółko'),
    obok([
        'Karuzela ma 6 krzesełek ustawionych w kółko: po krzesełku 6 jest znowu 1. Ktoś rozdaje balony od krzesełka 5 do krzesełka 2. Mija więc krzesełka 5, 6, 1, 2.',
        'Początek l = 5 jest większy niż koniec r = 2. Wpisanie D[5]++ i D[3]−− dałoby bzdury. <strong>Rozetnij</strong> taki kawałek na dwa zwykłe:',
        '<ul><li>od 5 do 6, czyli od l do n,</li><li>od 1 do 2, czyli od 1 do r.</li></ul>',
        'Każdy z nich zapisujesz po staremu. Zaznacz przedział na kółku i zobacz, kiedy trzeba ciąć.',
    ], anim('w-kolko', 'Przedział na kółku', 'data-n="8"', `<div class="suwak-wiersz">${suwak('l', 'ko-l', 1, 8, 7, 'Początek l')}${suwak('r', 'ko-r', 1, 8, 2, 'Koniec r')}</div><div class="ko-rys"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>`)),
    obok(kod('karuzela.cpp', R`
#include <bits/stdc++.h>
using namespace std;

vector<long long> D;

void dodaj(int l, int r, long long v) {
    D[l] += v;
    D[r + 1] -= v;
}

int main() {
    int n, q;
    cin >> n >> q;
    D.assign(n + 2, 0);
    while (q--) {
        int l, r, v;
        cin >> l >> r >> v;
        if (l <= r) {
            dodaj(l, r, v);
        } else {                   // przez koniec: dwa kawałki
            dodaj(l, n, v);
            dodaj(1, r, v);
        }
    }
    long long ile = 0;
    for (int i = 1; i <= n; i++) {
        ile += D[i];
        cout << ile << " ";
    }
    cout << "\n";
    return 0;
}`, [['6 2\n5 2 10\n2 3 1', '10 11 1 0 10 10']]), [
        'Funkcja <code>dodaj</code> robi dwa zapisy. Gdy operacja rozpada się na kilka kawałków, taka funkcja oszczędza mnóstwo pomyłek. Tablica D jest zmienną globalną, żeby funkcja ją widziała.',
        'Czasem zamiast końca podana jest <strong>długość</strong>: „od krzesełka p, przez t kolejnych”. Wtedy koniec to p + t − 1. Jeśli wyjdzie więcej niż n, odejmij n i masz numer po przejściu przez koniec.',
        'Przykład: n = 6, p = 5, t = 4. Koniec: 5 + 4 − 1 = 8, a 8 − 6 = 2. Czyli od 5 do 2, dokładnie jak wyżej.',
        'Po kółku chodzą też godziny: sklep otwarty od 22 do 6 pracuje przez północ. W bazie zadań spotkasz właśnie takie sklepy.',
    ]),
    pod('Operacje na operacjach'),
    tekst(
        'Maszyna ma trzy przyciski. Przycisk 1 dodaje 2 na polach 1–3, przycisk 2 dodaje 1 na polach 2–4, a przycisk 3 dodaje 10 na polu 3. Pracownicy nie naciskają przycisków pojedynczo. Każdy mówi: „naciśnij <strong>wszystkie przyciski od x do y</strong>”. Padły polecenia: 1–2, 2–3 i 2–2.',
        'Gdyby wykonywać je po kolei, dużo pracy powtarzałoby się bez sensu. Zapytajmy inaczej: <strong>ile razy</strong> został naciśnięty każdy przycisk?',
    ),
    obok(rysunek(
        tab('ile', [1, 3, 1], 1, { 2: 'hl' }), opis('Oś pierwsza: numery przycisków. Trzy polecenia, każde dodaje 1 na kawałku.'),
        tab('a', [2, 5, 15, 3], 1), opis('Oś druga: numery pól. Przycisk 1 daje 1 · 2, przycisk 2 daje 3 · 1, przycisk 3 daje 1 · 10.'),
    ), [
        '„Dodaj 1 do licznika przycisków od x do y” — to zwykła tablica różnicowa, tylko że jej pola to <strong>numery przycisków</strong>.',
        'Gdy wiesz, że przycisk 2 naciśnięto 3 razy, nie wykonujesz go trzy razy. Wykonujesz go <strong>raz, z potrojoną siłą</strong>: dodajesz 3 · 1 na polach 2–4.',
        '<ol><li>Pierwsza tablica różnicowa: ile razy każda operacja.</li><li>Druga tablica różnicowa: wykonaj operację i z wartością ile[i] · v.</li></ol>',
        'Masz dwie tablice o różnych rozmiarach. Nazwij je porządnie, na przykład <code>Dop</code> (operacje) i <code>Dpola</code> (pola), bo pomylenie ich to najczęstszy błąd. Program napiszesz w ćwiczeniu „Rozkazy generała”.',
    ]),
    zapamietajto('Zapytaj, co jest na osi', 'Pola tablicy różnicowej nie muszą być miejscami w rzędzie. Mogą to być dni, godziny, temperatury, numery operacji, a nawet <strong>możliwe odpowiedzi</strong>. Zawsze gdy coś dzieje się „dla wszystkich od… do…”, zapytaj: od jakiego numeru do jakiego numeru czego?'),
    kartka('Karuzela', 'Kółko ma 5 pól. Operacje: „4 1 3” (od 4 do 1 dodaj 3), „2 4 1”, „5 5 2”. Zapisz końcowe D (pola 1–6) i odtwórz wartości.',
        'Pierwsza rozpada się na 4–5 i 1–1: D[4] += 3, D[6] −= 3, D[1] += 3, D[2] −= 3. Druga: D[2] += 1, D[5] −= 1. Trzecia: D[5] += 2, D[6] −= 2. Razem <b>D = 3, −2, 0, 3, 1, −5</b>, a wartości to <b>3, 1, 1, 4, 5</b>.'),
    quiz('Zanim policzysz, nazwij oś.', [
        { p: 'Ciąg a po zmianach to 2, 0, 5, 5, 1. Ile wynosi P[4] − P[2]?', o: '10', d: 'To suma od pola 3 do 4: 5 + 5.' },
        { p: 'Kółko ma 10 pól. Kawałek zaczyna się na polu 8 i ma długość 6. Gdzie się kończy?', o: 'na polu 3', d: '8 + 6 − 1 = 13, a 13 − 10 = 3. To pola 8, 9, 10, 1, 2, 3.' },
        { p: 'Zmian jest q, pytań p, pól n. Ile mniej więcej kroków robi program z trzema tablicami?', o: 'n + q + p', d: 'Trzy osobne pętle. Nic nie jest zagnieżdżone.' },
        { p: 'Co wypisze program?', k: R`vector<long long> D = {0, 2, 0, 3, -2, 0}, P(6, 0);
long long a = 0;
for (int i = 1; i <= 5; i++) {
    a += D[i];
    P[i] = P[i - 1] + a;
}
cout << P[5] << " " << P[4] - P[2];`, o: '15 8', d: 'Ciąg a to 2, 2, 5, 3, 3, a P to 2, 4, 9, 12, 15. P[4] − P[2] = 12 − 4 = 8.' },
    ]),
    cwiczenia(6),
);

// ================================================================== 07
const cz7 = czesc('mapa', '07', 'Ogromna oś', 'Ogromna oś: mapa zamiast tablicy',
    tekst(
        'Serwer gry notuje, kto kiedy grał. Czas podany jest w sekundach i może sięgać <strong>miliarda</strong>. Graczy jest tylko kilka tysięcy. Ilu grało naraz w najgorszym momencie?',
        'Pomysł znamy: D[a]++, D[b]−−, a potem suma prefiksowa. Ale tablica o miliardzie pól zajęłaby 4 gigabajty pamięci. Zadania dają zwykle 256 megabajtów.',
        'Zastanów się jednak, co byłoby w tej tablicy. Trzy tysiące graczy to najwyżej sześć tysięcy zapisów. <strong>Cała reszta miliarda pól to zera</strong>, a tam przecież nic się nie dzieje! Po co je trzymać?',
    ),
    pod('Zapamiętaj tylko miejsca, w których coś się dzieje'),
    obok([
        'Zamiast vectora weź <strong>mapę</strong>. Kluczem jest miejsce, a wartością zmiana, która tam następuje:',
        wzorek('map&lt;long long, int&gt; D;'),
        'Pisze się tak samo jak przy tablicy: <code>D[a]++; D[b]--;</code>. Jeśli klucza jeszcze nie było, mapa sama go utworzy z wartością 0.',
        'Najważniejsze: mapa trzyma klucze <strong>posortowane</strong>. Pętla <code>for (auto [x, zmiana] : D)</code> idzie po nich od najmniejszego do największego, czyli dokładnie w kolejności czasu.',
        'Takie zapamiętane miejsca nazywa się <strong>zdarzeniami</strong>: ktoś przyszedł, ktoś poszedł.',
    ], tabela(['klucz x', 'zmiana', 'co się stało', 'ile po zmianie'], [
        ['100', '+1', 'wchodzi pierwszy gracz', '<span class="zm">1</span>'],
        ['200', '+1', 'wchodzi drugi', '<span class="zm">2</span>'],
        ['250', '0', 'pierwszy wychodzi, trzeci wchodzi', '<span class="zm">2</span>'],
        ['400', '−1', 'wychodzi trzeci', '<span class="zm">1</span>'],
        ['900', '−1', 'wychodzi drugi', '<span class="zm">0</span>'],
    ], 'slad')),
    obok(kod('serwer.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    cin >> q;
    map<long long, int> D;
    while (q--) {
        long long a, b;            // gra od chwili a do chwili b
        cin >> a >> b;
        D[a]++;
        D[b]--;
    }
    int ile = 0, rekord = 0;
    long long kiedy = 0;
    for (auto [x, zmiana] : D) {   // zdarzenia w kolejności czasu
        ile += zmiana;
        if (ile > rekord) {
            rekord = ile;
            kiedy = x;
        }
    }
    cout << rekord << " " << kiedy << "\n";
    return 0;
}`, [['3\n100 250\n200 900\n250 400', '2 200']]), [
        'Porównaj ten program z „kajakami” z części 5. Różnią się dwa miejsca: typ zmiennej D i nagłówek pętli. Reszta jest identyczna.',
        'Popatrz na chwilę 250. Pierwszy gracz właśnie wyszedł (−1), a trzeci wszedł (+1). Mapa dodała te dwie zmiany do siebie i pod kluczem 250 jest <strong>0</strong>. Dzięki temu nie pojawia się sztuczny tłok trzech osób w tej samej chwili.',
        'Czas: q wpisów do mapy, każdy około log q kroków. Długość osi — miliard czy trylion — nie ma <strong>żadnego</strong> znaczenia.',
    ]),
    pod('Punkty czy odległości?'),
    tekst(
        'Przy długich osiach treść zadania mówi o jednej z dwóch rzeczy. Pomylenie ich to najczęstszy błąd w tej części.',
    ),
    tabela(['', 'liczysz punkty', 'mierzysz odległość'], [
        ['przykład', 'sekundy numer 5, 6 i 7', 'droga od 5. do 7. kilometra'],
        ['ile tego jest od 5 do 7?', '7 − 5 + 1 = <strong>3</strong> sekundy', '7 − 5 = <strong>2</strong> kilometry'],
        ['zapisy', '<code>D[a]++; D[b + 1]--;</code>', '<code>D[a]++; D[b]--;</code>'],
        ['słowa w treści', 'włącznie, razem z sekundą b', 'metry, odcinek, od chwili do chwili'],
    ], 'luzna'),
    tekst('Wątpliwości rozwiejesz małym przykładem z treści. Policz go palcem na kartce i zobacz, czy odcinek od 5 do 7 ma mieć 2, czy 3.'),
    pod('Długości: co było między zdarzeniami?'),
    obok([
        'Nowe pytanie: <strong>ile czasu</strong> na serwerze grały co najmniej 2 osoby?',
        'Między dwoma sąsiednimi zdarzeniami nic się nie dzieje, więc licznik stoi w miejscu. Na przykład od 250 do 400 przez całe 150 sekund grają 2 osoby. Nie trzeba oglądać tych sekund po kolei. Dodajemy całą długość naraz.',
        'Gdy dochodzisz do zdarzenia x, zrób dwie rzeczy, <strong>w tej kolejności</strong>:',
        '<ol><li>Rozlicz kawałek, który właśnie się skończył: ma długość x − poprzedni i obowiązywał w nim <strong>stary</strong> licznik.</li><li>Dopiero teraz zmień licznik.</li></ol>',
        'Odwrotna kolejność przypisałaby nowy licznik do starego kawałka.',
    ], kod('dlugosci.cpp', R`
int q, k;
cin >> q >> k;
map<long long, int> D;
while (q--) {
    long long a, b;
    cin >> a >> b;
    D[a]++;
    D[b]--;
}
int ile = 0;
long long poprzedni = 0, razem = 0;
for (auto [x, zmiana] : D) {
    if (ile >= k) razem += x - poprzedni;   // 1. stary kawałek
    ile += zmiana;                          // 2. nowy licznik
    poprzedni = x;
}
cout << razem << "\n";`, [['3 2\n100 250\n200 900\n250 400', '200'], ['3 1\n100 250\n200 900\n250 400', '800']])),
    tabela(['zdarzenie x', 'poprzedni', 'licznik na kawałku', 'długość', 'razem (k = 2)', 'licznik po zmianie'], [
        ['100', '0', '0', '100', '0', '1'],
        ['200', '100', '1', '100', '0', '2'],
        ['250', '200', '<strong>2</strong>', '50', '<span class="zm">50</span>', '2'],
        ['400', '250', '<strong>2</strong>', '150', '<span class="zm">200</span>', '1'],
        ['900', '400', '1', '500', '200', '0'],
    ], 'slad'),
    tekst('Dlaczego <code>poprzedni = 0</code> na początku nie szkodzi? Bo przed pierwszym zdarzeniem licznik wynosi 0, więc dla k ≥ 1 nic się nie doliczy. Uważaj tylko, gdy pytają o czas <strong>pusty</strong> (licznik równy 0): wtedy kawałek przed pierwszym zdarzeniem trzeba pominąć osobno.'),
    anim('w-mapa', 'Wędrówka po zdarzeniach', 'data-k="2" data-v="100-250,200-900,250-400,600-750"', '<div class="mp-os"></div><div class="anim-zm"></div><div class="anim-stan" aria-live="polite"></div>',
        guziki(['krok', 'Krok'], ['graj', 'Odtwórz'], ['reset', 'Od nowa'], ['nowe', 'Nowe zdarzenia'])),
    pod('Pytania o wybrane miejsca'),
    obok([
        'Ile osób grało w sekundzie 50? A w 250, 600 i 1000? Pytania są podane <strong>rosnąco</strong>.',
        'Idź po pytaniach, a obok trzymaj palec na mapie. Dla pytania x przesuwaj palec w prawo, dopóki pokazuje zdarzenie, które <strong>już nastąpiło</strong> (klucz ≤ x), i dodawaj zmiany. Potem licznik jest gotową odpowiedzią.',
        'Palec to <strong>iterator</strong>: <code>it-&gt;first</code> to klucz, <code>it-&gt;second</code> to zmiana, a <code>++it</code> przechodzi do następnego zdarzenia. <code>D.end()</code> znaczy „mapa się skończyła”.',
        'Palec nigdy się nie cofa, więc mimo pętli w pętli kroków jest tylko tyle, ile zdarzeń i pytań razem. Jeśli pytania nie są posortowane, posortuj je najpierw razem z ich numerami.',
    ], kod('pytania_o_chwile.cpp', R`
map<long long, int> D;
D[100]++; D[250]--;
D[200]++; D[900]--;
D[250]++; D[400]--;

auto it = D.begin();
int ile = 0;
for (long long x : {50, 250, 600, 1000}) {
    while (it != D.end() && it->first <= x) {
        ile += it->second;
        ++it;
    }
    cout << "w chwili " << x << ": " << ile << "\n";
}`, [['', 'w chwili 50: 0\nw chwili 250: 2\nw chwili 600: 1\nw chwili 1000: 0']])),
    ramka('A może posortowana lista?', 'Zamiast mapy możesz trzymać zdarzenia w vectorze par <code>{miejsce, zmiana}</code> i go posortować. To szybsze, ale zdarzenia z tego samego miejsca <strong>nie są sklejone</strong>: przy jednakowym x najpierw idą −1, a potem +1, bo tak sortują się pary. Na początek polecamy mapę.'),
    kartka('Oświetlona ulica', 'Trzy lampy oświetlają odcinki ulicy: od metra 0 do 10, od 6 do 14 i od 20 do 25. Zapisz zdarzenia i policz, ile metrów jest oświetlonych, a ile oświetlają dwie lampy naraz.',
        'Zdarzenia: 0: +1, 6: +1, 10: −1, 14: −1, 20: +1, 25: −1. Licznik na kawałkach: 0–6 to 1, 6–10 to 2, 10–14 to 1, 14–20 to 0, 20–25 to 1. Oświetlone: 6 + 4 + 4 + 5 = <b>19</b> metrów. Dwie lampy naraz: <b>4</b> metry.'),
    quiz('Zdarzenia, a między nimi spokój.', [
        { p: 'Mamy 5000 przedziałów na osi do 10⁹. Ile najwyżej kluczy będzie w mapie?', o: '10 000', d: 'Po dwa na przedział. Może być mniej, jeśli końce się powtarzają.' },
        { p: 'Bilet jest ważny od dnia 5 do dnia 9 włącznie. Do którego klucza idzie −1?', o: '10', d: 'Liczymy dni, a dzień 9 jeszcze się liczy. Pierwszy nieważny dzień to 10.' },
        { p: 'Rura biegnie od metra 5 do metra 9. Jaką ma długość i gdzie idzie −1?', o: '4 metry, klucz 9', d: 'Mierzymy odległość: 9 − 5 = 4.' },
        { p: 'Co wypisze program?', k: R`map<int, int> D;
D[3]++; D[8]--;
D[8]++; D[10]--;
int ile = 0, p = 0, w = 0;
for (auto [x, z] : D) {
    if (ile == 1) w += x - p;
    ile += z;
    p = x;
}
cout << D.size() << " " << w;`, o: '3 7', d: 'Klucze to 3, 8 i 10 (pod ósemką jest 0, ale klucz istnieje). Licznik 1 jest od 3 do 8 i od 8 do 10: 5 + 2 = 7.' },
    ]),
    cwiczenia(7),
);

// ================================================================== 08
const cz8 = czesc('najmniej-ruchow', '08', 'Najmniej ruchów', 'Przełączniki i najmniejsza liczba ruchów',
    tekst(
        'Dotychczas operacje były dane, a Ty liczyłeś wynik. Teraz na odwrót: wynik jest dany, a trzeba powiedzieć, <strong>ile najmniej operacji</strong> do niego prowadzi. Takie zadania wyglądają na bardzo trudne. Z tablicą różnic często mieszczą się w kilku wierszach.',
    ),
    pod('Rozgrzewka: przełączniki'),
    obok([
        'W rzędzie jest n zgaszonych lampek. Operacja „przełącz od l do r” zapala zgaszone i gasi zapalone. Które lampki świecą po wszystkim?',
        'Przełączona 2 razy — znowu zgaszona. 3 razy — świeci. Liczy się tylko, czy liczba przełączeń jest <strong>nieparzysta</strong>.',
        'Ile razy przełączono każdą lampkę, powie zwykła tablica różnicowa z jedynkami. Na końcu bierzesz resztę z dzielenia przez 2.',
    ], kod('lampki.cpp', R`
int n, q;
cin >> n >> q;
vector<int> D(n + 2, 0);
while (q--) {
    int l, r;
    cin >> l >> r;
    D[l]++;
    D[r + 1]--;
}
int razy = 0;
for (int i = 1; i <= n; i++) {
    razy += D[i];
    cout << razy % 2;              // 1 = świeci
}
cout << "\n";`, [['8 3\n2 6\n4 8\n4 4', '01110011']])),
    tekst('Sprawdź lampkę 4: przełączyły ją wszystkie trzy operacje, 3 % 2 = 1, więc świeci. Lampka 5 była przełączana dwa razy i jest zgaszona.'),
    anim('w-lampy', 'Przełącz kawałek', 'data-v="0,1,1,0,1,0,0,1"', `<div class="suwak-wiersz">${suwak('l', 'lp-l', 1, 8, 2, 'Początek kawałka l')}${suwak('r', 'lp-r', 1, 8, 5, 'Koniec kawałka r')}</div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>`, guziki(['przelacz', 'Przełącz od l do r'], ['reset', 'Od nowa'], ['nowe', 'Losowo'])),
    tekst(
        'W dolnym rzędzie widać <strong>granice</strong>: jedynka stoi tam, gdzie lampka ma inny stan niż jej lewa sąsiadka (przed pierwszą i za ostatnią dopisujemy zgaszone). To też są różnice, tylko dla zer i jedynek. Klikaj „Przełącz” i patrz: <strong>każda operacja zmienia dokładnie dwie granice</strong>, choćby kawałek był bardzo długi. Spróbuj zgasić wszystko w jak najmniejszej liczbie ruchów.',
    ),
    pod('Kopiemy rów'),
    obok([
        'Koparka ma wykopać rów o zadanej głębokości na każdym metrze: 2, 4, 3, 1, 3. W jednym przejeździe pogłębia o 1 metr <strong>dowolny spójny kawałek</strong>. Ile najmniej przejazdów wystarczy?',
        'Policzmy różnice: 2, 2, −1, −2, 2. Idź rowem od lewej i licz, ile przejazdów jest właśnie w toku:',
        '<ul><li>Głębokość rośnie o 2? Dwa <strong>nowe</strong> przejazdy muszą się tu zacząć.</li><li>Głębokość maleje? Kilka przejazdów po prostu się tu kończy. Kończenie nic nie kosztuje.</li></ul>',
        'Nowe przejazdy zaczynają się tylko tam, gdzie różnica jest dodatnia. Razem 2 + 2 + 2 = <strong>6</strong>.',
        wzorek('najmniej ruchów = suma dodatnich różnic'),
    ], rysunek(
        tab('głęb.', [2, 4, 3, 1, 3]), tab('D', [2, 2, -1, -2, 2], 1, { 1: 'ok', 2: 'ok', 3: 'zm', 4: 'zm', 5: 'ok' }),
        opis('Zielone różnice to początki przejazdów: 2 na metrze 1, 2 na metrze 2 i 2 na metrze 5.'),
    )),
    pod('Skąd wiadomo, że mniej się nie da?'),
    tekst(
        'To ważne pytanie. „Znalazłem sposób na 6” to jeszcze nie dowód, że nie ma sposobu na 5. Popatrz na jeden przejazd od l do r oczami tablicy D: dokłada +1 w <strong>jednym</strong> miejscu (początek) i −1 w drugim (koniec).',
        'Na starcie wszystkie różnice to zera. Na końcu dodatnie różnice mają dać razem 6. Jeden przejazd podnosi różnice razem o 1. Potrzeba więc <strong>co najmniej sześciu</strong>. A sposób z sześcioma już mamy, więc 6 to odpowiedź.',
        'Zapamiętaj ten styl myślenia: „jeden ruch poprawia najwyżej o tyle, a do poprawienia jest tyle”. Tak uzasadnia się większość zadań o najmniejszej liczbie ruchów.',
    ),
    obok(kod('row.cpp', R`
int n;
cin >> n;
long long poprzednia = 0, przejazdy = 0;
for (int i = 1; i <= n; i++) {
    long long g;
    cin >> g;
    if (g > poprzednia) przejazdy += g - poprzednia;
    poprzednia = g;
}
cout << przejazdy << "\n";`, [['5\n2 4 3 1 3', '6'], ['4\n5 5 5 5', '5'], ['3\n1 0 1', '2']]), [
        'Nie potrzebujemy nawet tablicy D. Wystarczy pamiętać poprzednią głębokość. Ponieważ zaczyna się od 0, pierwsza różnica to po prostu pierwsza liczba.',
        'Drugi przykład: rów o równej głębokości 5 to pięć długich przejazdów. Trzeci: dwa osobne dołki, dwa przejazdy.',
        'Poniżej ustaw własny kształt i zobacz, jak układają się przejazdy. Każdy kolorowy pasek to jeden ruch.',
    ]),
    anim('w-ruchy', 'Ile pasków potrzeba?', 'data-v="2,4,3,1,3,0,2"', '<div class="ru-rys"></div><div class="kr-liczby"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>', guziki(['nowe', 'Nowy kształt'], ['reset', 'Od nowa'])),
    pod('Gdy ruch może dodawać albo odejmować'),
    obok([
        'Ciąg to 3, −1, −1, 2. W jednym ruchu wolno dodać 1 <strong>albo</strong> odjąć 1 na dowolnym kawałku. Cel: same zera.',
        'Dopisz zero za końcem i policz pięć różnic: 3, −4, 0, 3, −2. Celem jest teraz wyzerowanie wszystkich różnic.',
        'Co robi jeden ruch? Jedną różnicę podnosi o 1, a drugą obniża o 1. Najlepiej więc wybrać jedną <strong>dodatnią</strong> (obniżyć) i jedną <strong>ujemną</strong> (podnieść). Wtedy jeden ruch naprawia dwie rzeczy naraz.',
        'Plusów jest 3 + 3 = 6, minusów też 4 + 2 = 6. Zawsze będzie po równo, bo od zera wyszliśmy i na zerze skończyliśmy. Dobieramy je w pary i wychodzi <strong>6 ruchów</strong>.',
    ], rysunek(
        tab('a', [0, 3, -1, -1, 2, 0], 0, { 0: 'szare', 5: 'szare' }), tab('D', [3, -4, 0, 3, -2], 1, { 1: 'ok', 2: 'zm', 4: 'ok', 5: 'zm' }),
        opis('Szare zera dopisaliśmy sami. Zielone plusy dają razem 6, pomarańczowe minusy też 6.'),
    )),
    pod('Gdy wystarczy, że wszyscy będą równi'),
    tekst(
        'Ostatnia odmiana. Ciąg to 3, 1, 1, 4 i chcemy, żeby wszystkie liczby były <strong>jednakowe</strong> — nieważne, czy będą to trójki, czy setki. Ruchy jak poprzednio: +1 albo −1 na kawałku.',
        'Liczby są równe, gdy różnice <strong>między nimi</strong> są zerami. Patrzymy więc tylko na D[2], D[3], D[4], czyli −2, 0, 3. Pierwsza różnica może być dowolna i nic nas nie obchodzi.',
        'Dwa razy łączymy minus z plusem: dodajemy 1 na polach 2–3 i jest 3, 3, 3, 4. Został jeden plus bez pary. Naprawiamy go ruchem, który sięga aż do brzegu: odejmujemy 1 od samego końca. Razem <strong>3 ruchy</strong>.',
        'Ile wychodzi ogólnie? Pary zużywają mniejszą z sum, a reszta idzie pojedynczo. Razem zawsze tyle, ile wynosi <strong>większa</strong> z nich:',
        wzorek('max(suma plusów, suma minusów)'),
    ),
    tabela(['cel', 'dozwolony ruch na kawałku', 'odpowiedź'], [
        ['z samych zer zrobić ciąg a', 'dodaj 1', 'suma dodatnich D[1], …, D[n]'],
        ['z ciągu a zrobić same zera', 'dodaj 1 albo odejmij 1', 'suma dodatnich D[1], …, D[n + 1]'],
        ['zrobić wszystkie liczby równe', 'dodaj 1 albo odejmij 1', 'max(plusy, minusy) z D[2], …, D[n]'],
        ['zgasić wszystkie lampki', 'przełącz', 'liczba granic podzielona przez 2'],
    ], 'luzna'),
    tekst('Nie ucz się tej tabelki na pamięć. Zapamiętaj jedno pytanie: <strong>co jeden ruch robi z różnicami?</strong> Zmienia dwie z nich. Odpowiedź prawie zawsze da się z tego wyprowadzić na kartce.'),
    kartka('Dwa kształty', 'Ile przejazdów koparki potrzeba dla rowu <b>1, 3, 1, 3, 1</b>? A dla rowu <b>1, 2, 3, 2, 1</b>? Oba mają najgłębiej 3 metry.',
        'Pierwszy: różnice 1, 2, −2, 2, −2, dodatnie dają <b>5</b>. Drugi: 1, 1, 1, −1, −1, dodatnie dają <b>3</b>. Liczy się nie tylko głębokość, ale i to, ile razy schodzisz w dół.'),
    quiz('Za każdym razem zacznij od zapisania różnic.', [
        { p: 'Lampkę przełączono 7 razy, a na początku świeciła. Świeci teraz?', o: 'NIE', d: '7 jest nieparzyste, więc stan jest odwrotny niż na początku.' },
        { p: 'Mur ma mieć wysokości 4, 1, 4. Ile ruchów „dołóż warstwę na kawałku” potrzeba?', o: '7', d: 'Różnice: 4, −3, 3. Dodatnie: 4 + 3 = 7.' },
        { p: 'Ile ruchów ±1 wyrówna ciąg 5, 5, 8, 8?', o: '3', d: 'Różnice od drugiej: 0, 3, 0. Plusy 3, minusy 0, więc 3. Na przykład trzy razy odejmij 1 od dwóch ostatnich.' },
        { p: 'Napis lampek to 0110111. Ile przełączeń kawałka wystarczy, żeby zgasić wszystko?', o: '2', d: 'Dwie grupy jedynek, cztery granice (jedna za ostatnią lampką).' },
        { p: 'Co wypisze program?', k: R`vector<int> a = {0, 2, 0, 3, 5, 1};
int w = 0;
for (int i = 1; i <= 5; i++) w += max(0, a[i] - a[i - 1]);
cout << w;`, o: '7', d: 'Różnice: 2, −2, 3, 2, −4. Dodatnie: 2 + 3 + 2 = 7.' },
    ]),
    cwiczenia(8),
);

// ================================================================== 09
const cz9 = czesc('schodki', '09', 'Schodki', 'Schodki: różnice różnic',
    tekst(
        'Do tej pory każda operacja dodawała na całym kawałku <strong>tę samą</strong> liczbę. A gdyby dodawała 1 na pierwszym polu, 2 na drugim, 3 na trzecim i tak dalej? Śnieżyca, która z każdym kilometrem sypie mocniej. Sponsor, który każdej następnej osobie daje o złotówkę więcej.',
        'To najtrudniejsza część lekcji. Nie szkodzi, jeśli przeczytasz ją dwa razy. Nie pojawi się tu jednak nic nowego: użyjemy <strong>tego samego pomysłu jeszcze raz</strong>.',
    ),
    pod('Jak wyglądają różnice schodów?'),
    obok([
        'Na polach od 4 do 7 stawiamy schody 1, 2, 3, 4. Policzmy tablicę różnic.',
        '<ul><li>Pola 4, 5, 6 i 7: każdy stopień jest o 1 wyższy od poprzedniego, więc wszędzie jest <strong>1</strong>.</li><li>Pole 8: z wysokości 4 spadamy na 0, więc jest <strong>−4</strong>.</li></ul>',
        'Schody mają r − l + 1 stopni, dlatego spadek na polu r + 1 wynosi zawsze −(r − l + 1).',
        'Gdyby schodów było dużo, musielibyśmy dla każdych wpisać do D cały rząd jedynek. To znowu pętla po kawałku, czyli dokładnie to, czego chcieliśmy uniknąć.',
    ], rysunek(
        tab('D', [0, 0, 0, 1, 1, 1, 1, -4, 0], 1, { ...zakres(4, 7, 'ok'), 8: 'zm' }), tab('a', [0, 0, 0, 1, 2, 3, 4, 0, 0], 1, zakres(4, 7, 'hl')),
        opis('l = 4, r = 7. Rząd jedynek i jeden duży spadek.'),
    )),
    pod('Sztuczka: rząd jedynek to też operacja na kawałku!'),
    tekst(
        '„Wpisz jedynki do D na polach od l do r” — przecież to jest „dodaj 1 od l do r”, tylko że nie w ciągu a, lecz <strong>w tablicy D</strong>. A dodawanie na kawałku umiemy zastąpić dwoma zapisami. Potrzebujemy tylko drugiej tablicy różnic, piętro wyżej. Nazwijmy ją <strong>E</strong>.',
    ),
    obok(rysunek(
        tab('E', [0, 0, 0, 1, 0, 0, 0, -1, 0], 1, { 4: 'ok', 8: 'zm' }), opis('Zapisy: E[4] += 1, E[8] −= 1.'),
        tab('stopień', [0, 0, 0, 1, 1, 1, 1, 0, 0], 1, zakres(4, 7, 'hl')), opis('Suma prefiksowa E: o ile teraz rośniemy na każdym polu.'),
        tab('D', [0, 0, 0, 0, 0, 0, 0, -4, 0], 1, { 8: 'zm' }), opis('Osobno zapisany spadek: D[8] −= 4.'),
        tab('a', [0, 0, 0, 1, 2, 3, 4, 0, 0], 1, zakres(4, 7, 'hl')), opis('Suma prefiksowa z (stopień + D).'),
    ), [
        'Schody od l do r to <strong>trzy zapisy</strong>:',
        wzorek('E[l] += 1&nbsp;&nbsp;&nbsp;E[r + 1] −= 1&nbsp;&nbsp;&nbsp;D[r + 1] −= r − l + 1'),
        'Pierwsze dwa mówią: „od l do r z każdym polem wchodzimy o jeden wyżej”. Trzeci mówi: „a za r wracamy na ziemię”.',
        'Odtwarzanie idzie dwoma piętrami w dół. Najpierw z E powstaje <strong>stopień</strong>, czyli o ile w tej chwili rośniemy. Potem stopień razem z D daje <strong>wysokość</strong>.',
        'Obie sumy prowadzisz w jednej pętli, w dwóch zmiennych. Zapisów na schody jest stale trzy, bez względu na ich długość.',
    ]),
    obok(kod('schody.cpp', R`
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> E(n + 2, 0), D(n + 2, 0);
    while (q--) {
        int l, r;
        cin >> l >> r;
        E[l] += 1;                 // zaczynamy wchodzić
        E[r + 1] -= 1;             // przestajemy wchodzić
        D[r + 1] -= r - l + 1;     // spadek na ziemię
    }
    long long stopien = 0, wysokosc = 0;
    for (int i = 1; i <= n; i++) {
        stopien += E[i];
        wysokosc += stopien + D[i];
        cout << wysokosc << " ";
    }
    cout << "\n";
    return 0;
}`, [['7 2\n1 4\n3 6', '1 2 4 6 3 4 0']]), [
        'Sprawdźmy ręcznie. Pierwsze schody: 1, 2, 3, 4, 0, 0, 0. Drugie: 0, 0, 1, 2, 3, 4, 0. Razem: 1, 2, 4, 6, 3, 4, 0. Zgadza się.',
        'Popatrz na pole 4. Oba kawałki są w toku, więc stopień to 2: z każdym polem wchodzimy naraz po dwóch schodach. Stąd skok z 4 na 6.',
        'Na polu 5 pierwsze schody się skończyły. Stopień spada do 1, a D[5] = −4. Zmiana to 1 − 4 = −3, czyli 6 → 3.',
        'Kolejność w pętli jest ważna: <strong>najpierw</strong> uaktualnij stopień, <strong>potem</strong> wysokość.',
    ]),
    tekst('Przesuwaj końce schodów i sprawdzaj po kolei wszystkie cztery rzędy. Zmień też wysokość stopnia.'),
    anim('w-schodki', 'Schody od l do r', 'data-n="9"', `<div class="suwak-wiersz">${suwak('l', 'sc-l', 1, 9, 3, 'Początek schodów l')}${suwak('r', 'sc-r', 1, 9, 7, 'Koniec schodów r')}${suwak('stopień', 'sc-k', 1, 5, 1, 'Wysokość stopnia')}</div><div class="sl-rys"></div><div class="pr-tablice"></div><div class="anim-stan" aria-live="polite"></div>`),
    pod('Inne schody, ten sam sposób'),
    tekst('Nie zapamiętuj osobnego wzoru na każdy rodzaj schodów. Za każdym razem zrób to samo: <strong>narysuj mały przykład, policz jego różnice i zapisz je</strong>. Rząd jednakowych liczb idzie do E, pojedyncze liczby do D.'),
    obok([
        '<strong>Stopnie o wysokości k:</strong> k, 2k, 3k, … Różnice to rząd samych k i spadek −(r − l + 1) · k. Wszystkie trzy zapisy mnożysz przez k.',
        '<strong>Schody w dół</strong> od wysokości s: na polu x jest s, potem s − 1, s − 2, …, 1. Różnice to jeden duży skok +s, a po nim rząd minus jedynek. Ile ich jest? Aż do zejścia na zero, czyli dokładnie s.',
        '<strong>Dowolny start i krok:</strong> c, c + d, c + 2d, … Pierwsza różnica to c, potem rząd samych d, a na końcu spadek o ostatnią wartość, c + (r − l) · d.',
    ], rysunek(
        tab('a', [0, 4, 3, 2, 1, 0, 0], 1, zakres(2, 5, 'hl')), tab('D', [0, 4, -1, -1, -1, -1, 0], 1, { 2: 'ok', ...zakres(3, 6, 'zm') }),
        opis('Schody w dół od s = 4 na polu x = 2. Minus jedynki stoją na polach od 3 do 6, czyli od x + 1 do x + s.'),
        tab('a', [0, 10, 13, 16, 19, 0, 0], 1, zakres(2, 5, 'hl')), tab('D', [0, 10, 3, 3, 3, -19, 0], 1, { 2: 'ok', ...zakres(3, 5, 'hl'), 6: 'zm' }),
        opis('Start c = 10, krok d = 3, od l = 2 do r = 5.'),
    )),
    obok(kod('dowolne_schody.cpp', R`
int n, q;
cin >> n >> q;
vector<long long> E(n + 3, 0), D(n + 3, 0);
while (q--) {
    long long l, r, c, d;          // c, c + d, c + 2d, ... od l do r
    cin >> l >> r >> c >> d;
    D[l] += c;
    E[l + 1] += d;
    E[r + 1] -= d;
    D[r + 1] -= c + (r - l) * d;
}
long long stopien = 0, wartosc = 0;
for (int i = 1; i <= n; i++) {
    stopien += E[i];
    wartosc += stopien + D[i];
    cout << wartosc << " ";
}`, [['7 1\n2 5 10 3', '0 10 13 16 19 0 0'], ['7 1\n2 5 4 -1', '0 4 3 2 1 0 0']]), [
        'Ten jeden program umie wszystkie schody. Drugi przykład to schody w dół: start 4, krok −1.',
        'Sprawdź przypadek l = r, czyli jeden stopień. E[l + 1] += d i E[r + 1] −= d trafiają na to samo pole i się kasują. Zostaje D[l] += c, D[l + 1] −= c. To zwykłe dodanie c na jednym polu — wszystko się zgadza.',
        'Rozmiar n + 3 to zapas na wypadek l + 1 = n + 1 i podobnych. Przy schodach zawsze sprawdź, <strong>jaki największy numer</strong> może się pojawić.',
    ]),
    pod('A potem pytania o sumę'),
    tekst(
        'Można pójść jeszcze o piętro niżej. Gdy po wszystkich schodach padają pytania o sumę od l do r, dołóż na końcu tablicę P:',
        wzorek('E → stopień → a → P'),
        'Cztery tablice, trzy razy ta sama czynność: idź od lewej i dodawaj. W jednej pętli: stopień += E[i], a += stopień + D[i], P[i] = P[i − 1] + a. Uważaj na wielkości: schody po 10⁵ stopni, tysiące razy, a potem jeszcze suma. Wyniki dochodzą do 10¹³ i więcej.',
    ),
    zapamietajto('Piętra', 'Różnica schodzi o piętro w górę (bliżej notatek), suma prefiksowa o piętro w dół (bliżej odpowiedzi). Stała na kawałku ma na piętrze D dwa ślady. Schody mają na piętrze D rząd jednakowych liczb, więc potrzebują jeszcze piętra E.'),
    kartka('Dwie zamiecie', 'n = 6. Schody 1, 2, 3 na polach 2–4 i schody 1, 2 na polach 5–6. Zapisz E i D (pola 1–7), a potem policz stopnie i wysokości.',
        'E[2] += 1, E[5] −= 1, D[5] −= 3. Potem E[5] += 1, E[7] −= 1, D[7] −= 2. <b>E = 0, 1, 0, 0, 0, 0, −1</b>, <b>D = 0, 0, 0, 0, −3, 0, −2</b>. Stopnie: 0, 1, 1, 1, 1, 1. Wysokości: <b>0, 1, 2, 3, 1, 2</b>. Na polu 5: 3 + 1 − 3 = 1.'),
    quiz('Rysuj małe schody na boku.', [
        { p: 'Schody od l = 3 do r = 10. O ile spada wysokość na polu 11?', o: '8', d: 'Stopni jest 10 − 3 + 1 = 8, więc ostatni ma wysokość 8.' },
        { p: 'Różnice ciągu to 0, 5, −1, −1, −1, −1, −1, 0. Co to za schody?', o: 'w dół od 5, start na polu 2', d: 'Ciąg: 0, 5, 4, 3, 2, 1, 0, 0.' },
        { p: 'Schody ze stopniem k = 4 na polach 1–3. Jakie są trzy zapisy?', o: 'E[1] += 4, E[4] -= 4, D[4] -= 12', d: 'Ciąg to 4, 8, 12, więc spadek wynosi 3 · 4 = 12.' },
        { p: 'Co wypisze program?', k: R`vector<int> E = {0, 1, 0, 1, -2, 0};
int s = 0, w = 0;
for (int i = 1; i <= 5; i++) {
    s += E[i];
    w += s;
    cout << w << " ";
}`, o: '1 2 4 4 4', d: 'Stopnie: 1, 1, 2, 0, 0. Wysokość rośnie o 1, 1, 2, a potem stoi, bo nikt nie zapisał spadku.' },
    ]),
    cwiczenia(9),
);

// ================================================================== 10
const baza = czesc('baza', '10', 'Baza zadań', 'Baza zadań: od rozgrzewki do finału',
    tekst(
        'Masz już wszystkie klocki: różnice, dwa zapisy, odtwarzanie, liczenie „ile naraz”, zmiany z pytaniami, mapę zdarzeń, najmniejszą liczbę ruchów i schodki. Teraz 30 zadań, które łączą je na różne sposoby — także z tym, co znasz z wcześniejszych lekcji. Idą od najłatwiejszego do najtrudniejszego.',
        'Rób je po kolei. Jeśli utkniesz na dłużej niż 30 minut, zajrzyj do wskazówki w sprawdzarce, a zadanie zapisz sobie i <strong>wróć do niego za kilka dni</strong> bez podglądania. Zadań trudnych nie musisz zrobić od razu — to już poziom olimpiady.',
    ),
    pod('Ściąga: wszystkie schematy w jednym miejscu'),
    sciaga([
        ['Dodaj v od l do r', 'vector<long long> D(n + 2, 0);\nD[l] += v;\nD[r + 1] -= v;', 'Minus idzie na <strong>pierwsze pole bez dodatku</strong>.'],
        ['Odtwórz ciąg', 'long long suma = 0;\nfor (int i = 1; i <= n; i++) {\n    suma += D[i];   // to jest a[i]\n}', 'Dopiero po <strong>wszystkich</strong> operacjach. Był ciąg początkowy? <code>a[i] + suma</code>.'],
        ['Ile naraz?', 'D[l]++;  D[r + 1]--;\n// koniec się nie liczy:\nD[a]++;  D[b]--;', 'Warunek w pętli: <code>== 0</code>, <code>== 1</code>, <code>&gt;= k</code>, <code>== q</code>.'],
        ['Zmiany, potem sumy', 'a[i] = a[i-1] + D[i];\nP[i] = P[i-1] + a[i];\n// pytanie:\nP[r] - P[l-1]', 'Zmiana: r + 1. Pytanie: l − 1.'],
        ['Kółko', 'if (l <= r) dodaj(l, r, v);\nelse {\n    dodaj(l, n, v);\n    dodaj(1, r, v);\n}', 'Długość zamiast końca: <code>r = p + t - 1</code>, za duże — odejmij n.'],
        ['Ogromna oś', 'map<long long, int> D;\nfor (auto [x, z] : D) {\n    // kawałek poprzedni..x: licznik ile\n    ile += z;\n    poprzedni = x;\n}', 'Najpierw rozlicz długość, potem zmień licznik.'],
        ['Najmniej ruchów +1', 'if (a[i] > a[i-1])\n    wynik += a[i] - a[i-1];', 'Wolno też −1, a cel to „wszyscy równi”: <code>max(plusy, minusy)</code>.'],
        ['Schody 1, 2, 3, …', 'E[l]++;  E[r + 1]--;\nD[r + 1] -= r - l + 1;\n// w pętli:\nstopien += E[i];\na += stopien + D[i];', 'Inne schody: narysuj, policz różnice, zapisz.'],
    ]),
    ramka('Jak rozpoznać, że pomoże tablica różnicowa?', '1) Jest <strong>dużo zmian na kawałkach</strong>, a wynik interesuje Cię dopiero na końcu. 2) Masz listę przedziałów i pytanie, <strong>ile z nich przykrywa</strong> punkt albo gdzie jest największy tłok. 3) Szukasz <strong>najmniejszej liczby ruchów</strong>, a jeden ruch działa na cały spójny kawałek. 4) Zadanie mówi „od dnia… do dnia…”, „od godziny… do godziny…”. 5) Twoje pierwsze rozwiązanie ma w środku pętlę, która <strong>coś dodaje</strong> polom od l do r.'),
    `<div class="baza-gora reveal">
<span class="baza-licznik" data-baza-postep>0 zaliczonych</span>
<a class="baza-link" href="${APP}?temat=algorytmy-na-finaliste-oij/tablice-roznicowe/baza-zadan-podsumowanie-tematu" target="_blank" rel="noopener">Otwórz całą bazę w sprawdzarce →</a>
</div>`,
    '<!-- baza -->\n<!-- /baza -->',
);

// ================================================================== 11
const olimp = [
    ['Nadajniki', 'OIJ XII, etap II', '7o85CPKHaWlyTOqO8TFWUvH-'],
    ['Ucieczka', 'OIG VIII, etap I', 'zk-yRVYWGai3suF5BHXNp7JP'],
    ['Przełączniki', 'OIG IX, zawody drużynowe, etap I', 'QFacmQ3g7JWgTpLbDAY8VYqG'],
    ['Księgozbiór', 'OIG X, zawody drużynowe, etap II', 'JyMwHQHr1zIL8GlG3-iJvh0N'],
    ['Wyrównywanie terenu', 'OI — dla odważnych', 'ba-ep4dx0P4_GYxLz15iJVVm'],
    ['Kontenery', 'XXIV OI, etap II — dla odważnych', 'oNnWY6ZuzzhvG-jCmijiXkIk'],
    ['Tablica binarna', 'XXVIII OI, etap I — dla odważnych', '3sQlWSD2omwi4M_wdqCbycIW'],
];
const olimpiada = czesc('olimpiada', '11', 'Prawdziwe zadania', 'Prawdziwe zadania z olimpiad',
    tekst(
        'Te zadania naprawdę pojawiły się na olimpiadach. W każdym przydaje się tablica różnicowa, czasem tylko jako mały kawałek rozwiązania. Nikt Ci tego w treści nie powie — trzeba to zobaczyć samemu. Treści i sprawdzarka są na Szkopule, do wysyłania potrzebne jest tam darmowe konto.',
        'Najpierw zrób średnie zadania z bazy powyżej. Trzy ostatnie pochodzą z „dorosłej” Olimpiady Informatycznej i są naprawdę trudne. Zostaw je sobie na czas, gdy baza będzie już cała zielona.',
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
    ['✂️', 'D[r] zamiast D[r + 1]', 'Kawałek wychodzi krótszy o jedno pole. Sprawdź na l = r: operacja nie może zniknąć.'],
    ['📏', 'Rozmiar n + 2', 'Zapisujesz do pola n + 1, więc tyle pól musi istnieć. Przy schodkach daj n + 3.'],
    ['➕', 'Zawsze += i −=', 'W jednym polu D spotyka się wiele operacji. Samo <code>=</code> skasuje wszystkie poprzednie.'],
    ['⏳', 'Odtwarzaj raz, na końcu', 'W pętli z operacjami są tylko dwa zapisy. Pętla odtwarzająca stoi pod nią, za klamrą.'],
    ['💥', 'long long w D i w sumie', 'Pomnóż liczbę operacji przez największe v. Przepełnić się może nawet pojedyncze pole D.'],
    ['🚪', 'Czy koniec się liczy?', 'Wysiada, wyjeżdża, zwalnia pokój — wtedy minus idzie na b. „Włącznie” — na b + 1.'],
    ['✋', 'Przytnij do planszy', 'Najpierw <code>max(1, …)</code> i <code>min(n, …)</code>, dopiero potem zapisy. D[−3] psuje cudzą pamięć.'],
    ['🗺️', 'Najpierw długość, potem licznik', 'W mapie zdarzeń kawałek przed x należy do <strong>starego</strong> licznika.'],
    ['🧪', 'Porównaj z pętlą', 'Napisz obok wolny program, który dodaje pętlą od l do r, i porównaj wyniki dla małych danych. Błąd o jeden wychodzi od razu.'],
])}
</section>

<div class="cta-banner reveal">
<span class="section-label" style="display:block;text-align:center;margin-bottom:12px;">Idź dalej</span>
<h2>Co dalej?</h2>
<p>Znasz już dwa działania, które się nawzajem cofają: sumy prefiksowe i różnice. Oba mają też wersję na planszy z wierszami i kolumnami, gdzie jedną operacją zmienia się cały prostokąt — to temat na później. Następne na roadmapie są <a href="minima-maksima-prefiksowe.html">minima i maksima prefiksowe</a>: zamiast sumy do tej pory będziesz pamiętać rekord do tej pory.</p>
<div class="hero-actions">
<a class="btn-primary" href="minima-maksima-prefiksowe.html">Następny temat →</a>
<a class="btn-ghost" href="${ROADMAPA}">Roadmapa</a>
<a class="btn-ghost" href="${PREFIKSOWE}">Sumy prefiksowe</a>
<a class="btn-ghost" href="/zapisy.html">Dołącz do nas</a>
</div>
</div>`;

return {
    plik: 'tablice-roznicowe',
    prefiks: 'rz-',
    tytul: 'Tablice różnicowe — zmień cały kawałek dwoma zapisami',
    opis: 'Tablice różnicowe od zera, wolno i na przykładach: różnice sąsiadów, dodawanie na przedziale, ile naraz, mapa zdarzeń, najmniej ruchów i schodki. 75 zadań ze sprawdzarką C++ — temat 2 roadmapy na finalistę OIJ.',
    znaczek: 'Roadmapa na finalistę OIJ · Temat 02',
    h1: '<span>Tablice różnicowe</span> — zmień cały kawałek dwoma zapisami',
    wstep: 'Masz milion liczb i sto tysięcy poleceń: dodaj coś wszystkim od tego miejsca do tamtego. Zwykła pętla męczyłaby się kilkanaście minut. Z tablicą różnic każde polecenie to <strong>dwa krótkie zapisy</strong>, a gotowy ciąg odtwarzasz raz, na końcu. W tej lekcji dojdziesz do tego małymi krokami, zobaczysz dziesiątki przykładów, a po każdej części od razu przećwiczysz ją w sprawdzarce.',
    roadmapa: ROADMAPA,
    stopka: 'Tablice różnicowe',
    czesci: [T.wstep, T.cz1, T.cz2, T.cz3, T.cz4, cz5, cz6, cz7, cz8, cz9, baza, olimpiada, rady],
};
};
