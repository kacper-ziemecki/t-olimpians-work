// Lekcje „C++ od podstaw” (c++_logika/*.html), które mają własne zadania w zadania-tematowe-app.
//
// Każda lekcja to jeden temat działu „C++ od podstaw” w zadania-tematowe-app/zadania.html,
// a jej kroki (części lekcji) to zagadnienia tego tematu. Te same kroki wyznaczają bloki
// ćwiczeń w samej lekcji — build.js wstawia tam karty zadań między znaczniki <!-- … -->.

const SITE = 'https://t-olimpians.com';
const KATEGORIA = 'C++ od podstaw';

const LEKCJE = [
    {
        temat: 'Typy zmiennych',
        prefix: 'tz-',
        plik: 'c++_logika/typy-zmiennych.html',
        pliki: ['typy-zmiennych-cwiczenia-1.js', 'typy-zmiennych-cwiczenia-2.js', 'typy-zmiennych-baza.js'],
        note: 'Pierwsza lekcja C++ dla zupełnie początkujących: pierwszy program, zmienne, wczytywanie danych ' +
            'i typy int, double, char, string, bool i long long. Po każdej części lekcji są ćwiczenia, ' +
            'a na końcu baza zadań od najłatwiejszego do najtrudniejszego.',
        kroki: [
            {
                nr: 1, kotwica: 'cout', spis: 'Pierwszy program i cout',
                nazwa: 'Krok 1 · Pierwszy program — cout',
                kategoria: 'Typy zmiennych / krok 1: pierwszy program',
                note: 'Szkielet programu, wypisywanie tekstu i liczb instrukcją cout, przejście do nowej linii i znaki specjalne. ' +
                    'Zadania niczego nie wczytują — tylko wypisują.',
            },
            {
                nr: 2, kotwica: 'zmienna', spis: 'Zmienna — pudełko z nazwą',
                nazwa: 'Krok 2 · Zmienna — pudełko z nazwą',
                kategoria: 'Typy zmiennych / krok 2: zmienne',
                note: 'Tworzenie zmiennej, przypisanie =, odczytywanie i zmiana wartości, śledzenie programu linijka po linijce.',
            },
            {
                nr: 3, kotwica: 'cin', spis: 'Wczytywanie danych — cin',
                nazwa: 'Krok 3 · Wczytywanie danych — cin',
                kategoria: 'Typy zmiennych / krok 3: wczytywanie (cin)',
                note: 'cin >> wczytuje dane do zmiennych. Pierwsze zadania z prawdziwymi testami: program dostaje dane i wypisuje wynik — bez żadnych „Podaj liczbę:”.',
            },
            {
                nr: 4, kotwica: 'int', spis: 'int — liczby całkowite',
                nazwa: 'Krok 4 · int — liczby całkowite i działania',
                kategoria: 'Typy zmiennych / krok 4: int i działania',
                note: 'Dodawanie, odejmowanie, mnożenie, dzielenie całkowite i reszta z dzielenia %, kolejność działań, wyciąganie cyfr liczby.',
            },
            {
                nr: 5, kotwica: 'double', spis: 'double — liczby z przecinkiem',
                nazwa: 'Krok 5 · double — liczby z przecinkiem',
                kategoria: 'Typy zmiennych / krok 5: double',
                note: 'Liczby z kropką, pułapka 7 / 2, wypisywanie z ustaloną liczbą miejsc po przecinku (fixed i setprecision).',
            },
            {
                nr: 6, kotwica: 'char', spis: 'char — pojedyncze znaki',
                nazwa: 'Krok 6 · char — pojedyncze znaki',
                kategoria: 'Typy zmiennych / krok 6: char',
                note: 'Znaki w apostrofach, kody ASCII, liczenie na literach i cyfrach zapisanych jako znaki.',
            },
            {
                nr: 7, kotwica: 'string', spis: 'string — tekst',
                nazwa: 'Krok 7 · string — tekst',
                kategoria: 'Typy zmiennych / krok 7: string',
                note: 'Wczytywanie słów, sklejanie napisów, długość napisu, pierwsza i ostatnia litera, string(n, znak).',
            },
            {
                nr: 8, kotwica: 'bool', spis: 'bool — prawda i fałsz',
                nazwa: 'Krok 8 · bool — prawda i fałsz',
                kategoria: 'Typy zmiennych / krok 8: bool',
                note: 'Porównania, operatory && || !, wypisywanie 1/0 i true/false, bool jako liczba — bez instrukcji if.',
            },
            {
                nr: 9, kotwica: 'const-auto', spis: 'const i auto',
                nazwa: 'Krok 9 · const i auto',
                kategoria: 'Typy zmiennych / krok 9: const i auto',
                note: 'Stałe, których nie da się zmienić, i typ odgadywany przez kompilator.',
            },
            {
                nr: 10, kotwica: 'zakresy', spis: 'Zakresy typów i long long',
                nazwa: 'Krok 10 · Zakresy typów i long long',
                kategoria: 'Typy zmiennych / krok 10: zakresy i long long',
                note: 'Ile mieści int, przepełnienie, long long, INT_MAX — i jak szacować, czy wynik się zmieści.',
            },
            {
                nr: 11, kotwica: 'konwersje', spis: 'Konwersje i rzutowanie',
                nazwa: 'Krok 11 · Konwersje i rzutowanie',
                kategoria: 'Typy zmiennych / krok 11: konwersje',
                note: 'Mieszanie typów w działaniach, rzutowanie (double) i (int), zamiana liczby na napis i napisu na liczbę.',
            },
            {
                nr: 12, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Typy zmiennych / baza zadań',
                note: 'Zadania na cały temat, ułożone od najłatwiejszego do najtrudniejszego. Każde łączy kilka poznanych zagadnień — ' +
                    'na końcu czeka wielki finał, w którym przydają się wszystkie typy naraz.',
            },
        ],
    },
    {
        temat: 'Input / Output',
        prefix: 'io-',
        plik: 'c++_logika/input-output.html',
        pliki: ['input-output-cwiczenia.js', 'input-output-baza.js'],
        note: 'Druga lekcja C++: jak naprawdę działa wczytywanie, dane z separatorami (12:30, 04.11.2026), całe wiersze tekstu ' +
            '(getline), formatowanie wyników (setprecision, setw, setfill) oraz printf i scanf. Bez pętli i bez if — ' +
            'wystarczy to, co znasz z lekcji o typach zmiennych.',
        kroki: [
            {
                nr: 1, kotwica: 'wejscie', spis: 'Jak naprawdę działa cin',
                nazwa: 'Krok 1 · Jak naprawdę działa wejście',
                kategoria: 'Wejście i wyjście / krok 1: jak działa cin',
                note: 'Wejście jako taśma znaków: cin >> przeskakuje spacje i entery, czyta kolejne wartości po kolei. Dane w wielu wierszach i czytanie opisu wejścia z treści zadania.',
            },
            {
                nr: 2, kotwica: 'separatory', spis: 'Znaki pomiędzy liczbami: 12:30',
                nazwa: 'Krok 2 · Dane ze znakami pomiędzy — 12:30, 3/4',
                kategoria: 'Wejście i wyjście / krok 2: separatory',
                note: 'Godziny, daty, ułamki i punkty: separatory wczytywane do zmiennej typu char.',
            },
            {
                nr: 3, kotwica: 'getline', spis: 'getline — całe wiersze',
                nazwa: 'Krok 3 · getline — całe wiersze tekstu',
                kategoria: 'Wejście i wyjście / krok 3: getline',
                note: 'Wiersze ze spacjami, pułapka cin >> przed getline (cin.ignore() i ws), getline do wybranego znaku.',
            },
            {
                nr: 4, kotwica: 'precyzja', spis: 'fixed i setprecision',
                nazwa: 'Krok 4 · Liczby z przecinkiem — fixed i setprecision',
                kategoria: 'Wejście i wyjście / krok 4: fixed i setprecision',
                note: 'Zaokrąglanie do wybranej liczby miejsc po przecinku, setprecision(0), liczby całkowite obok double.',
            },
            {
                nr: 5, kotwica: 'setw', spis: 'setw, setfill i wyrównanie',
                nazwa: 'Krok 5 · Szerokość i wyrównanie — setw, setfill, left',
                kategoria: 'Wejście i wyjście / krok 5: setw i setfill',
                note: 'Zera z przodu (09:05, 00042), równe kolumny, wyrównanie do lewej i do prawej, tabelki i paragony.',
            },
            {
                nr: 6, kotwica: 'printf', spis: 'printf i scanf',
                nazwa: 'Krok 6 · printf i scanf',
                kategoria: 'Wejście i wyjście / krok 6: printf i scanf',
                note: 'Wypisywanie i wczytywanie w stylu języka C: %d, %lld, %.2f, %lf, szerokość pola, zera z przodu, wzorce z separatorami.',
            },
            {
                nr: 7, kotwica: 'szybkie-io', spis: 'Szybkie wejście i wyjście',
                nazwa: 'Krok 7 · Szybkie wejście i wyjście',
                kategoria: 'Wejście i wyjście / krok 7: szybkie I/O',
                note: 'sync_with_stdio(false), cin.tie(nullptr) i "\\n" zamiast endl — szablon programu na olimpiadę.',
            },
            {
                nr: 8, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Wejście i wyjście / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: bilety, daty, paragony, rozkłady jazdy, faktury — ' +
                    'a na koniec legitymacja szkolna, w której przydaje się wszystko naraz.',
            },
        ],
    },
    {
        temat: 'If / Else',
        prefix: 'ie-',
        plik: 'c++_logika/if-else.html',
        pliki: ['if-else-cwiczenia-1.js', 'if-else-cwiczenia-2.js', 'if-else-baza.js'],
        note: 'Trzecia lekcja C++: program podejmuje decyzje. if, else, else if, warunki z porównaniami i operatorami && || !, ' +
            'zagnieżdżanie, typowe schematy (największa z trzech liczb, zamiana miejscami, sortowanie trzech liczb, licznik) ' +
            'oraz switch i operator ?:. Bez pętli — wystarczy to, co znasz z lekcji o typach zmiennych i o wejściu i wyjściu.',
        // Opisy grup w bazie zadań (zamiast domyślnych z build.js).
        bazaOpisy: {
            latwe: 'Jeden albo dwa warunki naraz — sprawdź, czy pewnie czujesz if, else i else if.',
            srednie: 'Kilka przypadków, łączenie warunków i schematy z lekcji: zamiany, licznik, przedziały.',
            trudne: 'Szachownica, trójkąty, kalendarz i long long — a na końcu wielki finał, w którym przydaje się wszystko naraz.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'if', spis: 'Pierwszy if',
                nazwa: 'Krok 1 · Pierwszy if — zrób to tylko wtedy, gdy…',
                kategoria: 'Instrukcja if / krok 1: pierwszy if',
                note: 'Instrukcja if z warunkiem i klamrami, kod wykonywany tylko czasem i zawsze, if zmieniający zmienną, ' +
                    'zaokrąglanie dzielenia w górę, kilka niezależnych if-ów, pułapki: średnik po if i if bez klamer.',
            },
            {
                nr: 2, kotwica: 'else', spis: 'if … else — dwie drogi',
                nazwa: 'Krok 2 · if … else — jedna z dwóch dróg',
                kategoria: 'Instrukcja if / krok 2: if … else',
                note: 'Dokładnie jedna z dwóch gałęzi, odpowiedzi TAK/NIE, parzystość także dla liczb ujemnych, zmienna tworzona przed if, ' +
                    'różnica między if … else a dwoma osobnymi if-ami.',
            },
            {
                nr: 3, kotwica: 'warunki', spis: 'Z czego zbudować warunek',
                nazwa: 'Krok 3 · Warunki — porównania liczb, znaków i napisów',
                kategoria: 'Instrukcja if / krok 3: warunki',
                note: '= kontra ==, działania w warunkach, liczba jako warunek, porównywanie znaków (kody ASCII) i napisów (kolejność słownikowa), ' +
                    'ostrożnie z double, mnożenie zamiast dzielenia, warunek w zmiennej bool.',
            },
            {
                nr: 4, kotwica: 'else-if', spis: 'else if — wiele możliwości',
                nazwa: 'Krok 4 · else if — więcej niż dwie możliwości',
                kategoria: 'Instrukcja if / krok 4: else if',
                note: 'Łańcuch else if sprawdzany z góry na dół, kolejność progów, przedziały i ich granice, osobne if-y kontra łańcuch, końcowe else.',
            },
            {
                nr: 5, kotwica: 'logiczne', spis: '&&, || i ! w warunkach',
                nazwa: 'Krok 5 · Łączenie warunków — &&, || i !',
                kategoria: 'Instrukcja if / krok 5: && || !',
                note: 'Liczba w przedziale (i pułapka a <= x <= b), jedna z kilku wartości, przedziały znaków, nawiasy przy && i ||, ' +
                    'zaprzeczenie i prawa De Morgana, skrócone obliczanie jako ochrona przed dzieleniem przez zero.',
            },
            {
                nr: 6, kotwica: 'zagniezdzone', spis: 'if w środku if',
                nazwa: 'Krok 6 · if w środku if — zagnieżdżanie',
                kategoria: 'Instrukcja if / krok 6: zagnieżdżanie',
                note: 'if w klamrach innego if, drzewo decyzji, zagnieżdżanie kontra && i else if, else należący do najbliższego if.',
            },
            {
                nr: 7, kotwica: 'schematy', spis: 'Typowe schematy z if',
                nazwa: 'Krok 7 · Typowe schematy — maksimum, zamiana, licznik',
                kategoria: 'Instrukcja if / krok 7: typowe schematy',
                note: 'Największa i najmniejsza z kilku liczb, max i min, zamiana miejscami (swap), dwie i trzy liczby w kolejności rosnącej, ' +
                    'licznik i suma warunkowa, flaga typu bool.',
            },
            {
                nr: 8, kotwica: 'switch', spis: 'switch i operator ?:',
                nazwa: 'Krok 8 · switch i operator ?:',
                kategoria: 'Instrukcja if / krok 8: switch i ?:',
                note: 'switch z case, break i default, kilka case z jednym kodem, zapomniany break, switch na znakach (kalkulator) ' +
                    'i operator warunkowy ?: do wyboru jednej z dwóch wartości.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Instrukcja if / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: termometr, boisko, szachownica, trójkąty, odcinki, ' +
                    'parking i kalendarz — a na koniec wielki finał: jaka data będzie jutro.',
            },
        ],
    },
    {
        temat: 'While loop',
        prefix: 'wh-',
        plik: 'c++_logika/while-loop.html',
        pliki: ['while-cwiczenia-1.js', 'while-cwiczenia-2.js', 'while-baza.js'],
        note: 'Czwarta lekcja C++: program powtarza instrukcje. Pętla while krok po kroku, licznik, suma i iloczyn, ' +
            'wczytywanie danych w pętli (n liczb, wartość kończąca, while (cin >> x)), cyfry liczby i znaki napisu, ' +
            'pętle „aż do skutku” (Collatz, algorytm Euklidesa), break, continue, do … while i pętla w pętli. ' +
            'Wystarczy to, co znasz z lekcji o typach zmiennych, o wejściu i wyjściu oraz o if / else.',
        bazaOpisy: {
            latwe: 'Jedna pętla i jeden pomysł naraz — FizzBuzz, sumy, cyfry i ramka z gwiazdek.',
            srednie: 'Symulacje, rekordy i serie, liczby pierwsze, system dwójkowy i szyfr Cezara.',
            trudne: 'Rozkład na czynniki, NWW, Collatz, trójkąt Pascala — a na końcu wielki finał: dziennik pogody.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza', spis: 'Pierwsza pętla while',
                nazwa: 'Krok 1 · Pierwsza pętla — powtarzaj, dopóki…',
                kategoria: 'Pętla while / krok 1: pierwsza pętla',
                note: 'Po co pętla, składnia while, ślad wykonania obrót po obrocie, liczenie od 1 do n i w dół, ' +
                    'powtórzenie czegoś n razy, licznik pętli w obliczeniach, pętla w gałęzi if.',
            },
            {
                nr: 2, kotwica: 'budowa', spis: 'Start, warunek i zmiana',
                nazwa: 'Krok 2 · Start, warunek i zmiana — budowa pętli',
                kategoria: 'Pętla while / krok 2: budowa pętli',
                note: 'Trzy elementy każdej pętli, krok inny niż 1 (+= 2, -= k, *= 2), ile razy wykona się pętla i błąd o jeden, ' +
                    'pętla, która nie wykona się ani razu, pętla nieskończona i średnik po while, dwie zmienne w jednej pętli.',
            },
            {
                nr: 3, kotwica: 'suma', spis: 'Licznik, suma i iloczyn',
                nazwa: 'Krok 3 · Licznik, suma i iloczyn',
                kategoria: 'Pętla while / krok 3: licznik i suma',
                note: 'Zmienna, która zbiera wynik: suma od zera, iloczyn od jedynki, licznik warunkowy z if w pętli, ' +
                    'silnia i potęga w long long, dzielniki liczby i sprawdzanie, czy liczba jest pierwsza.',
            },
            {
                nr: 4, kotwica: 'wczytywanie', spis: 'Wczytywanie danych w pętli',
                nazwa: 'Krok 4 · Wczytywanie danych w pętli',
                kategoria: 'Pętla while / krok 4: wczytywanie w pętli',
                note: 'n liczb po kolei, średnia, największa i najmniejsza liczba, wartość kończąca (do zera), ' +
                    'while (cin >> x) do końca danych, zapamiętywanie poprzedniej liczby.',
            },
            {
                nr: 5, kotwica: 'cyfry', spis: 'Cyfry liczby i znaki napisu',
                nazwa: 'Krok 5 · Cyfry liczby i znaki napisu',
                kategoria: 'Pętla while / krok 5: cyfry i napisy',
                note: 'n % 10 i n /= 10: liczba cyfr, suma cyfr, odwracanie liczby i palindromy; ' +
                    'przechodzenie po napisie znak po znaku (s[i], s.length()) w przód i wstecz.',
            },
            {
                nr: 6, kotwica: 'do-skutku', spis: 'Pętla „aż do skutku”',
                nazwa: 'Krok 6 · Pętla „aż do skutku”',
                kategoria: 'Pętla while / krok 6: aż do skutku',
                note: 'Gdy nie wiadomo, ile będzie obrotów: dzielenie na pół, cel do osiągnięcia, lokata w groszach, ' +
                    'problem Collatza, algorytm Euklidesa (NWD), odejmowanie do skutku.',
            },
            {
                nr: 7, kotwica: 'break', spis: 'break, continue i do … while',
                nazwa: 'Krok 7 · break, continue, while (true) i do … while',
                kategoria: 'Pętla while / krok 7: break, continue, do-while',
                note: 'Przerwanie pętli w połowie, pomijanie obrotu i pułapka z i++, pętla while (true) z wyjściem w środku, ' +
                    'menu poleceń, do … while wykonujące się co najmniej raz, szukanie dzielnika do pierwiastka.',
            },
            {
                nr: 8, kotwica: 'zagniezdzone', spis: 'Pętla w pętli',
                nazwa: 'Krok 8 · Pętla w pętli',
                kategoria: 'Pętla while / krok 8: pętla w pętli',
                note: 'Wiersze i kolumny: prostokąty, trójkąty, choinka i szachownica z gwiazdek, tabliczka mnożenia, ' +
                    'zerowanie licznika wewnętrznej pętli, liczby pierwsze i doskonałe do n.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Pętla while / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: FizzBuzz, ślimak w studni, bankomat, ' +
                    'system dwójkowy, szyfr Cezara, rozkład na czynniki, trójkąt Pascala — a na koniec wielki finał: dziennik pogody.',
            },
        ],
    },
    {
        temat: 'For loop',
        prefix: 'for-',
        plik: 'c++_logika/for-loop.html',
        pliki: ['for-cwiczenia-1.js', 'for-cwiczenia-2.js', 'for-baza.js'],
        note: 'Piąta lekcja C++: pętla for, czyli start, warunek i zmiana w jednej linijce. Zakresy i liczba obrotów, ' +
            'wczytywanie danych, break i continue w for, napisy (także for (char c : s)), pętle zagnieżdżone, ' +
            'sprawdzanie wszystkich możliwości i szybkość pętli. Wystarczy to, co znasz z poprzednich lekcji — zwłaszcza z lekcji o while.',
        bazaOpisy: {
            latwe: 'Jedna pętla albo prosta pętla w pętli — sumy, alfabet, wykresy, tabela temperatur i silnie.',
            srednie: 'Serie, rysunki z warunkiem na wiersz i kolumnę, liczenie liter, kompresja napisu, hetman i zegar.',
            trudne: 'Trójki pitagorejskie, palindromy, Goldbach, liczby zaprzyjaźnione, kalendarz — a na końcu wielki finał: wyniki konkursu.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza', spis: 'Pierwsza pętla for',
                nazwa: 'Krok 1 · Pierwsza pętla for — while w jednej linijce',
                kategoria: 'Pętla for / krok 1: pierwsza pętla for',
                note: 'Budowa for: start, warunek i zmiana w jednym nawiasie, kolejność wykonywania, ślad obrót po obrocie, ' +
                    'przepisywanie while na for, n razy, odliczanie, licznik w obliczeniach, suma z double.',
            },
            {
                nr: 2, kotwica: 'zakresy', spis: 'Zakresy, kroki i liczba obrotów',
                nazwa: 'Krok 2 · Zakresy, kroki i liczba obrotów',
                kategoria: 'Pętla for / krok 2: zakresy i kroki',
                note: 'Od a do b, w dół, co k, mnożenie licznika, dwa liczniki w jednym nawiasie, ile razy obróci się pętla, ' +
                    'pusty zakres, zasięg licznika (zmienna istnieje tylko w pętli), pierwsza wielokrotność i skoki co k.',
            },
            {
                nr: 3, kotwica: 'dane', spis: 'for i dane wejściowe',
                nazwa: 'Krok 3 · for i dane wejściowe',
                kategoria: 'Pętla for / krok 3: for i dane',
                note: 'n liczb w pętli for, suma i średnia, rekordy z pozycją (pierwsza i ostatnia), wiersze z kilkoma danymi, ' +
                    'imię przy rekordzie, poprzednia liczba, minimum na bieżąco.',
            },
            {
                nr: 4, kotwica: 'break', spis: 'for kontra while, break i continue',
                nazwa: 'Krok 4 · for kontra while — break, continue i for (;;)',
                kategoria: 'Pętla for / krok 4: for kontra while',
                note: 'Kiedy for, a kiedy while, break przy szukaniu, continue bez pułapki z licznikiem, ' +
                    'pętla bez warunku for (;;), następna liczba pierwsza.',
            },
            {
                nr: 5, kotwica: 'napisy', spis: 'for i napisy',
                nazwa: 'Krok 5 · for i napisy',
                kategoria: 'Pętla for / krok 5: for i napisy',
                note: 'for po indeksach napisu, for (char c : s), getline, separatory, zamiana liter na kodach, ' +
                    'palindromy, porównywanie dwóch napisów, budowanie nowego napisu, krok co 2.',
            },
            {
                nr: 6, kotwica: 'zagniezdzone', spis: 'Pętle zagnieżdżone',
                nazwa: 'Krok 6 · Pętle zagnieżdżone',
                kategoria: 'Pętla for / krok 6: pętle zagnieżdżone',
                note: 'Wiersze i kolumny z for, trójkąty w różne strony, pętla po literach, pary i < j, ' +
                    'tabliczka z nagłówkami i setw, piramida z cyfr, liczenie par.',
            },
            {
                nr: 7, kotwica: 'mozliwosci', spis: 'Sprawdź wszystkie możliwości',
                nazwa: 'Krok 7 · Sprawdź wszystkie możliwości',
                kategoria: 'Pętla for / krok 7: wszystkie możliwości',
                note: 'Przeszukiwanie zupełne: kury i krowy, cyfry liczb trzycyfrowych, zakupy co do grosza, sumy kwadratów, ' +
                    'trójkąty o danym obwodzie, kody PIN, trzecia wartość wyliczona z dwóch.',
            },
            {
                nr: 8, kotwica: 'szybkosc', spis: 'Jak szybka jest pętla',
                nazwa: 'Krok 8 · Jak szybka jest pętla',
                kategoria: 'Pętla for / krok 8: szybkość pętli',
                note: 'Ile obrotów zdąży komputer w sekundę, liczenie obrotów wzorem, pętla do pierwiastka, ' +
                    'dzielniki w parach, jedna pętla zamiast dwóch.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Pętla for / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: silnie, wykresy, romb, warstwy kwadratu, ' +
                    'anagramy, hetman, trójki pitagorejskie, Goldbach, kalendarz — a na koniec wielki finał: wyniki konkursu.',
            },
        ],
    },
    {
        temat: 'Modulo',
        prefix: 'mod-',
        plik: 'c++_logika/modulo.html',
        pliki: ['modulo-cwiczenia-1.js', 'modulo-cwiczenia-2.js', 'modulo-baza.js'],
        note: 'Szósta lekcja C++: reszta z dzielenia, czyli operator %. Dzielenie z resztą i kolejność działań, podzielność, ' +
            'rozkładanie czasu i pieniędzy na jednostki, cyfry na dowolnej pozycji i inne systemy liczbowe, zawijanie w kółko ' +
            '(zegar, dni tygodnia, numeracja od 1), liczby ujemne, działania modulo (wynik modulo 10⁹ + 7, reszta z ogromnej liczby) ' +
            'oraz NWD, dzielenie pisemne i szybkie potęgowanie. Wystarczy to, co znasz z poprzednich lekcji — zwłaszcza pętle.',
        bazaOpisy: {
            latwe: 'Jedno zastosowanie % naraz — reszty, ostatnie cyfry, numeracja od 1, grosze i zegar z kukułką.',
            srednie: 'Kilka sztuczek naraz: obroty liczb, systemy liczbowe, olbrzymy zapisane jako napisy, kod kreskowy, zera silni i zegar w lustrze.',
            trudne: 'Okresy reszt, IBAN, wyliczanka, ułamki okresowe i strefy czasowe — a na końcu wielki finał: dzień tygodnia dowolnej daty.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'reszta', spis: 'Dzielenie z resztą: / i %',
                nazwa: 'Krok 1 · Dzielenie z resztą — / i %',
                kategoria: 'Modulo / krok 1: dzielenie z resztą',
                note: 'Iloraz i reszta, sprawdzenie a = b · q + r, reszta zawsze mniejsza od dzielnika, reszty idące w kółko, ' +
                    'kolejność działań z % i operator %=.',
            },
            {
                nr: 2, kotwica: 'podzielnosc', spis: 'Podzielność',
                nazwa: 'Krok 2 · Podzielność — reszta równa zero',
                kategoria: 'Modulo / krok 2: podzielność',
                note: 'x % k == 0, parzystość, dzielnik czy wielokrotność, liczenie wielokrotności wzorem, co k-ty element, ' +
                    'lata przestępne, wspólne wielokrotności, cecha podzielności przez 3 i 9.',
            },
            {
                nr: 3, kotwica: 'jednostki', spis: 'Czas, pieniądze i miary',
                nazwa: 'Krok 3 · Rozkładanie na jednostki — czas, pieniądze, miary',
                kategoria: 'Modulo / krok 3: jednostki',
                note: 'Minuty na godziny, sekundy na HH:MM:SS, grosze na złote, składanie z powrotem i różnica czasu, ' +
                    'wydawanie reszty, mieszane jednostki: tygodnie, jardy, doba na innej planecie.',
            },
            {
                nr: 4, kotwica: 'cyfry', spis: 'Cyfry liczby',
                nazwa: 'Krok 4 · Cyfry liczby — każda pozycja na zawołanie',
                kategoria: 'Modulo / krok 4: cyfry liczby',
                note: 'n / 10ᵏ % 10, ostatnie cyfry przez % 100 i % 1000, pierwsza cyfra, liczenie cyfr z do … while, ' +
                    'budowanie liczby z wybranych cyfr, wycinanie cyfry, zapis w systemie o podstawie b.',
            },
            {
                nr: 5, kotwica: 'w-kolko', spis: 'Zawijanie w kółko',
                nazwa: 'Krok 5 · Zawijanie w kółko — zegar, kalendarz, kółeczko',
                kategoria: 'Modulo / krok 5: zawijanie w kółko',
                note: 'Zegar i dni tygodnia, numeracja od 1 ((x − 1 + k) % n + 1), rzędy i miejsca, chodzenie po kółku, ' +
                    'powtarzające się wzory, szachownica z dużych pól, cykl świateł.',
            },
            {
                nr: 6, kotwica: 'ujemne', spis: 'Liczby ujemne i pułapki',
                nazwa: 'Krok 6 · Liczby ujemne i pułapki',
                kategoria: 'Modulo / krok 6: liczby ujemne',
                note: 'Znak reszty w C++, poprawka ((a % n) + n) % n, cofanie zegara, czas przez północ, iloraz i reszta ' +
                    'po matematycznemu, nieparzystość liczb ujemnych, % na double i dzielenie przez zero.',
            },
            {
                nr: 7, kotwica: 'dzialania', spis: 'Działania modulo',
                nazwa: 'Krok 7 · Działania modulo — reszta z ogromnych liczb',
                kategoria: 'Modulo / krok 7: działania modulo',
                note: 'Reszta z sumy i z iloczynu, modulo po każdym kroku, ostatnie cyfry potęg, wynik modulo 10⁹ + 7, ' +
                    'silnia i Fibonacci modulo, reszta z liczby zapisanej jako napis.',
            },
            {
                nr: 8, kotwica: 'olimpiada', spis: 'Modulo na olimpiadzie',
                nazwa: 'Krok 8 · Modulo na olimpiadzie — NWD, dzielenie pisemne, szybkie potęgowanie',
                kategoria: 'Modulo / krok 8: modulo na olimpiadzie',
                note: 'Algorytm Euklidesa z resztą, NWW i skracanie ułamków, dzielenie pisemne z dowolną liczbą cyfr, ' +
                    'k-ta cyfra po przecinku, szybkie potęgowanie modulo.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Modulo / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: zegar z kukułką, batony w paczkach, kod kreskowy, ' +
                    'zera silni, zegar w lustrze, IBAN, wyliczanka, ułamki okresowe — a na koniec wielki finał: jaki to dzień tygodnia.',
            },
        ],
    },
    {
        temat: 'Tablice',
        prefix: 'tab-',
        plik: 'c++_logika/tablice.html',
        pliki: ['tablice-cwiczenia-1.js', 'tablice-cwiczenia-2.js', 'tablice-baza.js'],
        note: 'Siódma lekcja C++ i pierwsza z drugiego etapu: tablice. Pudełka z numerami i indeksy od zera, wczytywanie, ' +
            'wypisywanie i wypełnianie tablicy pętlą, suma, maksimum, szukanie i sąsiedzi, zamiana, odwracanie, przesuwanie, ' +
            'usuwanie i wstawianie, tablice równoległe i ściągi, tablica liczników, tablice dwuwymiarowe i plansze, a na koniec ' +
            'duże tablice globalne, sumy prefiksowe i sito Eratostenesa. Wystarczy to, co znasz z pierwszego etapu.',
        bazaOpisy: {
            latwe: 'Jeden pomysł naraz: zamiana sąsiadów, palindromy, podlewanie ogrodu, sto drzwi, waga szalkowa, wybory, wieże, kino, lista zakupów i pionek na planszy.',
            srednie: 'Kilka sztuczek naraz: medaliści, statki, kwadrat magiczny, sudoku, lider ciągu, cieplejszy dzień, liczby bliźniacze, mediana, wywiadówka, wykres i szyfr kolumnowy.',
            trudne: 'Spirala, gra w życie, skarbonki z tablicą różnic, sumy prostokątów, dodawanie i silnia olbrzymów, rekordzista dzielników — a na końcu wielki finał: tabela turnieju.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza', spis: 'Pierwsza tablica',
                nazwa: 'Krok 1 · Pierwsza tablica — pudełka z numerami',
                kategoria: 'Tablice / krok 1: pierwsza tablica',
                note: 'Tworzenie tablicy, indeksy od zera, zapisywanie i odczytywanie pudełek, wartości w klamrach, indeks jako wyrażenie, ' +
                    'wyjście poza tablicę, tablice napisów i tablice-ściągi.',
            },
            {
                nr: 2, kotwica: 'petla', spis: 'Tablica i pętla',
                nazwa: 'Krok 2 · Tablica i pętla — wczytaj, wypisz, wypełnij',
                kategoria: 'Tablice / krok 2: tablica i pętla',
                note: 'n liczb w tablicy z zapasem, wypisywanie od tyłu, z numerami i co drugi element, fragment od a do b, ' +
                    'wypełnianie wzorem, element z poprzednich (potęgi, Fibonacci), separatory i for (int x : t).',
            },
            {
                nr: 3, kotwica: 'przegladanie', spis: 'Suma, maksimum, szukanie',
                nazwa: 'Krok 3 · Przeglądanie tablicy — suma, maksimum, szukanie',
                kategoria: 'Tablice / krok 3: przeglądanie',
                note: 'Suma i średnia, liczby większe od średniej, liczniki z warunkiem, maksimum i jego pozycja, szukanie z break, ' +
                    'pierwsze i ostatnie wystąpienie, sąsiedzi t[i] i t[i + 1], pary i < j.',
            },
            {
                nr: 4, kotwica: 'zmiany', spis: 'Zamiana, odwracanie, przesuwanie',
                nazwa: 'Krok 4 · Zmienianie tablicy — zamiana, odwracanie, przesuwanie',
                kategoria: 'Tablice / krok 4: zmiany',
                note: 'Zmiana każdego elementu, swap, odwracanie całości i fragmentu, przesuwanie w kółko o 1 i o k, ' +
                    'usuwanie i wstawianie, usuwanie wielu elementów dwoma indeksami, kopiowanie pętlą.',
            },
            {
                nr: 5, kotwica: 'kilka', spis: 'Kilka tablic naraz',
                nazwa: 'Krok 5 · Kilka tablic naraz — równoległe, ściągi, scalanie',
                kategoria: 'Tablice / krok 5: kilka tablic',
                note: 'Tablice równoległe (imię i punkty), dane z dwóch rund, nowa tablica z wybranych elementów, ściągi indeksowane literą, ' +
                    'liczby rzymskie, scalanie dwóch uporządkowanych list.',
            },
            {
                nr: 6, kotwica: 'zliczanie', spis: 'Tablica liczników',
                nazwa: 'Krok 6 · Tablica liczników — ile razy wystąpiło',
                kategoria: 'Tablice / krok 6: liczniki',
                note: 'ile[x]++, histogram, liczenie liter, najczęstsza wartość, tablica bool „czy już było”, brakujące i powtórzone liczby, ' +
                    'sortowanie przez zliczanie, przesunięcie dla liczb ujemnych.',
            },
            {
                nr: 7, kotwica: 'dwuwymiarowe', spis: 'Tablice dwuwymiarowe',
                nazwa: 'Krok 7 · Tablice dwuwymiarowe — wiersze i kolumny',
                kategoria: 'Tablice / krok 7: tablice 2D',
                note: 't[w][k], wczytywanie tabelki, sumy wierszy i kolumn, transpozycja, przekątne, plansze ze znaków, ' +
                    'sąsiedzi kratki z kontrolą brzegów, saper i kierunki w tablicach.',
            },
            {
                nr: 8, kotwica: 'olimpiada', spis: 'Tablice na olimpiadzie',
                nazwa: 'Krok 8 · Tablice na olimpiadzie — sumy prefiksowe i sito',
                kategoria: 'Tablice / krok 8: olimpiada',
                note: 'Duże tablice globalne i szacowanie pamięci, numeracja od 1, sumy prefiksowe i suma przedziału p[b] − p[a − 1], ' +
                    'najlepszy odcinek długości k, sito Eratostenesa.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Tablice / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: sto drzwi, wieże, kino, statki, sudoku, kwadrat magiczny, ' +
                    'gra w życie, spirala, olbrzymie liczby cyfra po cyfrze — a na koniec wielki finał: tabela turnieju.',
            },
        ],
    },
    {
        temat: 'String',
        prefix: 'str-',
        plik: 'c++_logika/string.html',
        pliki: ['string-cwiczenia-1.js', 'string-cwiczenia-2.js', 'string-baza.js'],
        note: 'Ósma lekcja C++: napisy (string) od środka. Znaki w pudełkach z numerami, długość i pusty napis, wczytywanie słów, ' +
            'wierszy i tekstu do końca danych, rodzaje znaków (isdigit, isalpha, toupper), budowanie i zmienianie napisów, porównywanie ' +
            'słownikowe, substr, find, erase, insert i replace, liczby zapisane jako napisy i olbrzymy cyfra po cyfrze, a na koniec ' +
            'olimpijskie sztuczki: liczniki liter, szyfry, okna i sumy prefiksowe na napisach. Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden pomysł naraz: akronimy, hashtagi, język P, rymy, łańcuch słów, wisielec, litery po kolei i SMS na starym telefonie.',
            srednie: 'Kilka sztuczek naraz: GA-DE-RY-PO-LU-KI, czas trwania filmu, nawiasy, liczby rzymskie, kalkulator, PESEL, alfabet Morse’a, krzyżówka, obroty napisu i numer konta IBAN.',
            trudne: 'Okres napisu, zawijanie wierszy, wzorce z pytajnikami, najdłuższy palindrom, odejmowanie i mnożenie olbrzymów, najdłuższy fragment bez powtórzeń, kwota słownie — a na koniec wielki finał: edytor tekstu.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'od-srodka', spis: 'Napis od środka',
                nazwa: 'Krok 1 · Napis od środka — znaki w pudełkach',
                kategoria: 'String / krok 1: napis od środka',
                note: 'Napis jako rząd znaków z numerami od zera, length i size, pusty napis i empty, pierwszy, ostatni i środkowy znak, ' +
                    'zmiana jednego znaku, tworzenie i kopiowanie napisów, wyjście poza napis i at, pułapka length() − 1, polskie litery.',
            },
            {
                nr: 2, kotwica: 'wczytywanie', spis: 'Wczytywanie tekstu',
                nazwa: 'Krok 2 · Wczytywanie tekstu — słowa, wiersze, do końca danych',
                kategoria: 'String / krok 2: wczytywanie',
                note: 'cin >> s i getline, słowa i wiersze aż do końca danych, liczba, a potem wiersz (cin.ignore i ws), puste wiersze, ' +
                    'tablica napisów i t[i][j], wiersz pocięty przecinkami.',
            },
            {
                nr: 3, kotwica: 'znaki', spis: 'Znak po znaku',
                nazwa: 'Krok 3 · Znak po znaku — rodzaje znaków i liczniki',
                kategoria: 'String / krok 3: znak po znaku',
                note: 'Warunki na przedziałach znaków, isdigit, isalpha, isupper, islower, isspace, toupper i tolower, kilka liczników naraz, ' +
                    'pierwsze i ostatnie wystąpienie, sąsiednie znaki, serie i flagi.',
            },
            {
                nr: 4, kotwica: 'budowanie', spis: 'Zmienianie i budowanie',
                nazwa: 'Krok 4 · Zmieniamy i budujemy napisy',
                kategoria: 'String / krok 4: budowanie napisów',
                note: 'Zmiana w miejscu i for (char &c : s), budowanie od pustego napisu, += i push_back, doklejanie z przodu, pop_back i clear, ' +
                    'filtrowanie i powtarzanie, pułapki sklejania, odwracanie.',
            },
            {
                nr: 5, kotwica: 'porownywanie', spis: 'Porównywanie napisów',
                nazwa: 'Krok 5 · Porównywanie napisów — kolejność słownikowa',
                kategoria: 'String / krok 5: porównywanie',
                note: '== i !=, kolejność słownikowa < i >, wielkie litery przed małymi, liczby zapisane jako napisy, najmniejszy i największy napis, ' +
                    'swap i porządkowanie, wspólny początek.',
            },
            {
                nr: 6, kotwica: 'fragmenty', spis: 'Fragmenty i szukanie',
                nazwa: 'Krok 6 · Fragmenty i szukanie — substr, find, erase, insert, replace',
                kategoria: 'String / krok 6: fragmenty i szukanie',
                note: 'substr, przedrostek i przyrostek, find i string::npos, szukanie od pozycji i wszystkie wystąpienia, rfind, rozcinanie napisu, ' +
                    'erase, insert i replace, zamiana wszystkich wystąpień.',
            },
            {
                nr: 7, kotwica: 'liczby', spis: 'Napisy i liczby',
                nazwa: 'Krok 7 · Napisy i liczby — cyfry, zamiany i olbrzymy',
                kategoria: 'String / krok 7: napisy i liczby',
                note: 'Cyfra jako znak i jako liczba, to_string, stoi i stoll, olbrzymy cyfra po cyfrze, reszta z dzielenia olbrzyma, ' +
                    'dodawanie pisemne, system dwójkowy na napisach, liczby ukryte w tekście.',
            },
            {
                nr: 8, kotwica: 'olimpiada', spis: 'Napisy na olimpiadzie',
                nazwa: 'Krok 8 · Napisy na olimpiadzie — liczniki, szyfry, okna',
                kategoria: 'String / krok 8: olimpiada',
                note: 'Tablica liczników liter, szyfry z modulo, okno o stałej długości, sumy prefiksowe na napisie, szybkość operacji na napisach, ' +
                    'tablica napisów i liczenie słów.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'String / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: akronimy, wisielec, GA-DE-RY-PO-LU-KI, PESEL, Morse, krzyżówka, ' +
                    'IBAN, palindromy, olbrzymy, kwota słownie — a na koniec wielki finał: edytor tekstu.',
            },
        ],
    },
    {
        temat: 'Pair',
        prefix: 'pair-',
        plik: 'c++_logika/pair.html',
        pliki: ['pair-cwiczenia-1.js', 'pair-cwiczenia-2.js', 'pair-baza.js'],
        note: 'Dziewiąta lekcja C++: pary (pair). Dwie wartości w jednym pudełku, first i second, klamry i make_pair, pary z życia ' +
            '(punkty, godziny, ułamki, przedziały), porównywanie par i sztuczka z minusem, tablica par zamiast dwóch tablic, rozpakowywanie ' +
            'i pary w parach, kierunki na planszy, sortowanie par jedną linijką, a na koniec olimpijskie zastosowania: scalanie przedziałów, ' +
            'zdarzenia i zachłanne wybieranie. Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden pomysł naraz: czwarty wierzchołek, aukcja, trasa kuriera, wspólna część przedziałów, dzwonki, pociągi, wieże, kino, szachownica Polibiusza i skok w dal.',
            srednie: 'Kilka sztuczek naraz: przecięcie prostokątów, punkty od najbliższego, punkty niezdominowane, symetria, najbliższe miasto, pole figury, balony, kolizje w planie i pole działki.',
            trudne: 'Mrówka Langtona, największy trójkąt, pokrycie odcinka, gdzie zbudować sklep, prostokąty z punktów, robot z przeszkodami — a na koniec wielki finał: klasyfikacja olimpiady.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza-para', spis: 'Pierwsza para',
                nazwa: 'Krok 1 · Pierwsza para — first i second',
                kategoria: 'Pair / krok 1: pierwsza para',
                note: 'Dwie wartości w jednym pudełku, pair<A, B>, first i second, klamry i make_pair, różne typy w parze, nowa para ma zera, ' +
                    'wczytywanie i wypisywanie, kopiowanie, == i swap.',
            },
            {
                nr: 2, kotwica: 'pary-z-zycia', spis: 'Pary z życia',
                nazwa: 'Krok 2 · Pary z życia — punkty, godziny, ułamki, przedziały',
                kategoria: 'Pair / krok 2: pary z życia',
                note: 'Punkt (x, y) i odległość, abs, godzina (h, m) i dodawanie minut, ułamek i skracanie, przedział (od, do) i część wspólna, max i min.',
            },
            {
                nr: 3, kotwica: 'porownywanie', spis: 'Porównywanie par',
                nazwa: 'Krok 3 · Porównywanie par — najpierw first, potem second',
                kategoria: 'Pair / krok 3: porównywanie',
                note: 'Kolejność par jak w słowniku, godziny porównują się same, kolejność w parze ma znaczenie, sztuczka z minusem, max i min na parach, ' +
                    'porządkowanie trzech par.',
            },
            {
                nr: 4, kotwica: 'tablica-par', spis: 'Tablica par',
                nazwa: 'Krok 4 · Tablica par — rząd par zamiast dwóch tablic',
                kategoria: 'Pair / krok 4: tablica par',
                note: 'pair<int, int> t[1005], wczytywanie i wypisywanie, szukanie po first, najlepsza para, para (wartość, pozycja), tablica-ściąga par, ' +
                    'każda para z każdą.',
            },
            {
                nr: 5, kotwica: 'rozpakowywanie', spis: 'Rozpakowywanie i pary w parach',
                nazwa: 'Krok 5 · Rozpakowywanie i pary w parach',
                kategoria: 'Pair / krok 5: rozpakowywanie',
                note: 'auto [a, b] = p, auto &[a, b] do zmian, pętla po tablicy par, para w parze jako trójka, daty i czasy porównywane chronologicznie.',
            },
            {
                nr: 6, kotwica: 'plansza', spis: 'Pary na planszy',
                nazwa: 'Krok 6 · Pary na planszy — kierunki i ruchy',
                kategoria: 'Pair / krok 6: plansza',
                note: 'Kierunki jako pary (dw, dk), robot na planszy, sąsiedzi pętlą po kierunkach, osiem kierunków i skoczek, odwiedzone kratki, ' +
                    'skręt w prawo z modulo.',
            },
            {
                nr: 7, kotwica: 'sortowanie', spis: 'Sortowanie par',
                nazwa: 'Krok 7 · Sortowanie par — sort i klucz na pierwszym miejscu',
                kategoria: 'Pair / krok 7: sortowanie',
                note: 'sort(t, t + n), pary układają się po first, a przy remisie po second, klucz na pierwsze miejsce, malejąco z minusem, ' +
                    'para (wartość, numer), ranking i miejsca ex aequo.',
            },
            {
                nr: 8, kotwica: 'olimpiada', spis: 'Pary na olimpiadzie',
                nazwa: 'Krok 8 · Pary na olimpiadzie — przedziały i zdarzenia',
                kategoria: 'Pair / krok 8: olimpiada',
                note: 'Scalanie przedziałów, zdarzenia (czas, +1/−1), najbliższa para po sortowaniu, zachłanny wybór przedziałów, serie jako pary, ' +
                    'koszt sortowania.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Pair / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: czwarty wierzchołek, aukcja, dzwonki, wieże, przecięcie prostokątów, ' +
                    'punkty niezdominowane, balony, pole działki, mrówka Langtona — a na koniec wielki finał: klasyfikacja olimpiady.',
            },
        ],
    },
    {
        temat: 'Vector',
        prefix: 'vec-',
        plik: 'c++_logika/vector.html',
        pliki: ['vector-cwiczenia-1.js', 'vector-cwiczenia-2.js', 'vector-baza.js'],
        note: 'Dziesiąta lekcja C++: vector — tablica, która sama rośnie. Tworzenie, indeksowanie i size, push_back, pop_back i back, ' +
            'pętla for-each z referencją &, vector jako całość, iteratory begin i end, erase, insert, sort, reverse, count i find, ' +
            'vector 2D i grupy, a potem pojęcia olimpijskie: podtablica, prefiks, sufiks, podzbiór, permutacja i palindrom. ' +
            'Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden pomysł naraz: parzyste czy nieparzyste, pierwszy i ostatni po obrotach, szczyty i doliny, przesunięcie w kółko, zera na koniec, ' +
                'bez powtórzeń, lista zakupów, bilans konta, następne ustawienie i kolejka do lekarza.',
            srednie: 'Kilka sztuczek naraz: wyliczanka, scalanie list, wspólne elementy, wycieczka z budżetem, prawie palindrom, obrót w palindrom, ' +
                'drużyna marzeń, tasowanie kart, sumy prostokątów i najdłuższy palindromiczny podzbiór.',
            trudne: 'Sumy podzielne przez k, grupy anagramów, najmniej zamian, k-ta permutacja, najdłuższy rosnący podzbiór, wyspy, sklejane palindromy — ' +
                'a na koniec wielki finał: edytor ciągu.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwszy-vector', spis: 'Pierwszy vector',
                nazwa: 'Krok 1 · Pierwszy vector — tablica, która zna swoją długość',
                kategoria: 'Vector / krok 1: pierwszy vector',
                note: 'vector<int>, cztery sposoby tworzenia (pusty, klamry, (n, x), (n)), nawiasy okrągłe a klamry, indeksowanie v[i], size() i ostatni element, ' +
                    'wczytywanie n liczb, wypisywanie pętlą, vector znaków, napisów i par.',
            },
            {
                nr: 2, kotwica: 'rosnie-i-maleje', spis: 'Vector rośnie i maleje',
                nazwa: 'Krok 2 · Vector rośnie i maleje — push_back, pop_back, back',
                kategoria: 'Vector / krok 2: push_back i pop_back',
                note: 'push_back w pętli, zbieranie wybranych elementów, wczytywanie do końca danych, back, front i pop_back, empty, pułapka size() - 1, ' +
                    'cyfry liczby w vectorze, clear, resize i assign.',
            },
            {
                nr: 3, kotwica: 'for-each', spis: 'Pętla for-each i &',
                nazwa: 'Krok 3 · Pętla for-each, referencja & i vector jako całość',
                kategoria: 'Vector / krok 3: for-each i &',
                note: 'for (auto x : v), kopia a referencja &, wczytywanie z &, napisy i pary w pętli for-each, kopiowanie, porównywanie (== i <) i swap całych vectorów, ' +
                    'nowa runda symulacji na kopii.',
            },
            {
                nr: 4, kotwica: 'iteratory', spis: 'Iteratory i gotowe polecenia',
                nazwa: 'Krok 4 · Iteratory — begin, end, erase, insert, sort, reverse',
                kategoria: 'Vector / krok 4: iteratory',
                note: 'begin() i *it, end() za ostatnim elementem, zakres [od, do), erase i insert, sort, reverse, count, find, max_element i min_element, ' +
                    'polecenia na kawałku vectora, usuwanie wszystkich wystąpień.',
            },
            {
                nr: 5, kotwica: 'vector-2d', spis: 'Vector 2D',
                nazwa: 'Krok 5 · Vector 2D — tabele, wiersze różnej długości i grupy',
                kategoria: 'Vector / krok 5: vector 2D',
                note: 'vector<vector<int>> m(n, vector<int>(k)), m[w][k], pętle for-each w dwóch wymiarach, wiersze różnej długości (trójkąt Pascala), ' +
                    'grupy i listy sąsiedztwa, vector<string> jako plansza.',
            },
            {
                nr: 6, kotwica: 'podtablice', spis: 'Podtablice, prefiksy i sufiksy',
                nazwa: 'Krok 6 · Podtablice, prefiksy i sufiksy',
                kategoria: 'Vector / krok 6: podtablice',
                note: 'Podtablica jako para (I, J), ile jest podtablic, wypisywanie wszystkich, sumy bez trzeciej pętli, prefiksy i sufiksy, sumy prefiksowe, ' +
                    'liderzy (maksimum sufiksu), okno o stałej długości.',
            },
            {
                nr: 7, kotwica: 'podzbiory-permutacje', spis: 'Podzbiory i permutacje',
                nazwa: 'Krok 7 · Podzbiory i permutacje',
                kategoria: 'Vector / krok 7: podzbiory i permutacje',
                note: 'Podzbiór (bierzemy albo nie), 2 do potęgi n, czy b jest podzbiorem a (dwa palce), wszystkie podzbiory przez maski dwójkowe, ' +
                    'permutacja i n!, czy to permutacja, sortuj i porównaj, next_permutation, permutacja odwrotna.',
            },
            {
                nr: 8, kotwica: 'palindromy', spis: 'Palindromy i dwa wskaźniki',
                nazwa: 'Krok 8 · Palindromy i dwa wskaźniki',
                kategoria: 'Vector / krok 8: palindromy',
                note: 'Lustrzane pary, ile zmian do palindromu, palindromiczne podtablice (rozszerzanie od środka), dopisywanie do palindromu, ' +
                    'permutacja, która jest palindromem, dwa wskaźniki na posortowanym vectorze.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Vector / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: obroty, szczyty i doliny, lista zakupów, kolejka, wyliczanka, scalanie list, ' +
                    'prawie palindrom, drużyna marzeń, tasowanie kart, grupy anagramów, k-ta permutacja, wyspy — a na koniec wielki finał: edytor ciągu.',
            },
        ],
    },
    {
        temat: 'Sortowanie',
        prefix: 'sort-',
        plik: 'c++_logika/sortowanie.html',
        pliki: ['sortowanie-cwiczenia-1.js', 'sortowanie-cwiczenia-2.js', 'sortowanie-baza.js'],
        note: 'Lekcja o sortowaniu od podstaw: sort rosnąco i malejąco na vectorze, tablicy i napisie, k-ty element i mediana, grupy równych wartości, ' +
            'unique i najbliżsi sąsiedzi, sortowanie ręczne (wybieranie, bąbelkowe, wstawianie, zliczanie), własna reguła porównania (lambda), ' +
            'kilka kryteriów i stable_sort, sortowanie numerów i miejsca w rankingu, lower_bound i upper_bound oraz pomysły zachłanne. ' +
            'Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden pomysł naraz: szereg na WF-ie, mały słownik, skarpetki do pary, ciąg arytmetyczny, najmniejszy wolny numer, brązowy medal, ' +
                'najcieplejsze dni, patyczki na trójkąt, liczba Kaprekara i pary butów.',
            srednie: 'Kilka sztuczek naraz: dwa rankingi, sortowanie według częstości, indeks h, wyrównywanie wież, największy obwód, mediana na bieżąco, ' +
                'pary o różnicy k, zgrana drużyna, wieże z klocków i śpiewne słowa.',
            trudne: 'Największa liczba ze sklejenia, kwota nie do zapłacenia, suma odległości, kary za czekanie, trójki o sumie zero, wyrównana grupa, ' +
                'książki na półce — a na koniec wielki finał: ranking olimpiady.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwszy-sort', spis: 'Pierwsze sortowanie',
                nazwa: 'Krok 1 · Pierwsze sortowanie — sort na vectorze, tablicy i napisie',
                kategoria: 'Sortowanie / krok 1: pierwsze sortowanie',
                note: 'Rosnąco i niemalejąco, sort(v.begin(), v.end()), sort(t, t + n) i od 1 do n, porządek słownikowy napisów (wielkie przed małymi, „10” przed „9”), ' +
                    'sortowanie liter i anagramy, sortowanie kawałka, kopia przed sortowaniem, sprawdzanie, czy ciąg jest posortowany (is_sorted).',
            },
            {
                nr: 2, kotwica: 'malejaco', spis: 'Malejąco, k-ty i mediana',
                nazwa: 'Krok 2 · Malejąco, k-ty element i mediana',
                kategoria: 'Sortowanie / krok 2: malejąco i mediana',
                note: 'sort + reverse, rbegin i rend, greater<int>(), v[k - 1] i v[n - k], mediana dla n parzystego i nieparzystego, suma k największych, ' +
                    'próg z remisami, największa i najmniejsza liczba z cyfr.',
            },
            {
                nr: 3, kotwica: 'grupy', spis: 'Grupy i sąsiedzi',
                nazwa: 'Krok 3 · Po sortowaniu: grupy równych i najbliżsi sąsiedzi',
                kategoria: 'Sortowanie / krok 3: grupy i sąsiedzi',
                note: 'Liczba różnych wartości, grupa po grupie (dwa numery i, j), najczęstsza wartość, sort + unique + erase, ' +
                    'najmniejsza różnica i największa przerwa między sąsiadami, okno k elementów o najmniejszym rozrzucie.',
            },
            {
                nr: 4, kotwica: 'pod-maska', spis: 'Sortowanie ręcznie',
                nazwa: 'Krok 4 · Pod maską — sortowanie przez wybieranie, bąbelkowe, wstawianie i zliczanie',
                kategoria: 'Sortowanie / krok 4: sortowanie ręcznie',
                note: 'Cztery metody z animacjami: wybieranie (minimum na miejsce i), bąbelkowe (zamiany sąsiadów, rundy i flaga), wstawianie (jak karty w ręce), ' +
                    'zliczanie (liczniki); inwersje, liczba porównań, dwie pętle kontra sort.',
            },
            {
                nr: 5, kotwica: 'wlasna-regula', spis: 'Własna reguła (lambda)',
                nazwa: 'Krok 5 · Własna reguła porównania — lambda',
                kategoria: 'Sortowanie / krok 5: własna reguła',
                note: 'Reguła odpowiada na pytanie „czy a przed b?”, zapis [](int a, int b) { return …; }, remisy i drugie kryterium, reguła, która liczy (suma cyfr), ' +
                    'abs, [&] i zmienne z main, słowa według długości, parzyste przed nieparzystymi, żelazna zasada: nigdy <=.',
            },
            {
                nr: 6, kotwica: 'kryteria', spis: 'Kilka kryteriów i stable_sort',
                nazwa: 'Krok 6 · Kilka kryteriów naraz — pary, sztuczka z minusem i stable_sort',
                kategoria: 'Sortowanie / krok 6: kilka kryteriów',
                note: 'Pary sortują się same, główne kryterium na pierwsze miejsce, sztuczka z minusem, reguła dla par i auto, trzy kryteria, ' +
                    'stable_sort i remisy w kolejności z wejścia, punkty według odległości.',
            },
            {
                nr: 7, kotwica: 'numery', spis: 'Numery i rankingi',
                nazwa: 'Krok 7 · Sortujemy numery — rekordy, miejsca w rankingu i kompresja',
                kategoria: 'Sortowanie / krok 7: numery i rankingi',
                note: 'Vector numerów sortowany regułą [&], remis po numerze, rekordy w kilku vectorach, miejsca ex aequo, kompresja wartości.',
            },
            {
                nr: 8, kotwica: 'szukanie', spis: 'Szukanie w posortowanym',
                nazwa: 'Krok 8 · Szukanie w posortowanym — połowienie, lower_bound i upper_bound',
                kategoria: 'Sortowanie / krok 8: szukanie w posortowanym',
                note: 'Zgadywanie liczby, wyszukiwanie binarne pętlą while, binary_search, lower_bound i upper_bound, liczenie elementów mniejszych, ' +
                    'równych i z przedziału, najbliższa wartość.',
            },
            {
                nr: 9, kotwica: 'zachlanne', spis: 'Pomysły zachłanne',
                nazwa: 'Krok 9 · Najpierw posortuj, potem bierz po kolei — pomysły zachłanne',
                kategoria: 'Sortowanie / krok 9: pomysły zachłanne',
                note: 'Jak najwięcej za budżet, kolejka od najkrótszego, łódki i dwa wskaźniki, suma iloczynów, ciastka dla dzieci, argument zamiany ' +
                    'i przykład, w którym zachłanność zawodzi.',
            },
            {
                nr: 10, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Sortowanie / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: szereg na WF-ie, skarpetki, liczba Kaprekara, dwa rankingi, indeks h, ' +
                    'mediana na bieżąco, zgrana drużyna, największa liczba ze sklejenia, kary za czekanie, trójki o sumie zero — a na koniec wielki finał: ranking olimpiady.',
            },
        ],
    },
    {
        temat: 'Max / Min',
        prefix: 'mm-',
        plik: 'c++_logika/max-min.html',
        pliki: ['max-min-cwiczenia-1.js', 'max-min-cwiczenia-2.js', 'max-min-cwiczenia-3.js', 'max-min-baza.js'],
        note: 'Lekcja o max i min od podstaw: max(a, b) i min(a, b), zasada jednego typu (long long, double, size()), trzy liczby i lista w klamrach, ' +
            'liczba środkowa, rekord w pętli i jego start, pozycja rekordu i remisy, liczenie wystąpień, max_element, min_element i minmax_element, ' +
            'przycinanie (clamp) i wspólna część przedziałów, dwie i trzy największe liczby, rekordy na bieżąco od lewej i od prawej, najlepszy zysk, ' +
            'serie, okna i największa suma fragmentu. Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden, dwa pomysły naraz: pogoda w maju, najszybszy biegacz, promocja 3 za 2, strata do lidera, fotoradar, najlepszy skok, ' +
                'dobowe wahania temperatury, ramka wokół punktów, bankomat i najdłuższa przerwa między autobusami.',
            srednie: 'Kilka sztuczek naraz: najdziwniejszy wynik, dwie kasy w sklepie, najcieplejszy dzień każdego tygodnia, najlepszy moment na transakcję, ' +
                'iloczyn trzech liczb, puchar, wspólne pole prostokątów, spotkanie w połowie drogi, pogoda na wycieczkę oraz najlepszy wiersz i kolumna.',
            trudne: 'Deszczówka, dwie transakcje, naszyjnik z koralików, najdłuższa górka, największy iloczyn fragmentu, ścieżka po planszy, ławka w parku — ' +
                'a na koniec wielki finał: wyprawa w góry.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'dwie-liczby', spis: 'Dwie liczby — max i min',
                nazwa: 'Krok 1 · max i min — większa i mniejsza z dwóch liczb',
                kategoria: 'Max / Min / krok 1: dwie liczby',
                note: 'max(a, b) i min(a, b) dla liczb dodatnich, ujemnych i równych, max jako wartość w działaniach, wynik bez przypisania, ' +
                    'porównanie z if i ?:, zasada jednego typu (3.0, 7LL, (double)a), znaki, napisy i pary, słowa z treści zadania.',
            },
            {
                nr: 2, kotwica: 'trzy-liczby', spis: 'Trzy i więcej liczb',
                nazwa: 'Krok 2 · Trzy i więcej liczb — max w max i lista w klamrach',
                kategoria: 'Max / Min / krok 2: trzy i więcej liczb',
                note: 'max(a, max(b, c)) czytane od środka, max({a, b, c, d}), błąd bez klamer, noty sędziów (suma − max − min), ' +
                    'liczba środkowa i trzy liczby po kolei, trójkąt z najdłuższego boku, long long przy sumach.',
            },
            {
                nr: 3, kotwica: 'rekord', spis: 'Rekord w pętli',
                nazwa: 'Krok 3 · Rekord w pętli — maks = max(maks, x)',
                kategoria: 'Max / Min / krok 3: rekord w pętli',
                note: 'Rekord bez tablicy, start od pierwszej liczby, pułapka zera, INT_MIN i INT_MAX, max i min w jednej pętli, rozstęp, ' +
                    'rekord czegoś policzonego ((int)s.size(), sumy cyfr), rekord tylko z niektórych liczb (flaga bool).',
            },
            {
                nr: 4, kotwica: 'pozycja', spis: 'Gdzie, ile razy i kto',
                nazwa: 'Krok 4 · Gdzie był rekord, ile razy padł i kto go ustanowił',
                kategoria: 'Max / Min / krok 4: pozycja i remisy',
                note: 'Pozycja rekordu, > kontra >= (pierwsze i ostatnie wystąpienie), liczba wystąpień w jednej pętli, zwycięzca z imieniem, ' +
                    'rekord według własnej miary (najbliżej celu, pary), wszystkie miejsca rekordu.',
            },
            {
                nr: 5, kotwica: 'max-element', spis: 'max_element i min_element',
                nazwa: 'Krok 5 · max_element i min_element — rekord bez pętli',
                kategoria: 'Max / Min / krok 5: max_element i min_element',
                note: 'Strzałka na rekord: * daje wartość, − v.begin() numer, tablice i kawałki, napisy, count, minmax_element (ostatni największy!), ' +
                    'reguła porównania (lambda), pusty vector.',
            },
            {
                nr: 6, kotwica: 'granice', spis: 'Przycinanie i przedziały',
                nazwa: 'Krok 6 · Nie mniej niż, nie więcej niż — przycinanie i przedziały',
                kategoria: 'Max / Min / krok 6: przycinanie i przedziały',
                note: 'Podłoga max(0, x), sufit min(limit, x), przycinanie max(lo, min(hi, x)) i clamp, przelewanie wody, ' +
                    'wspólna część przedziałów i jej długość, część wspólna dwóch prostokątów.',
            },
            {
                nr: 7, kotwica: 'dwie-najwieksze', spis: 'Dwie największe',
                nazwa: 'Krok 7 · Podium — dwie i trzy największe w jednym przejściu',
                kategoria: 'Max / Min / krok 7: dwie największe',
                note: 'Złoto i srebro (m1, m2), kolejność przesunięć, druga największa z powtórzeniami i bez, najlepsza para: suma i iloczyn ' +
                    '(dwie najmniejsze ujemne), trzy największe.',
            },
            {
                nr: 8, kotwica: 'na-biezaco', spis: 'Rekordy na bieżąco',
                nazwa: 'Krok 8 · Rekordy na bieżąco, widok z prawej i najlepszy zysk',
                kategoria: 'Max / Min / krok 8: rekordy na bieżąco',
                note: 'Rekord do tej pory i liczba pobitych rekordów, tablice pm i sm (od lewej i od prawej), widok z prawej, ' +
                    'najlepszy zysk z kupna i sprzedaży, schemat „wcześniej — później” w jednej pętli.',
            },
            {
                nr: 9, kotwica: 'serie', spis: 'Serie i fragmenty',
                nazwa: 'Krok 9 · Najdłuższa seria, najlepsze okno i największa suma fragmentu',
                kategoria: 'Max / Min / krok 9: serie i fragmenty',
                note: 'Obecny i najlepszy, najdłuższa seria i rosnący fragment, okno k kolejnych liczb, największa suma fragmentu (Kadane), ' +
                    'maksima wierszy i kolumn, najmniejsze z maksimów.',
            },
            {
                nr: 10, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Max / Min / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: pogoda w maju, promocja 3 za 2, bankomat, dwie kasy, puchar, ' +
                    'spotkanie w połowie drogi, deszczówka, dwie transakcje, ścieżka po planszy — a na koniec wielki finał: wyprawa w góry.',
            },
        ],
    },
    {
        temat: 'Zaokrąglanie',
        prefix: 'zao-',
        plik: 'c++_logika/zaokraglanie.html',
        pliki: ['zaokraglanie-cwiczenia-1.js', 'zaokraglanie-cwiczenia-2.js', 'zaokraglanie-cwiczenia-3.js', 'zaokraglanie-baza.js'],
        note: 'Lekcja o zaokrąglaniu od podstaw: oś liczbowa, część całkowita i ułamkowa, floor i ceil, round i llround (połówki dalej od zera), ' +
            'ucinanie (int) i trunc, liczby ujemne i dzielenie w dół z minusem, dzielenie w górę i do najbliższej na liczbach całkowitych, ' +
            'zaokrąglanie do dziesiątek, kwadransów i wielokrotności, do miejsc po przecinku, wypisywanie a zaokrąglanie (setprecision) ' +
            'oraz pułapki liczb double: grosze bez błędów, epsilon, wielkie liczby i pierwiastek całkowity. Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden, dwa pomysły naraz: pizza dla klasy, spływ kajakowy, ocena ze sprawdzianu, cena po rabacie, wypożyczalnia rowerów, płot, ' +
                'tankowanie, średnia temperatura, czytanie książki i bankomat.',
            srednie: 'Kilka sztuczek naraz: średnia ważona, ocena w gwiazdkach, kratki na mapie, taksówka, licznik wyświetleń, cyfry znaczące, ' +
                'noty bez skrajnych, godziny pracy, dzień tygodnia za d dni i rozkład jazdy.',
            trudne: 'Histogram, średnia wielkich liczb, podział mandatów, kwadraty i sześciany, spłata kredytu, odcinki na osi, tempo biegu — ' +
                'a na koniec wielki finał: wycieczka klasowa.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'os-liczbowa', spis: 'Oś liczbowa i sąsiedzi',
                nazwa: 'Krok 1 · Co to znaczy zaokrąglić — oś liczbowa i sąsiedzi',
                kategoria: 'Zaokrąglanie / krok 1: oś liczbowa',
                note: 'Liczba między dwiema kreskami, w dół, w górę, do najbliższej i ucięcie, część całkowita i ułamkowa, zaokrąglanie ręczne ' +
                    'z (int) i if, sztuczka (int)(x + 0.5), liczby ujemne na osi.',
            },
            {
                nr: 2, kotwica: 'floor-ceil', spis: 'floor i ceil',
                nazwa: 'Krok 2 · floor i ceil — w dół i w górę',
                kategoria: 'Zaokrąglanie / krok 2: floor i ceil',
                note: 'floor i ceil dla liczb dodatnich i ujemnych, wynik jako double (zapis naukowy, -0) i zamiana na long long, ' +
                    'dzielenie int-ów przed ceil, pełne i rozpoczęte, liczby całkowite w przedziale.',
            },
            {
                nr: 3, kotwica: 'round', spis: 'round — do najbliższej',
                nazwa: 'Krok 3 · round i llround — do najbliższej całkowitej',
                kategoria: 'Zaokrąglanie / krok 3: round',
                note: 'Połówki dalej od zera, llround zamiast round, dlaczego nie (int)(x + 0.5), średnia i procent zaokrąglone, ' +
                    'odległość od najbliższej całkowitej.',
            },
            {
                nr: 4, kotwica: 'ucinanie', spis: 'Ucinanie i liczby ujemne',
                nazwa: 'Krok 4 · Ucinanie (int) i trunc — i dzielenie liczb ujemnych',
                kategoria: 'Zaokrąglanie / krok 4: ucinanie i liczby ujemne',
                note: 'W stronę zera i od zera, cztery sposoby obok siebie, dzielenie i reszta dla liczb ujemnych, dzielenie w dół z poprawką, ' +
                    'tygodnie, kratki i szachownica.',
            },
            {
                nr: 5, kotwica: 'dzielenie', spis: 'Dzielenie w górę na int',
                nazwa: 'Krok 5 · Dzielenie z zaokrągleniem na liczbach całkowitych',
                kategoria: 'Zaokrąglanie / krok 5: dzielenie w górę',
                note: '(n + k − 1) / k i n / k + (n % k != 0), dlaczego nie ceil dla wielkich liczb, do najbliższej bez ułamków, procenty, ' +
                    'autobusy, wytłaczanki, strony i podział po równo.',
            },
            {
                nr: 6, kotwica: 'wielokrotnosci', spis: 'Dziesiątki i wielokrotności',
                nazwa: 'Krok 6 · Do dziesiątek, setek i wielokrotności',
                kategoria: 'Zaokrąglanie / krok 6: wielokrotności',
                note: 'Podziel, zaokrąglij, pomnóż: dziesiątki, kwadranse, dowolne k, wielokrotności na double, następny odjazd autobusu, ' +
                    'liczba wielokrotności w przedziale, ceny i zakupy.',
            },
            {
                nr: 7, kotwica: 'miejsca', spis: 'Miejsca po przecinku',
                nazwa: 'Krok 7 · Do miejsc po przecinku — zaokrąglanie i wyświetlanie',
                kategoria: 'Zaokrąglanie / krok 7: miejsca po przecinku',
                note: 'round(x * 100) / 100, w dół i w górę do groszy, setprecision zmienia tylko wygląd, połówki przy wypisywaniu, ' +
                    'kolejność zaokrągleń.',
            },
            {
                nr: 8, kotwica: 'pulapki', spis: 'Pułapki double',
                nazwa: 'Krok 8 · Pułapki liczb z przecinkiem — grosze, epsilon i pierwiastki',
                kategoria: 'Zaokrąglanie / krok 8: pułapki double',
                note: '0.1 + 0.2, złote na grosze przez llround, epsilon przy floor, ceil i porównaniach, liczenie w groszach, ' +
                    'wielkie liczby w double, pierwiastek całkowity z poprawką.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Zaokrąglanie / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: pizza dla klasy, ocena ze sprawdzianu, bankomat, średnia ważona, ' +
                    'kratki na mapie, licznik wyświetleń, histogram, podział mandatów, spłata kredytu — a na koniec wielki finał: wycieczka klasowa.',
            },
        ],
    },
    {
        temat: 'Silnia',
        prefix: 'sil-',
        plik: 'c++_logika/silnia.html',
        pliki: ['silnia-cwiczenia-1.js', 'silnia-cwiczenia-2.js', 'silnia-cwiczenia-3.js', 'silnia-baza.js'],
        note: 'Lekcja o silni od podstaw: ustawienia w kolejce i drzewko wyborów, 0! = 1, silnia w pętli krok po kroku, iloczyn od a do b ' +
            'i co druga liczba, granice int i long long oraz sprawdzanie przed mnożeniem, tablica silni i dzielenie silni bez liczenia ich, ' +
            'silnia modulo, zera na końcu i czynniki pierwsze silni, silnie olbrzymy cyfra po cyfrze i liczba cyfr przez log10, ' +
            'a na koniec liczenie sposobów: podium, wybieranie (symbol Newtona), trójkąt Pascala i anagramy. Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden, dwa pomysły naraz: turniej każdy z każdym, pary na balu, matematyka przed fizyką, dyżurni, seria na półce, ' +
                'silnie w przedziale, ostatnia cyfra sumy, dzielenie silni, silnia z odstępami i 10! sekund.',
            srednie: 'Kilka pomysłów naraz: zera iloczynu silni, pary na wycieczkę, samorząd klasowy, lotto, droga do szkoły, mikołajki, ' +
                'rozkład silni na czynniki, numer ustawienia, iloczyn silni modulo i silnia z d cyframi.',
            trudne: 'Ostatnia niezerowa cyfra, zera w innym systemie, najmniejsza silnia podzielna przez k, dzielniki silni, numer anagramu, ' +
                'cukierki dla dzieci, pierwsze cyfry olbrzyma — a na koniec wielki finał: kalkulator silni.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'czym-jest', spis: 'Czym jest silnia',
                nazwa: 'Krok 1 · Czym jest silnia — ustawienia w kolejce',
                kategoria: 'Silnia / krok 1: czym jest silnia',
                note: 'Ustawianie osób w kolejce, drzewko wyborów, n! = 1 · 2 · … · n, dlaczego 0! = 1, każda silnia z poprzedniej, ' +
                    'jedna osoba na stałe, dwie półki, okrągły stół i osoby, które chcą stać obok siebie.',
            },
            {
                nr: 2, kotwica: 'petla', spis: 'Silnia w pętli',
                nazwa: 'Krok 2 · Silnia w pętli — krok po kroku',
                kategoria: 'Silnia / krok 2: silnia w pętli',
                note: 'Wynik startuje od 1, warunek i <= n, ślad pętli, pętla w dół, n = 0 i liczby ujemne, iloczyn od a do b, ' +
                    'co druga liczba (n!!), suma silni i silnie na przemian z minusem.',
            },
            {
                nr: 3, kotwica: 'granice', spis: 'Granice typów',
                nazwa: 'Krok 3 · Jak szybko rośnie silnia — granice int i long long',
                kategoria: 'Silnia / krok 3: granice typów',
                note: 'int do 12!, long long do 20!, przepełnienie bez ostrzeżenia, liczba cyfr, sprawdzanie przed mnożeniem (w > x / i), ' +
                    'największe n z n! ≤ x, czy liczba jest silnią, bezpieczny iloczyn.',
            },
            {
                nr: 4, kotwica: 'tablica', spis: 'Tablica silni',
                nazwa: 'Krok 4 · Tablica silni — policz raz, korzystaj wiele razy',
                kategoria: 'Silnia / krok 4: tablica silni',
                note: 'f[i] = f[i - 1] * i, wiele pytań naraz, dzielenie silni bez liczenia ich, najbliższa silnia, iloczyn silni, ' +
                    'silnie cyfr (145 = 1! + 4! + 5!), łańcuchy silni cyfr i system silniowy.',
            },
            {
                nr: 5, kotwica: 'modulo', spis: 'Silnia modulo',
                nazwa: 'Krok 5 · Silnia modulo — reszta bez liczenia całej silni',
                kategoria: 'Silnia / krok 5: silnia modulo',
                note: 'Ostatnia cyfra, w = w * i % m, 10⁹ + 7, n! mod m = 0 dla n ≥ m, suma silni modulo, iloczyn od a do b modulo, ' +
                    'tablica reszt na wiele pytań i test Wilsona.',
            },
            {
                nr: 6, kotwica: 'zera', spis: 'Zera na końcu',
                nazwa: 'Krok 6 · Zera na końcu i czynniki silni',
                kategoria: 'Silnia / krok 6: zera i czynniki',
                note: 'Skąd się biorą zera, liczenie piątek wolno i szybko (n/5 + n/25 + …), dwójki, wykładnik liczby pierwszej w silni, ' +
                    'zera na końcu iloczynu i silnia z dokładnie k zerami.',
            },
            {
                nr: 7, kotwica: 'olbrzymy', spis: 'Silnie olbrzymy',
                nazwa: 'Krok 7 · Silnie olbrzymy — cyfra po cyfrze i log10',
                kategoria: 'Silnia / krok 7: silnie olbrzymy',
                note: 'Liczba w vectorze cyfr od końca, mnożenie pisemne z przeniesieniem, dokładna silnia do 1000, suma i liczenie cyfr, ' +
                    'ostatnia niezerowa cyfra, suma silni olbrzymów, liczba cyfr i pierwsza cyfra przez log10.',
            },
            {
                nr: 8, kotwica: 'sposoby', spis: 'Liczenie sposobów',
                nazwa: 'Krok 8 · Liczenie sposobów — podium, wybieranie i trójkąt Pascala',
                kategoria: 'Silnia / krok 8: liczenie sposobów',
                note: 'Podium (n · (n − 1) · …), kody z różnych cyfr, uściski dłoni, symbol Newtona bez przepełnienia, trójkąt Pascala, ' +
                    'anagramy z powtórzonymi literami, ścieżki na kratce i dwumian modulo.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Silnia / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: turniej, pary na balu, 10! sekund, pary na wycieczkę, lotto, ' +
                    'mikołajki, numer ustawienia, ostatnia niezerowa cyfra, dzielniki silni, cukierki dla dzieci — a na koniec wielki finał: kalkulator silni.',
            },
        ],
    },
    {
        temat: 'Wartość bezwzględna',
        prefix: 'abs-',
        plik: 'c++_logika/wartosc-bezwzgledna.html',
        pliki: ['wartosc-bezwzgledna-cwiczenia-1.js', 'wartosc-bezwzgledna-cwiczenia-2.js', 'wartosc-bezwzgledna-cwiczenia-3.js', 'wartosc-bezwzgledna-baza.js'],
        note: 'Lekcja o wartości bezwzględnej od podstaw: oś liczbowa i odległość od zera, moduł przez if i funkcja abs, typy wyniku i pułapki ' +
            '(abs najmniejszej liczby int, reszta z liczby ujemnej, size() bez znaku), odległość dwóch liczb |a − b|, liczba najbliżej i najdalej od celu z remisami, ' +
            'skoki między sąsiadami, kroki po kratce (taksówkarz, król, figury szachowe) i rysunki z modułem, przedziały |x − c| ≤ r, tolerancja i odległość na tarczy, ' +
            'a na koniec suma odległości i mediana. Wystarczy to, co znasz z poprzednich lekcji.',
        bazaOpisy: {
            latwe: 'Jeden, dwa pomysły naraz: reszta czy dopłata, trzech przyjaciół, punktualność pociągów, ciepło-zimno, dwie windy, litera X, ' +
                'odległość od przedziału, spacer po osi, pomyłki synoptyka i fala na stawie.',
            srednie: 'Kilka pomysłów naraz: najbardziej podobny kolor, najbliższy kwadrat, podział taśmy, najbliższa stacja, spotkanie jak najszybciej, ' +
                'pole trójkąta, pary o różnicy k, wskazówki zegara, ranking rzutów i odległość od parku.',
            trudne: 'Dwie windy w akcji, najbliżsi na torze, stabilny fragment, pole działki, najbliższy palindrom, wszystkie odległości w mieście, ' +
                'kurier zachłanny — a na koniec wielki finał: teleturniej „Zgadnij liczbę”.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'od-zera', spis: 'Odległość od zera',
                nazwa: 'Krok 1 · Odległość od zera — moduł liczby',
                kategoria: 'Wartość bezwzględna / krok 1: odległość od zera',
                note: 'Oś liczbowa, |x| jako odległość od zera, liczba przeciwna −x, moduł przez if (x < 0) x = -x, równanie |x| = k, ' +
                    'liczby o module co najwyżej k (2k + 1), znak liczby oraz suma ze znakiem i suma modułów.',
            },
            {
                nr: 2, kotwica: 'funkcja-abs', spis: 'Funkcja abs',
                nazwa: 'Krok 2 · Funkcja abs — typy i pułapki',
                kategoria: 'Wartość bezwzględna / krok 2: funkcja abs',
                note: 'abs oddaje wynik (x = abs(x)), abs w wyrażeniach, |a| + |b| i |a + b|, abs dla long long i double, ' +
                    'najmniejsza liczba int, reszta z liczby ujemnej i cyfry liczby ujemnej.',
            },
            {
                nr: 3, kotwica: 'odleglosc', spis: 'Odległość dwóch liczb',
                nazwa: 'Krok 3 · Odległość dwóch liczb — |a − b|',
                kategoria: 'Wartość bezwzględna / krok 3: odległość dwóch liczb',
                note: '|a − b| na osi, kolejność bez znaczenia, piętra, minuty i litery, kilka odcinków po kolei, czy c leży pomiędzy, ' +
                    'różnica poza zakresem int i długości napisów bez minusa.',
            },
            {
                nr: 4, kotwica: 'najblizej', spis: 'Najbliżej i najdalej',
                nazwa: 'Krok 4 · Najbliżej i najdalej — rekord według odległości',
                kategoria: 'Wartość bezwzględna / krok 4: najbliżej i najdalej',
                note: 'Porównuj odległości, zapamiętuj liczby; najbliżej zera i celu, reguły remisów, pozycja, najdalej, liczby w zasięgu, ' +
                    'sąsiedzi celu z lewej i prawej oraz para o sumie najbliżej zera.',
            },
            {
                nr: 5, kotwica: 'sasiedzi', spis: 'Skoki między sąsiadami',
                nazwa: 'Krok 5 · Skoki między sąsiadami — winda i najmniejsza różnica',
                kategoria: 'Wartość bezwzględna / krok 5: skoki między sąsiadami',
                note: 'Suma skoków |a[i] − a[i − 1]| z tablicą i bez, największy skok, podejścia i zejścia, pisanie jednym palcem, ' +
                    'najmniejsza różnica po sortowaniu i liczenie wstrząsów.',
            },
            {
                nr: 6, kotwica: 'plansza', spis: 'Kroki po kratce',
                nazwa: 'Krok 6 · Kroki po kratce — taksówkarz, król i romb',
                kategoria: 'Wartość bezwzględna / krok 6: kroki po kratce',
                note: 'Odległość miejska |dx| + |dy|, ruchy króla max(|dx|, |dy|), wieża, goniec, hetman i skoczek, notacja szachowa, ' +
                    'romb, kontur i kwadraty z gwiazdek oraz spotkanie na skrzyżowaniu.',
            },
            {
                nr: 7, kotwica: 'przedzialy', spis: 'Przedziały i tarcza',
                nazwa: 'Krok 7 · Przedziały, tolerancja i tarcza zamka',
                kategoria: 'Wartość bezwzględna / krok 7: przedziały i tarcza',
                note: '|x − c| ≤ r jako przedział, 2r + 1 liczb, równania |x − a| = d i |x − a| = |x − b|, stykające się zasięgi, ' +
                    'tolerancja w procentach bez double i odległość na tarczy min(d, n − d).',
            },
            {
                nr: 8, kotwica: 'mediana', spis: 'Gdzie się spotkać?',
                nazwa: 'Krok 8 · Gdzie się spotkać? — suma odległości i mediana',
                kategoria: 'Wartość bezwzględna / krok 8: suma odległości i mediana',
                note: 'Suma odległości od punktu, sprawdzanie kandydatów, mediana jako najlepsze miejsce, parzysta liczba domów, ' +
                    'mediana a średnia, wyrównywanie wież, zbiórka na mapie miasta i mediana ważona.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Wartość bezwzględna / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: reszta czy dopłata, ciepło-zimno, litera X, najbardziej podobny kolor, ' +
                    'podział taśmy, wskazówki zegara, najbliżsi na torze, pole działki, kurier zachłanny — a na koniec wielki finał: teleturniej.',
            },
        ],
    },
    {
        temat: 'Złożoność czasowa',
        prefix: 'zc-',
        plik: 'c++_logika/zlozonosc-czasowa.html',
        pliki: ['zlozonosc-cwiczenia-1.js', 'zlozonosc-cwiczenia-2.js', 'zlozonosc-cwiczenia-3.js', 'zlozonosc-baza.js'],
        note: 'Lekcja o złożoności czasowej od podstaw: liczenie obrotów pętli (od a do b, co k, pętle po kolei i w środku), pętla w pętli i trójkąty, ' +
            'pętle, które dzielą (logarytm, zgadywanie liczby, szybkie potęgowanie), notacja O i ukryte koszty, reguła 10⁸ operacji na sekundę, ' +
            'ograniczenia z treści i dane z generatora, a potem przyspieszanie: wzory, pętla do pierwiastka, sumy prefiksowe, tablice zliczeń, sito, ' +
            'tablica różnic, okna, sortowanie z lower_bound, dwa wskaźniki i wyszukiwanie binarne po odpowiedzi. Sprawdzarka mierzy czas.',
        bazaOpisy: {
            latwe: 'Wzory i krótkie pętle: ramka z płytek, kasy w sklepie, kuranty, turniej pucharowy, domek z kart, liczby powyżej średniej, ' +
                'wynik wolnego programu, żarówki na korytarzu, numerowanie stron i wspólne wielokrotności.',
            srednie: 'Przygotuj raz i szukaj szybko: k-ta liczba niepodzielna, liczby bliźniacze, liczby z trzema dzielnikami, pary o różnicy k, ' +
                'który okres był cieplejszy, rozkład jazdy, dokładnie k warstw farby, pary z dwóch list, najlepszy fragment i różne czynniki pierwsze.',
            trudne: 'Liczby z dzielnikami 2, 3 i 5, najdłuższy fragment bez powtórzeń, fragmenty o sumie zero, maszyny w fabryce, ' +
                'k-ta liczba tabliczki mnożenia, trójkąty z patyków, dzielniki wszystkich liczb do n — a na koniec wielki finał: wyprzedaż.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'ile-razy', spis: 'Ile razy wykona się pętla?',
                nazwa: 'Krok 1 · Ile razy wykona się pętla?',
                kategoria: 'Złożoność czasowa / krok 1: liczenie obrotów',
                note: 'Obrót jako jednostka pracy, od a do b (b − a + 1), co k, w dół, odejmowanie zamiast dzielenia, pętle po kolei (dodajemy), ' +
                    'if w pętli i liczenie wzorem zamiast licznikiem.',
            },
            {
                nr: 2, kotwica: 'zagniezdzone', spis: 'Pętla w pętli',
                nazwa: 'Krok 2 · Pętla w pętli — obroty się mnożą',
                kategoria: 'Złożoność czasowa / krok 2: pętla w pętli',
                note: 'n · m i n², pary i < j (n(n − 1)/2), schodki i suma Gaussa, trzy pętle i trójki, wewnętrzna pętla o stałej długości.',
            },
            {
                nr: 3, kotwica: 'logarytm', spis: 'Pętle, które dzielą',
                nazwa: 'Krok 3 · Pętle, które dzielą — logarytm',
                kategoria: 'Złożoność czasowa / krok 3: logarytm',
                note: 'Połowienie i podwajanie, log₂ n (2¹⁰ ≈ 10³), cyfry, zgadywanie liczby w ok. 20 pytaniach, szybkie potęgowanie.',
            },
            {
                nr: 4, kotwica: 'notacja-o', spis: 'Notacja O',
                nazwa: 'Krok 4 · Notacja O — jak rośnie praca',
                kategoria: 'Złożoność czasowa / krok 4: notacja O',
                note: 'Dominujący składnik i pomijanie stałych, klasy od O(1) do O(n!), dane × 10, stałe dla małych n, ' +
                    'ukryte koszty: sort, count, erase, s = s + c.',
            },
            {
                nr: 5, kotwica: 'czy-zdazy', spis: 'Czy zdąży?',
                nazwa: 'Krok 5 · Czy zdąży? Ograniczenia i limit czasu',
                kategoria: 'Złożoność czasowa / krok 5: czy zdąży',
                note: '10⁸ operacji na sekundę, tabela ograniczeń, TLE w sprawdzarce, dane z generatora xᵢ = (xᵢ₋₁ · a + b) mod m, ' +
                    'ten sam problem w O(n²) i w O(n).',
            },
            {
                nr: 6, kotwica: 'wzory', spis: 'Wzór i pierwiastek',
                nazwa: 'Krok 6 · Wzór zamiast pętli, pierwiastek zamiast n',
                kategoria: 'Złożoność czasowa / krok 6: wzory i pierwiastek',
                note: 'Suma od a do b, wielokrotności i ich suma, włączanie i wyłączanie, pary o sumie s w O(1), ' +
                    'dzielniki, rozkład i pierwiastek całkowity w O(√n).',
            },
            {
                nr: 7, kotwica: 'prefiksy', spis: 'Policz raz',
                nazwa: 'Krok 7 · Policz raz, korzystaj wiele razy',
                kategoria: 'Złożoność czasowa / krok 7: policz raz',
                note: 'Sumy prefiksowe, tablica zliczeń, sito Eratostenesa, tablica różnic i okno o stałej długości.',
            },
            {
                nr: 8, kotwica: 'binarne', spis: 'Sortuj i szukaj',
                nazwa: 'Krok 8 · Sortuj raz, szukaj szybko',
                kategoria: 'Złożoność czasowa / krok 8: sortuj i szukaj',
                note: 'lower_bound i upper_bound w O(log n), liczby w przedziale, dwa wskaźniki (para o sumie k, okno o sumie ≤ S) ' +
                    'i wyszukiwanie binarne po odpowiedzi.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Złożoność czasowa / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: kuranty, turniej pucharowy, żarówki, który okres był cieplejszy, rozkład jazdy, ' +
                    'pary z dwóch list, maszyny w fabryce, fragmenty o sumie zero, trójkąty z patyków — a na koniec wielki finał: wyprzedaż.',
            },
        ],
    },
    {
        temat: 'Zbiór',
        prefix: 'zb-',
        plik: 'c++_logika/zbior.html',
        pliki: ['zbior-cwiczenia-1.js', 'zbior-cwiczenia-2.js', 'zbior-cwiczenia-3.js', 'zbior-baza.js'],
        note: 'Lekcja o zbiorze (set) od podstaw: insert, size i przechodzenie zbioru, count i erase („czy to już było?”), begin, rbegin i iteratory, ' +
            'find, lower_bound i upper_bound z najbliższą wartością, działania na zbiorach (suma, część wspólna, różnica, podzbiór), ' +
            'zbiory par i napisów, multiset z powtórzeniami oraz unordered_set i wybór właściwej struktury.',
        bazaOpisy: {
            latwe: 'Rozgrzewka ze zbiorem: lotto, słowa użyte tylko raz, różne kawałki napisu, liczby o różnych cyfrach, spotkanie ciągów Collatza, ' +
                'reszty z potęg, pomalowany płot, najbardziej różnorodne słowo, szyfr z kluczem i sprawdzanie sudoku.',
            srednie: 'Wspólni znajomi (vector zbiorów), ciąg Recamána, odważniki na jednej i na dwóch szalkach, izba przyjęć, fragment podzielny przez k, ' +
                'rezerwacje sali, najdłuższy ciąg kolejnych liczb, pierwsza niepowtórzona litera i k-ta dozwolona liczba.',
            trudne: 'Najmniejsza wolna liczba na żywo, drzewa w alei, łączenie odcinków, przydział pokoi, sala egzaminacyjna, bliskie wartości w pobliżu, ' +
                'najdłuższy rosnący podciąg w O(n log n) — a na koniec wielki finał: giełda.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwszy-zbior', spis: 'Zbiór — worek bez powtórzeń',
                nazwa: 'Krok 1 · Zbiór — worek bez powtórzeń',
                kategoria: 'Zbiór / krok 1: insert i size',
                note: 'set<int>, insert, size, przechodzenie pętlą (zawsze rosnąco), zbiór z klamer i z vectora, set<string> i set<char>, brak indeksów, vector czy set.',
            },
            {
                nr: 2, kotwica: 'czy-jest', spis: 'count i erase — czy to już było?',
                nazwa: 'Krok 2 · count, erase i empty — czy to już było?',
                kategoria: 'Zbiór / krok 2: count i erase',
                note: 'count (0 albo 1), „czy to już było?” — najpierw pytaj, potem wstaw, pierwsza powtórka, insert().second, erase, empty i clear, ' +
                    'nowy zbiór w każdym teście, polecenia i lista brakujących.',
            },
            {
                nr: 3, kotwica: 'skrajne', spis: 'Najmniejszy, największy i strzałki',
                nazwa: 'Krok 3 · begin, rbegin i iteratory — najmniejszy i największy',
                kategoria: 'Zbiór / krok 3: begin, rbegin, iteratory',
                note: '*begin() i *rbegin(), prev i next, pusty zbiór, pętla ze strzałką, brak skoków it + k, malejąco (rend, greater), ' +
                    'usuwanie skrajnych, sąsiedzi w zbiorze, k-ty najmniejszy, zmiana elementu przez erase + insert.',
            },
            {
                nr: 4, kotwica: 'szukanie', spis: 'find, lower_bound, upper_bound',
                nazwa: 'Krok 4 · Szukanie w zbiorze — find, lower_bound, upper_bound',
                kategoria: 'Zbiór / krok 4: szukanie',
                note: 'find i end(), lower_bound (pierwszy ≥ x) i upper_bound (pierwszy > x), ostatni ≤ x i ostatni < x, najbliższa wartość, ' +
                    'pytania przeplatane z dodawaniem, sąsiedzi nowego elementu (insert().first).',
            },
            {
                nr: 5, kotwica: 'dzialania', spis: 'Działania na zbiorach',
                nazwa: 'Krok 5 · Działania na zbiorach — suma, część wspólna, różnica',
                kategoria: 'Zbiór / krok 5: działania na zbiorach',
                note: 'Część wspólna, suma, różnica, różnica symetryczna, podzbiór, równość i rozłączność, wzór |A ∪ B| = |A| + |B| − |A ∩ B|, ' +
                    'litery dwóch słów i część wspólna wielu zbiorów.',
            },
            {
                nr: 6, kotwica: 'pary-napisy', spis: 'Zbiór par i napisów',
                nazwa: 'Krok 6 · Zbiór par i napisów',
                kategoria: 'Zbiór / krok 6: pary i napisy',
                note: 'set<pair<int, int>>: różne punkty, para bez kolejności {min, max}, odwiedzone pola, ranking (−punkty, numer), ' +
                    'lower_bound na parach, małe litery i klucze (anagramy).',
            },
            {
                nr: 7, kotwica: 'multiset', spis: 'multiset — z powtórzeniami',
                nazwa: 'Krok 7 · multiset — gdy powtórzenia się liczą',
                kategoria: 'Zbiór / krok 7: multiset',
                note: 'multiset, count kopii, erase(x) usuwa wszystkie, erase(find(x)) — jedną, skrajne z powtórzeniami, największy w oknie, ' +
                    'największy, który się mieści, dwa największe naraz.',
            },
            {
                nr: 8, kotwica: 'szybkosc', spis: 'unordered_set i szybkość',
                nazwa: 'Krok 8 · unordered_set i szybkość — który zbiór wybrać?',
                kategoria: 'Zbiór / krok 8: unordered_set i szybkość',
                note: 'Drzewo poszukiwań i O(log n), koszty operacji, unordered_set i kubełki, tablica bool dla małych wartości, wybór struktury, ' +
                    'para o sumie k, okno bez powtórzeń, zbiór sum prefiksowych i dane z generatora.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Zbiór / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: lotto, szyfr z kluczem, sudoku, wspólni znajomi, ciąg Recamána, odważniki, ' +
                    'izba przyjęć, rezerwacje sali, drzewa w alei, łączenie odcinków, przydział pokoi, sala egzaminacyjna — a na koniec wielki finał: giełda.',
            },
        ],
    },
    {
        temat: 'Input i Output (+)',
        prefix: 'iop-',
        plik: 'c++_logika/input-output-plus.html',
        pliki: ['input-output-plus-cwiczenia-1.js', 'input-output-plus-cwiczenia-2.js', 'input-output-plus-cwiczenia-3.js', 'input-output-plus-baza.js'],
        note: 'Lekcja o zaawansowanym wejściu i wyjściu: ile jest danych (n na początku, wartość kończąca, koniec danych i stan strumienia), ' +
            'wiele testów w jednym wejściu, wypisywanie z separatorami i w równych kolumnach, czytanie znak po znaku (cin.get, peek, plansze), ' +
            'całe wiersze z getline, rozbieranie wiersza (stringstream i składanie liczb z cyfr), polecenia różnych typów ' +
            'oraz duże dane: bufor i endl, sync_with_stdio, generatory, sumy kontrolne i pliki.',
        bazaOpisy: {
            latwe: 'Jeden albo dwa pomysły naraz: lista obecności, rachunek z kropkami, tekst w lustrze, wc, histogram, pogoda dzień po dniu, ' +
                'kody pocztowe, obrót planszy, szachownica w ramce i średnie ocen.',
            srednie: 'Kilka sztuczek naraz: kółko i krzyżyk, kartka z kalendarza, tabela ligi, kalkulator z kolejnością działań, dziennik serwera, ' +
                'tekst w ramce, słownik zamian, rozkład jazdy, kalendarz wydarzeń i biblioteka.',
            trudne: 'Prawdziwe formaty z życia: macierz i lista w nawiasach, tabela w Markdownie, własna sprawdzarka, arkusz kalkulacyjny, ' +
                'formatowanie kodu, CSV z cudzysłowami — a na końcu wielki finał: tabela wyników zawodów.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'ile-danych', spis: 'Ile jest danych?',
                nazwa: 'Krok 1 · Ile jest danych? n, znak końca i koniec danych',
                kategoria: 'Input i Output (+) / krok 1: ile jest danych',
                note: 'Trzy formaty wejścia: liczba n na początku, wartość kończąca (0, KONIEC, para 0 0) i dane do końca; cin jako warunek, ' +
                    'co się dzieje na końcu danych i przy literze w miejscu liczby, cin.clear() i pułapka while (!cin.eof()).',
            },
            {
                nr: 2, kotwica: 'wiele-testow', spis: 'Wiele testów w jednym wejściu',
                nazwa: 'Krok 2 · Wiele testów w jednym wejściu',
                kategoria: 'Input i Output (+) / krok 2: wiele testów',
                note: 'while (t--), zmienne i kontenery tworzone w teście, doczytywanie całego testu, format Case #k i pusty wiersz między testami, ' +
                    'testy aż do zera i czyszczenie tylko użytych liczników.',
            },
            {
                nr: 3, kotwica: 'wypisywanie', spis: 'Wypisywanie z głową',
                nazwa: 'Krok 3 · Wypisywanie z głową — separatory, kolumny i tabele',
                kategoria: 'Input i Output (+) / krok 3: wypisywanie',
                note: 'Separator między elementami, listy w nawiasach, k liczb w wierszu, odstępy co trzy cyfry, kolumny z setw o szerokości z danych, ' +
                    'kropki ze setfill i tabela z ramką.',
            },
            {
                nr: 4, kotwica: 'znak-po-znaku', spis: 'Znak po znaku',
                nazwa: 'Krok 4 · Znak po znaku — cin.get, peek i plansze',
                kategoria: 'Input i Output (+) / krok 4: znak po znaku',
                note: 'cin >> c kontra cin.get(c), czytanie całego tekstu znak po znaku, plansze bez spacji, cyfry olbrzyma, liczba sklejona z literą, ' +
                    'zaglądanie na następny znak przez cin.peek() i stos nawiasów.',
            },
            {
                nr: 5, kotwica: 'wiersze', spis: 'Całe wiersze — getline',
                nazwa: 'Krok 5 · Całe wiersze — getline od środka',
                kategoria: 'Input i Output (+) / krok 5: getline',
                note: 'while (getline(cin, s)) z pustymi wierszami, cin >> n, a potem getline (cin.ignore i ws), przeplatanie getline z >>, ' +
                    'getline do wybranego znaku, akapity, wcięcia i drzewo katalogów.',
            },
            {
                nr: 6, kotwica: 'rozbieranie', spis: 'Rozbieranie wiersza',
                nazwa: 'Krok 6 · Rozbieramy wiersz — stringstream i liczby w tekście',
                kategoria: 'Input i Output (+) / krok 6: rozbieranie wiersza',
                note: 'stringstream z wiersza, liczby i słowa w wierszu, separatory w godzinach i punktach, kwoty z przecinkiem, ' +
                    'składanie liczby z cyfr, działania w wierszach i rekordy klucz=wartość.',
            },
            {
                nr: 7, kotwica: 'polecenia', spis: 'Polecenia różnych typów',
                nazwa: 'Krok 7 · Polecenia różnych typów — każde z innymi danymi',
                kategoria: 'Input i Output (+) / krok 7: polecenia',
                note: 'Znak, słowo albo numer polecenia mówi, co wczytać dalej: licznik, robot, konto, lista zakupów na set, zapytania 1/2/3 na multisecie, ' +
                    'edytor z cofaniem, notatnik z resztą wiersza i magazyn na vectorze par.',
            },
            {
                nr: 8, kotwica: 'duze-dane', spis: 'Duże dane, bufor i pliki',
                nazwa: 'Krok 8 · Duże dane — bufor, sync_with_stdio, generatory i pliki',
                kategoria: 'Input i Output (+) / krok 8: duże dane',
                note: 'Bufor i endl, sync_with_stdio(false) i cin.tie, przetwarzanie w locie, dane z generatora, suma kontrolna zamiast milionów wyników, ' +
                    'budowanie wiersza w napisie, pytania o sumy przedziałów, a do tego pliki: freopen, ifstream i ofstream.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Input i Output (+) / baza zadań',
                note: 'Zadania na cały temat, od najłatwiejszego do najtrudniejszego: lista obecności, rachunek z kropkami, histogram, kody pocztowe, ' +
                    'kółko i krzyżyk, kalendarz, tabela ligi, kalkulator z kolejnością działań, rozkład jazdy, macierz w nawiasach, tabela w Markdownie, ' +
                    'własna sprawdzarka, arkusz kalkulacyjny, CSV z cudzysłowami — a na koniec wielki finał: tabela wyników zawodów.',
            },
        ],
    },
    {
        temat: 'Mapy',
        prefix: 'map-',
        plik: 'c++_logika/mapy.html',
        pliki: ['mapy-cwiczenia-1.js', 'mapy-cwiczenia-2.js', 'mapy-cwiczenia-3.js', 'mapy-baza.js'],
        note: 'Lekcja o mapach od podstaw: map jako słownik klucz → wartość (m[k] = v, klucze-napisy i klucze-liczby, przechodzenie w kolejności kluczy), ' +
            'zliczanie m[x]++, sprawdzanie klucza (count, find, pułapka nawiasów, insert, erase), wartości złożone (vector, set, para, mapa w mapie), ' +
            'iteratory i najbliższy klucz (lower_bound, upper_bound), mapa jako pamięć pozycji i sum prefiksowych, unordered_map i wybór struktury ' +
            'oraz olimpijskie zastosowania: zdarzenia na osi, mapa stanów, historia zmian i symulacje.',
        bazaOpisy: {
            latwe: 'Jeden albo dwa pomysły naraz: długości słów, numer dyktowany słowami, rekordy życiowe, urodziny w klasie, słowa na tę samą literę, ' +
                'grupy o tej samej sumie cyfr, grafik tygodnia, czat klasowy, słowa w wierszach i dodawanie wielomianów.',
            srednie: 'Kilka sztuczek naraz: ten sam wzór, bransoletki z koralików, powtórki w DNA, dni bez urlopów, sprawiedliwy podział, ' +
                'roboty w magazynie, mini interpreter, okno z co najwyżej k odmianami, miejsce na dysku i zjazd absolwentów.',
            trudne: 'Pomysły z olimpiad: najdłuższy ciąg o różnicy d, autouzupełnianie, NWW wielu liczb, wspólny przodek, cztery sakiewki, ' +
                'prostokąty z gwoździ, wyszukiwarka dokumentów — a na końcu wielki finał: baza danych z transakcjami.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza-mapa', spis: 'Mapa — słownik klucz → wartość',
                nazwa: 'Krok 1 · Mapa — słownik: klucz → wartość',
                kategoria: 'Mapy / krok 1: pierwsza mapa',
                note: 'map<K, V>, zapis m[k] = v i nadpisywanie, odczyt, size, przechodzenie for (auto [k, v] : m) zawsze rosnąco po kluczu, ' +
                    'klucze-napisy, klucze-liczby (ogromne i ujemne), wartości będące parami, łańcuch „z miasta do miasta”.',
            },
            {
                nr: 2, kotwica: 'zliczanie', spis: 'Zliczanie — m[x]++',
                nazwa: 'Krok 2 · Zliczanie — m[x]++ i zero na start',
                kategoria: 'Mapy / krok 2: zliczanie',
                note: 'Licznik słów, liter i liczb z całego zakresu, zero tworzone przez m[x], najczęstszy z remisem, kolejność według liczby wystąpień ' +
                    '(vector par i sort), częstość częstości, mapa w każdym teście, anagramy.',
            },
            {
                nr: 3, kotwica: 'czy-jest', spis: 'Czy klucz jest w mapie?',
                nazwa: 'Krok 3 · Czy klucz jest w mapie? count, find i pułapka nawiasów',
                kategoria: 'Mapy / krok 3: count, find, erase',
                note: 'm[k] dopisuje brakujący klucz, count(k), find(k) i it->second, insert bez nadpisywania, erase(k), ' +
                    'zapytania z odpowiedzią BRAK, pierwsze i ostatnie wystąpienie, para o sumie k z pozycjami.',
            },
            {
                nr: 4, kotwica: 'wartosci', spis: 'Wartością może być wszystko',
                nazwa: 'Krok 4 · Wartością może być wszystko — vector, set, para, mapa',
                kategoria: 'Mapy / krok 4: wartości złożone',
                note: 'map<string, vector<…>> do grupowania, map<…, set<…>> bez powtórzeń, klucz będący parą, wartość będąca parą, mapa w mapie, ' +
                    'grupy anagramów i lista sąsiedztwa.',
            },
            {
                nr: 5, kotwica: 'iteratory', spis: 'Przechodzenie i iteratory',
                nazwa: 'Krok 5 · Przechodzenie, iteratory i najbliższy klucz',
                kategoria: 'Mapy / krok 5: iteratory',
                note: 'begin i rbegin, przechodzenie od końca, zmiana wartości przez referencję, usuwanie w pętli (it = m.erase(it)), ' +
                    'lower_bound i upper_bound po kluczu: progi cennika, najbliższa stacja, kolejne numerki, progi ocen.',
            },
            {
                nr: 6, kotwica: 'pamiec', spis: 'Mapa jako pamięć',
                nazwa: 'Krok 6 · Mapa jako pamięć — numery, pozycje i sumy prefiksowe',
                kategoria: 'Mapy / krok 6: mapa jako pamięć',
                note: 'Numerowanie nowych kluczy, kompresja wartości, liczenie par w jednym przejściu, pierwsze wystąpienie sumy prefiksowej, ' +
                    'równowaga liter, ostatnia pozycja, najkrótsze okno ze wszystkimi wartościami i zmiany nicków.',
            },
            {
                nr: 7, kotwica: 'unordered', spis: 'unordered_map i wybór struktury',
                nazwa: 'Krok 7 · unordered_map — kiedy kolejność nie jest potrzebna',
                kategoria: 'Mapy / krok 7: unordered_map',
                note: 'unordered_map bez kolejności kluczy, reserve, jawne rozstrzyganie remisów, kolejność pojawienia się w osobnym vectorze, ' +
                    'tablica zamiast mapy przy małych kluczach, klucz-para napisów, okno z licznikami liter i pętla generatora.',
            },
            {
                nr: 8, kotwica: 'olimpiada', spis: 'Mapa na olimpiadzie',
                nazwa: 'Krok 8 · Mapa na olimpiadzie — zdarzenia, historia zmian, symulacje',
                kategoria: 'Mapy / krok 8: mapa na olimpiadzie',
                note: 'Zdarzenia +1 / −1 na osi i bieżąca suma, długość pokryta przez co najmniej k odcinków, mapa stanów z upper_bound, ' +
                    'historia cen w mapie map, dwie mapy poprawiane razem, symulacja banku i przekształcony klucz x − i.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Mapy / baza zadań',
                note: '28 zadań na cały temat — od liczników i grup, przez symulacje i zdarzenia na osi, po pomysły olimpijskie — a na koniec wielki finał: baza danych z transakcjami.',
            },
        ],
    },
    {
        temat: 'Funkcje',
        prefix: 'fun-',
        plik: 'c++_logika/funkcje.html',
        pliki: ['funkcje-cwiczenia-1.js', 'funkcje-cwiczenia-2.js', 'funkcje-cwiczenia-3.js', 'funkcje-baza.js'],
        note: 'Lekcja o funkcjach od podstaw: pierwsza funkcja void (definicja, wywołanie, przepływ programu, kolejność w pliku), parametry, ' +
            'zwracanie wyniku przez return, funkcje-pytania typu bool i wczesny return, zmienne lokalne i globalne, referencje & (zmiana oryginału, ' +
            'kilka wyników naraz, koszt kopiowania vectora i const &), funkcje z vectorem, napisem, parą i tablicą (także komparator do sort) ' +
            'oraz przeciążanie, wartości domyślne, deklaracje i rozbijanie zadania na małe funkcje.',
        bazaOpisy: {
            latwe: 'Jedna, dwie funkcje naraz: przelicznik temperatur, liczby automorficzne, najbliższa liczba pierwsza, kwadrat łaciński, oczko, ' +
                'data za k dni, palindromy w zdaniu, proporcje w przepisie, wartości wielomianu i statystyka klasówki.',
            srednie: 'Kilka funkcji, które ze sobą współpracują: rzymski kalkulator, rzeka liczb, Mastermind, adres IP, algorytm Luhna, szyfr płotkowy, ' +
                'ułamki egipskie i łańcuchowe, piłka w pudełku oraz węże i drabiny.',
            trudne: 'Zadania, które bez podziału na funkcje stają się nie do ogarnięcia: dni robocze, podział książek, generał w kości, szach, ' +
                'Mastermind od tyłu, Fibonacci z macierzy, punkt w wielokącie — a na koniec wielki finał: automat z przekąskami.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza-funkcja', spis: 'Pierwsza funkcja — nazwany kawałek kodu',
                nazwa: 'Krok 1 · Pierwsza funkcja — nazwany kawałek kodu',
                kategoria: 'Funkcje / krok 1: pierwsza funkcja',
                note: 'Funkcja void bez parametrów: definicja i wywołanie, skok do funkcji i powrót, funkcja nad main, funkcja wywołująca funkcję, ' +
                    'funkcja w pętli i funkcja, która sama wczytuje dane — jeden test, jedno wywołanie.',
            },
            {
                nr: 2, kotwica: 'parametry', spis: 'Parametry — dane dla funkcji',
                nazwa: 'Krok 2 · Parametry — funkcja dostaje dane',
                kategoria: 'Funkcje / krok 2: parametry',
                note: 'Parametry różnych typów, kilka parametrów i ich kolejność, argument będący wyrażeniem, parametr jako kopia, ' +
                    'rysowanie i formatowanie funkcjami z parametrami: flagi, ramki, paski postępu, mur z cegieł.',
            },
            {
                nr: 3, kotwica: 'zwracanie', spis: 'return — funkcja oddaje wynik',
                nazwa: 'Krok 3 · return — funkcja oddaje wynik',
                kategoria: 'Funkcje / krok 3: return',
                note: 'Typ zwracany (int, long long, double, string), użycie wyniku w wyrażeniu, złożenie f(g(x)), return kończy funkcję, ' +
                    'cout kontra return: taryfy, potęgi, obwód wielokąta, sumy cyfr, czas z napisu i liczby rzymskie.',
            },
            {
                nr: 4, kotwica: 'pytania', spis: 'Funkcje-pytania: bool i wczesny return',
                nazwa: 'Krok 4 · Funkcje-pytania — bool i wczesny return',
                kategoria: 'Funkcje / krok 4: bool i wczesny return',
                note: 'Funkcje bool, return warunku, return w środku pętli, każda ścieżka z return, funkcje-pytania w pętlach i warunkach: ' +
                    'izogramy, cyfry rosnące, poprawne daty, reguły hasła, liczby pierwsze w obie strony i po obcięciu, filtr wielu warunków.',
            },
            {
                nr: 5, kotwica: 'zasieg', spis: 'Zmienne lokalne i globalne',
                nazwa: 'Krok 5 · Zasięg — zmienne lokalne i globalne',
                kategoria: 'Funkcje / krok 5: zmienne lokalne i globalne',
                note: 'Zmienne lokalne i parametry żyją tylko w wywołaniu, zmienne globalne widzi każda funkcja, globalne tablice (zera na start, ' +
                    'duże rozmiary), czyszczenie przed każdym testem, liczniki wywołań i stan gry trzymany globalnie.',
            },
            {
                nr: 6, kotwica: 'referencje', spis: 'Referencje & — praca na oryginale',
                nazwa: 'Krok 6 · Referencje & — funkcja zmienia oryginał',
                kategoria: 'Funkcje / krok 6: referencje',
                note: 'Parametr z & zmienia zmienną wywołującego, kilka wyników przez referencje, bool i referencja razem, napis zmieniany w miejscu, ' +
                    'ta sama funkcja dla różnych zmiennych i vectorów, koszt kopiowania vectora i const &.',
            },
            {
                nr: 7, kotwica: 'kontenery', spis: 'Funkcje z vectorem, napisem i tablicą',
                nazwa: 'Krok 7 · Funkcje z vectorem, napisem, parą i tablicą',
                kategoria: 'Funkcje / krok 7: vector, string, pair i tablice',
                note: 'Funkcja zwracająca vector, parę i napis, tablica int t[] jako parametr, komparator do sort jako zwykła funkcja, ' +
                    'kompresja napisów, upraszczanie ścieżek i przekształcanie obrazków.',
            },
            {
                nr: 8, kotwica: 'narzedzia', spis: 'Przeciążanie, domyślne i podział zadania',
                nazwa: 'Krok 8 · Przeciążanie, wartości domyślne i rozbijanie zadania na funkcje',
                kategoria: 'Funkcje / krok 8: przeciążanie i podział zadania',
                note: 'Kilka funkcji o tej samej nazwie, parametry z wartością domyślną, deklaracja przed main, pułapka kolejności argumentów ' +
                    'i duże zadania rozbite na małe funkcje: daty, ułamki, cztery w rzędzie, przecinanie odcinków.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Funkcje / baza zadań',
                note: '28 zadań na cały temat — od jednej funkcji liczącej, przez współpracujące funkcje i symulacje gier, po geometrię i wyszukiwanie binarne — a na koniec wielki finał: automat z przekąskami.',
            },
        ],
    },
    {
        temat: 'Rekurencja',
        prefix: 'rk-',
        plik: 'c++_logika/rekurencja.html',
        pliki: ['rekurencja-cwiczenia-1.js', 'rekurencja-cwiczenia-2.js', 'rekurencja-cwiczenia-3.js', 'rekurencja-baza.js'],
        note: 'Lekcja o rekurencji od podstaw: funkcja, która wywołuje samą siebie (warunek stopu, krok w stronę stopu, stos wywołań), ' +
            'kod przed wywołaniem i po nim (droga w dół i z powrotem), funkcje rekurencyjne oddające wynik i metoda „zaufaj rekurencji”, ' +
            'rekurencja na tablicach i napisach, NWD i szybkie potęgowanie, drzewo wywołań i zapamiętywanie wyników (memoizacja), ' +
            'generowanie wszystkich możliwości oraz zalewanie planszy i dziel i zwyciężaj.',
        bazaOpisy: {
            latwe: 'Jedna rekurencja naraz: schodki bez pętli, suma przedziału, jedynki w zapisie dwójkowym, zera na końcu, domek z kart, ' +
                'cyfry parzyste od lewej, NWD i NWW trzech liczb, zapis dwójkowy na k bitach, zdanie wspak i najwyższy punkt ciągu Collatza.',
            srednie: 'Rekurencja z pamięcią i przeszukiwanie: złodziej w szeregowcu, droga w dół trójkąta, liczby schodkowe, Hanoi na sąsiednie pręty, ' +
                'skoczek, podział na słowa, liczby pierwsze z cyfr, firma i podwładni, gra na końcach i rozwijanie skrótów.',
            trudne: 'Pomysłowa rekurencja: wieże bez bicia, podział na równe grupy, Hanoi po k ruchach, smocza krzywa, gra w 24, ' +
                'kompresja obrazka, domino na planszy — a na koniec wielki finał: kalkulator z nawiasami.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza-rekurencja', spis: 'Funkcja, która woła samą siebie',
                nazwa: 'Krok 1 · Pierwsza rekurencja — funkcja woła samą siebie',
                kategoria: 'Rekurencja / krok 1: pierwsza rekurencja',
                note: 'Funkcja wywołująca samą siebie: warunek stopu, krok w stronę stopu, każde wywołanie z własnymi zmiennymi na stosie, ' +
                    'rekurencja zamiast pętli — odliczanie, połowienie, podwajanie, winda, echo, płotek i skarbonka. Zadania tylko wypisują.',
            },
            {
                nr: 2, kotwica: 'w-dol-i-w-gore', spis: 'Przed wywołaniem i po wywołaniu',
                nazwa: 'Krok 2 · W dół i z powrotem — kod przed wywołaniem i po nim',
                kategoria: 'Rekurencja / krok 2: przed i po wywołaniu',
                note: 'Kod przed wywołaniem działa w drodze w dół, kod po wywołaniu — w drodze powrotnej: odwracanie kolejności bez tablicy, ' +
                    'cyfry od lewej, matrioszki, zagnieżdżone bloki, separatory tysięcy i czynniki pierwsze od największego.',
            },
            {
                nr: 3, kotwica: 'zwracanie', spis: 'Rekurencja, która oddaje wynik',
                nazwa: 'Krok 3 · Rekurencja oddaje wynik — zaufaj rekurencji',
                kategoria: 'Rekurencja / krok 3: zwracanie wyniku',
                note: 'Funkcje rekurencyjne z return: najmniejszy przypadek, założenie, że mniejsze działa, i budowanie wyniku z mniejszego. ' +
                    'Sumy, iloczyny i cyfry liczb, funkcje bool, parametr-akumulator, ciągi z przepisu i mnożenie po rosyjsku.',
            },
            {
                nr: 4, kotwica: 'tablice-i-napisy', spis: 'Rekurencja na tablicach i napisach',
                nazwa: 'Krok 4 · Rekurencja na tablicach i napisach',
                kategoria: 'Rekurencja / krok 4: tablice i napisy',
                note: 'Rekurencja z indeksem: liczenie, maksimum i szukanie w tablicy, sprawdzanie porządku, palindromy na dwóch indeksach, ' +
                    'napisy bez kopiowania (const & zamiast substr), sumy narastające przez parametr.',
            },
            {
                nr: 5, kotwica: 'liczby', spis: 'NWD i szybkie potęgowanie',
                nazwa: 'Krok 5 · Klasyki na liczbach — NWD i szybkie potęgowanie',
                kategoria: 'Rekurencja / krok 5: NWD i szybkie potęgowanie',
                note: 'Algorytm Euklidesa rekurencyjnie, NWW, szybkie potęgowanie modulo (głębokość log n zamiast n), zamiana systemów liczbowych ' +
                    'i mnożenie modulo bez przepełnienia.',
            },
            {
                nr: 6, kotwica: 'drzewo-wywolan', spis: 'Drzewo wywołań i memoizacja',
                nazwa: 'Krok 6 · Drzewo wywołań — Fibonacci i zapamiętywanie wyników',
                kategoria: 'Rekurencja / krok 6: drzewo wywołań i memoizacja',
                note: 'Kilka wywołań naraz i drzewo rekurencji, wykładnicza liczba wywołań, memoizacja w tablicy, liczenie sposobów: ' +
                    'kafelki, schody, ścieżki na planszy, gry, szyfry, podziały na grupy i nawiasowania.',
            },
            {
                nr: 7, kotwica: 'generowanie', spis: 'Generowanie wszystkich możliwości',
                nazwa: 'Krok 7 · Generowanie wszystkich możliwości',
                kategoria: 'Rekurencja / krok 7: generowanie możliwości',
                note: 'Drzewo wyborów: ciągi, podzbiory (bierzemy albo nie), permutacje z tablicą użytych, obcinanie gałęzi, ' +
                    'liczenie zamiast wypisywania, kod Graya.',
            },
            {
                nr: 8, kotwica: 'plansze-i-podzial', spis: 'Zalewanie planszy, dziel i zwyciężaj',
                nazwa: 'Krok 8 · Zalewanie planszy oraz dziel i zwyciężaj',
                kategoria: 'Rekurencja / krok 8: plansze i dziel i zwyciężaj',
                note: 'Zalewanie (flood fill) na planszy: plamy, pożary, wyspy i jeziora, przejścia; dziel i zwyciężaj: turniej, ' +
                    'wyszukiwanie binarne rekurencyjnie, sortowanie przez scalanie i fraktale.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Rekurencja / baza zadań',
                note: '28 zadań na cały temat — od prostych rekurencji na liczbach, przez memoizację, przeszukiwanie i rekurencję na drzewie, po pomysłowe rozwiązania przez połowienie — a na koniec wielki finał: kalkulator z nawiasami.',
            },
        ],
    },
    {
        temat: 'Struct',
        prefix: 'st-',
        plik: 'c++_logika/struct.html',
        pliki: ['struct-cwiczenia-1.js', 'struct-cwiczenia-2.js', 'struct-cwiczenia-3.js', 'struct-baza.js'],
        note: 'Lekcja o strukturach od podstaw: własny typ struct (pola, kropka, wczytywanie, wypisywanie i inicjalizacja klamrami), ' +
            'kopiowanie całych rekordów i porównywanie pole po polu (najlepszy rekord w pętli, podium, kopia zapasowa), vector struktur, ' +
            'struktury w funkcjach (kopia, & i const &, funkcja zwracająca strukturę), sortowanie struktur z komparatorem i kilkoma kryteriami, ' +
            'metody, wartości domyślne pól i konstruktory, operatory (operator< do sort, set i map, operator== i operator+) ' +
            'oraz struktury w strukturach i olimpijskie schematy: zdarzenia, przedziały i zapytania z numerami.',
        bazaOpisy: {
            latwe: 'Jedna, dwie struktury naraz: skoki narciarskie, rozkład pociągów, punkty w prostokątach, wspólna część prostokątów, świadectwo z wyróżnieniem, ' +
                'paragony według kategorii, dni między datami, talia kart, meta biegu i trasa wycieczki.',
            srednie: 'Struktury z sortowaniem, mapami i symulacją: tabela ligowa, ranking olimpiady, biblioteka z karami, najbliższa para punktów, kolejka do lekarza, ' +
                'wybory, magazyn FIFO, pole sumy prostokątów, wolne terminy i prostokąty z punktów.',
            trudne: 'Struktury w poważnych algorytmach: przydział sal, ranking na żywo, rozkład jazdy, zlecenia z największym zyskiem, wieża z pudełek, ciąg Fareya, ' +
                'hotel z rezerwacjami — a na koniec wielki finał: giełda ze zleceniami kupna i sprzedaży.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza-struktura', spis: 'Pierwsza struktura — własny typ',
                nazwa: 'Krok 1 · Pierwsza struktura — kilka wartości w jednej zmiennej',
                kategoria: 'Struct / krok 1: pierwsza struktura',
                note: 'Deklaracja struct ze średnikiem, pola różnych typów, dostęp kropką, wczytywanie i wypisywanie pole po polu, ' +
                    'inicjalizacja klamrami: legitymacja, prostokąty, robot, zegar, daty urodzenia, ułamki, paragon i trójkąt z punktów.',
            },
            {
                nr: 2, kotwica: 'kopiowanie', spis: 'Kopiowanie i porównywanie rekordów',
                nazwa: 'Krok 2 · Kopiowanie i porównywanie — cały rekord naraz',
                kategoria: 'Struct / krok 2: kopiowanie i porównywanie',
                note: 'Przypisanie kopiuje wszystkie pola, najlepszy rekord w pętli, swap, porównywanie pole po polu i kilka kryteriów: ' +
                    'najlepszy uczeń, najtańszy i najdroższy, najstarszy, kopia zapasowa, powtórzenia, pomiary, zmiany lidera i podium.',
            },
            {
                nr: 3, kotwica: 'vector-struktur', spis: 'Vector struktur — lista rekordów',
                nazwa: 'Krok 3 · Vector struktur — lista rekordów',
                kategoria: 'Struct / krok 3: vector struktur',
                note: 'Tablica i vector struktur, v[i].pole, push_back({…}), pętla for z & i const &, kilka przejść po danych, wyszukiwanie po polu ' +
                    'i zmiany w miejscu: obecności, średnia, książka telefoniczna, podwyżki, stacje, wycieczki, upały i magazyn.',
            },
            {
                nr: 4, kotwica: 'funkcje', spis: 'Struktury w funkcjach',
                nazwa: 'Krok 4 · Struktury w funkcjach — kopia, & i zwracanie',
                kategoria: 'Struct / krok 4: struktury w funkcjach',
                note: 'Struktura jako parametr (kopia, & i const &), funkcja zwracająca strukturę i kilka wyników naraz, funkcje na punktach, ' +
                    'czasie i ułamkach: trasa, środek odcinka, plan dnia, skracanie i suma ułamków, katalog, statystyka i pojedynek rycerzy.',
            },
            {
                nr: 5, kotwica: 'sortowanie', spis: 'Sortowanie struktur',
                nazwa: 'Krok 5 · Sortowanie struktur — komparator i kilka kryteriów',
                kategoria: 'Struct / krok 5: sortowanie struktur',
                note: 'sort z lambdą i z funkcją porównującą, kilka kryteriów i remisy, stable_sort, sortowanie po wartości liczonej, numery sprzed sortowania ' +
                    'i miejsca ex aequo: ranking, lista alfabetyczna, punkty, kalendarz, numery startowe, średnie ocen i plan lekcji.',
            },
            {
                nr: 6, kotwica: 'metody', spis: 'Metody i konstruktory',
                nazwa: 'Krok 6 · Metody, wartości domyślne i konstruktory',
                kategoria: 'Struct / krok 6: metody i konstruktory',
                note: 'Funkcje wewnątrz struktury (metody), metody zmieniające pola, wartości domyślne pól i konstruktory: prostokąt, konto, robot, ' +
                    'stoper, zamek szyfrowy, kalendarz z metodami, poziomy postaci i termometr ze statystyką.',
            },
            {
                nr: 7, kotwica: 'operatory', spis: 'Operatory: <, == i +',
                nazwa: 'Krok 7 · Operatory — porównywanie, dodawanie, set i map',
                kategoria: 'Struct / krok 7: operatory',
                note: 'operator< (const!) do sort, set i map, operator== i operator+: unikalne punkty, trafienia w tarczę, suma wektorów, ' +
                    'sortowanie ułamków, przyjazdy pociągów, kalkulator ułamków, figury po przesunięciu i dziennik wizyt.',
            },
            {
                nr: 8, kotwica: 'olimpiada', spis: 'Struktury w strukturach i schematy olimpijskie',
                nazwa: 'Krok 8 · Struktury w strukturach i schematy olimpijskie',
                kategoria: 'Struct / krok 8: zagnieżdżanie i schematy olimpijskie',
                note: 'Struktura w strukturze, vector w strukturze, map struktur, zdarzenia posortowane po czasie, przedziały i zapytania z numerami: ' +
                    'odcinki, dziennik, drużyny, banki, scalanie przedziałów, najwięcej osób naraz, konferencja i wyciąg narciarski.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Struct / baza zadań',
                note: '28 zadań na cały temat — od jednej struktury i rekordu w pętli, przez sortowanie z kilkoma kryteriami, mapy struktur i symulacje, po zdarzenia, przedziały i programowanie dynamiczne na posortowanych strukturach — a na koniec wielki finał: giełda.',
            },
        ],
    },
    {
        temat: 'Kolejka',
        prefix: 'kol-',
        plik: 'c++_logika/kolejka.html',
        pliki: ['kolejka-cwiczenia-1.js', 'kolejka-cwiczenia-2.js', 'kolejka-cwiczenia-3.js', 'kolejka-baza.js'],
        note: 'Lekcja o kolejce od podstaw: queue i zasada „kto pierwszy, ten pierwszy” (push, front, back, pop, size, empty, opróżnianie kolejki), ' +
            'polecenia i symulacje (obroty, wyliczanki, czyszczenie między testami, dlaczego nie vector z erase), kolejka par i struktur ' +
            '(symulacje z czasem, procesor z kwantem czasu, rezygnacje), kolejka jako okno czasu i strumień, deque — kolejka z dwoma końcami, ' +
            'maksimum w przesuwanym oknie (kolejka monotoniczna) oraz przeszukiwanie wszerz (BFS) na liczbach, grafach i planszach.',
        bazaOpisy: {
            latwe: 'Kolejka i deque w prostych symulacjach: czarna skrzynka, najlepszy tydzień, szczęśliwe liczby, playlista, stołówka, tasowanie kart, ' +
                'gra w wojnę, wyliczanka z kartami, plotka w klasie i ewakuacja.',
            srednie: 'Kilka kolejek naraz, sprytne symulacje i BFS w nowych przebraniach: talia magika, kolejka drużynowa, wagoniki, liczby z dwójek, trójek i piątek, ' +
                'metro, wieża na planszy, wielokrotność z zer i jedynek, labirynt z kluczem, spokojne fragmenty i supermarket.',
            trudne: 'Kolejki w poważnych algorytmach: burzenie ścian (BFS z deque), pożar i ucieczka, przesuwanka, maksimum w kwadracie, teleporty, ' +
                'najkrótszy most, serwerownia — a na koniec wielki finał: gra w węża.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwsza-kolejka', spis: 'Pierwsza kolejka — kto pierwszy, ten lepszy',
                nazwa: 'Krok 1 · Pierwsza kolejka — kto pierwszy, ten lepszy',
                kategoria: 'Kolejka / krok 1: pierwsza kolejka',
                note: 'queue i zasada FIFO: push, front, back, pop, size i empty, opróżnianie kolejki pętlą, brak indeksów, kopia kolejki i dwie kolejki naraz: ' +
                    'bilety, obsługa po kolei, co zostało, kolejka po każdej zmianie, dwie kolejki na zmianę, najpierw parzyste, sito i wagony pociągu.',
            },
            {
                nr: 2, kotwica: 'polecenia', spis: 'Polecenia, obroty i wyliczanki',
                nazwa: 'Krok 2 · Polecenia, obroty i wyliczanki',
                kategoria: 'Kolejka / krok 2: polecenia i obroty',
                note: 'Polecenia dla kolejki i pusta kolejka, obrót push(front()) + pop(), wyliczanki, kilka testów i czyszczenie kolejki, ' +
                    'dlaczego nie vector z erase(begin()): poczta, obrót, wyrzucanie kart, gorący ziemniak, ostatnia karta, dni w urzędzie i zamknięcie kasy.',
            },
            {
                nr: 3, kotwica: 'pary-i-struktury', spis: 'Kolejka par i struktur',
                nazwa: 'Krok 3 · Kolejka par i struktur — kto czeka i z czym',
                kategoria: 'Kolejka / krok 3: kolejka par i struktur',
                note: 'queue<pair> i queue<struct>, front() jako referencja, powrót na koniec z licznikiem, symulacje z czasem: weterynarz, karuzela, ' +
                    'bilety, procesor z kwantem czasu, przystanek autobusowy, drukarka z priorytetami, rezygnacje i myjnia z poczekalnią.',
            },
            {
                nr: 4, kotwica: 'okno', spis: 'Kolejka jako okno i strumień',
                nazwa: 'Krok 4 · Kolejka jako okno — tylko świeże elementy',
                kategoria: 'Kolejka / krok 4: okno i strumień',
                note: 'Ostatnie k elementów, suma w oknie, ostatnie T sekund, gąsienica, okno z mapą i scalanie kolejek: suma ostatnich k, licznik odwiedzin, ' +
                    'alarm temperatury, limit wiadomości, najdłuższy fragment, różne w oknie, scalanie i najaktywniejszy na czacie.',
            },
            {
                nr: 5, kotwica: 'deque', spis: 'Deque — kolejka z dwoma końcami',
                nazwa: 'Krok 5 · Deque — kolejka z dwoma końcami',
                kategoria: 'Kolejka / krok 5: deque',
                note: 'push_front, push_back, pop_front, pop_back, d[i] i pętla po deque: polecenia, palindromy, klub z VIP-ami, liczby na stole, gra z końców, ' +
                    'obroty w obie strony, tekst z klawiatury z Home i End oraz obracanie do celu.',
            },
            {
                nr: 6, kotwica: 'monotoniczna', spis: 'Maksimum w przesuwanym oknie',
                nazwa: 'Krok 6 · Maksimum w przesuwanym oknie — kolejka monotoniczna',
                kategoria: 'Kolejka / krok 6: kolejka monotoniczna',
                note: 'Kolejka indeksów, deque z malejącymi wartościami, maksimum i minimum w oknie, dwie deque naraz i okno w programowaniu dynamicznym: ' +
                    'pierwszy ujemny, maksimum w oknie, najzimniejszy dzień, rozpiętość, suma maksimów, dni rekordowe, spokojny fragment i skoki żaby.',
            },
            {
                nr: 7, kotwica: 'bfs-liczby', spis: 'BFS — fala na liczbach i grafach',
                nazwa: 'Krok 7 · BFS — najkrótsza droga falą przez kolejkę',
                kategoria: 'Kolejka / krok 7: BFS na liczbach i grafach',
                note: 'Przeszukiwanie wszerz: warstwy, tablica odległości z -1, oznaczanie przy wkładaniu, lista sąsiadów, odtwarzanie drogi i spójne grupy: ' +
                    'przyciski kalkulatora, winda, znajomi, najdalej od startu, trasa, grupy znajomych, zamek szyfrowy i dzbanki z wodą.',
            },
            {
                nr: 8, kotwica: 'bfs-plansza', spis: 'BFS na planszy',
                nazwa: 'Krok 8 · BFS na planszy — labirynty i rozprzestrzenianie',
                kategoria: 'Kolejka / krok 8: BFS na planszy',
                note: 'BFS na kratkach z tablicami kierunków, wiele startów naraz, odtwarzanie drogi i duże plansze bez rekurencji: labirynt, fala w liczbach, ' +
                    'najbliższe wyjście, pożar lasu, skoczek szachowy, droga z gwiazdek, najbliższy sklep i wielka mapa wysp.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Kolejka / baza zadań',
                note: '28 zadań na cały temat — od prostych symulacji z kolejką i deque, przez kilka kolejek naraz i BFS w nowych przebraniach, po BFS z deque, ' +
                    'przeszukiwanie stanów i maksimum w kwadracie — a na koniec wielki finał: gra w węża.',
            },
        ],
    },
    {
        temat: 'Stos',
        prefix: 'sto-',
        plik: 'c++_logika/stos.html',
        pliki: ['stos-cwiczenia-1.js', 'stos-cwiczenia-2.js', 'stos-cwiczenia-3.js', 'stos-baza.js'],
        note: 'Lekcja o stosie od podstaw: stack i zasada „ostatni wszedł, pierwszy wychodzi” (push, top, pop, size, empty, odwracanie kolejności, ' +
            'pusty stos i jego pułapki), polecenia, cofanie i historia przeglądarki na dwóch stosach, nawiasy i pary, odwrotna notacja polska ' +
            'i kalkulator z nawiasami, najbliższy większy element (stos monotoniczny), największy prostokąt w histogramie i deszczówka, ' +
            'przeszukiwanie w głąb (DFS) z własnym stosem zamiast rekurencji oraz olimpijskie sztuczki ze stosem.',
        bazaOpisy: {
            latwe: 'Stos w prostych przebraniach: ostatni cieplejszy dzień, skarpetki z suszarki, książki na biurku, wieże Hanoi, kolorowe klocki, licytacja z wycofaniem, ' +
                'porównanie napisów z cofaniem, znaczniki jak w HTML, matrioszki i stos ONP na ekranie.',
            srednie: 'Nawiasy, wyrażenia i stos monotoniczny w nowych zadaniach: wynik nawiasów, odwracanie w nawiasach, najmniej odwróceń, drzewo zapisane nawiasami, ' +
                'najdłuższy poprawny fragment, sortowanie stosem, histogram z szerokościami, kalkulator ze zmiennymi, grupy znajomych i ścieżka w drzewie.',
            trudne: 'Stos w poważnych algorytmach: pary, które się widzą, maksimum z minimów, licznik atomów we wzorze chemicznym, prostokąty z kropek, drzewo kartezjańskie, ' +
                'pełny kalkulator z potęgami i cykl w grafie skierowanym — a na koniec wielki finał: maszyna stosowa.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwszy-stos', spis: 'Pierwszy stos — ostatni wszedł, pierwszy wychodzi',
                nazwa: 'Krok 1 · Pierwszy stos — ostatni wszedł, pierwszy wychodzi',
                kategoria: 'Stos / krok 1: pierwszy stos',
                note: 'stack i zasada LIFO: push, top, pop, size i empty, opróżnianie stosu pętlą, odwrócona kolejność, brak indeksów, kopia stosu i przelewanie do drugiego stosu: ' +
                    'stos talerzy, odwracanie liczb i słów, zdanie od końca, od góry i od dołu, zamiana na system dwójkowy, wieża po każdej zmianie i palindromy.',
            },
            {
                nr: 2, kotwica: 'polecenia', spis: 'Polecenia, cofanie i historia',
                nazwa: 'Krok 2 · Polecenia, cofanie i historia',
                kategoria: 'Stos / krok 2: polecenia i cofanie',
                note: 'Polecenia dla stosu i pusty stos, string jako stos znaków, cofanie ruchów i działań, kilka testów w jednym wejściu, dwa stosy w przeglądarce, ' +
                    'stos par z minimum i przekładanie na drugi stos: polecenia, backspace, robot, kalkulator z cofaniem, wieże, przeglądarka, minimum i magazyn skrzynek.',
            },
            {
                nr: 3, kotwica: 'nawiasy', spis: 'Nawiasy i pary',
                nazwa: 'Krok 3 · Nawiasy i pary — co otwarte, musi być zamknięte',
                kategoria: 'Stos / krok 3: nawiasy',
                note: 'Licznik dla jednego rodzaju nawiasów i stos dla trzech, dwa sposoby na błąd, stos indeksów, głębokość i pary, pierwszy błąd, usuwanie par liter ' +
                    'i najdłuższy poprawny fragment ze strażnikiem: nawiasy okrągłe, trzy rodzaje, głębokość, para nawiasu, pierwszy błąd, pary liter, ile dopisać i najdłuższy fragment.',
            },
            {
                nr: 4, kotwica: 'onp', spis: 'Wyrażenia: ONP i kalkulator',
                nazwa: 'Krok 4 · Wyrażenia — odwrotna notacja polska i kalkulator',
                kategoria: 'Stos / krok 4: ONP i kalkulator',
                note: 'Odwrotna notacja polska (ONP) liczona stosem, kolejność przy odejmowaniu i dzieleniu, wykrywanie błędów, stos napisów, notacja polska od końca, ' +
                    'zamiana zwykłego zapisu na ONP z priorytetami i nawiasami oraz kalkulator: ONP z plusem i minusem, cztery działania, poprawność, nawiasy, prefiks, zamiana i kalkulator.',
            },
            {
                nr: 5, kotwica: 'najblizszy-wiekszy', spis: 'Najbliższy większy — stos monotoniczny',
                nazwa: 'Krok 5 · Najbliższy większy — stos monotoniczny',
                kategoria: 'Stos / krok 5: stos monotoniczny',
                note: 'Najbliższy większy i mniejszy element z prawej i z lewej, stos indeksów, < kontra <= przy równych liczbach, dlaczego to jest O(n) i pomiar z rozwiązaniem naiwnym: ' +
                    'następny większy, cieplejszy dzień, poprzedni mniejszy, rozpiętość kursu, najbliższy wyższy budynek, liczby w kółku, kogo widać w kolejce i skoki.',
            },
            {
                nr: 6, kotwica: 'prostokaty', spis: 'Słupki, prostokąty i deszcz',
                nazwa: 'Krok 6 · Słupki, prostokąty i deszcz — stos monotoniczny w akcji',
                kategoria: 'Stos / krok 6: prostokąty i histogramy',
                note: 'Zasięg słupka w lewo i w prawo, największy prostokąt w histogramie, woda między słupkami, plakaty na budynkach, największy wolny prostokąt na planszy ' +
                    'i liczenie wkładu każdego elementu: szerokość słupka, największy prostokąt, deszczówka, plakatowanie, plac, ile razy maksimum, suma minimów i suma rozpiętości.',
            },
            {
                nr: 7, kotwica: 'dfs', spis: 'Stos zamiast rekurencji — DFS',
                nazwa: 'Krok 7 · Stos zamiast rekurencji — przeszukiwanie w głąb (DFS)',
                kategoria: 'Stos / krok 7: DFS z własnym stosem',
                note: 'Stos wywołań funkcji, zbyt głęboka rekurencja, DFS z własnym stosem na grafie i planszy, ta sama kolejność co w rekurencji, stos jako ścieżka i drzewa bez rekurencji: ' +
                    'kolejność DFS, wyspy, plamy, czy jest droga, głębokość w drzewie, nić Ariadny, podwładni i zamknięte jeziora.',
            },
            {
                nr: 8, kotwica: 'olimpiada', spis: 'Stos w zadaniach olimpijskich',
                nazwa: 'Krok 8 · Stos w zadaniach olimpijskich',
                kategoria: 'Stos / krok 8: sztuczki olimpijskie',
                note: 'Zderzenia, katalogi, zagnieżdżone powtórzenia, zachłanne usuwanie cyfr, tory przetokowe, kolejka z dwóch stosów i minimum w kolejce, znikające kulki: ' +
                    'asteroidy, cd i pwd, rozpakowywanie napisu, usuń k cyfr, tory przetokowe, kolejka z dwóch stosów, kolejka z minimum i kulki.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Stos / baza zadań',
                note: '28 zadań na cały temat — od prostych zadań z jednym stosem, przez nawiasy, wyrażenia i stos monotoniczny w nowych przebraniach, po drzewo kartezjańskie, ' +
                    'pełny kalkulator i cykle w grafach — a na koniec wielki finał: maszyna stosowa.',
            },
        ],
    },
    {
        temat: 'Kopiec',
        prefix: 'kop-',
        plik: 'c++_logika/kopiec.html',
        pliki: ['kopiec-cwiczenia-1.js', 'kopiec-cwiczenia-2.js', 'kopiec-cwiczenia-3.js', 'kopiec-baza.js'],
        note: 'Lekcja o kopcu od podstaw: priority_queue, czyli kolejka, z której zawsze wychodzi element najważniejszy (push, top, pop, size, empty, ' +
            'wyjmowanie od największego i pułapki pustego kopca), kopiec minimum z greater i sztuczka z minusem, co jest w środku (kopiec binarny w tablicy, ' +
            'przesiewanie w górę i w dół, własny kopiec i sortowanie przez kopcowanie), symulacje „weź największy, zmień, odłóż”, kopiec par i struktur, ' +
            'k największych, scalanie list i mediana na dwóch kopcach, zdarzenia w czasie, terminy i leniwe usuwanie oraz algorytm Dijkstry.',
        bazaOpisy: {
            latwe: 'Kopiec w prostych przebraniach: podium na żywo, zamiana znaków, mnożenie najmniejszej, k-ta różna wartość, sortowanie według częstości, ' +
                'rozkład lotów, liczby najbliższe x, różnica sum, magazyn i pizzeria.',
            srednie: 'Dwa kopce, pary i symulacje w nowych zadaniach: liczby z dwójek, trójek i piątek, cegły i drabiny, napis bez sąsiadów, serwery, wydarzenia, ' +
                'kapitał na projekty, procesor z przerwą, najmniejsze sumy par, sale wykładowe i bankomaty.',
            trudne: 'Kopiec w poważnych algorytmach: mediana w oknie, najmniejszy zakres, ścieżka najmniejszego wysiłku, deszcz na wyspie, loty z przesiadkami, ' +
                'sieć światłowodowa i drużyna marzeń — a na koniec wielki finał: planista procesora.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwszy-kopiec', spis: 'Pierwszy kopiec — zawsze największy na wierzchu',
                nazwa: 'Krok 1 · Pierwszy kopiec — zawsze największy na wierzchu',
                kategoria: 'Kopiec / krok 1: pierwszy kopiec',
                note: 'priority_queue i jej polecenia: push, top, pop, size i empty, wyjmowanie od największego, powtórzenia, brak indeksów, kopia kopca i porównanie z kolejką i stosem: ' +
                    'od największej, rekord po każdej liczbie, trzy największe, polecenia, stan po każdym poleceniu, suma k największych, trzy pojemniki i ile razy.',
            },
            {
                nr: 2, kotwica: 'kopiec-minimum', spis: 'Kopiec minimum — najmniejszy na wierzchu',
                nazwa: 'Krok 2 · Kopiec minimum — gdy najważniejszy jest najmniejszy',
                kategoria: 'Kopiec / krok 2: kopiec minimum',
                note: 'Kopiec minimum z greater, sztuczka z minusem i jej pułapki, kopiec napisów i long long, łączenie dwóch najmniejszych: ' +
                    'od najmniejszej, k-ta najmniejsza, słownik, numerki w urzędzie, wolne miejsca, łączenie lin, do progu i zakupy za budżet.',
            },
            {
                nr: 3, kotwica: 'w-srodku', spis: 'Co jest w środku — kopiec binarny',
                nazwa: 'Krok 3 · Co jest w środku — kopiec binarny w tablicy',
                kategoria: 'Kopiec / krok 3: kopiec binarny',
                note: 'Drzewo w tablicy (rodzic i/2, dzieci 2i i 2i + 1), warunek kopca, przesiewanie w górę i w dół, wysokość drzewa i dlaczego to jest szybkie, własny kopiec i sortowanie przez kopcowanie: ' +
                    'rodzina w tablicy, czy to kopiec, poziomy drzewa, przesiewanie w górę, przesiewanie w dół, własny kopiec, kopcowanie i wysokość.',
            },
            {
                nr: 4, kotwica: 'symulacje', spis: 'Weź największy, zmień, odłóż — symulacje',
                nazwa: 'Krok 4 · Weź największy, zmień, odłóż — symulacje',
                kategoria: 'Kopiec / krok 4: symulacje',
                note: 'Schemat top → pop → zmiana → push, kilka testów i czyszczenie kopca, kopiec maksimum i minimum na tych samych danych, pomiar z rozwiązaniem na vectorze: ' +
                    'kamienie, połowienie kupek, prezenty, kilka testów, punkty k razy, gra w kupki, lotnisko i dużo poleceń.',
            },
            {
                nr: 5, kotwica: 'pary-i-struktury', spis: 'Kopiec par i struktur',
                nazwa: 'Krok 5 · Kopiec par i struktur — kto ważniejszy przy remisie',
                kategoria: 'Kopiec / krok 5: pary i struktury',
                note: 'Kopiec par (najpierw first, potem second), remisy i minus w jednym polu, kopiec minimum par, struktura z operatorem < i odwrócony porządek: ' +
                    'SOR, najlepsi uczniowie, zadania z priorytetem, najbliższe punkty, częste słowa, indeksy największych, aukcja i sortowanie par.',
            },
            {
                nr: 6, kotwica: 'k-najwiekszych', spis: 'k największych, scalanie i mediana',
                nazwa: 'Krok 6 · k największych, scalanie list i mediana na dwóch kopcach',
                kategoria: 'Kopiec / krok 6: k największych i mediana',
                note: 'Kopiec ograniczony do k elementów (bramkarz klubu), k-ty największy na bieżąco, scalanie posortowanych list, mediana na dwóch kopcach.',
            },
            {
                nr: 7, kotwica: 'zdarzenia', spis: 'Zdarzenia, terminy i leniwe usuwanie',
                nazwa: 'Krok 7 · Zdarzenia w czasie, terminy i leniwe usuwanie',
                kategoria: 'Kopiec / krok 7: zdarzenia i terminy',
                note: 'Kopiec czasów (kto pierwszy będzie wolny), symulacja zdarzeń, zachłanne wybieranie z terminami, leniwe usuwanie elementów z kopca.',
            },
            {
                nr: 8, kotwica: 'dijkstra', spis: 'Najkrótsze drogi — algorytm Dijkstry',
                nazwa: 'Krok 8 · Najkrótsze drogi z wagami — algorytm Dijkstry',
                kategoria: 'Kopiec / krok 8: algorytm Dijkstry',
                note: 'Graf z wagami na listach sąsiadów, dlaczego BFS nie wystarcza, Dijkstra z kopcem minimum par {odległość, wierzchołek}, pomijanie nieaktualnych wpisów, ' +
                    'odtwarzanie trasy, plansze z kosztami, wiele startów i graf stanów.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Kopiec / baza zadań',
                note: '28 zadań na cały temat — od prostych zadań z jednym kopcem, przez dwa kopce, pary i symulacje w nowych przebraniach, po medianę w oknie, ' +
                    'ścieżki najmniejszego wysiłku i sieć światłowodową — a na koniec wielki finał: planista procesora.',
            },
        ],
    },
    {
        temat: 'Listy',
        prefix: 'li-',
        plik: 'c++_logika/listy.html',
        pliki: ['listy-cwiczenia-1.js', 'listy-cwiczenia-2.js', 'listy-cwiczenia-3.js', 'listy-baza.js'],
        note: 'Lekcja o listach od podstaw: dlaczego erase ze środka vectora jest wolne, łańcuch zamiast rzędu (tablica nast, spacer po łańcuchu, głowa, ' +
            'odwracanie), lista dwukierunkowa na tablicach nast i poprz ze strażnikami i usuwanie w O(1), wstawianie i przestawianie w O(1), ' +
            'std::list z iteratorami (insert, erase, splice, sort, remove), iterator jako kursor w edytorze tekstu i pamięć LRU, lista w kółku i wyliczanki, ' +
            'sąsiedzi po usunięciu (aktualizacja przyrostowa, rundy, kopiec z leniwym usuwaniem) oraz wiele list naraz (kolejki do kas, tory, listy sąsiedztwa na tablicach).',
        bazaOpisy: {
            latwe: 'Listy w prostych przebraniach: podchody z pułapką, sztafeta, paragon ze storno, słoiki na półce, ranking na żywo, kolejka do lekarza, ' +
                'wyliczanka imion, bransoletka, dyżury w kółku i sito Flawiusza.',
            srednie: 'Kursory, kółka i sąsiedzi w nowych zadaniach: półka i stos na biurku, wyścig z pit stopami, edytor ze schowkiem, kolejka z kolegami, ' +
                'rundy w kółku, krzywy płot, największy skok, najbardziej podobny pomiar, sortownia paczek i sortowanie pozycyjne.',
            trudne: 'Listy w poważnych algorytmach: lampki na choince, edytor dla dwojga, kulki w rzędzie, sygnały między wieżami, mediana po każdym usunięciu, ' +
                'lekcja tańca i pamięć LFU — a na koniec wielki finał: notatnik z wieloma wierszami.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'lancuch', spis: 'Łańcuch zamiast rzędu — kto stoi za kim',
                nazwa: 'Krok 1 · Łańcuch zamiast rzędu — kto stoi za kim',
                kategoria: 'Listy / krok 1: łańcuch',
                note: 'Dlaczego erase ze środka vectora jest wolne, elementy z numerami i tablica nast (0 = koniec), spacer po łańcuchu, głowa i ogon, ' +
                    'k-ty element, poprz zbudowane z nast i odwracanie łańcucha: podchody, długość pociągu, paciorki na nitce, który stoi k-ty, ' +
                    'kto stoi przed kim, gdzie jest lokomotywa, za rękę i pociąg w drugą stronę.',
            },
            {
                nr: 2, kotwica: 'usuwanie', spis: 'Usuwanie w O(1) — lista dwukierunkowa',
                nazwa: 'Krok 2 · Usuwanie w O(1) — lista dwukierunkowa ze strażnikami',
                kategoria: 'Listy / krok 2: usuwanie w O(1)',
                note: 'Tablice nast i poprz, usuwanie dwoma przypisaniami, strażnicy 0 i n + 1, nowi sąsiedzi, flaga „już usunięty”, wycinanie kawałka i pomiar vector kontra lista: ' +
                    'wychodzą z szeregu, nowi sąsiedzi, pierwszy i ostatni, ktoś już wyszedł, wyjmowanie kart, wycinanie taśmy, zamknięte przystanki i wielka zbiórka.',
            },
            {
                nr: 3, kotwica: 'wstawianie', spis: 'Wstawianie i przestawianie',
                nazwa: 'Krok 3 · Wstawianie i przestawianie — cztery przypisania w dobrej kolejności',
                kategoria: 'Listy / krok 3: wstawianie i przestawianie',
                note: 'wstawZa i wstawPrzed, kolejność przypisań, nowe numery i strażnik końca, przenoszenie jako usunięcie i wstawienie, zamiana miejscami i odwracanie flagą: ' +
                    'nowi w szeregu, za kim i przed kim, kolejka do kina, przesiadki, na początek albo na koniec, zamiana miejscami, odwracanie i pudełka w rzędzie.',
            },
            {
                nr: 4, kotwica: 'std-list', spis: 'std::list — lista z biblioteki',
                nazwa: 'Krok 4 · std::list — lista z biblioteki i jej iteratory',
                kategoria: 'Listy / krok 4: std::list',
                note: 'list<int> i jej metody, brak l[i], iteratory, insert i erase (i co zwracają), usuwanie w pętli, remove, sort, unique, merge, reverse i splice: ' +
                    'półka z dwóch stron, bez tego wykonawcy, zero przed każdym minusem, od lewej i od prawej, połówki parzystych, dwie listy obecności, ' +
                    'przekładanie kart i lista zakupów.',
            },
            {
                nr: 5, kotwica: 'kursor', spis: 'Iterator jako kursor — edytor tekstu',
                nazwa: 'Krok 5 · Iterator jako kursor — edytor tekstu i pamięć LRU',
                kategoria: 'Listy / krok 5: iterator jako kursor',
                note: 'Edytor na list<char> z kursorem, iteratory, które nie tracą ważności, vector iteratorów do szybkiego usuwania: zapis klawiszy, edytor z Home i End, ' +
                    'gdzie jest kursor, co stoi obok kursora, odtwarzacz w kółko, każdy wie, gdzie stoi, kolejka z rezygnacjami i pamięć podręczna LRU.',
            },
            {
                nr: 6, kotwica: 'kolko', spis: 'Lista w kółku — wyliczanki',
                nazwa: 'Krok 6 · Lista w kółku — wyliczanki w obie strony',
                kategoria: 'Listy / krok 6: lista w kółku',
                note: 'Lista cykliczna na tablicach i na std::list, wyliczanka (Józef Flawiusz), krok (k − 1) % ile i liczenie w obie strony: wyliczanka, kto zostanie ostatni, ' +
                    'ene, due, rike, fake, okrągły stół, wyliczanka z nawrotami, balony z karteczkami, dwaj wychowawcy i kto ma zacząć.',
            },
            {
                nr: 7, kotwica: 'sasiedzi', spis: 'Sąsiedzi po usunięciu',
                nazwa: 'Krok 7 · Sąsiedzi po usunięciu — liczenie na bieżąco',
                kategoria: 'Listy / krok 7: sąsiedzi po usunięciu',
                note: 'Aktualizacja wyniku przy usuwaniu (odejmij stare pary, dodaj nową), lista i multiset, rundy usuwania, kandydaci do sprawdzenia i kopiec z leniwym usuwaniem: ' +
                    'koraliki tego samego koloru, wycinka drzew, suma podejść, najdłuższa przerwa, kto ma mniej od sąsiada, odpada (także dla miliona graczy), ' +
                    'rybki w rurze i sklejanie kamieni.',
            },
            {
                nr: 8, kotwica: 'wiele-list', spis: 'Wiele list naraz',
                nazwa: 'Krok 8 · Wiele list naraz — kolejki, tory i listy sąsiedztwa',
                kategoria: 'Listy / krok 8: wiele list naraz',
                note: 'Tablica list, splice całej listy w O(1), głowa i ogon na tablicach, listy kubełków, listy sąsiedztwa grafu na tablicach i łączenie mniejszej grupy do większej: ' +
                    'kubełki z ocenami, listy sąsiedztwa, kolejki do kas, BFS na tablicach glowa i nast, przepinanie wagonów, szuflady z priorytetami, ' +
                    'wytnij i wklej wagony oraz łączenie drużyn.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Listy / baza zadań',
                note: '28 zadań na cały temat — od podchodów z pułapką, paragonu ze storno i sita Flawiusza, przez edytor ze schowkiem, rundy w kółku i sortownię paczek, ' +
                    'po lampki na choince, medianę po każdym usunięciu, lekcję tańca i pamięć LFU — a na koniec wielki finał: notatnik z wieloma wierszami.',
            },
        ],
    },
    {
        temat: 'Liczby dwójkowe',
        prefix: 'ld-',
        plik: 'c++_logika/liczby-dwojkowe.html',
        pliki: ['liczby-dwojkowe-cwiczenia-1.js', 'liczby-dwojkowe-cwiczenia-2.js', 'liczby-dwojkowe-cwiczenia-3.js', 'liczby-dwojkowe-baza.js'],
        note: 'Lekcja o liczbach dwójkowych od podstaw: dlaczego komputer liczy na dwóch cyfrach, wagi pozycji i potęgi dwójki, zamiana z dziesiętnego ' +
            'na dwójkowy i z powrotem (dzielenie przez 2, w = w · 2 + bit), systemy ósemkowy i szesnastkowy, dodawanie i mnożenie pisemne po dwójkowemu, ' +
            'bity i bajty w pamięci (unsigned, zawijanie, kod U2, skąd się bierze zakres int i przepełnienie), działania na bitach & | ^ ~ << >>, ' +
            'pojedyncze bity (odczyt, zapalanie, gaszenie, przełączanie, x & −x, popcount) oraz maski i podzbiory.',
        bazaOpisy: {
            latwe: 'Bity w prostych przebraniach: zegar dwójkowy, najdłuższa seria jedynek, zera w zapisie, najbliższa potęga dwójki, kalkulator z dwoma przyciskami, ' +
                'wielkie i małe litery, mieszanie kolorów, sortowanie liczb dwójkowych, przełączniki na przedziale i data w jednej liczbie.',
            srednie: 'XOR, kody i maski w nowych zadaniach: XOR od 1 do n, kod Graya z powrotem na liczbę, dwie liczby bez pary, AND przedziału, adres IP i maska sieci, ' +
                'napisy bez sąsiednich jedynek, następna liczba z tyloma samymi jedynkami, lampki i przełączniki, największy XOR pary i gra Nim.',
            trudne: 'Bity w poważnych algorytmach: jedynki od 1 do n, liczby z k jedynkami, największy XOR dla 200 000 liczb, suma XOR-ów wszystkich par, ' +
                'spotkanie w połowie, hetmany na maskach i zbieranie kluczy — a na koniec wielki finał: mały procesor 8-bitowy.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'dwie-cyfry', spis: 'Dwie cyfry wystarczą — wagi i potęgi dwójki',
                nazwa: 'Krok 1 · Dwie cyfry wystarczą — wagi pozycji i potęgi dwójki',
                kategoria: 'Liczby dwójkowe / krok 1: dwie cyfry',
                note: 'System dziesiętny i dwójkowy, bit, wagi pozycji 1, 2, 4, 8…, żarówki, liczenie po dwójkowemu, potęgi dwójki i ile liczb mieści się na k bitach: ' +
                    'potęgi dwójki, wagi żarówek, odczyt żarówek, szachownica, ile żarówek, rozkład na potęgi, licznik dwójkowy i porównywanie.',
            },
            {
                nr: 2, kotwica: 'zamiana', spis: 'Z dziesiętnego na dwójkowy i z powrotem',
                nazwa: 'Krok 2 · Zamiana w obie strony — dzielenie przez 2 i w = w · 2 + bit',
                kategoria: 'Liczby dwójkowe / krok 2: zamiana',
                note: 'Dzielenie przez 2 i reszty od dołu, budowanie liczby od lewej (w = w · 2 + bit), zero, długość zapisu, liczenie jedynek, stała szerokość i bitset: ' +
                    'na dwójkowy, na dziesiętny, długość zapisu, ile jedynek, na k bitach, palindrom, odwrócone bity i najwięcej jedynek.',
            },
            {
                nr: 3, kotwica: 'systemy', spis: 'Inne systemy — ósemkowy i szesnastkowy',
                nazwa: 'Krok 3 · Inne systemy — ósemkowy, szesnastkowy i dowolna podstawa',
                kategoria: 'Liczby dwójkowe / krok 3: systemy liczbowe',
                note: 'Dowolna podstawa k, cyfry A–F, grupowanie bitów po 3 i po 4, hex i oct w cout, literały 0b, 0x i pułapka zera na początku: ' +
                    'na system k, z systemu k, szesnastkowo, kolor HTML, grupowanie bitów, suma cyfr, z systemu do systemu i palindromy w systemach.',
            },
            {
                nr: 4, kotwica: 'dzialania', spis: 'Dodawanie i mnożenie po dwójkowemu',
                nazwa: 'Krok 4 · Działania pisemne — dodawanie, odejmowanie i mnożenie po dwójkowemu',
                kategoria: 'Liczby dwójkowe / krok 4: działania pisemne',
                note: 'Dodawanie w kolumnach z przeniesieniem, długie liczby jako napisy, razy 2 i przez 2, plus jeden, porównywanie, mnożenie egipskie i pisemne: ' +
                    'dodawanie, plus jeden, polecenia, porównywanie, mnożenie egipskie, kroki do zera, odejmowanie i mnożenie pisemne.',
            },
            {
                nr: 5, kotwica: 'limity', spis: 'Bity w pamięci — skąd się biorą limity',
                nazwa: 'Krok 5 · Bity w pamięci — bajty, unsigned, kod U2 i przepełnienie',
                kategoria: 'Liczby dwójkowe / krok 5: limity typów',
                note: 'Bajt i sizeof, typy bez znaku i zawijanie, liczby ujemne w kodzie U2, skąd 2 147 483 647, przepełnienie, size() − 1 i znaki jako liczby: ' +
                    'zakresy, który typ, licznik kilometrów, kod U2 w obie strony, symulator przepełnienia, napis w bitach i tajna wiadomość.',
            },
            {
                nr: 6, kotwica: 'operatory', spis: 'Działania na bitach: & | ^ ~ << >>',
                nazwa: 'Krok 6 · Działania na bitach — & | ^ ~ << >>',
                kategoria: 'Liczby dwójkowe / krok 6: operatory bitowe',
                note: 'AND, OR, XOR i NOT na każdej parze bitów, przesunięcia jako mnożenie i dzielenie przez potęgi dwójki, nawiasy, ^ to nie potęga, sztuczki z XOR: ' +
                    'AND OR XOR, przesunięcia, potęga dwójki, samotna liczba, szyfr XOR, odległość Hamminga, daszek i przesunięcia liczb ujemnych.',
            },
            {
                nr: 7, kotwica: 'pojedyncze-bity', spis: 'Pojedyncze bity — odczyt, zapalanie, gaszenie',
                nazwa: 'Krok 7 · Pojedyncze bity — odczyt, zapalanie, gaszenie i przełączanie',
                kategoria: 'Liczby dwójkowe / krok 7: pojedyncze bity',
                note: 'Bit numer k, 1 << k i 1LL << k, zapalanie, gaszenie i przełączanie, x & −x i x & (x − 1), popcount i inne wbudowane funkcje, maski jako zestawy flag: ' +
                    'który bit, polecenia, wspólne dni, najniższy i najwyższy bit, sortowanie po jedynkach, zamiana bitów i wspólne zainteresowania.',
            },
            {
                nr: 8, kotwica: 'podzbiory', spis: 'Maski i podzbiory',
                nazwa: 'Krok 8 · Maski i podzbiory — każda liczba to wybór',
                kategoria: 'Liczby dwójkowe / krok 8: maski i podzbiory',
                note: 'Maska jako podzbiór, wszystkie podzbiory pętlą do 1 << n, sumy podzbiorów, działania na zbiorach, kod Graya i ile to kosztuje: ' +
                    'wszystkie podzbiory, podzbiory o sumie, zbiory jako maski, kod Graya, k-elementowe, plecak, podział na dwie grupy i drużyna.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Liczby dwójkowe / baza zadań',
                note: '28 zadań na cały temat — od zegara dwójkowego i kolorów, przez kody Graya, adresy IP i grę Nim, po spotkanie w połowie, ' +
                    'hetmany na maskach i zbieranie kluczy — a na koniec wielki finał: mały procesor 8-bitowy.',
            },
        ],
    },
    {
        temat: 'Bitset',
        prefix: 'bs-',
        plik: 'c++_logika/bitset.html',
        pliki: ['bitset-cwiczenia-1.js', 'bitset-cwiczenia-2.js', 'bitset-cwiczenia-3.js', 'bitset-baza.js'],
        note: 'Lekcja o bitsecie od podstaw: rząd tysięcy przełączników w jednej zmiennej (bitset<N>, numeracja od prawej, stały rozmiar, duże bitsety poza main), ' +
            'wbudowane polecenia set, reset, flip, count, any, none, all i test, bitset z liczby i z napisu (to_string, to_ulong), działania na dwóch bitsetach ' +
            '& | ^ ~ jako działania na zbiorach, przesunięcia << i >> całego ciągu, sito Eratostenesa, sumy podzbiorów przez przesunięcie ' +
            'oraz bitset jako przyspieszacz w zadaniach olimpijskich (tablice bitsetów, grafy, _Find_first i _Find_next).',
        bazaOpisy: {
            latwe: 'Bitset w prostych przebraniach: skarpetki bez pary, wspólne litery, sudoku, bingo, kalendarz urlopów, album z naklejkami, wieże na szachownicy, ' +
                'liczby bez kwadratów, pierwsze palindromy i kod kreskowy.',
            srednie: 'Zbiory, sita i przesunięcia w nowych zadaniach: ankieta, alergie w stołówce, słowa z tymi samymi literami, linijka, najwięcej wspólnych znajomych, ' +
                'wybór kursów, odcinki i plakaty bez pętli po polach, hipoteza Goldbacha i sito na przedziale.',
            trudne: 'Bitset w poważnych algorytmach: dokładnie k monet, monety w ograniczonej liczbie, krzyżówka ze słownikiem, wyszukiwanie wzorca z dżokerami, ' +
                'automat komórkowy, skoczek na wielkiej szachownicy i drogi jednokierunkowe — a na koniec wielki finał: wyszukiwarka dokumentów.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwszy-bitset', spis: 'Pierwszy bitset — rząd przełączników',
                nazwa: 'Krok 1 · Pierwszy bitset — rząd przełączników',
                kategoria: 'Bitset / krok 1: pierwszy bitset',
                note: 'Po co bitset, bitset<N> b, numery bitów od prawej, b[i] = 1 i odczyt b[i], wypisywanie całego ciągu, rozmiar jako stała i duże bitsety poza main: ' +
                    'zapalanie pozycji, dwa kierunki, różne liczby rosnąco, brakujące numery, czy już było, pierwsza powtórka, kolekcjoner i skreślanie wielokrotności.',
            },
            {
                nr: 2, kotwica: 'metody', spis: 'Wbudowane polecenia: set, reset, flip, count',
                nazwa: 'Krok 2 · Wbudowane polecenia — set, reset, flip, count, any, none, all',
                kategoria: 'Bitset / krok 2: polecenia',
                note: 'set, reset i flip dla jednego bitu i dla wszystkich, count, any, none, all, test i numer poza zakresem, pułapka all() przy n mniejszym od N: ' +
                    'lampki, sto lampek, parking, wszyscy obecni, przełączniki co k, wszystkie cyfry, pangram i szatnia.',
            },
            {
                nr: 3, kotwica: 'liczby-i-napisy', spis: 'Bitset z liczby i z napisu',
                nazwa: 'Krok 3 · Bitset z liczby i z napisu — to_string i to_ulong',
                kategoria: 'Bitset / krok 3: liczby i napisy',
                note: 'bitset z liczby (obcinanie, liczby ujemne), z napisu (ostatni znak to bit 0, za długi napis, złe znaki), cin >> b, to_string, to_ulong i to_ullong: ' +
                    'na 32 bitach, bez zer z przodu, z dwójkowego, jedynki i zera, negacja na k bitach, kod U2, lustro bitów i dodawanie dwójkowe.',
            },
            {
                nr: 4, kotwica: 'dwa-bitsety', spis: 'Dwa bitsety naraz: & | ^ ~',
                nazwa: 'Krok 4 · Działania na dwóch bitsetach — & | ^ ~ i zbiory',
                kategoria: 'Bitset / krok 4: dwa bitsety',
                note: 'AND, OR, XOR i NOT na całych bitsetach, część wspólna, suma, różnica, podzbiór i zbiory rozłączne, &= |= ^= na wielu zbiorach, maska dla ~: ' +
                    'wspólne elementy, suma i różnica, odległość Hamminga, czy podzbiór, obecność, nieparzyście wiele razy, najpodobniejsza para i pary uzupełniające.',
            },
            {
                nr: 5, kotwica: 'przesuniecia', spis: 'Przesunięcia całego bitsetu',
                nazwa: 'Krok 5 · Przesunięcia << i >> — cały ciąg naraz',
                kategoria: 'Bitset / krok 5: przesunięcia',
                note: 'b << k i b >> k, bity, które wypadają, przesunięcie o więcej niż N, sąsiedzi i odstępy, rozlewanie się, maska n jedynek i obrót: ' +
                    'przesuwanie, sąsiedzi, odstęp k, plotka, obrót, reguła 90, skoki żaby i sumy par.',
            },
            {
                nr: 6, kotwica: 'sito', spis: 'Sito Eratostenesa',
                nazwa: 'Krok 6 · Sito Eratostenesa — wszystkie liczby pierwsze naraz',
                kategoria: 'Bitset / krok 6: sito Eratostenesa',
                note: 'Skreślanie wielokrotności, pętla do pierwiastka i start od i · i, pamięć i czas bitsetu i tablicy bool, sito raz i wiele pytań, sumy prefiksowe: ' +
                    'czy pierwsza, pierwsze do n, ile pierwszych do 10⁸, pierwsze w przedziale, bliźniacze, Goldbach, najbliższa pierwsza i k-ta pierwsza.',
            },
            {
                nr: 7, kotwica: 'sumy', spis: 'Sumy podzbiorów przez przesunięcie',
                nazwa: 'Krok 7 · Jakie sumy da się ułożyć — przesunięcie zamiast pętli',
                kategoria: 'Bitset / krok 7: sumy podzbiorów',
                note: 'Zbiór osiągalnych sum, S |= S << x, dlaczego każdy element liczy się raz, porównanie z tablicą bool, podział na pół, kostki i ważenie na dwóch szalkach: ' +
                    'wszystkie sumy, czy zapłacę, ile sum, podział na pół, najbliżej celu, kostki, waga szalkowa i niezbędne monety.',
            },
            {
                nr: 8, kotwica: 'przyspieszacz', spis: 'Bitset jako przyspieszacz',
                nazwa: 'Krok 8 · Bitset jako przyspieszacz — 64 bity w jednym kroku',
                kategoria: 'Bitset / krok 8: przyspieszanie',
                note: 'Słowa po 64 bity, tablice bitsetów, wspólni znajomi i trójkąty w grafie, osiągalność, prostokąty w kratce, _Find_first i _Find_next, vector<bool>: ' +
                    'wspólni znajomi, trójkąty, zasięg, prostokąty, kolejny wolny, podobni ankietowani, zbiory rozłączne i dwa kroki.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Bitset / baza zadań',
                note: '28 zadań na cały temat — od skarpetek, sudoku i bingo, przez ankiety, linijki i sito na przedziale, po krzyżówkę, automat komórkowy ' +
                    'i skoczka na wielkiej szachownicy — a na koniec wielki finał: wyszukiwarka dokumentów.',
            },
        ],
    },
    {
        temat: 'Stringstream',
        prefix: 'ss-',
        plik: 'c++_logika/stringstream.html',
        pliki: ['stringstream-cwiczenia-1.js', 'stringstream-cwiczenia-2.js', 'stringstream-cwiczenia-3.js', 'stringstream-baza.js'],
        note: 'Lekcja o stringstream od podstaw: napis zamieniony w strumień, z którego czyta się tak samo jak z cin (ss >> x, while (ss >> slowo)), ' +
            'wiersz po wierszu z getline i nowym strumieniem, własne separatory (getline(ss, pole, \',\'), puste pola, zjadanie znaków), ' +
            'stan strumienia i sprawdzanie, czy napis jest liczbą, zamiana liczb na napisy i z powrotem (to_string, stoi, stod, hex), ' +
            'budowanie napisów przez << i str(), polecenia w wierszach oraz parsowanie formatów z prawdziwego świata.',
        bazaOpisy: {
            latwe: 'Strumień w prostych przebraniach: temperatury tygodnia, głosowanie w klasie, wyniki meczu siatkówki, czasy okrążeń, pole wielokąta, ' +
                'faktura, kolory w zapisie szesnastkowym, zegar 12- i 24-godzinny, numery telefonów i zamówienia pizzy.',
            srednie: 'Formaty z prawdziwego życia: numery wersji, zawijanie tekstu, skrócone liczby 1.5k, daty w różnych zapisach, adresy URL, podsieci IP, ' +
                'sortowanie naturalne, formularz do sprawdzenia, CSV zamieniany na JSON i dzielenie rachunku między znajomych.',
            trudne: 'Prawdziwe parsery: równanie liniowe, liczby zapisane słowami, tabela przestawna, makra rozwijane rekurencyjnie, pochodna wielomianu, ' +
                'masa cząsteczkowa ze wzoru z nawiasami i przeliczanie jednostek — a na koniec wielki finał: zapytania do tabeli w stylu SQL.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'pierwszy-strumien', spis: 'Pierwszy stringstream',
                nazwa: 'Krok 1 · Pierwszy stringstream — napis, który czyta się jak cin',
                kategoria: 'Stringstream / krok 1: pierwszy strumień',
                note: 'Strumień z napisu (stringstream ss(s)), ss >> x jak cin >> x, typ zmiennej decyduje, while (ss >> slowo), spacje nie mają znaczenia, ' +
                    'strumień to kopia napisu, getline i strumień: suma z wiersza, wizytówka, ile słów, słowa w kolumnie, najdłuższe słowo, większe od k, ' +
                    'dwie drużyny i średnia z wiersza.',
            },
            {
                nr: 2, kotwica: 'wiersze', spis: 'Wiersz po wierszu',
                nazwa: 'Krok 2 · Wiersz po wierszu — getline i nowy strumień',
                kategoria: 'Stringstream / krok 2: wiersz po wierszu',
                note: 'Dlaczego cin >> nie widzi końca wiersza, while (getline(cin, linia)) i nowy strumień dla każdego wiersza, puste wiersze, cin >> n i getline, ' +
                    'liczniki zerowane w każdym wierszu, wiersze różnej długości: najmniejsza w wierszach, ile liczb w każdym wierszu, wiersz z największą sumą, ' +
                    'oceny uczniów, rosnące wiersze, sumy kolumn, transpozycja i słowa obecne w każdym wierszu.',
            },
            {
                nr: 3, kotwica: 'separatory', spis: 'Separatory: przecinki i dwukropki',
                nazwa: 'Krok 3 · Własny separator — getline(ss, pole, \',\') i zjadanie znaków',
                kategoria: 'Stringstream / krok 3: separatory',
                note: 'getline(ss, pole, \',\'), puste pola i separator na końcu, spacje w polach, zjadanie separatorów zmienną char (12:30, 15.03.2024), ' +
                    'dwa poziomy separatorów, nagłówek CSV: pola w nawiasach, suma po przecinkach, zegar cyfrowy, data na odwrót, brakujące odpowiedzi, ' +
                    'ścieżka do pliku, kolumna z nagłówkiem i dwa poziomy separatorów.',
            },
            {
                nr: 4, kotwica: 'stan-strumienia', spis: 'Stan strumienia: czy się udało?',
                nazwa: 'Krok 4 · Gdy czytanie się nie udaje — stan strumienia i sprawdzanie danych',
                kategoria: 'Stringstream / krok 4: stan strumienia',
                note: 'if (ss >> x), fail i eof, x = 0 po nieudanym wczytaniu, 12abc i 3.7 wczytane do int, przepełnienie, czy słowo jest liczbą (t >> x && !(t >> c)), ' +
                    'clear i str przy ponownym użyciu, pułapka while (!ss.eof()): tylko prawdziwe liczby, liczba z jednostką, pierwszy błąd, dokładnie trzy liczby, ' +
                    'czy zmieści się w int, rodzaj liczby, pomiary z brakami i kontrola danych.',
            },
            {
                nr: 5, kotwica: 'zamiana', spis: 'Liczba ↔ napis',
                nazwa: 'Krok 5 · Liczby na napisy i z powrotem — to_string, stoi i strumień',
                kategoria: 'Stringstream / krok 5: zamiana',
                note: 'to_string, stoi, stoll i stod, liczba przez strumień w obie strony, to_string(3.5) kontra ss << 3.5, fixed i setprecision w napisie, ' +
                    'zera z przodu, stoi, które zatrzymuje program, hex w strumieniu: cyfry wielkiej liczby, liczba wspak, palindromy liczbowe, sklejanie liczb, ' +
                    'kody z zerami, numery domów z literą, cena z VAT i największa sklejka.',
            },
            {
                nr: 6, kotwica: 'budowanie', spis: 'Budowanie napisu',
                nazwa: 'Krok 6 · Budowanie napisu — << do strumienia i str()',
                kategoria: 'Stringstream / krok 6: budowanie napisu',
                note: 'out << … i out.str(), długość gotowego napisu, ostringstream i istringstream, łączenie z separatorami bez nadmiarowego przecinka, ' +
                    'setw i setfill w napisie, czyszczenie przez str(""): wynik w ramce, lista po polsku, czas po ludzku, do prawej krawędzi, zakresy liczb, ' +
                    'paragon z kropkami, kompresja serii i szyfr numerów liter.',
            },
            {
                nr: 7, kotwica: 'polecenia', spis: 'Polecenia w wierszach',
                nazwa: 'Krok 7 · Wiersz jako polecenie — słowo, argumenty i reszta wiersza',
                kategoria: 'Stringstream / krok 7: polecenia',
                note: 'Pierwsze słowo mówi, co dalej, zmienna liczba argumentów, reszta wiersza przez ws i getline, argumenty opcjonalne, ' +
                    'sprawdzanie liczby i typu argumentów, mapy jako pamięć: kalkulator poleceń, polecenia na tekście, kasa sklepowa, lista zadań, ' +
                    'dziennik ocen, figury z błędami, terminarz i opcje programu.',
            },
            {
                nr: 8, kotwica: 'parsowanie', spis: 'Parsowanie formatów',
                nazwa: 'Krok 8 · Parsowanie — formaty z prawdziwego świata',
                kategoria: 'Stringstream / krok 8: parsowanie',
                note: 'Liczba i litera jednostki w pętli, ułamki, szablony z polami, adresy, punkty w różnych zapisach, zdania i interpunkcja, ' +
                    'wywołania funkcji z zagnieżdżeniem, wielomian zapisany tekstem: czasy mieszane, ułamki, szablon, adres pocztowy, ' +
                    'punkty w różnych formatach, zdania i słowa, wywołania funkcji i wielomian w punkcie.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Stringstream / baza zadań',
                note: '28 zadań na cały temat — od temperatur tygodnia, głosowania i wyników siatkówki, przez numery wersji, adresy URL, podsieci i CSV zamieniany na JSON, ' +
                    'po równania, liczby zapisane słowami, makra, pochodne i masy cząsteczkowe — a na koniec wielki finał: zapytania do tabeli w stylu SQL.',
            },
        ],
    },
    // ================================================================ Algorytmy na finalistę OIJ (roadmapa w net.html)
    // Tematy z roadmapy: pole dzial daje im własny dział w sprawdzarce, a strony leżą w algorytmy/.
    {
        temat: 'Sumy prefiksowe',
        prefix: 'sp-',
        dzial: 'Algorytmy na finalistę OIJ',
        plik: 'algorytmy/sumy-prefiksowe.html',
        pliki: ['sumy-prefiksowe-cwiczenia-1.js', 'sumy-prefiksowe-cwiczenia-2.js', 'sumy-prefiksowe-cwiczenia-3.js', 'sumy-prefiksowe-baza.js'],
        note: 'Pierwszy temat roadmapy na finalistę OIJ. Czym jest suma prefiksowa, jak zbudować tablicę P, suma od l do r jednym odejmowaniem, ' +
            'pułapki, zliczanie, fragmenty i podziały, równe prefiksy i reszty z dzielenia — 40 ćwiczeń po kolei i baza 26 zadań na koniec.',
        bazaOpisy: {
            latwe: 'Jeden pomysł na zadanie — sprawdź, czy tablica P i wzór P[r] − P[l − 1] siedzą już w palcach.',
            srednie: 'Prefiksy razem z czymś jeszcze: oknem, sortowaniem, wyszukiwaniem binarnym, XOR-em albo zliczaniem.',
            trudne: 'Zadania w stylu olimpiady: trzeba samemu zobaczyć, że w środku siedzą sumy prefiksowe. Na końcu wielki finał.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'prefiks', spis: 'Co to jest prefiks?',
                nazwa: 'Krok 1 · Prefiks — suma od początku',
                kategoria: 'Sumy prefiksowe / krok 1: prefiks',
                note: 'Prefiks, suma pierwszych k liczb, suma na bieżąco w jednej zmiennej: skarbonka po każdym dniu, pierwsze k liczb, dzień uzbierania kwoty, goście na przyjęciu i pytania o początek.',
            },
            {
                nr: 2, kotwica: 'budowa', spis: 'Budujemy tablicę P',
                nazwa: 'Krok 2 · Tablica P — zapamiętaj wszystkie sumy',
                kategoria: 'Sumy prefiksowe / krok 2: tablica P',
                note: 'P[0] = 0, P[i] = P[i − 1] + a[i], rozmiar n + 1, long long, odtwarzanie liczb z tablicy P: tablica sum, odtworzenie ciągu, ile zostało, pasek postępu i suma sum.',
            },
            {
                nr: 3, kotwica: 'przedzial', spis: 'Suma od l do r',
                nazwa: 'Krok 3 · Suma od l do r jednym odejmowaniem',
                kategoria: 'Sumy prefiksowe / krok 3: suma od l do r',
                note: 'Wzór P[r] − P[l − 1] i skąd się bierze: suma przedziału, przystanki, suma bez kawałka, okolica elementu i dwa kawałki naraz.',
            },
            {
                nr: 4, kotwica: 'pulapki', spis: 'Pułapki i szybkość',
                nazwa: 'Krok 4 · Pułapki — minus jeden, long long i czas',
                kategoria: 'Sumy prefiksowe / krok 4: pułapki',
                note: 'Numeracja od 0 i od 1, przepełnienie int, O(n + q) zamiast O(n · q): przedziały od zera, średnia, czy starczy, licznik prądu dla dwóch milionów liczb i kurier.',
            },
            {
                nr: 5, kotwica: 'zliczanie', spis: 'Zliczanie prefiksami',
                nazwa: 'Krok 5 · Zliczanie — ile jest takich od l do r?',
                kategoria: 'Sumy prefiksowe / krok 5: zliczanie',
                note: 'Zera i jedynki zamiast liczb, kilka tablic naraz, tablica dla każdej litery: dni z deszczem, samogłoski, trzy kolory, zmiany pogody i anagramy.',
            },
            {
                nr: 6, kotwica: 'fragmenty', spis: 'Fragmenty i podziały',
                nazwa: 'Krok 6 · Fragmenty stałej długości i podział na dwie części',
                kategoria: 'Sumy prefiksowe / krok 6: fragmenty i podziały',
                note: 'Okno długości k, lewa część P[i] i prawa P[n] − P[i], rekord i pierwsze miejsce rekordu: suche dni, przecięcie ciągu, równowaga, karty z brzegów i okna większe od S.',
            },
            {
                nr: 7, kotwica: 'rowne', spis: 'Równe prefiksy',
                nazwa: 'Krok 7 · Równe prefiksy — suma zero i suma k',
                kategoria: 'Sumy prefiksowe / krok 7: równe prefiksy',
                note: 'P[r] = P[l − 1] znaczy suma 0, set i map z sumami, +1 i −1 zamiast liter: powrót pod dom, fragment o sumie zero, ile fragmentów ma sumę k, orły i reszki oraz najkrótszy fragment.',
            },
            {
                nr: 8, kotwica: 'reszty', spis: 'Reszty z dzielenia',
                nazwa: 'Krok 8 · Reszty — sumy podzielne przez k',
                kategoria: 'Sumy prefiksowe / krok 8: reszty',
                note: 'Równe reszty sum prefiksowych, tablica zliczeń reszt, reszta z liczby ujemnej: pełne pudełka, fragmenty podzielne przez k, najdłuższy podzielny, liczby ujemne i zadana reszta.',
            },
            {
                nr: 9, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Sumy prefiksowe / baza zadań',
                note: '26 zadań na cały temat — od kroków w tygodniach, playlisty i parkingu, przez mur, porządek na regale, XOR, zera na końcu iloczynu i studnię, po trzy równe części, naszyjnik, medianę i wielki finał z pociągiem.',
            },
        ],
    },
    {
        temat: 'Tablice różnicowe',
        prefix: 'rz-',
        dzial: 'Algorytmy na finalistę OIJ',
        plik: 'algorytmy/tablice-roznicowe.html',
        pliki: ['tablice-roznicowe-cwiczenia-1.js', 'tablice-roznicowe-cwiczenia-2.js', 'tablice-roznicowe-cwiczenia-3.js', 'tablice-roznicowe-baza.js'],
        note: 'Drugi temat roadmapy na finalistę OIJ. Czym jest różnica sąsiadów, jak dodać liczbę całemu kawałkowi dwoma zapisami, odtwarzanie tablicy, ' +
            'pułapki, ile naraz, zmiany i pytania, mapa zdarzeń, najmniej ruchów i schodki — 45 ćwiczeń po kolei i baza 30 zadań na koniec.',
        bazaOpisy: {
            latwe: 'Jeden pomysł na zadanie — sprawdź, czy D[l] += v i D[r + 1] −= v siedzą już w palcach.',
            srednie: 'Różnice razem z czymś jeszcze: sortowaniem, XOR-em, mapą, dobą w kółko, prefiksami albo wyborem najtańszej opcji.',
            trudne: 'Zadania w stylu olimpiady: trzeba samemu zobaczyć, że w środku siedzi tablica różnic. Na końcu wielki finał.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'roznice', spis: 'Co to jest różnica?',
                nazwa: 'Krok 1 · Różnice — o ile się zmieniło?',
                kategoria: 'Tablice różnicowe / krok 1: różnice',
                note: 'D[i] = a[i] − a[i − 1], D[1] = a[1], znak różnicy i powrót do liczb sumą prefiksową: o ile się zmieniło, w górę i w dół, największy skok, odtwarzanie z notatek i zgubiona zmiana.',
            },
            {
                nr: 2, kotwica: 'dwa-zapisy', spis: 'Dwa zapisy zamiast pętli',
                nazwa: 'Krok 2 · Dwa zapisy — dodaj v na całym kawałku',
                kategoria: 'Tablice różnicowe / krok 2: dwa zapisy',
                note: 'D[l] += v i D[r + 1] −= v, kawałek do samego końca, odczytywanie operacji z różnic, dwa nakładające się kawałki i odejmowanie: płaskowyż, podwyżka, dwa dywany, śnieg i odwilż.',
            },
            {
                nr: 3, kotwica: 'duzo', spis: 'Dużo operacji naraz',
                nazwa: 'Krok 3 · Dużo operacji — cały program',
                kategoria: 'Tablice różnicowe / krok 3: dużo operacji',
                note: 'Najpierw wszystkie zapisy, potem jedno odtwarzanie, tablica początkowa, kolejność bez znaczenia: podlewanie grządek, cennik, najgłośniejsze miejsce, mróz i słońce, sprawdzanie słoika.',
            },
            {
                nr: 4, kotwica: 'pulapki', spis: 'Pułapki i szybkość',
                nazwa: 'Krok 4 · Pułapki — r + 1, long long i czas',
                kategoria: 'Tablice różnicowe / krok 4: pułapki',
                note: 'Rozmiar n + 2, numeracja od 0, przycinanie do planszy, koniec, który się nie liczy, przepełnienie int, O(n + q): klawisze od zera, wielkie premie, fajerwerki, noclegi i milion operacji.',
            },
            {
                nr: 5, kotwica: 'ile-naraz', spis: 'Ile naraz?',
                nazwa: 'Krok 5 · Ile naraz? Plus jeden na wejściu, minus jeden po wyjściu',
                kategoria: 'Tablice różnicowe / krok 5: ile naraz',
                note: 'Zliczanie przedziałów nad każdym punktem, zero, dokładnie jeden, co najmniej k, przesunięcie ujemnych numerów: ratownicy, najdłuższa przerwa, samotna warta, idealna temperatura i dobra kawa.',
            },
            {
                nr: 6, kotwica: 'potem-pytania', spis: 'Najpierw zmiany, potem pytania',
                nazwa: 'Krok 6 · Najpierw zmiany, potem pytania',
                kategoria: 'Tablice różnicowe / krok 6: zmiany i pytania',
                note: 'Trzy tablice D → a → P, przedział przez koniec okręgu, operacje na operacjach: suma po zmianach, magazyn, okrągły stół, najlepszy tydzień i rozkazy.',
            },
            {
                nr: 7, kotwica: 'mapa', spis: 'Ogromna oś i mapa',
                nazwa: 'Krok 7 · Ogromna oś — mapa zamiast tablicy',
                kategoria: 'Tablice różnicowe / krok 7: mapa zdarzeń',
                note: 'map&lt;long long, int&gt; z samymi zmianami, długości między zdarzeniami, pytania o punkty: samoloty, odśnieżona droga, cień na plaży, poziomy w punktach i przerwa w nadawaniu.',
            },
            {
                nr: 8, kotwica: 'najmniej-ruchow', spis: 'Najmniej ruchów',
                nazwa: 'Krok 8 · Przełączniki i najmniejsza liczba ruchów',
                kategoria: 'Tablice różnicowe / krok 8: najmniej ruchów',
                note: 'Parzystość odwróceń, suma dodatnich różnic, łączenie plusów z minusami: długi korytarz, mur z klocków, gaszenie świateł, wyrównywanie do zera i wszyscy równi.',
            },
            {
                nr: 9, kotwica: 'schodki', spis: 'Schodki',
                nazwa: 'Krok 9 · Schodki — różnice różnic',
                kategoria: 'Tablice różnicowe / krok 9: schodki',
                note: 'Dodawanie 1, 2, 3, … na kawałku, druga tablica różnic E → D → a, schodki malejące i z krokiem d: jeden schodek, dużo schodów, cichnące echo, rosnące stawki, schody i pytania.',
            },
            {
                nr: 10, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Tablice różnicowe / baza zadań',
                note: '30 zadań na cały temat — od autobusu, windy i podium, przez sklepy nocne, termostat, XOR, podróż koleją i zwalnianie strażnika, po wulkany, rozkazy w rozkazach, wyspy z zamkniętym mostem i wielki finał ze świetlnym pierścieniem.',
            },
        ],
    },
    {
        temat: 'Minima i maksima prefiksowe',
        prefix: 'pm-',
        dzial: 'Algorytmy na finalistę OIJ',
        plik: 'algorytmy/minima-maksima-prefiksowe.html',
        pliki: ['minima-prefiksowe-cwiczenia-1.js', 'minima-prefiksowe-cwiczenia-2.js', 'minima-prefiksowe-cwiczenia-3.js', 'minima-prefiksowe-baza.js'],
        note: 'Trzeci temat roadmapy na finalistę OIJ. Rekord do tej pory i rekord od końca, wartość startowa, dwie strony naraz, najlepsza para, rozbijanie wzoru, ' +
            'minimum na sumach prefiksowych i najlepszy wynik na prefiksie — 45 ćwiczeń po kolei i baza 30 zadań na koniec.',
        bazaOpisy: {
            latwe: 'Jeden pomysł na zadanie — rekord z lewej, rekord z prawej albo oba naraz.',
            srednie: 'Rekordy razem z czymś jeszcze: sumami prefiksowymi, sortowaniem, osią dni, modulo albo mnożeniem możliwości.',
            trudne: 'Zadania w stylu olimpiady: trzeba samemu zobaczyć, z czego policzyć minimum albo maksimum. Na końcu wielki finał.',
        },
        kroki: [
            {
                nr: 1, kotwica: 'rekord', spis: 'Rekord do tej pory',
                nazwa: 'Krok 1 · Rekord do tej pory — maksimum prefiksowe',
                kategoria: 'Minima i maksima prefiksowe / krok 1: rekord',
                note: 'pm[i] = max(pm[i − 1], a[i]) krok po kroku, tablica rekordów, pytania o początek ciągu, które rekordy są nowe: kreska na palu, rekord po k dniach, pojedynek i niepobity wynik.',
            },
            {
                nr: 2, kotwica: 'minimum', spis: 'Minimum i wartość startowa',
                nazwa: 'Krok 2 · Minimum, wartość startowa i miejsce rekordu',
                kategoria: 'Minima i maksima prefiksowe / krok 2: minimum i wartość startowa',
                note: 'Od czego zacząć maksimum i minimum, numer rekordzisty, pm[i − 1] zamiast pm[i], dlaczego nie wolno odejmować: rekord zimna, rozpiętość, kto prowadził, premia i najmłodszy z przodu.',
            },
            {
                nr: 3, kotwica: 'sufiksy', spis: 'Rekord od końca',
                nazwa: 'Krok 3 · Rekord od końca — sufiksy',
                kategoria: 'Minima i maksima prefiksowe / krok 3: sufiksy',
                note: 'sm[i] = max(sm[i + 1], a[i]), pętla od n do 1, pole n + 1, „od dnia i do końca”: przed tobą, najtaniej od dnia, widok na morze, ostatni rekordziści i cierpliwi klienci.',
            },
            {
                nr: 4, kotwica: 'dwie-strony', spis: 'Dwie strony naraz',
                nazwa: 'Krok 4 · Dwie strony naraz — z lewej i z prawej',
                kategoria: 'Minima i maksima prefiksowe / krok 4: dwie strony naraz',
                note: 'max(pm[i − 1], sm[i + 1]), najlepsze cięcie, własne miejsce w szeregu, woda między murami: pomiar do kosza, granica wzrostu, na swoim miejscu, wybitna góra i głęboka kałuża.',
            },
            {
                nr: 5, kotwica: 'para', spis: 'Najlepsza para',
                nazwa: 'Krok 5 · Najlepsza para — najpierw i, potem j',
                kategoria: 'Minima i maksima prefiksowe / krok 5: najlepsza para',
                note: 'Najtańszy zakup przed sprzedażą, największy zjazd, przerwa co najmniej k, najpierw pytaj, potem dopisz: zysk każdego dnia, zakupy na zapas, dojrzewający ser i dwa starty.',
            },
            {
                nr: 6, kotwica: 'rozbij-wzor', spis: 'Rozbij wzór',
                nazwa: 'Krok 6 · Rozbij wzór — osobno i, osobno j',
                kategoria: 'Minima i maksima prefiksowe / krok 6: rozbij wzór',
                note: 'a[i] + i oraz a[j] − j, wartość bezwzględna na dwa sposoby, trójki z ustalonym środkiem: zupa i deser, punkty widokowe, magazyn za opłatą, najbardziej różne dni i trzy atrakcje.',
            },
            {
                nr: 7, kotwica: 'sumy', spis: 'Minimum na sumach',
                nazwa: 'Krok 7 · Minimum na sumach prefiksowych',
                kategoria: 'Minima i maksima prefiksowe / krok 7: minimum na sumach',
                note: 'Fragment o największej i najmniejszej sumie jako P[r] − min P[l − 1], razem z miejscem, długość co najmniej k, odwracanie znaku: najlepszy okres, czarna seria, urlop, zaklęcie i wyłącznik.',
            },
            {
                nr: 8, kotwica: 'najlepszy-wynik', spis: 'Najlepszy wynik na prefiksie',
                nazwa: 'Krok 8 · Najlepszy wynik na prefiksie — dwa fragmenty',
                kategoria: 'Minima i maksima prefiksowe / krok 8: najlepszy wynik na prefiksie',
                note: 'Rekord z wyników: L[i] i R[i + 1], dwa rozłączne fragmenty, okna różnej długości, skreślanie jednej liczby: zysk do dnia i, dwa okresy, dwie ekipy, skasuj dzień i największy kontrast.',
            },
            {
                nr: 9, kotwica: 'nie-tylko-rzad', spis: 'Nie tylko liczby w rzędzie',
                nazwa: 'Krok 9 · Nie tylko liczby w rzędzie — ceny, NWD, przedziały, plansza',
                kategoria: 'Minima i maksima prefiksowe / krok 9: nie tylko liczby w rzędzie',
                note: 'Rekord na osi cen, NWD i wspólna część przedziałów bez jednego, plansza: rower za x złotych, NWD bez jednej, spotkanie, dwa prezenty i najwyższe drzewo w rogu lasu.',
            },
            {
                nr: 10, kotwica: 'baza', spis: 'Baza zadań', baza: true,
                nazwa: 'Baza zadań — podsumowanie tematu',
                kategoria: 'Minima i maksima prefiksowe / baza zadań',
                note: '30 zadań na cały temat — od lampek, schodów i skoków kangura, przez sortowanie po kawałkach, dwa festiwale, eliksir, zalaną ulicę i wąską drogę, po najdłuższą wycieczkę, okna z bloków, dwa ogrodzenia i wielki finał z dwiema wyprawami.',
            },
        ],
    },
    {
        temat: 'Grafy od zera',
        prefix: 'gr-',
        dzial: 'Algorytmy na finalistę OIJ',
        plik: 'grafy.html',
        // Treści są w grafy-zadania/, a zadania na stronę wstawia node grafy-zadania/wstaw.js (bez kart ćwiczeń i spisu z build.js).
        wlasnaStrona: true,
        pliki: ['grafy-cwiczenia-1.js', 'grafy-cwiczenia-2.js', 'grafy-cwiczenia-3.js'],
        note: 'Zadania autorskie do strony o grafach: wczytywanie, rodzaje grafów, słowniczek, zapisywanie, DFS, etap szkolny, plansza i drzewo.',
        kroki: [
            {
                nr: 1, kotwica: 'intro', spis: 'Czym jest graf',
                nazwa: '1 · Czym jest graf',
                kategoria: 'Grafy od zera / czym jest graf',
                note: 'Wczytywanie krawędzi, sąsiedzi, stopnie i pierwsze wagi.',
            },
            {
                nr: 2, kotwica: 'rodzaje', spis: 'Rodzaje grafów',
                nazwa: '2 · Rodzaje grafów',
                kategoria: 'Grafy od zera / rodzaje grafów',
                note: 'Ulice jednokierunkowe, loty z cenami, szefowie i podwładni, plansza i skoczek.',
            },
            {
                nr: 3, kotwica: 'slowniczek', spis: 'Słowniczek',
                nazwa: '3 · Słowniczek',
                kategoria: 'Grafy od zera / słowniczek',
                note: 'Stopień, liść, ścieżka, cykl, klika i spójność w praktyce.',
            },
            {
                nr: 4, kotwica: 'zapisywanie', spis: 'Zapisywanie grafu',
                nazwa: '4 · Zapisywanie grafu',
                kategoria: 'Grafy od zera / zapisywanie grafu',
                note: 'Lista, macierz, lista krawędzi i plansza: przepisywanie jednego zapisu na drugi.',
            },
            {
                nr: 5, kotwica: 'dfs', spis: 'DFS',
                nazwa: '5 · DFS',
                kategoria: 'Grafy od zera / DFS',
                note: 'Dokąd da się dojść, ile jest grup, czy jest cykl i co jest po kolei odwiedzane.',
            },
            {
                nr: 6, kotwica: 'zadania', spis: 'Etap szkolny',
                nazwa: '6 · Etap szkolny',
                kategoria: 'Grafy od zera / etap szkolny',
                note: 'Krótkie zadania w stylu etapu szkolnego OIJ.',
            },
            {
                nr: 7, kotwica: 'plansza', spis: 'Plansza',
                nazwa: '7 · Plansza',
                kategoria: 'Grafy od zera / plansza',
                note: 'Zadania na prostokątnych planszach: ruchy, plamy, jeziora, portale i ściany.',
            },
            {
                nr: 8, kotwica: 'drzewo', spis: 'Drzewo',
                nazwa: '8 · Drzewo',
                kategoria: 'Grafy od zera / drzewo',
                note: 'Rodzice i dzieci, droga do korzenia, przecinanie, poddrzewa i najdłuższa trasa.',
            },
        ],
    },
    {
        temat: 'DP na drzewach',
        prefix: 'dd-',
        osobno: true, // wzorcówki trzymają drzewo w zmiennych globalnych
        dzial: 'Algorytmy na finalistę OI',
        plik: 'algorytmy/dp-na-drzewach.html',
        pliki: ['drzewa-dp-cwiczenia-1.js', 'drzewa-dp-cwiczenia-2.js'],
        note: 'Programowanie dynamiczne na drzewach od zera: 27 zadań autorskich w kolejności nauki. Wyjaśnienia, rysunki i zadania z OI są w lekcji.',
        kroki: [
            {
                nr: 1, kotwica: 'c1', spis: 'Drzewo w programie',
                nazwa: '1 · Drzewo w programie',
                kategoria: 'DP na drzewach / część 1',
                note: 'Wczytanie drzewa, korzeń, szefowie i piętra.',
            },
            {
                nr: 2, kotwica: 'c2', spis: 'Wynik z dzieci',
                nazwa: '2 · Wynik z dzieci',
                kategoria: 'DP na drzewach / część 2',
                note: 'Zespoły, skarby i sprawiedliwy podział.',
            },
            {
                nr: 3, kotwica: 'c3', spis: 'Stan i decyzja',
                nazwa: '3 · Stan i decyzja',
                kategoria: 'DP na drzewach / część 3',
                note: 'Ogród wokół domu i zakręcanie wody.',
            },
            {
                nr: 4, kotwica: 'c4', spis: 'Wziąć czy nie wziąć',
                nazwa: '4 · Wziąć czy nie wziąć',
                kategoria: 'DP na drzewach / część 4',
                note: 'Przyjęcie bez szefa i oświetlone ulice.',
            },
            {
                nr: 5, kotwica: 'c5', spis: 'Liczenie sposobów',
                nazwa: '5 · Liczenie sposobów',
                kategoria: 'DP na drzewach / część 5',
                note: 'Wyspy do kupienia i tańce w parach.',
            },
            {
                nr: 6, kotwica: 'c6', spis: 'Średnica i ścieżki',
                nazwa: '6 · Średnica i ścieżki',
                kategoria: 'DP na drzewach / część 6',
                note: 'Szlaki górskie, najsłodsza trasa i zliczanie najdłuższych szlaków.',
            },
            {
                nr: 7, kotwica: 'c7', spis: 'Wkład krawędzi',
                nazwa: '7 · Wkład krawędzi',
                kategoria: 'DP na drzewach / część 7',
                note: 'Podróże między wszystkimi miastami i listy.',
            },
            {
                nr: 8, kotwica: 'c8', spis: 'Przekorzenianie: sumy',
                nazwa: '8 · Przekorzenianie: sumy',
                kategoria: 'DP na drzewach / część 8',
                note: 'Magazyn i szkoła w najlepszym miejscu.',
            },
            {
                nr: 9, kotwica: 'c9', spis: 'Przekorzenianie: maksimum',
                nazwa: '9 · Przekorzenianie: maksimum',
                kategoria: 'DP na drzewach / część 9',
                note: 'Najdalsze miasto i zamknięta droga.',
            },
            {
                nr: 10, kotwica: 'c10', spis: 'Więcej niż dwa stany',
                nazwa: '10 · Więcej niż dwa stany',
                kategoria: 'DP na drzewach / część 10',
                note: 'Strażnicy zamku i stragany z lodami.',
            },
            {
                nr: 11, kotwica: 'c11', spis: 'Plecak na drzewie',
                nazwa: '11 · Plecak na drzewie',
                kategoria: 'DP na drzewach / część 11',
                note: 'Wyprawa z latarkami i spokojne drużyny.',
            },
            {
                nr: 12, kotwica: 'c12', spis: 'Kolejność dzieci',
                nazwa: '12 · Kolejność dzieci',
                kategoria: 'DP na drzewach / część 12',
                note: 'Łańcuch telefonów.',
            },
            {
                nr: 13, kotwica: 'c13', spis: 'Zgadnij wynik',
                nazwa: '13 · Zgadnij wynik',
                kategoria: 'DP na drzewach / część 13',
                note: 'Podział królestwa.',
            },
            {
                nr: 14, kotwica: 'c14', spis: 'Rozłączne ścieżki',
                nazwa: '14 · Rozłączne ścieżki',
                kategoria: 'DP na drzewach / część 14',
                note: 'Nocne patrole.',
            },
        ],
    },
];

module.exports = { SITE, KATEGORIA, LEKCJE };
