// Pełne treści zadań autorskich: s = treść, we = wejście, wy = wyjście, ex = [wejście, oczekiwane wyjście, wyjaśnienie].
// razem.js porównuje oczekiwane wyjście z wynikiem funkcji f z zadania.js (albo f podanego tutaj).
const e2 = (x, m = 'm') => `W każdym z kolejnych ${m} wierszy znajdują się dwie liczby całkowite a i b (1 ≤ a, b ≤ n, a ≠ b), oznaczające${x.startsWith("że ") ? "," : ""} ${x}.`;
const e3 = (x, w) => `W każdym z kolejnych m wierszy znajdują się trzy liczby całkowite a, b i ${w} (1 ≤ a, b ≤ n, a ≠ b, 1 ≤ ${w} ≤ 10⁹): ${x}.`;
const nm = (N, M, co, kr) => `W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n ≤ ${N}, 0 ≤ m ≤ ${M}): liczba ${co} i liczba ${kr}.`;
const TN = (x) => `Jedno słowo: \`TAK\`, jeśli ${x}, albo \`NIE\` w przeciwnym razie.`;

module.exports = {
/* ───── 1. Czym jest graf ───── */
'Czy się znają?': {
  s: ['Do klasy Bajtka chodzi n uczniów ponumerowanych od 1 do n. Bajtek spisał wszystkie m par uczniów, którzy się znają. Znajomość działa w obie strony.', 'Pomóż mu sprawdzić, czy uczniowie x i y znają się bezpośrednio.'],
  we: ['W pierwszym wierszu znajdują się cztery liczby całkowite n, m, x i y (2 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000, x ≠ y): liczba uczniów, liczba par i numery uczniów, o których pytamy.', e2('parę znajomych')],
  wy: [TN('uczniowie x i y się znają')],
  ex: [['5 4 2 5\n1 2\n5 2\n3 4\n1 3', 'TAK', 'Uczniowie 2 i 5 są na liście par, więc się znają.'],
    ['4 3 1 3\n1 2\n2 3\n3 4', 'NIE', 'Uczniowie 1 i 3 mają wspólnego znajomego (ucznia 2), ale sami się nie znają.']] },
'Samotne miasta': {
  s: ['W Bajtocji jest n miast i m dwukierunkowych dróg. Minister transportu chce odwiedzić wszystkie miasta, przy których nie ma ani jednej drogi, i obiecać tam budowę.', 'Podaj, które to miasta.'],
  we: [nm('1000', '10 000', 'miast', 'dróg'), e2('drogę między miastami a i b')],
  wy: ['W pierwszym wierszu liczba miast bez dróg, a w drugim ich numery w kolejności rosnącej, oddzielone spacjami. Jeśli takich miast nie ma, wypisz tylko `0`.'],
  ex: [['6 3\n1 2\n2 5\n5 1', '3\n3 4 6', 'Drogi łączą tylko miasta 1, 2 i 5. Bez dróg zostają trzy miasta: 3, 4 i 6.'],
    ['3 2\n1 2\n3 2', '0', 'Przy każdym mieście jest jakaś droga.']] },
'Najpopularniejszy uczeń': {
  s: ['Samorząd szkoły Bajtka przyznaje nagrodę uczniowi, który ma najwięcej znajomych. Szkoła liczy n uczniów, a lista zawiera wszystkie m par znajomych. Każda para występuje najwyżej raz.', 'Kto dostanie nagrodę? Jeśli kilku uczniów ma tyle samo znajomych, wygrywa ten z najmniejszym numerem.'],
  we: [nm('5000', '10 000', 'uczniów', 'par'), e2('parę znajomych')],
  wy: ['Dwie liczby oddzielone spacją: numer nagrodzonego ucznia i liczba jego znajomych.'],
  ex: [['5 5\n1 2\n2 3\n2 4\n4 5\n4 1', '2 3', 'Uczniowie 2 i 4 mają po trzech znajomych. Nagrodę dostaje uczeń 2, bo ma mniejszy numer.'],
    ['3 0', '1 0', 'Nikt nikogo nie zna, więc wszyscy mają po 0 znajomych. Wygrywa uczeń 1.']] },
'Najdłuższa droga': {
  s: ['Bajtek planuje wycieczkę rowerową i szuka wyzwania. Na mapie Bajtocji jest n miast i m dwukierunkowych dróg, a każda ma inną długość w kilometrach.', 'Znajdź najdłuższą drogę.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (2 ≤ n ≤ 1000, 1 ≤ m ≤ 10 000): liczba miast i liczba dróg.', e3('droga o długości d łączy miasta a i b', 'd') + ' Wszystkie długości są różne.'],
  wy: ['Trzy liczby a, b i d opisujące najdłuższą drogę, w takiej samej kolejności jak na wejściu.'],
  ex: [['4 4\n1 2 7\n2 3 12\n3 4 5\n1 4 9', '2 3 12', 'Najdłuższa droga ma 12 km i łączy miasta 2 i 3.'],
    ['3 3\n1 2 100\n3 1 250\n2 3 80', '3 1 250', 'Najdłuższa droga ma 250 km. Na wejściu miasta są podane w kolejności 3, 1, więc tak samo je wypisujemy.']] },
'Drogi między regionami': {
  s: ['Każde z n miast Bajtocji leży w jednym regionie. Drogami wewnątrz regionu opiekuje się region, a drogami łączącymi miasta z różnych regionów zajmuje się król.', 'Ile dróg ma pod opieką król?'],
  we: [nm('5000', '10 000', 'miast', 'dróg'), 'W drugim wierszu znajduje się n liczb całkowitych r₁, r₂, …, rₙ (1 ≤ rᵢ ≤ n): numery regionów kolejnych miast.', e2('drogę między miastami a i b')],
  wy: ['Jedna liczba: ile dróg łączy miasta z różnych regionów.'],
  ex: [['5 5\n1 1 2 2 3\n1 2\n2 3\n3 4\n4 5\n1 5', '3', 'Król opiekuje się drogami 2–3 (regiony 1 i 2), 4–5 (regiony 2 i 3) oraz 1–5 (regiony 1 i 3).'],
    ['4 3\n7 7 7 7\n1 2\n2 3\n3 4', '0', 'Wszystkie miasta leżą w regionie 7, więc król nie ma żadnej drogi.']] },
'Kilometry przy mieście': {
  s: ['Zimą każde miasto w Bajtocji odśnieża wszystkie drogi, które się przy nim zaczynają lub kończą. Drogi są dwukierunkowe, więc każdą odśnieżają oba miasta, które łączy.', 'Dla każdego miasta policz, ile kilometrów dróg ma do odśnieżenia.'],
  we: [nm('2000', '10 000', 'miast', 'dróg'), e3('droga o długości d kilometrów łączy miasta a i b', 'd')],
  wy: ['Jeden wiersz z n liczbami oddzielonymi spacjami: łączna długość dróg przy miastach 1, 2, …, n.'],
  ex: [['4 4\n1 2 7\n2 3 12\n3 4 5\n1 4 9', '16 19 17 14', 'Przy mieście 1 są drogi o długości 7 i 9, razem 16. Przy mieście 2 jest 7 + 12 = 19, przy 3 jest 12 + 5 = 17, a przy 4 jest 5 + 9 = 14.'],
    ['3 1\n1 3 20', '20 0 20', 'Jedyna droga łączy miasta 1 i 3. Miasto 2 nie ma czego odśnieżać.']] },
'Zamknięte miasto': {
  s: ['W mieście k trwa remont i nie można do niego wjechać. Zamknięte są też wszystkie drogi, które do niego prowadzą.', 'Wypisz dla każdego z pozostałych miast, z którymi miastami łączy je teraz czynna droga.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i k (2 ≤ n ≤ 500, 0 ≤ m ≤ 3000, 1 ≤ k ≤ n): liczba miast, liczba dróg i numer zamkniętego miasta.', e2('drogę między miastami a i b') + ' Żadna droga się nie powtarza.'],
  wy: ['Dla każdego miasta u różnego od k, w kolejności rosnących numerów, jeden wiersz: numer u, dwukropek i rosnąco numery miast połączonych z u, każdy poprzedzony spacją.'],
  ex: [['5 5 3\n1 2\n2 3\n3 4\n4 5\n5 1', '1: 2 5\n2: 1\n4: 5\n5: 1 4', 'Przestały działać drogi 2–3 i 3–4. Zostały 1–2, 4–5 i 5–1.'],
    ['4 3 1\n1 2\n1 3\n1 4', '2:\n3:\n4:', 'Wszystkie drogi prowadziły do miasta 1, więc żadna nie jest czynna.']] },
'Wspólni znajomi': {
  s: ['Bajtek i Bitek chcą zagrać w grę planszową i szukają kogoś, kogo znają obaj. Bajtek ma w szkole numer x, a Bitek numer y.', 'Wypisz wszystkich uczniów, którzy znają i Bajtka, i Bitka.'],
  we: ['W pierwszym wierszu znajdują się cztery liczby całkowite n, m, x i y (2 ≤ n ≤ 5000, 0 ≤ m ≤ 10 000, x ≠ y): liczba uczniów, liczba par znajomych oraz numery Bajtka i Bitka.', e2('parę znajomych') + ' Każda para występuje najwyżej raz.'],
  wy: ['Numery wspólnych znajomych w kolejności rosnącej, oddzielone spacjami, albo słowo `BRAK`, jeśli nikogo takiego nie ma.'],
  ex: [['6 7 1 4\n1 2\n1 3\n4 2\n4 3\n4 5\n1 6\n5 6', '2 3', 'Uczeń 1 zna 2, 3 i 6, a uczeń 4 zna 2, 3 i 5. Wspólni znajomi to 2 i 3.'],
    ['4 2 1 2\n1 3\n2 4', 'BRAK', 'Uczeń 1 zna tylko ucznia 3, a uczeń 2 tylko ucznia 4.']] },
'Znajomy znajomego': {
  s: ['Aplikacja szkolna podpowiada nowe znajomości. Uczniowi k proponuje osoby, których jeszcze nie zna, ale z którymi ma co najmniej jednego wspólnego znajomego.', 'Wypisz wszystkie osoby, które aplikacja zaproponuje uczniowi k.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i k (1 ≤ k ≤ n ≤ 1000, 0 ≤ m ≤ 10 000): liczba uczniów, liczba par znajomych i numer ucznia.', e2('parę znajomych') + ' Każda para występuje najwyżej raz.'],
  wy: ['Numery proponowanych osób w kolejności rosnącej, oddzielone spacjami, albo słowo `BRAK`, jeśli nie ma kogo zaproponować.'],
  ex: [['7 6 1\n1 2\n1 3\n2 4\n3 4\n3 5\n5 6', '4 5', 'Uczeń 1 zna uczniów 2 i 3. Oni znają jeszcze uczniów 4 i 5. Uczeń 6 nie ma z uczniem 1 wspólnego znajomego, a uczeń 7 nie zna nikogo.'],
    ['3 3 2\n1 2\n2 3\n1 3', 'BRAK', 'Uczeń 2 zna już wszystkich pozostałych.']] },
'Najbliższy sąsiad': {
  s: ['W Bajtocji jest n miast i m dwukierunkowych dróg o podanych długościach. Straż pożarna chce wiedzieć, skąd do każdego miasta najszybciej dotrze pomoc.', 'Dla każdego miasta znajdź miasto, z którym łączy je najkrótsza bezpośrednia droga.'],
  we: [nm('5000', '10 000', 'miast', 'dróg'), e3('droga o długości d łączy miasta a i b', 'd')],
  wy: ['Jeden wiersz z n liczbami oddzielonymi spacjami. Liczba i-ta to numer miasta połączonego z miastem i najkrótszą drogą. Przy remisie wypisz mniejszy numer, a jeśli miasto nie ma dróg, wypisz `0`.'],
  ex: [['5 4\n1 2 7\n2 3 4\n3 4 5\n1 4 9', '2 3 2 3 0', 'Z miasta 1 bliżej jest do 2 (7) niż do 4 (9). Miasta 2 i 3 mają najbliżej do siebie (4). Z miasta 4 bliżej jest do 3 (5) niż do 1 (9). Miasto 5 nie ma dróg.'],
    ['3 2\n1 3 6\n1 2 6', '2 1 1', 'Z miasta 1 obie drogi mają długość 6, więc wybieramy mniejszy numer: 2.']] },
'Mapa na żywo': {
  s: ['W grze komputerowej Bajtka jest n miast, początkowo bez żadnych dróg. W trakcie gry drogi powstają i znikają, a Bajtek co jakiś czas pyta, ile dróg ma w tej chwili wybrane miasto.', 'Napisz program, który odpowie na jego pytania.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i q (2 ≤ n ≤ 5000, 1 ≤ q ≤ 5000): liczba miast i liczba poleceń.', 'W każdym z kolejnych q wierszy znajduje się jedno polecenie: `+ a b` buduje drogę między a i b, `- a b` ją usuwa, a `? a` pyta o miasto a. Budowana droga nigdy jeszcze nie istnieje, a usuwana zawsze istnieje.'],
  wy: ['Dla każdego polecenia `?` jeden wiersz z liczbą dróg, które ma wtedy miasto a.'],
  ex: [['4 7\n+ 1 2\n+ 1 3\n? 1\n- 1 2\n? 1\n? 2\n? 3', '2\n1\n0\n1', 'Przy pierwszym pytaniu miasto 1 ma drogi do 2 i 3. Po usunięciu drogi 1–2 miastu 1 zostaje jedna droga, miastu 2 żadna, a miastu 3 jedna.'],
    ['2 3\n? 2\n+ 2 1\n? 2', '0\n1', 'Na początku nie ma dróg. Po zbudowaniu drogi 2–1 miasto 2 ma jedną.']] },

/* ───── 2. Rodzaje grafów ───── */
'Ulice jednokierunkowe': {
  s: ['W centrum Bajtogrodu jest n skrzyżowań i m ulic, wszystkie jednokierunkowe. Ulicą a b można jechać tylko ze skrzyżowania a do skrzyżowania b.', 'Dla każdego skrzyżowania policz, iloma ulicami można do niego wjechać i iloma z niego wyjechać.'],
  we: [nm('5000', '10 000', 'skrzyżowań', 'ulic'), e2('ulicę prowadzącą z a do b')],
  wy: ['W i-tym z n wierszy dwie liczby: ile ulic prowadzi do skrzyżowania i oraz ile z niego wychodzi.'],
  ex: [['4 5\n1 2\n1 3\n3 2\n2 4\n4 1', '1 2\n2 1\n1 1\n1 1', 'Do skrzyżowania 1 prowadzi ulica z 4, a wychodzą z niego ulice do 2 i do 3, stąd „1 2”. Do skrzyżowania 2 można wjechać z 1 i z 3, a wyjechać tylko do 4.'],
    ['3 2\n1 3\n2 3', '0 1\n0 1\n2 0', 'Obie ulice prowadzą do skrzyżowania 3. Do 1 i 2 nie da się wjechać, a z 3 nie da się wyjechać.']] },
'Odwróć strzałki': {
  s: ['Burmistrz Bajtogrodu wstał lewą nogą i odwrócił kierunek każdej ulicy jednokierunkowej: ulicą, która prowadziła z a do b, jeździ się teraz z b do a.', 'Wypisz dla każdego skrzyżowania, dokąd można z niego teraz bezpośrednio dojechać.'],
  we: [nm('1000', '5000', 'skrzyżowań', 'ulic'), e2('ulicę, która przed zmianą prowadziła z a do b') + ' Żadna ulica się nie powtarza.'],
  wy: ['Dla każdego skrzyżowania u, od 1 do n, jeden wiersz: numer u, dwukropek i rosnąco numery skrzyżowań, do których można dojechać, każdy poprzedzony spacją.'],
  ex: [['4 4\n1 2\n1 3\n3 2\n2 4', '1:\n2: 1 3\n3: 1\n4: 2', 'Po zmianie ulice prowadzą z 2 do 1, z 3 do 1, z 2 do 3 i z 4 do 2. Ze skrzyżowania 1 nie da się wyjechać.'],
    ['3 3\n1 2\n2 3\n3 1', '1: 3\n2: 1\n3: 2', 'Wcześniej jeździło się w kółko 1, 2, 3, a teraz odwrotnie: 1, 3, 2.']] },
'Najtańszy lot': {
  s: ['Linie BajtAir oferują m lotów między n miastami. Lot jest w jedną stronę: z miasta a do miasta b, za c bajtalarów. Bajtek mieszka w mieście k i chce polecieć dokądkolwiek, byle jak najtaniej i bez przesiadek.', 'Dokąd poleci?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i k (1 ≤ k ≤ n ≤ 5000, 0 ≤ m ≤ 10 000): liczba miast, liczba lotów i numer miasta Bajtka.', e3('lot z miasta a do miasta b kosztuje c', 'c') + ' Wszystkie ceny są różne.'],
  wy: ['Dwie liczby: numer miasta, do którego poleci Bajtek, i cena biletu. Jeśli z miasta k nie ma żadnego lotu, wypisz `BRAK`.'],
  ex: [['4 5 1\n1 2 300\n2 1 90\n1 3 120\n3 4 50\n1 4 250', '3 120', 'Z miasta 1 można lecieć do 2 za 300, do 3 za 120 i do 4 za 250. Najtańszy jest lot do 3. Lot za 90 prowadzi z miasta 2 do 1, a lot za 50 z miasta 3.'],
    ['3 2 2\n1 2 100\n3 2 80', 'BRAK', 'Do miasta 2 można dolecieć, ale żaden lot z niego nie startuje.']] },
'Korzeń i liście': {
  s: ['Firma Bajtsoft ma n pracowników. Każdy oprócz prezesa ma dokładnie jednego bezpośredniego szefa. Szeregowi pracownicy to ci, którzy nie są niczyim szefem.', 'Znajdź prezesa i wszystkich szeregowych pracowników. Taki schemat firmy to drzewo: prezes jest jego korzeniem, a szeregowi pracownicy liśćmi.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (2 ≤ n ≤ 5000).', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer szefa pracownika i albo 0, jeśli pracownik i jest prezesem. Dane opisują poprawne drzewo.'],
  wy: ['W pierwszym wierszu numer prezesa, a w drugim numery szeregowych pracowników w kolejności rosnącej, oddzielone spacjami.'],
  ex: [['7\n3 3 0 1 1 2 3', '3\n4 5 6 7', 'Prezesem jest pracownik 3. Podlegają mu 1, 2 i 7. Pracownik 1 jest szefem 4 i 5, a pracownik 2 szefem 6. Szefami nie są 4, 5, 6 i 7.'],
    ['4\n2 3 4 0', '4\n1', 'Prezes 4 jest szefem 3, 3 jest szefem 2, a 2 jest szefem 1. Tylko pracownik 1 nie ma podwładnych.']] },
'Ruchy skoczka': {
  s: ['Na planszy o n wierszach i m kolumnach stoi skoczek szachowy. Skoczek przesuwa się o dwa pola w pionie i jedno w poziomie albo o jedno pole w pionie i dwa w poziomie. Może przeskakiwać nad innymi polami, ale nie może stanąć na zajętym.', 'Ile różnych ruchów może teraz wykonać?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 100).', 'W każdym z kolejnych n wierszy znajduje się m znaków: `.` to wolne pole, `#` to pole zajęte, a `S` to pole ze skoczkiem. Znak `S` występuje dokładnie raz.'],
  wy: ['Jedna liczba: ile ruchów może wykonać skoczek.'],
  ex: [['4 5\n.....\n..#..\nS....\n..#..', '1', 'Skoczek mógłby trafić na trzy pola planszy, ale dwa z nich są zajęte. Zostaje pole w pierwszym wierszu i drugiej kolumnie.'],
    ['5 5\n.....\n.....\n..S..\n.....\n.....', '8', 'Skoczek stoi na środku pustej planszy i może wykonać wszystkie osiem ruchów.']] },
'Czy da się zawrócić?': {
  s: ['W Bajtogrodzie jest n skrzyżowań i m różnych ulic jednokierunkowych. Kierowcy narzekają, że czasem da się przejechać ulicą z a do b, ale nie ma ulicy prowadzącej wprost z b do a.', 'Sprawdź, czy dla każdej ulicy istnieje ulica w przeciwną stronę.'],
  we: [nm('5000', '10 000', 'skrzyżowań', 'ulic'), e2('ulicę prowadzącą z a do b') + ' Żadna ulica się nie powtarza.'],
  wy: [TN('dla każdej ulicy z a do b istnieje też ulica z b do a')],
  ex: [['3 4\n1 2\n2 1\n2 3\n3 1', 'NIE', 'Ulice 1 → 2 i 2 → 1 tworzą parę, ale nie ma ulicy z 3 do 2.'],
    ['3 4\n1 2\n3 2\n2 1\n2 3', 'TAK', 'Ulice tworzą pary: 1 → 2 z 2 → 1 oraz 3 → 2 z 2 → 3.']] },
'Koszt trasy': {
  s: ['W Bajtocji jest n miast i m dwukierunkowych dróg. Za każdy przejazd drogą trzeba zapłacić. Bajtek zaplanował trasę, czyli kolejność miast, przez które chce przejechać, i jedzie między nimi bezpośrednio.', 'Ile zapłaci za całą trasę? Uwaga: Bajtek mógł się pomylić i zaplanować przejazd drogą, której nie ma.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (2 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000): liczba miast i liczba dróg.', e3('przejazd drogą między a i b kosztuje c', 'c') + ' Dwa miasta łączy najwyżej jedna droga.', 'W kolejnym wierszu znajduje się liczba k (2 ≤ k ≤ 1000), a w ostatnim k numerów miast na trasie Bajtka.'],
  wy: ['Jedna liczba: koszt całej trasy. Jeśli trasy nie da się przejechać, wypisz `NIE`.'],
  ex: [['4 4\n1 2 7\n2 3 12\n3 4 5\n1 4 9\n4\n2 1 4 3', '21', 'Bajtek płaci 7 za przejazd z 2 do 1, 9 z 1 do 4 i 5 z 4 do 3, razem 21.'],
    ['3 2\n1 2 4\n2 3 6\n3\n1 3 2', 'NIE', 'Miast 1 i 3 nie łączy żadna droga, więc Bajtek nie przejedzie nawet pierwszego odcinka.']] },
'Dobra kolejność nauki': {
  s: ['Bajtek chce się nauczyć n tematów przed olimpiadą. Niektóre tematy wymagają innych: zanim zacznie się temat b, trzeba umieć temat a. Bajtek ułożył plan, czyli kolejność, w jakiej przerobi wszystkie tematy.', 'Sprawdź, czy plan spełnia wszystkie wymagania.'],
  we: [nm('5000', '10 000', 'tematów', 'wymagań'), e2('wymaganie: temat a trzeba przerobić przed tematem b'), 'W ostatnim wierszu znajduje się n różnych liczb od 1 do n: tematy w kolejności z planu.'],
  wy: [TN('plan jest poprawny')],
  ex: [['5 4\n1 2\n1 3\n3 4\n2 5\n1 3 2 4 5', 'TAK', 'Temat 1 jest przed 2 i 3, temat 3 przed 4, a temat 2 przed 5. Wszystkie wymagania są spełnione.'],
    ['3 2\n1 2\n2 3\n2 1 3', 'NIE', 'Temat 1 trzeba przerobić przed tematem 2, a w planie jest odwrotnie.']] },
'Ile krawędzi ma plansza?': {
  s: ['Bajtek zamienia planszę do gry w graf. Każde wolne pole jest wierzchołkiem, a krawędź łączy dwa wolne pola, między którymi pionek może przejść jednym ruchem.', 'W pierwszej wersji gry pionek chodzi w górę, w dół, w lewo i w prawo. W drugiej może też chodzić po skosie. Ile krawędzi ma graf w każdej z wersji?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 200): liczba wierszy i kolumn planszy.', 'W każdym z kolejnych n wierszy znajduje się m znaków: `.` to wolne pole, a `#` to ściana.'],
  wy: ['Dwie liczby oddzielone spacją: liczba krawędzi w pierwszej i w drugiej wersji gry.'],
  ex: [['3 4\n..#.\n....\n#...', '12 21', 'Bokami sąsiaduje 6 par wolnych pól w wierszach i 6 par w kolumnach, razem 12. W drugiej wersji dochodzi 9 par stykających się rogiem.'],
    ['2 2\n..\n..', '4 6', 'Cztery pary pól stykają się bokiem, a dwie rogiem.']] },
'Macka i głowa meduzy': {
  s: ['Na planszy jest n pól, a z każdego pola i prowadzi dokładnie jedna strzałka do pola tᵢ. Bajtek staje na polu s i cały czas idzie za strzałkami. Prędzej czy później zacznie chodzić w kółko po tych samych polach.', 'Pola, które odwiedzi tylko raz, to macka meduzy, a pola, po których krąży bez końca, to jej głowa. Ile pól mają macka i głowa?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i s (1 ≤ s ≤ n ≤ 5000): liczba pól i numer pola startowego.', 'W drugim wierszu znajduje się n liczb całkowitych t₁, t₂, …, tₙ (1 ≤ tᵢ ≤ n).'],
  wy: ['Dwie liczby oddzielone spacją: ile pól ma macka i ile pól ma głowa.'],
  ex: [['7 1\n2 3 4 5 3 1 6', '2 3', 'Bajtek idzie 1 → 2 → 3 → 4 → 5 → 3 → 4 → … Pola 1 i 2 odwiedza raz, a po polach 3, 4 i 5 krąży bez końca.'],
    ['4 3\n2 1 4 3', '0 2', 'Bajtek od razu krąży między polami 3 i 4, więc macki nie ma.']] },

/* ───── 3. Słowniczek ───── */
'Uściski dłoni': {
  s: ['Na urodziny Bajtka przyszło n gości. Każdy z nich zapamiętał, ile razy podał komuś rękę. Goście podawali ręce tylko sobie nawzajem i nikt się nie pomylił.', 'Ile było wszystkich uścisków dłoni?'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (2 ≤ n ≤ 5000): liczba gości.', 'W drugim wierszu znajduje się n liczb całkowitych od 0 do 10⁹: ile razy rękę podał gość 1, 2, …, n.'],
  wy: ['Jedna liczba: liczba uścisków dłoni.'],
  ex: [['5\n2 3 1 2 2', '5', 'Ręce mogli sobie podać na przykład goście 1 i 2, 1 i 3, 2 i 4, 2 i 5 oraz 4 i 5. To pięć uścisków.'],
    ['4\n3 3 3 3', '6', 'Na przykład każdy podał rękę każdemu z trzech pozostałych: 1–2, 1–3, 1–4, 2–3, 2–4, 3–4.']] },
'Ile brakuje do kliki?': {
  s: ['W Bajtocji jest n miast i m dwukierunkowych dróg, a każda łączy inną parę miast. Król chce, żeby z każdego miasta do każdego innego prowadziła bezpośrednia droga. Graf o takiej własności nazywamy kliką.', 'Ile dróg trzeba jeszcze zbudować?'],
  we: ['W jedynym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n ≤ 10⁹, 0 ≤ m ≤ 10¹⁸): liczba miast i liczba dróg. Dróg nie jest więcej niż par miast.'],
  wy: ['Jedna liczba: ile dróg trzeba zbudować.'],
  ex: [['5 7', '3', 'Pięć miast tworzy 10 par. Siedem par ma już drogę, więc brakuje trzech.'],
    ['4 6', '0', 'Wszystkie 6 par miast jest już połączonych.']] },
'Liście drzewa': {
  s: ['Sieć jaskiń w Bajtogórach ma n komór i n − 1 korytarzy, a z każdej komory da się dojść do każdej innej. Taki graf nazywamy drzewem. Komora, z której wychodzi tylko jeden korytarz, to ślepy zaułek, czyli liść drzewa.', 'Wypisz wszystkie ślepe zaułki.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (2 ≤ n ≤ 5000): liczba komór.', e2('korytarz między komorami a i b', 'n − 1')],
  wy: ['Numery ślepych zaułków w kolejności rosnącej, oddzielone spacjami.'],
  ex: [['6\n1 2\n2 3\n2 4\n4 5\n4 6', '1 3 5 6', 'Z komór 2 i 4 wychodzą po trzy korytarze, a z komór 1, 3, 5 i 6 tylko po jednym.'],
    ['2\n1 2', '1 2', 'Jest tylko jeden korytarz, więc obie komory są ślepymi zaułkami.']] },
'Las': {
  s: ['Bajtocki leśniczy narysował las jako graf o n wierzchołkach i m krawędziach. W grafie nie ma żadnego cyklu, a każda jego spójna część to jedno drzewo. Pojedynczy wierzchołek bez krawędzi też jest drzewem.', 'Rysunek zmókł i widać na nim już tylko liczby n i m. Ile drzew było w lesie?'],
  we: ['W jedynym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n ≤ 10⁹, 0 ≤ m < n): liczba wierzchołków i liczba krawędzi.'],
  wy: ['Jedna liczba: ile drzew było na rysunku.'],
  ex: [['10 7', '3', 'Las mógł mieć na przykład drzewa o 4, 4 i 2 wierzchołkach, które mają 3, 3 i 1 krawędź, razem 7.'],
    ['6 0', '6', 'Nie ma krawędzi, więc każdy wierzchołek jest osobnym drzewem.']] },
'Czy to ścieżka?': {
  s: ['Bajtek spaceruje po parku, w którym jest n polan i m dwukierunkowych alejek. Twierdzi, że odwiedził polany w podanej kolejności i za każdym razem szedł jedną alejką z polany na polanę. Ciąg polan o tej własności to ścieżka w grafie.', 'Sprawdź, czy Bajtek mógł mówić prawdę.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (2 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000): liczba polan i liczba alejek.', e2('alejkę między polanami a i b'), 'W kolejnym wierszu znajduje się liczba k (2 ≤ k ≤ 1000), a w ostatnim k numerów polan w kolejności podanej przez Bajtka.'],
  wy: [TN('taki spacer jest możliwy')],
  ex: [['5 5\n1 2\n2 5\n5 3\n3 4\n1 4\n4\n1 2 5 3', 'TAK', 'Istnieją alejki 1–2, 2–5 i 5–3, więc Bajtek mógł tak przejść.'],
    ['4 3\n1 2\n2 3\n3 4\n3\n1 2 4', 'NIE', 'Z polany 2 nie ma alejki do polany 4.']] },
'Czy to cykl?': {
  s: ['Organizatorzy biegu w Bajtogrodzie szukają trasy w kształcie pętli. Miasto ma n placów i m dwukierunkowych ulic. Trasa ma prowadzić przez podane place w podanej kolejności, a z ostatniego wracać prosto na pierwszy. Żaden plac nie może się powtórzyć. Taka trasa to cykl w grafie.', 'Sprawdź, czy zaproponowana trasa jest poprawna.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (3 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000): liczba placów i liczba ulic.', e2('ulicę między placami a i b'), 'W kolejnym wierszu znajduje się liczba k (3 ≤ k ≤ 1000), a w ostatnim k numerów placów na trasie.'],
  wy: [TN('trasa jest cyklem')],
  ex: [['5 6\n1 2\n2 3\n3 4\n4 1\n3 5\n1 3\n4\n1 2 3 4', 'TAK', 'Biegniemy ulicami 1–2, 2–3 i 3–4, a na koniec wracamy ulicą 4–1.'],
    ['4 3\n1 2\n2 3\n3 4\n4\n1 2 3 4', 'NIE', 'Do placu 4 da się dobiec, ale nie ma ulicy, którą można wrócić z niego na plac 1.']] },
'Paczka przyjaciół': {
  s: ['Bajtek twierdzi, że on i jego znajomi to prawdziwa paczka, czyli grupa, w której każdy zna każdego. W grafie znajomości taką grupę nazywamy kliką.', 'Sprawdź, czy podane osoby tworzą paczkę.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (2 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000): liczba uczniów i liczba par znajomych.', e2('parę znajomych'), 'W kolejnym wierszu znajduje się liczba k (2 ≤ k ≤ n), a w ostatnim k różnych numerów uczniów, o których mówi Bajtek.'],
  wy: [TN('każdych dwóch z tych uczniów się zna')],
  ex: [['5 7\n1 2\n1 3\n1 4\n2 3\n2 4\n3 4\n4 5\n4\n4 2 1 3', 'TAK', 'Uczniowie 1, 2, 3 i 4 tworzą sześć par i wszystkie są na liście znajomych.'],
    ['4 4\n1 2\n2 3\n1 3\n3 4\n3\n2 3 4', 'NIE', 'Uczniowie 2 i 4 się nie znają.']] },
'Spójny, niespójny czy nie wiadomo?': {
  s: ['Graf jest spójny, gdy z każdego wierzchołka da się dojść po krawędziach do każdego innego. Bajtek narysował kilka grafów, ale zapamiętał z nich tylko liczbę wierzchołków n i liczbę krawędzi m. Każda krawędź łączyła dwa różne wierzchołki i żadna się nie powtarzała.', 'Dla każdego grafu odpowiedz, czy musiał być spójny, czy nie mógł być spójny, czy też nie da się tego stwierdzić.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita q (1 ≤ q ≤ 1000): liczba grafów.', 'W każdym z kolejnych q wierszy znajdują się dwie liczby całkowite n i m (2 ≤ n ≤ 10⁹, 0 ≤ m ≤ 10¹⁸), dla których taki graf istnieje.'],
  wy: ['Dla każdego grafu jeden wiersz: `SPÓJNY`, `NIESPÓJNY` albo `NIE WIADOMO`.'],
  ex: [['4\n5 3\n5 7\n5 5\n2 1', 'NIESPÓJNY\nSPÓJNY\nNIE WIADOMO\nSPÓJNY', 'Trzy krawędzie nie połączą pięciu wierzchołków. Siedmiu krawędzi nie da się narysować tak, żeby kogoś odciąć. Przy pięciu krawędziach możliwe są oba przypadki. Dwa wierzchołki i jedna krawędź to graf spójny.'],
    ['3\n4 2\n4 3\n4 4', 'NIESPÓJNY\nNIE WIADOMO\nSPÓJNY', 'Trzy krawędzie na czterech wierzchołkach to na przykład ścieżka 1–2–3–4 (spójna) albo trójkąt 1–2–3 i samotny wierzchołek 4 (niespójny graf).']] },

/* ───── 4. Zapisywanie grafu ───── */
'Numer pola': {
  s: ['Plansza ma n wierszy i m kolumn. Wiersze i kolumny numerujemy od 0. Same pola też mają numery od 0: najpierw po kolei wszystkie pola wiersza 0, potem wiersza 1 i tak dalej.', 'Bajtek czasem zna położenie pola i chce poznać jego numer, a czasem odwrotnie. Odpowiedz na jego pytania.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i q (1 ≤ n, m ≤ 1000, 1 ≤ q ≤ 3000).', 'W każdym z kolejnych q wierszy znajduje się jedno pytanie: `P i j` o numer pola w wierszu i oraz kolumnie j albo `N x` o wiersz i kolumnę pola numer x. Pytania dotyczą pól, które są na planszy.'],
  wy: ['Dla każdego pytania jeden wiersz: numer pola albo dwie liczby oddzielone spacją, wiersz i kolumna.'],
  ex: [['3 5 4\nP 0 3\nP 2 1\nN 7\nN 14', '3\n11\n1 2\n2 4', 'Wiersz 0 zawiera pola 0–4, wiersz 1 pola 5–9, a wiersz 2 pola 10–14. Pole 7 leży więc w wierszu 1 i kolumnie 2, a pole 14 jest ostatnie.'],
    ['2 2 2\nN 3\nP 1 0', '1 1\n2', 'Pola 0 i 1 są w wierszu 0, a pola 2 i 3 w wierszu 1.']] },
'Milion pytań': {
  t: 'Pytania o drogi',
  s: ['Bajtek prowadzi portal o drogach w Bajtocji. Jest w niej n miast i m dwukierunkowych dróg, a czytelnicy ciągle pytają, czy dane dwa miasta łączy bezpośrednia droga.', 'Napisz program, który odpowie na wszystkie pytania.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i q (2 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000, 1 ≤ q ≤ 5000): liczba miast, dróg i pytań.', e2('drogę między miastami a i b'), 'W każdym z kolejnych q wierszy znajdują się dwie różne liczby a i b: pytanie o miasta a i b.'],
  wy: ['Dla każdego pytania jeden wiersz: `TAK`, jeśli miasta łączy bezpośrednia droga, albo `NIE` w przeciwnym razie.'],
  ex: [['4 3 3\n1 2\n2 3\n4 1\n2 1\n1 3\n1 4', 'TAK\nNIE\nTAK', 'Drogi 1–2 i 1–4 istnieją. Z miasta 1 do 3 można dojechać tylko przez miasto 2, więc odpowiedź na drugie pytanie to NIE.'],
    ['2 0 1\n1 2', 'NIE', 'W tej krainie nie ma żadnych dróg.']] },
'Zmieści się czy nie?': {
  s: ['Bajtek ma do napisania t programów. W każdym musi zapamiętać graf nieskierowany o n wierzchołkach i m krawędziach, a na dane ma L megabajtów. Rozważa dwa sposoby: macierz sąsiedztwa, czyli n · n liczb typu `int`, i listę sąsiedztwa, czyli 2 · m liczb typu `int`.', 'Dla każdego programu sprawdź, które sposoby zmieszczą się w pamięci. Przyjmij, że liczba typu `int` zajmuje 4 bajty, a megabajt to 1 000 000 bajtów.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita t (1 ≤ t ≤ 1000): liczba programów.', 'W każdym z kolejnych t wierszy znajdują się trzy liczby całkowite n, m i L (1 ≤ n ≤ 10⁶, 0 ≤ m ≤ 10⁹, 1 ≤ L ≤ 1024).'],
  wy: ['Dla każdego programu jeden wiersz z dwoma słowami `TAK` lub `NIE`: czy zmieści się macierz i czy zmieści się lista.'],
  ex: [['4\n1000 5000 64\n100000 200000 256\n20000 100000 1000\n5000 12000000 64', 'TAK TAK\nNIE TAK\nNIE TAK\nNIE NIE', 'Macierze zajmują kolejno 4, 40 000, 1600 i 100 MB, a listy 0,04, 1,6, 0,8 i 96 MB. W ostatnim programie 64 MB to za mało na obie.'],
    ['1\n4000 100 64', 'TAK TAK', 'Macierz zajmuje dokładnie 64 MB, więc jeszcze się mieści.']] },
'Dwa zapisy, jeden graf': {
  s: ['Bajtek i Bitek mieli zapisać z tablicy ten sam graf nieskierowany. Bajtek zapisał go jako listę krawędzi, a Bitek jako macierz sąsiedztwa, w której 1 w wierszu i oraz kolumnie j oznacza krawędź między wierzchołkami i oraz j.', 'Sprawdź, czy obaj zapisali ten sam graf.'],
  we: [nm('200', '10 000', 'wierzchołków', 'krawędzi na liście Bajtka'), e2('krawędź między a i b') + ' Żadna krawędź się nie powtarza.', 'W kolejnych n wierszach znajduje się po n liczb 0 lub 1: macierz Bitka.'],
  wy: [TN('oba zapisy opisują ten sam graf')],
  ex: [['4 3\n1 2\n3 2\n4 1\n0 1 0 1\n1 0 1 0\n0 1 0 0\n1 0 0 0', 'TAK', 'W macierzy są dokładnie krawędzie 1–2, 2–3 i 1–4, tak samo jak na liście.'],
    ['3 2\n1 2\n2 3\n0 1 1\n1 0 1\n1 1 0', 'NIE', 'W macierzy jest krawędź 1–3, której nie ma na liście Bajtka.']] },
'Brakujące drogi': {
  s: ['Król Bajtocji przegląda mapę z n miastami i m dwukierunkowymi drogami. Chce dostać listę wszystkich par miast, których nie łączy bezpośrednia droga.', 'Przygotuj taką listę.'],
  we: [nm('80', '3160', 'miast', 'dróg'), e2('drogę między miastami a i b') + ' Żadna droga się nie powtarza.'],
  wy: ['W pierwszym wierszu liczba brakujących dróg. W kolejnych wierszach pary a b (a < b), uporządkowane rosnąco według a, a przy równych a według b.'],
  ex: [['4 4\n1 2\n2 3\n3 4\n4 1', '2\n1 3\n2 4', 'Drogi tworzą kwadrat 1–2–3–4. Brakuje jego przekątnych: 1–3 i 2–4.'],
    ['3 3\n1 2\n1 3\n2 3', '0', 'Każde dwa miasta są już połączone.']] },
'Drogi równoległe': {
  s: ['W Bajtocji dwa miasta może łączyć kilka dróg, na przykład stara szosa i nowa autostrada. Każda droga jest dwukierunkowa i ma swoją długość.', 'Kierowcy zadają q pytań o najkrótszą bezpośrednią drogę między dwoma miastami. Odpowiedz na nie.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i q (2 ≤ n ≤ 1000, 0 ≤ m ≤ 5000, 1 ≤ q ≤ 2000): liczba miast, dróg i pytań.', e3('droga o długości d łączy miasta a i b', 'd'), 'W każdym z kolejnych q wierszy znajdują się dwie różne liczby a i b: pytanie o miasta a i b.'],
  wy: ['Dla każdego pytania jeden wiersz: długość najkrótszej bezpośredniej drogi albo `-1`, jeśli miast nie łączy żadna droga.'],
  ex: [['3 4 3\n1 2 8\n2 1 5\n2 3 4\n1 2 9\n1 2\n3 2\n1 3', '5\n4\n-1', 'Miasta 1 i 2 łączą trzy drogi o długościach 8, 5 i 9, a najkrótsza ma 5. Miast 1 i 3 nie łączy żadna bezpośrednia droga.'],
    ['2 2 1\n1 2 3\n2 1 3\n2 1', '3', 'Obie drogi mają taką samą długość.']] },
'Drogi od najkrótszej': {
  s: ['Drogowcy z Bajtocji będą remontować wszystkie m dróg, zaczynając od najkrótszej. Jeśli kilka dróg ma tę samą długość, wcześniej remontują tę, która jest wcześniej na liście.', 'Wypisz drogi w kolejności remontów.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (2 ≤ n ≤ 1000, 1 ≤ m ≤ 1000): liczba miast i liczba dróg.', e3('droga o długości d łączy miasta a i b', 'd')],
  wy: ['W m wierszach drogi w kolejności remontów, każda w postaci a b d, z miastami w takiej kolejności jak na wejściu.'],
  ex: [['4 4\n1 2 7\n2 3 4\n3 4 7\n1 4 2', '1 4 2\n2 3 4\n1 2 7\n3 4 7', 'Najpierw droga o długości 2, potem 4. Dwie drogi mają długość 7, więc wcześniej jest 1–2, bo była wcześniej na wejściu.'],
    ['3 2\n3 1 5\n2 1 5', '3 1 5\n2 1 5', 'Obie drogi są tak samo długie, więc kolejność się nie zmienia.']] },
'Scal dwie mapy': {
  s: ['Bajtek znalazł w szafie dwie stare mapy tych samych n miast. Na pierwszej jest m₁ dróg, a na drugiej m₂. Niektóre drogi są na obu mapach, i to czasem zapisane w odwrotnej kolejności.', 'Połącz obie mapy w jedną, na której każda droga występuje dokładnie raz.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m₁ i m₂ (2 ≤ n ≤ 1000, 0 ≤ m₁, m₂ ≤ 1500).', 'W kolejnych m₁ wierszach znajdują się drogi z pierwszej mapy, a w następnych m₂ wierszach drogi z drugiej. Każda to dwie liczby a i b (1 ≤ a, b ≤ n, a ≠ b).'],
  wy: ['W pierwszym wierszu liczba dróg na wspólnej mapie. W kolejnych wierszach drogi a b (a < b), uporządkowane rosnąco według a, a przy równych a według b.'],
  ex: [['4 3 3\n1 2\n3 2\n4 1\n2 1\n3 4\n1 4', '4\n1 2\n1 4\n2 3\n3 4', 'Drogi 1–2 i 1–4 są na obu mapach. Droga 2–3 jest tylko na pierwszej, a 3–4 tylko na drugiej.'],
    ['3 1 0\n3 1', '1\n1 3', 'Druga mapa jest pusta. Drogę 3 1 wypisujemy jako 1 3.']] },
'Plansza na listę sąsiedztwa': {
  s: ['Bajtek chce zapisać planszę do gry jako zwykły graf. Numeruje więc wszystkie wolne pola liczbami 1, 2, 3, …, idąc wierszami od góry, a w każdym wierszu od lewej do prawej. Pionek chodzi w górę, w dół, w lewo i w prawo.', 'Dla każdego wolnego pola wypisz numery pól, na które pionek może z niego przejść jednym ruchem.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 30): liczba wierszy i kolumn.', 'W każdym z kolejnych n wierszy znajduje się m znaków: `.` to wolne pole, a `#` to ściana. Co najmniej jedno pole jest wolne.'],
  wy: ['Dla każdego wolnego pola u, w kolejności numerów, jeden wiersz: numer u, dwukropek i rosnąco numery sąsiednich wolnych pól, każdy poprzedzony spacją.'],
  ex: [['3 3\n..#\n#..\n..#', '1: 2\n2: 1 3\n3: 2 4 6\n4: 3\n5: 6\n6: 3 5', 'Pola 1 i 2 leżą w pierwszym wierszu, 3 i 4 w drugim, a 5 i 6 w trzecim. Z pola 3 można pójść w górę na 2, w prawo na 4 i w dół na 6.'],
    ['1 3\n.#.', '1:\n2:', 'Ściana rozdziela oba wolne pola, więc z żadnego nie ma ruchu.']] },
'Ile połączeń z jedną przesiadką?': {
  s: ['Między n miastami kursuje m dwukierunkowych linii autobusowych. Bajtek lubi podróże z dokładnie jedną przesiadką, czyli przejazd dwiema liniami: z miasta a do jakiegoś miasta c, a potem z c do b. Może też wrócić tą samą linią i skończyć tam, gdzie zaczął.', 'Dla każdej pary miast a i b policz, w ilu miastach c może się przesiąść.'],
  we: [nm('80', '3160', 'miast', 'linii'), e2('linię między miastami a i b') + ' Żadna linia się nie powtarza.'],
  wy: ['Tabela o n wierszach i n kolumnach. Liczba w wierszu a i kolumnie b mówi, w ilu miastach można się przesiąść w podróży z a do b.'],
  ex: [['4 4\n1 2\n2 3\n3 4\n4 1', '2 0 2 0\n0 2 0 2\n2 0 2 0\n0 2 0 2', 'Z miasta 1 do 3 można jechać przez 2 albo przez 4, stąd 2. Z miasta 1 do 2 nie da się dojechać dokładnie dwiema liniami. Z 1 do 1 można pojechać tam i z powrotem przez 2 albo 4.'],
    ['3 2\n1 2\n2 3', '1 0 1\n0 2 0\n1 0 1', 'Z miasta 1 do 3 jedzie się przez miasto 2. Z miasta 2 można pojechać do 1 lub do 3 i wrócić, stąd 2 na środku tabeli.']] },

/* ───── 5. DFS ───── */
'Ilu was tam jest?': {
  t: 'Ile miast odwiedzi Bajtek?',
  s: ['W Bajtocji jest n miast i m dwukierunkowych dróg. Bajtek mieszka w mieście k i chce odwiedzić jak najwięcej miast. Może jechać dowolnie długo i wracać do miast, w których już był.', 'Ile różnych miast może odwiedzić, licząc swoje?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i k (1 ≤ k ≤ n ≤ 5000, 0 ≤ m ≤ 10 000): liczba miast, liczba dróg i miasto Bajtka.', e2('drogę między miastami a i b')],
  wy: ['Jedna liczba: ile miast może odwiedzić Bajtek.'],
  ex: [['7 5 2\n1 2\n2 3\n3 1\n4 5\n6 3', '4', 'Z miasta 2 można dojechać do 1 i 3, a z 3 dalej do 6. Razem z miastem 2 to cztery miasta.'],
    ['3 1 3\n1 2', '1', 'Z miasta 3 nie wychodzi żadna droga, więc Bajtek zostaje u siebie.']] },
'Kto usłyszy plotkę?': {
  s: ['W szkole Bajtka plotki rozchodzą się według stałych zasad: jeśli uczeń a opowiada plotki uczniowi b, to zawsze powtórzy mu wszystko, co sam usłyszy. Nie musi to działać w drugą stronę.', 'Uczeń s wymyślił plotkę i od razu ją opowiedział. Kto w końcu będzie ją znał?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i s (1 ≤ s ≤ n ≤ 5000, 0 ≤ m ≤ 10 000): liczba uczniów, liczba zasad i numer autora plotki.', e2('że uczeń a opowiada plotki uczniowi b')],
  wy: ['Numery wszystkich uczniów, którzy poznają plotkę, razem z s, w kolejności rosnącej, oddzielone spacjami.'],
  ex: [['6 6 2\n1 2\n2 3\n3 5\n5 2\n4 6\n3 4', '2 3 4 5 6', 'Uczeń 2 mówi uczniowi 3, ten uczniom 4 i 5, a uczeń 4 uczniowi 6. Uczniowi 1 nikt nic nie opowiada.'],
    ['3 2 3\n1 2\n2 3', '3', 'Uczeń 3 słucha plotek, ale sam nikomu ich nie powtarza.']] },
'Największa grupa': {
  s: ['Dwaj uczniowie należą do tej samej grupy, jeśli się znają albo łączy ich łańcuszek znajomych. Dyrektor chce wiedzieć, na ile grup dzieli się szkoła i ilu uczniów liczy największa z nich.', 'Uczeń, który nikogo nie zna, tworzy jednoosobową grupę.'],
  we: [nm('5000', '10 000', 'uczniów', 'par znajomych'), e2('parę znajomych')],
  wy: ['Dwie liczby oddzielone spacją: liczba grup i liczba uczniów w największej grupie.'],
  ex: [['8 5\n1 2\n2 3\n4 5\n6 7\n7 3', '3 5', 'Grupy to {1, 2, 3, 6, 7}, {4, 5} i {8}. Największa liczy 5 uczniów.'],
    ['3 0', '3 1', 'Nikt nikogo nie zna, więc każdy tworzy własną grupę.']] },
'Numery składowych': {
  t: 'Czy da się dojechać?',
  s: ['W Bajtocji jest n miast i m dwukierunkowych dróg. Biuro podróży dostało q pytań od klientów. Każdy pyta o to samo: czy z miasta a da się dojechać samochodem do miasta b, być może przez inne miasta?', 'Odpowiedz wszystkim klientom.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i q (2 ≤ n ≤ 5000, 1 ≤ m, q ≤ 5000): liczba miast, dróg i pytań.', e2('drogę między miastami a i b'), 'W każdym z kolejnych q wierszy znajdują się dwie liczby a i b (1 ≤ a, b ≤ n): pytanie klienta.'],
  wy: ['Dla każdego pytania jeden wiersz: `TAK`, jeśli da się dojechać, albo `NIE` w przeciwnym razie.'],
  ex: [['6 4 3\n1 2\n2 3\n4 5\n5 6\n1 3\n3 4\n6 4', 'TAK\nNIE\nTAK', 'Z miasta 1 do 3 jedzie się przez 2, a z 6 do 4 przez 5. Między miastami 1, 2, 3 a miastami 4, 5, 6 nie ma żadnej drogi.'],
    ['3 1 2\n1 2\n1 3\n3 3', 'NIE\nTAK', 'Do miasta 3 nie prowadzi żadna droga, ale z miasta 3 do niego samego nie trzeba nigdzie jechać.']] },
'Czy jest cykl?': {
  s: ['W ogrodzie Bajtazara jest n altan i m ścieżek. Bajtazar lubi spacery, w których wychodzi z altany, idzie różnymi ścieżkami, żadną nie przechodzi drugi raz i wraca tam, skąd wyszedł.', 'Czy w jego ogrodzie taki spacer jest możliwy?'],
  we: [nm('5000', '10 000', 'altan', 'ścieżek'), e2('ścieżkę między altanami a i b') + ' Dwie altany łączy najwyżej jedna ścieżka.'],
  wy: [TN('taki spacer istnieje')],
  ex: [['6 5\n1 2\n2 3\n3 4\n4 2\n5 6', 'TAK', 'Bajtazar może wyjść z altany 2, przejść przez 3 i 4 i wrócić do 2.'],
    ['4 3\n1 2\n1 3\n1 4', 'NIE', 'Z altany 2, 3 lub 4 da się wrócić tylko tą samą ścieżką, którą się przyszło.']] },
'Wejście i wyjście': {
  s: ['Bajtek zwiedza jaskinię, w której jest n komór i m korytarzy, a z komory 1 da się dojść do każdej innej. Zaczyna w komorze 1. Z każdej komory idzie do komory o najmniejszym numerze, w której jeszcze nie był. Jeśli takiej nie ma, cofa się do komory, z której przyszedł. Kończy, gdy chce się cofnąć z komory 1.', 'Gdy Bajtek pierwszy raz wchodzi do komory u, zapisuje `+u`, a gdy cofa się z niej na dobre, zapisuje `-u`. Odtwórz jego notatki.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000): liczba komór i liczba korytarzy.', e2('korytarz między komorami a i b')],
  wy: ['Jeden wiersz z zapiskami Bajtka oddzielonymi spacjami.'],
  ex: [['5 5\n1 2\n1 3\n2 4\n3 4\n4 5', '+1 +2 +4 +3 -3 +5 -5 -4 -2 -1', 'Bajtek idzie 1, 2, 4, 3. Z komory 3 nie ma już dokąd pójść, więc cofa się do 4. Stamtąd idzie do 5, a potem cofa się kolejno do 4, 2 i 1.'],
    ['3 2\n1 3\n1 2', '+1 +2 -2 +3 -3 -1', 'Z komory 1 Bajtek idzie najpierw do 2, bo ma mniejszy numer, wraca i dopiero wtedy idzie do 3.']] },
'Kałuże po skosie': {
  s: ['Po ulewie na boisku szkolnym zostały kałuże. Boisko to prostokąt o n wierszach i m kolumnach. Mokre pola, które stykają się bokiem lub rogiem, należą do tej samej kałuży.', 'Ile kałuż jest na boisku?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 200): liczba wierszy i kolumn.', 'W każdym z kolejnych n wierszy znajduje się m znaków: `W` to pole mokre, a `.` to pole suche.'],
  wy: ['Jedna liczba: liczba kałuż.'],
  ex: [['4 6\nW..W..\n.W..W.\n......\nWW...W', '4', 'Dwie kałuże u góry mają po dwa pola stykające się rogiem. Na dole jest kałuża z dwóch pól po lewej i jedno mokre pole po prawej.'],
    ['2 2\nW.\n.W', '1', 'Oba mokre pola stykają się rogiem, więc to jedna kałuża.']] },

/* ───── 6. Etap szkolny ───── */
'Lajki': {
  s: ['W szkolnej aplikacji każdy z n uczniów ma jedno zdjęcie. Uczniowie dali sobie nawzajem m lajków, a jeden uczeń może polubić zdjęcie drugiego najwyżej raz.', 'Czyje zdjęcie zebrało najwięcej lajków? Przy remisie wygrywa uczeń z mniejszym numerem.'],
  we: [nm('1000', '10 000', 'uczniów', 'lajków'), e2('że uczeń a polubił zdjęcie ucznia b')],
  wy: ['Dwie liczby oddzielone spacją: numer zwycięzcy i liczba lajków pod jego zdjęciem.'],
  ex: [['4 6\n1 3\n2 3\n4 1\n3 1\n2 1\n1 2', '1 3', 'Zdjęcie ucznia 1 polubili uczniowie 2, 3 i 4. Zdjęcie ucznia 3 ma dwa lajki, a zdjęcie ucznia 2 jeden.'],
    ['2 0', '1 0', 'Nikt nie dał lajka, więc jest remis i wygrywa uczeń 1.']] },
'Kolorowa mapa': {
  s: ['Bajtek pokolorował mapę z n państwami. Na ładnej mapie państwa, które ze sobą sąsiadują, mają różne kolory.', 'Bajtek ma listę wszystkich m par sąsiadujących państw. Policz, ile z nich psuje mapę, bo oba państwa mają ten sam kolor.'],
  we: [nm('1000', '10 000', 'państw', 'par sąsiadów'), 'W drugim wierszu znajduje się n liczb całkowitych od 1 do 100: kolory kolejnych państw.', e2('że państwa a i b sąsiadują') + ' Każda para występuje najwyżej raz.'],
  wy: ['Jedna liczba: ile par sąsiadów ma ten sam kolor.'],
  ex: [['5 6\n1 2 1 3 2\n1 2\n2 3\n1 3\n3 4\n4 5\n2 5', '2', 'Państwa 1 i 3 mają kolor 1, a państwa 2 i 5 mają kolor 2. Pozostałe pary mają różne kolory.'],
    ['3 2\n1 2 1\n1 2\n2 3', '0', 'Państwa 1 i 3 mają ten sam kolor, ale ze sobą nie sąsiadują. Mapa jest ładna.']] },
'Latarnie': {
  s: ['W Bajtogrodzie jest n skrzyżowań i m ulic. Na k skrzyżowaniach stoją latarnie. Latarnia oświetla wszystkie ulice, które się przy niej zaczynają lub kończą.', 'Ile ulic jest ciemnych, czyli nie oświetla ich żadna latarnia?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i k (1 ≤ k ≤ n ≤ 1000, 0 ≤ m ≤ 10 000): liczba skrzyżowań, ulic i latarni.', 'W drugim wierszu znajduje się k różnych liczb: numery skrzyżowań, na których stoją latarnie.', e2('ulicę między skrzyżowaniami a i b')],
  wy: ['Jedna liczba: ile ulic jest ciemnych.'],
  ex: [['6 6 2\n2 5\n1 2\n2 3\n3 4\n4 5\n1 6\n1 3', '3', 'Latarnia na skrzyżowaniu 2 oświetla ulice 1–2 i 2–3, a latarnia na skrzyżowaniu 5 ulicę 4–5. Ciemne są ulice 3–4, 1–6 i 1–3.'],
    ['3 2 1\n2\n1 2\n2 3', '0', 'Obie ulice kończą się przy skrzyżowaniu 2, na którym stoi latarnia.']] },
'Podaj dalej': {
  s: ['Na podwórku n uczniów rzuca do siebie piłką. Każdy ma ulubionego kolegę: uczeń i zawsze rzuca piłkę do ucznia tᵢ.', 'Na początku piłkę trzyma uczeń s. Kto będzie ją trzymał po k rzutach?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, s i k (2 ≤ n ≤ 1000, 1 ≤ s ≤ n, 0 ≤ k ≤ 1000).', 'W drugim wierszu znajduje się n liczb całkowitych t₁, t₂, …, tₙ (1 ≤ tᵢ ≤ n, tᵢ ≠ i).'],
  wy: ['Jedna liczba: numer ucznia, który trzyma piłkę po k rzutach.'],
  ex: [['5 1 7\n3 1 4 2 1', '2', 'Piłka wędruje 1 → 3 → 4 → 2 → 1 → 3 → 4 → 2. Po siedmiu rzutach trzyma ją uczeń 2.'],
    ['3 2 0\n2 3 1', '2', 'Nikt jeszcze nie rzucił, więc piłkę wciąż trzyma uczeń 2.']] },
'Sąsiedzi w ławkach': {
  s: ['Klasa siedzi w n rzędach po m osób. Każdy uczeń należy do jednej grupy językowej, oznaczonej wielką literą. Na lekcji można rozmawiać tylko z osobą, która siedzi tuż obok w tym samym rzędzie albo bezpośrednio przed lub za nami.', 'Ile par uczniów z tej samej grupy językowej może ze sobą rozmawiać?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 100): liczba rzędów i liczba osób w rzędzie.', 'W każdym z kolejnych n wierszy znajduje się m wielkich liter: grupy językowe uczniów.'],
  wy: ['Jedna liczba: ile jest takich par.'],
  ex: [['3 4\nAABB\nACBB\nCCCA', '9', 'W tym samym rzędzie jest 5 takich par: dwie w pierwszym, jedna w drugim i dwie w trzecim. Jeden za drugim siedzą kolejne 4 pary.'],
    ['2 2\nAB\nBA', '0', 'Uczniowie z tej samej grupy siedzą na skos, więc nie mogą rozmawiać.']] },
'Kulka': {
  s: ['Górski teren to prostokąt o n wierszach i m kolumnach. Każde pole ma inną wysokość. Kulka leży na polu w wierszu a i kolumnie b. W każdym ruchu toczy się na najniższe z pól sąsiadujących z nią bokiem, o ile jest ono niższe od pola, na którym leży. W przeciwnym razie się zatrzymuje.', 'Gdzie zatrzyma się kulka i po ilu ruchach?'],
  we: ['W pierwszym wierszu znajdują się cztery liczby całkowite n, m, a i b (1 ≤ a ≤ n ≤ 100, 1 ≤ b ≤ m ≤ 100). Wiersze i kolumny numerujemy od 1.', 'W każdym z kolejnych n wierszy znajduje się m liczb całkowitych od 1 do 10⁹: wysokości pól. Wszystkie są różne.'],
  wy: ['Trzy liczby oddzielone spacjami: wiersz i kolumna pola, na którym kulka się zatrzyma, oraz liczba ruchów.'],
  ex: [['3 4 1 1\n9 8 12 11\n10 5 7 2\n6 4 3 1', '3 4 5', 'Kulka toczy się przez pola o wysokościach 9, 8, 5, 4, 3 i 1. Po pięciu ruchach zatrzymuje się w wierszu 3 i kolumnie 4.'],
    ['2 2 2 2\n4 3\n2 1', '2 2 0', 'Kulka od razu leży na polu niższym od obu sąsiadów, więc się nie rusza.']] },
'Drzewo genealogiczne': {
  s: ['Bajtazar założył wielki ród. Ma numer 1 i jest pierwszym pokoleniem. Pozostali członkowie rodu mają numery od 2 do n w kolejności urodzenia, a dla każdego znamy numer rodzica. Dzieci osoby z pokolenia p należą do pokolenia p + 1.', 'Ile pokoleń ma ród i ile osób należy do najmłodszego z nich?'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (2 ≤ n ≤ 5000): liczba osób w rodzie.', 'W drugim wierszu znajduje się n − 1 liczb całkowitych: numery rodziców osób 2, 3, …, n. Rodzic ma zawsze mniejszy numer niż dziecko.'],
  wy: ['Dwie liczby oddzielone spacją: liczba pokoleń i liczba osób w ostatnim pokoleniu.'],
  ex: [['7\n1 1 2 2 4 3', '4 1', 'Pokolenia to {1}, {2, 3}, {4, 5, 7} i {6}. W ostatnim jest tylko osoba 6.'],
    ['4\n1 1 1', '2 3', 'Bajtazar ma troje dzieci, a one nie mają jeszcze własnych.']] },
'Ile autokarów?': {
  s: ['Na wycieczkę jedzie n uczniów. Uczniowie, którzy się znają, muszą jechać tym samym autokarem. Osoby, które nie są połączone nawet przez wspólnych znajomych, wolą jechać osobno.', 'Autokary są tak duże, że każda grupa się zmieści. Ile autokarów trzeba zamówić?'],
  we: [nm('1000', '10 000', 'uczniów', 'par znajomych'), e2('parę znajomych')],
  wy: ['Jedna liczba: ile autokarów trzeba zamówić.'],
  ex: [['7 4\n1 2\n2 3\n4 5\n6 5', '3', 'Pierwszym autokarem jadą uczniowie 1, 2 i 3, drugim 4, 5 i 6, a trzecim sam uczeń 7.'],
    ['3 3\n1 2\n2 3\n1 3', '1', 'Wszyscy się znają, więc wystarczy jeden autokar.']] },
'Odcięte miasta': {
  s: ['Po burzy w Bajtocji czynnych jest tylko m dwukierunkowych dróg. Ze stolicy, czyli miasta 1, mają wyruszyć ciężarówki z pomocą. Do niektórych miast nie da się jednak dojechać.', 'Wypisz numery tych miast, żeby król mógł wysłać do nich śmigłowce.'],
  we: [nm('1000', '10 000', 'miast', 'czynnych dróg'), e2('czynną drogę między miastami a i b')],
  wy: ['Numery miast, do których nie da się dojechać ze stolicy, w kolejności rosnącej, oddzielone spacjami. Jeśli da się dojechać wszędzie, wypisz `BRAK`.'],
  ex: [['6 4\n1 2\n2 4\n3 5\n4 1', '3 5 6', 'Ze stolicy można dojechać do miast 2 i 4. Miasta 3 i 5 są połączone tylko ze sobą, a miasto 6 z nikim.'],
    ['3 2\n1 2\n2 3', 'BRAK', 'Do miasta 2 prowadzi droga ze stolicy, a do miasta 3 dojeżdża się przez miasto 2.']] },
'Labirynt': {
  s: ['Robot Bajtka stoi w labiryncie o n wierszach i m kolumnach. Potrafi przejść o jedno pole w górę, w dół, w lewo lub w prawo, ale nie przejdzie przez ścianę ani nie wyjdzie poza labirynt.', 'Czy robot może dotrzeć do stacji ładowania?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 100): liczba wierszy i kolumn.', 'W każdym z kolejnych n wierszy znajduje się m znaków: `.` to korytarz, `#` to ściana, `S` to robot, a `K` to stacja ładowania. Znaki `S` i `K` występują dokładnie raz.'],
  wy: [TN('robot może dotrzeć do stacji')],
  ex: [['4 6\nS.#...\n.##.#.\n....#K\n##.##.', 'TAK', 'Robot schodzi dwa pola w dół, idzie trzy pola w prawo, wchodzi na samą górę, przechodzi do ostatniej kolumny i schodzi do stacji.'],
    ['2 3\nS#.\n##K', 'NIE', 'Robot jest otoczony ścianami i nie może się ruszyć.']] },
'Zerwany most': {
  s: ['Bajtek mieszka w mieście 1, a jego babcia w mieście n. Między miastami jest m dwukierunkowych dróg. W nocy powódź zerwała most na drodze numer k i nie da się nią przejechać. Drogi są ponumerowane od 1 w kolejności, w jakiej podano je na wejściu.', 'Czy Bajtek nadal może dojechać do babci?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i k (2 ≤ n ≤ 1000, 1 ≤ k ≤ m ≤ 10 000): liczba miast, liczba dróg i numer zamkniętej drogi.', e2('drogę między miastami a i b') + ' Dwa miasta łączy najwyżej jedna droga.'],
  wy: [TN('z miasta 1 da się dojechać do miasta n')],
  ex: [['5 5 4\n1 2\n2 3\n3 1\n3 4\n4 5', 'NIE', 'Zamknięta jest droga 3–4, a tylko nią można było dostać się do miast 4 i 5.'],
    ['3 3 1\n1 3\n1 2\n2 3', 'TAK', 'Zamknięta jest droga 1–3, ale Bajtek może pojechać przez miasto 2.']] },
'Ciężarówka': {
  s: ['Ciężarówka z zabawkami waży t ton i ma dojechać z miasta 1 do miasta n. Na każdej z m dwukierunkowych dróg jest most o podanej nośności. Ciężarówka może przejechać drogą tylko wtedy, gdy nośność mostu jest nie mniejsza niż t.', 'Czy zabawki dotrą na miejsce?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i t (2 ≤ n ≤ 1000, 0 ≤ m ≤ 10 000, 1 ≤ t ≤ 10⁹): liczba miast, liczba dróg i waga ciężarówki.', e3('na drodze między a i b jest most o nośności w ton', 'w')],
  wy: [TN('ciężarówka może dojechać do miasta n')],
  ex: [['5 6 8\n1 2 10\n2 3 5\n2 4 8\n4 3 9\n3 5 12\n1 5 7', 'TAK', 'Ciężarówka jedzie przez miasta 1, 2, 4, 3 i 5. Mosty na tej trasie mają nośność 10, 8, 9 i 12. Prosta droga 1–5 odpada, bo jej most wytrzyma tylko 7 ton.'],
    ['2 1 5\n1 2 4', 'NIE', 'Jedyny most ma nośność 4 ton, a ciężarówka waży 5.']] },
'Kret i skarby': {
  s: ['Pod ogrodem Bajtazara zakopane są skarby. Ogród to prostokąt o n wierszach i m kolumnach, a kret startuje w lewym górnym rogu. Może chodzić w górę, w dół, w lewo i w prawo tyle, ile chce, ale nie przejdzie przez kamienie.', 'Kret zabiera każdy skarb, na który trafi. Jaką największą łączną wartość może zebrać?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 100): liczba wierszy i kolumn.', 'W każdym z kolejnych n wierszy znajduje się m znaków: `.` to ziemia, `#` to kamień, a cyfra od 1 do 9 to skarb o takiej wartości. W lewym górnym rogu nie ma kamienia.'],
  wy: ['Jedna liczba: największa łączna wartość skarbów, które może zebrać kret.'],
  ex: [['4 5\n.3#9.\n#..#.\n2#.5#\n1.#.7', '15', 'Kret zbierze skarby o wartości 3, 5 i 7. Do skarbów 9, 2 i 1 nie dojdzie, bo odgradzają je kamienie.'],
    ['2 2\n.#\n#9', '0', 'Kret nie może się ruszyć, bo z obu stron ma kamienie.']] },
'Największe jezioro': {
  s: ['Satelita zrobił zdjęcie Bajtocji i podzielił je na n wierszy i m kolumn. Na każdym polu jest woda albo ląd. Pola wody, które stykają się bokiem, należą do tego samego jeziora.', 'Ile pól ma największe jezioro?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 100): liczba wierszy i kolumn.', 'W każdym z kolejnych n wierszy znajduje się m znaków: `W` to woda, a `.` to ląd.'],
  wy: ['Jedna liczba: ile pól ma największe jezioro, albo `0`, jeśli na zdjęciu nie ma wody.'],
  ex: [['4 6\nWW..W.\n.W.WW.\n....W.\nW...W.', '5', 'Jezioro po prawej ma 5 pól, jezioro w lewym górnym rogu 3 pola, a to w lewym dolnym rogu jedno.'],
    ['1 3\n...', '0', 'Na zdjęciu jest sam ląd.']] },
};
