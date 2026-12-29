// Materiały i zadania z zewnętrznych sprawdzarek do lekcji „DP na drzewach” (algorytmy/generator/dp-na-drzewach.js).
// Poziomy 1–5: 1 rozgrzewka, 2 podstawy, 3 poziom II etapu, 4 trudny II etap / finał, 5 finał i laureat.
// Opisy mówią, o co chodzi w zadaniu, i nie zdradzają rozwiązania. Nazwy i rankingi z API Codeforces i AtCoder Problems (29.12.2026).
const CF = (id) => { const [, k, l] = id.match(/^(\d+)(.+)$/); return `https://codeforces.com/problemset/problem/${k}/${l}`; };
const AC = (id) => { const i = id.lastIndexOf('_'); return `https://atcoder.jp/contests/${id.slice(0, i)}/tasks/${id}`; };
const CSES = (id) => `https://cses.fi/problemset/task/${id}`;
const SZ = (id) => `https://szkopul.edu.pl/problemset/problem/${id}/site/`;
const YT = (id) => `https://www.youtube.com/watch?v=${id}`;
const KSIAZKI = { 6: '20110731/oi6', 10: '20110811/oi10', 11: '20110811/oi11', 15: '20110704/oi15-b5', 16: '20110704/oi16', 18: '20120215/oi18', 20: '20140306/oi20', 21: '20151031/oi21', 22: '20160825/oi22', 23: '20171006/oi23' };
const ksiazka = (ed) => ['książeczka OI', `https://oi.edu.pl/media/attachment/${KSIAZKI[ed]}.pdf`];
const film = (id) => ['omówienie', YT(id)];

const cf = (nazwa, id, ocena, poziom, opis) => ({ nazwa, url: CF(id), skad: `Codeforces ${id}`, ocena, poziom, opis });
const ac = (nazwa, id, skad, ocena, poziom, opis) => ({ nazwa, url: AC(id), skad: `AtCoder ${skad}`, ocena, poziom, opis });
const cses = (nazwa, id, poziom, opis) => ({ nazwa, url: CSES(id), skad: 'CSES', poziom, opis });
const oi = (nazwa, id, skad, poziom, opis, omowienie) => ({ nazwa, url: SZ(id), skad, poziom, opis, omowienie, oi: true });

// zadania[część] — od najłatwiejszego
const zadania = {
    1: [
        cf('Party', '115A', 900, 1, 'Podziel pracowników na jak najmniej grup, tak żeby nikt nie był w grupie ze swoim szefem ani szefem szefa.'),
        ac('Simple path', 'abc270_c', 'ABC 270 C', 625, 1, 'Wypisz wszystkie wierzchołki na drodze z X do Y.'),
        ac('Ki', 'abc138_d', 'ABC 138 D', 920, 1, 'Wiele razy dodajesz liczbę całemu poddrzewu. Podaj końcowe wartości.'),
        cf('Kefa and Park', '580C', 1500, 2, 'Do ilu restauracji w liściach dojdziesz z korzenia, jeśli po drodze nie może być zbyt wielu kotów z rzędu?'),
        oi('Wielka firma', '4jorwHZSZAjtdY3g2-R7hY1H', 'VII OIG, drużynowe', 2, 'Kogo wyróżnić w firmie, żeby suma ocen wyróżnionych była największa?'),
    ],
    2: [
        cses('Subordinates', 1674, 1, 'Dla każdego pracownika podaj liczbę wszystkich jego podwładnych, także pośrednich.'),
        cf('White-Black Balanced Subtrees', '1676G', 1300, 1, 'Ile poddrzew ma tyle samo wierzchołków białych co czarnych?'),
        ac('Erase Leaves', 'abc333_d', 'ABC 333 D', 704, 1, 'Usuwasz po jednym liściu. Po ilu ruchach najwcześniej zniknie wierzchołek 1?'),
        cf('Decorate Apple Tree', '1056D', 1600, 2, 'Rozdaj kolory liściom jabłoni. Dla każdego k podaj, ile kolorów trzeba, by k gałęzi było różnobarwnych.'),
        cf("Cut 'em all!", '982C', 1500, 2, 'Usuń jak najwięcej krawędzi, tak żeby każda część miała parzystą liczbę wierzchołków.'),
        ac('Subtree K-th Max', 'abc239_e', 'ABC 239 E', 1084, 2, 'Podaj k-tą największą liczbę w poddrzewie. Zapytań jest dużo, k jest małe.'),
        cf('Tree Cutting (Easy Version)', '1118F1', 1800, 2, 'Ile krawędzi po usunięciu całkowicie oddziela czerwone wierzchołki od niebieskich?'),
        cf('Linova and Kingdom', '1336A', 1600, 2, 'Wybierz k miast przemysłowych, aby suma radości posłańców jadących do stolicy była największa.'),
    ],
    3: [
        cf('Infected Tree', '1689C', 1600, 2, 'Infekcja schodzi z korzenia drzewa binarnego. Co minutę usuwasz jeden wierzchołek. Ile ocalisz?'),
        cf('Zero Tree', '274B', 1800, 3, 'Jednym ruchem zmieniasz o 1 wszystkie liczby w spójnym kawałku z wierzchołkiem 1. Ile ruchów, by wyzerować drzewo?'),
        cf('Serval and Rooted Tree', '1153D', 1900, 3, 'Każdy węzeł bierze minimum albo maksimum z dzieci. Rozdaj liczby liściom, żeby w korzeniu wyszło najwięcej.'),
        oi('Sabotaż', 'CUjJDGGSEZmO7HvdZU4FKrL6', 'XXIV OI, I etap', 3, 'Bunt rozchodzi się po hierarchii firmy. Znajdź najmniejszy próg, przy którym jeden sabotażysta pociągnie najwyżej k osób.'),
        oi('Mrowisko', 'J5f8YHtUsaMdtOdfx0QoHKe0', 'XXI OI, III etap', 4, 'Grupy mrówek wchodzą liśćmi i dzielą się w każdej komorze. Ile mrówek zje mrówkojad stojący w jednym korytarzu?', ksiazka(21)),
    ],
    4: [
        cf("Parsa's Humongous Tree", '1528A', 1600, 2, 'Każdy wierzchołek dostaje liczbę ze swojego przedziału. Suma różnic na krawędziach ma być największa.'),
        cses('Tree Matching', 1130, 2, 'Wybierz jak najwięcej krawędzi, tak żeby żadne dwie nie miały wspólnego końca.'),
        oi('Trójkolorowe drzewa binarne', 'gY1bzw_nFz7hgIqFDd5wbObx', 'VI OI, III etap', 3, 'Pokoloruj drzewo binarne trzema kolorami. Ile najwięcej i ile najmniej wierzchołków może być zielonych?', ksiazka(6)),
        cf('Weight the Tree', '1646D', 2000, 3, 'Nadaj wierzchołkom dodatnie wagi, żeby jak najwięcej z nich było równych sumie wag sąsiadów.'),
    ],
    5: [
        ac('Independent Set', 'dp_p', 'DP Contest P', null, 2, 'Na ile sposobów pomalować drzewo na biało i czarno, żeby dwa czarne nie sąsiadowały?'),
        cf('Sasha and a Walk in the City', '1929D', 1900, 3, 'Ile jest zbiorów niebezpiecznych skrzyżowań, w których żadna trasa nie mija więcej niż dwóch?'),
        cf('Appleman and Tree', '461B', 2000, 3, 'Na ile sposobów usunąć krawędzie, żeby w każdej części był dokładnie jeden czarny wierzchołek?'),
        ac('木 (Drzewo)', 'tdpc_tree', 'Typical DP N', null, 3, 'W ilu kolejnościach można narysować krawędzie drzewa, jeśli rysunek ma być cały czas spójny?'),
        oi('Bitada', 'wOKsnzwNqHqXqiX6m3AkufgX', 'XXXII OI, I etap', 4, 'Na ile sposobów da się rozpiąć jedno małe drzewo w drugim? Wynik podaj modulo K.'),
        cf('Independent Set', '1332F', 2500, 4, 'Zsumuj liczbę zbiorów niezależnych po wszystkich grafach, które powstają z drzewa przez usuwanie krawędzi.'),
    ],
    6: [
        cses('Tree Diameter', 1131, 2, 'Podaj długość najdłuższej ścieżki w drzewie.'),
        cf('Tree Destruction', '2050G', 1900, 2, 'Usuń z drzewa jedną ścieżkę, tak żeby zostało jak najwięcej części.'),
        cf('The Fair Nut and the Best Path', '1083A', 1800, 2, 'Na drogach spalasz paliwo, w miastach je kupujesz. Z jaką największą ilością możesz skończyć trasę?'),
        oi('Parada', '1QaUWE_ePAmitZjgAszOVD1U', 'XXIII OI, III etap', 3, 'Wybierz trasę parady, przy której trzeba zagrodzić najwięcej bocznych ulic.', ksiazka(23)),
        cf('Three Paths on a Tree', '1294F', 2000, 3, 'Wybierz trzy wierzchołki, żeby łączące je ścieżki zajmowały jak najwięcej krawędzi.'),
        cf('Anton and Tree', '734E', 2100, 3, 'Jednym kliknięciem przemalowujesz jednobarwny kawałek. Ile kliknięć, żeby całe drzewo miało jeden kolor?'),
        ac('Diameter set', 'abc221_f', 'ABC 221 F', 2093, 3, 'Ile jest zbiorów wierzchołków, w których każde dwa leżą od siebie tak daleko, jak to możliwe w tym drzewie?'),
        oi('Wakacje Bajtazara', 'pXcijJbDyC_jRAjkoxBH9sCO', 'XXVII OI, II etap', 4, 'Zaplanuj trasę zwiedzania miast o największej łącznej atrakcyjności.'),
    ],
    7: [
        cf('Maximum Distributed Tree', '1401D', 1800, 2, 'Rozdaj liczby krawędziom, znając ich iloczyn. Suma długości wszystkich ścieżek ma być największa.'),
        cf('Sergey and Subway', '1060E', 2000, 3, 'Dodano tunele między stacjami odległymi o 2. Podaj sumę odległości między wszystkimi parami.'),
        ac('Surrounded Nodes', 'abc149_f', 'ABC 149 F', 2208, 3, 'Każdy wierzchołek losowo jest czarny albo biały. Ile średnio białych leży wewnątrz czarnego kawałka?'),
        oi('Przelewy', 'o4N9I1hFMnpCUm0sjmIEYx_2', 'XXV OI, II etap (próbne)', 3, 'Jednym ruchem konto wysyła po bajtalarze każdemu sąsiadowi. Ile ruchów trzeba, żeby salda się zgodziły?', film('kipf7jUYKhM')),
        oi('Dwukolorowe drzewo', '8AZqLg3upOMpqfRyarndoGwY', 'XXXIII OI, II etap', 4, 'Pomaluj połowę wierzchołków na biało, a połowę na czarno, żeby suma odległości w parach jednego koloru była jak największa.'),
    ],
    8: [
        ac('Distance Sums 2', 'abc220_f', 'ABC 220 F', 1304, 2, 'Dla każdego wierzchołka podaj sumę odległości do wszystkich pozostałych.'),
        cses('Tree Distances II', 1133, 2, 'To samo co wyżej, w wersji z CSES. Dobre na drugie podejście z pamięci.'),
        ac('Minimize Sum of Distances', 'abc348_e', 'ABC 348 E', 1347, 2, 'Wierzchołki mają wagi. Wybierz miejsce o najmniejszej łącznej ważonej odległości.'),
        cf('Choosing Capital for Treeland', '219D', 1700, 2, 'Drogi są jednokierunkowe. Które miasto na stolicę wymaga odwrócenia najmniejszej liczby dróg?'),
        oi('Stacja', '7Pd1uIyue3oHambW1v-ADJDN', 'XV OI, III etap', 3, 'Znajdź stację, z której suma odległości do wszystkich pozostałych jest największa.', ksiazka(15)),
        cf('Tree with Maximum Cost', '1092F', 1900, 3, 'Wybierz wierzchołek, dla którego suma „waga razy odległość” jest największa.'),
        cf('Tree Painting', '1187E', 2100, 3, 'Malujesz drzewo od wybranego miejsca i zbierasz punkty za wielkość niepomalowanego kawałka. Ile najwięcej uzbierasz?'),
        oi('Mudstock', 'x9RNkgNzmCv2JLyWwqZo4wMG', 'II OI, II etap', 3, 'W której osadzie urządzić festiwal, żeby łączny koszt dojazdu był najmniejszy?'),
    ],
    9: [
        cses('Tree Distances I', 1132, 2, 'Dla każdego wierzchołka podaj odległość do najdalszego.'),
        ac('Expensive Expense', 'abc222_f', 'ABC 222 F', 1934, 3, 'Za przejazd i za zwiedzanie płaci się osobno. Dla każdego miasta podaj najdroższą wycieczkę.'),
        cf('Maximum White Subtree', '1324F', 1800, 3, 'Dla każdego wierzchołka znajdź spójny kawałek z największą przewagą białych nad czarnymi.'),
        cf('Book of Evil', '337D', 2000, 3, 'Księga działa na odległość d. W ilu osadach może leżeć, jeśli wiadomo, które są porażone?'),
        ac('Subtree', 'dp_v', 'DP Contest V', null, 3, 'Dla każdego v policz spójne czarne kawałki, które zawierają v. Moduł M nie musi być liczbą pierwszą.'),
        ac('Distributing Integers', 'abc160_f', 'ABC 160 F', 2048, 3, 'Dla każdego startu policz, w ilu kolejnościach można numerować drzewo, dokładając sąsiadów.'),
        oi('Sekretna siatka szpiegowska', 'M5EPzVfvAKwnN31w8f50oiQ9', 'XXXII OI, II etap (próbne)', 4, 'Znasz sam kształt siatki szpiegów. Wskaż k osób, wśród których z największą szansą jest założyciel.'),
        cf('Road Improvement', '543D', 2300, 4, 'Dla każdej stolicy policz, na ile sposobów naprawić drogi, żeby każda trasa miała najwyżej jedną złą.'),
        cf('Centroids', '708C', 2300, 4, 'Które wierzchołki mogą zostać centroidem, jeśli wolno przepiąć jedną krawędź?'),
        oi('Modernizacja autostrady', 'z0rincXf7fi157ycO_Sl0bCb', 'XXII OI, III etap', 5, 'Rozbierz jeden odcinek i zbuduj inny, żeby najdłuższa trasa była jak najkrótsza, a potem jak najdłuższa.', ksiazka(22)),
        oi('Bieg na orientację', 'gPL0xic-gbrQ1I4ZhvzNwhhj', 'XXVII OI, III etap', 5, 'Znajdź trzy punkty kontrolne w zadanych odległościach od siebie. Zapytań jest wiele.'),
    ],
    10: [
        cf('The Omnipotent Monster Killer', '1988D', 2000, 3, 'W jednej rundzie nie wolno zabić dwóch sąsiednich potworów, a żywe zadają obrażenia. Zminimalizuj ich sumę.'),
        cf('Maximum Weight Subset', '1249F', 2200, 3, 'Wybierz wierzchołki o największej sumie wag, żeby każde dwa dzieliło więcej niż k krawędzi.'),
        oi('Płytki drukowane', 'cRSS8Jz7vu1AEs31kY0DdIvE', 'X OI, I etap', 4, 'Ile najmniej połączeń trzeba poprowadzić górną stroną płytki opisanej wzorem?', ksiazka(10)),
        cf('Up and Down the Tree', '1065F', 2500, 4, 'Z liścia możesz wrócić najwyżej o k poziomów. Ile różnych liści odwiedzisz?'),
        oi('Nadajniki', 'sKmyIHBMNi9EV3WO6GQ4xoFt', 'XXIII OI, I etap', 4, 'Rozstaw jak najmniej nadajników, żeby w każdym korytarzu budynku był dobry zasięg.', ksiazka(23)),
        oi('Gaśnice', 'b6w9exQhg7_bIqOTUqj3cTGk', 'XVI OI, I etap', 4, 'Gaśnica obsłuży najwyżej s pokojów w odległości najwyżej k. Ile gaśnic wystarczy?', ksiazka(16)),
    ],
    11: [
        oi('Domek z kart', 'LdXEESx2SJmtrU_CkvAXwXNh', 'III OIG, II etap', 3, 'Zdejmij z domku kilka kart o największej sumie tak, żeby się nie zawalił.'),
        cf("Helga Hufflepuff's Cup", '855C', 2000, 3, 'Pokoloruj skarbce typami. Najwyższych typów może być najwyżej x i mają one swoje wymagania wobec sąsiadów.'),
        ac('Components', 'abc287_f', 'ABC 287 F', 2034, 3, 'Dla każdego k policz podzbiory wierzchołków, które rozpadają się na dokładnie k części.'),
        ac('Tree Patrolling', 'abc207_f', 'ABC 207 F', 2398, 3, 'Dla każdego k policz rozstawienia strażników, które pilnują dokładnie k wierzchołków.'),
        cf('Karen and Supermarket', '815C', 2400, 4, 'Kuponu użyjesz dopiero po użyciu kuponu, od którego zależy. Ile towarów kupisz za b złotych?'),
        cf('Diameter Cuts', '1499F', 2400, 4, 'Ile zbiorów krawędzi po usunięciu zostawia same części o średnicy najwyżej k?'),
        cf('Miss Punyverse', '1280D', 2500, 4, 'Podziel drzewo na m obszarów, żeby w jak największej liczbie z nich wygrała twoja kandydatka.'),
        oi('Polaryzacja', 'vG3DC9--8cjl4sPNwjBj9ag6', 'XX OI, III etap', 5, 'Skieruj krawędzie drzewa. Ile najmniej i ile najwięcej może być par (u, v), w których z u dojdziesz do v?', ksiazka(20)),
        cf('Vladislav and a Great Legend', '1097G', 3000, 5, 'Zsumuj k-te potęgi rozmiarów najmniejszych poddrzew łączących wszystkie podzbiory wierzchołków.'),
    ],
    12: [
        ac('Tree and Hamilton Path 2', 'abc361_e', 'ABC 361 E', 1213, 2, 'Odwiedź wszystkie miasta, zaczynając i kończąc, gdzie chcesz. Jaka jest najkrótsza trasa?'),
        oi('FarmerCraft', 'vxIJvdKsTWZup9JYnSgRZPT3', 'XXI OI, III etap (próbne)', 4, 'Listonosz rozwozi grę do wszystkich domów, a każdy instaluje ją po swojemu. Kiedy najwcześniej wszyscy skończą?', ksiazka(21)),
        oi('Przeglądarka internetowa', '85EZxXkAIIDTTesxBDBh-g9l', 'XXXIII OI, I etap', 4, 'Przeglądarka podpowiada adresy. Ile najmniej klawiszy naciśniesz, żeby odwiedzić wszystkie strony?'),
    ],
    13: [
        cf('Dog Snacks', '1453E', 2300, 3, 'Pies zawsze biegnie do najbliższej przekąski. Jaki najmniejszy zasięg węchu wystarczy, żeby zjadł wszystkie i wrócił?'),
        oi('Łuk triumfalny', 'jgCcEjQu3kdpM4BmxA6GujfX', 'XX OI, II etap', 3, 'Ile ekip wystarczy, żeby w każdym mieście stał łuk, zanim przyjedzie do niego król?', ksiazka(20)),
        oi('Dynamit', 'JaAJ5t9WezcTv8GcwGAqAW_6', 'XVIII OI, III etap (próbne)', 4, 'Podpal m komór jaskini, żeby ostatni dynamit wybuchł jak najwcześniej.', ksiazka(18)),
        oi('Sznurki', 'NErcM2BwzuaZlcj9bIMblIXf', 'XI OI, I etap', 4, 'Zbuduj model drzewa z najmniejszej liczby sznurków, tak żeby najdłuższy był jak najkrótszy.', ksiazka(11)),
        cf('Preorder Test', '627D', 2600, 4, 'Ustal kolejność odwiedzania, żeby najmniejsza z k pierwszych liczb była jak największa.'),
        oi('Park linowy', 'cjFRBobRWAkz8vO_c9ocKF3c', 'XXX OI, III etap', 5, 'Dobierz wysokości podestów do tyrolek i mostów, żeby najwyższy podest był jak najniżej.', film('bPgfZ9KhkAU')),
    ],
    14: [
        ac('Path Decomposition of a Tree', 'abc397_e', 'ABC 397 E', 1484, 2, 'Czy drzewo da się pociąć na ścieżki, z których każda ma dokładnie K wierzchołków?'),
        ac('Select Edges', 'abc259_f', 'ABC 259 F', 1961, 3, 'Wybierz krawędzie o największej sumie, ale przy każdym wierzchołku nie więcej, niż mu wolno.'),
        ac('Cleaning', 'agc010_c', 'AGC 010 C', 2346, 3, 'Ruch zabiera po kamieniu z całej ścieżki między dwoma liśćmi. Czy da się zabrać wszystkie?'),
        oi('Agenci', 'weKRWGa1NgLNHT1WLDo5ohuH', 'XXIX OI, II etap', 4, 'Kilku agentów ma razem odwiedzić wszystkie domy. Zminimalizuj ich łączny czas.', film('-CorxZMfhfU')),
        cf('Nastia Plays with a Tree', '1521D', 2500, 4, 'Usuwaj i dodawaj krawędzie, aż z drzewa zrobi się jedna ścieżka. Zrób to w jak najmniejszej liczbie ruchów.'),
        cf('The Chocolate Spree', '633F', 2600, 4, 'Dwie osoby zbierają czekoladki, idąc dwiema rozłącznymi ścieżkami. Ile najwięcej zbiorą razem?'),
        oi('Wyjścia ewakuacyjne', '89019WebQziwBUs7fTVV_lrA', 'XXXI OI, III etap', 5, 'Rozmieść jak najmniej wyjść, żeby wszyscy zdążyli korytarzami o ograniczonej pojemności.'),
    ],
    15: [
        cses('Distinct Colors', 1139, 3, 'Ile różnych kolorów jest w każdym poddrzewie?'),
        oi('Złote jabłko', 'ZXKiCopRuLe5diKPU0oMNgNn', 'X OIG, I etap', 3, 'Dla każdej gałęzi policz sumę kwadratów liczebności kolorów wszystkich owoców na niej.'),
        cf('Lomsat gelral', '600E', 2300, 3, 'Dla każdego poddrzewa zsumuj kolory, które występują w nim najczęściej.'),
        oi('Hotele', '3_L6ZY7G-HX2CT7tYvkio8wH', 'XXI OI, I etap', 3, 'Ile jest trójek miast, w których każde dwa dzieli ta sama odległość?', film('guUPR-RUUYg')),
        cf('Dominant Indices', '1009F', 2300, 4, 'Na której głębokości poddrzewa jest najwięcej wierzchołków? Odpowiedz dla każdego poddrzewa.'),
        oi('Rotacje na drzewie', 'OELzSaMp2K7WAgCzcYYaKI1b', 'XVIII OI, II etap', 4, 'Zamieniaj dzieci miejscami, żeby liście czytane od lewej miały jak najmniej inwersji.', ksiazka(18)),
        oi('Dostawca pizzy', 'q_HBwDECevrQ2iQh1wT6ssx2', 'XXIV OI, III etap (próbne)', 5, 'Zaplanuj kursy dostawcy po drzewie ulic, żeby łączna trasa była jak najkrótsza.'),
    ],
    16: [
        ac('Minimum Steiner Tree', 'abc368_d', 'ABC 368 D', 816, 1, 'Zostaw jak najmniej wierzchołków, ale tak, żeby wszystkie wybrane były połączone. Jedno zapytanie.'),
        ac('Sum of Tree Distance', 'abc359_g', 'ABC 359 G', 2099, 3, 'Zsumuj odległości między wszystkimi parami wierzchołków tego samego koloru.'),
        cf('Tree', '1111E', 2500, 4, 'Podziel wybrane wierzchołki na grupy, tak żeby nikt nie był w grupie ze swoim przodkiem.'),
        cf('Kingdom and its Cities', '613D', 2800, 5, 'Ile miast trzeba zdobyć, żeby ważne miasta z zapytania straciły ze sobą połączenie?'),
        oi('Kolacje', 'CACYTyPO4YJxyZzNumr0zr5e', 'XXVI OI, II etap', 5, 'Dwie osoby z różnych miast jedzą razem w restauracji wybranego rodzaju. Podaj najkrótszą łączną drogę.', film('27DLZ3ZCixI')),
    ],
    17: [
        cf('Roads in the Kingdom', '835F', 2500, 4, 'Dróg jest tyle, ile miast. Zamknij jedną, żeby najdłuższa trasa była jak najkrótsza.'),
        oi('Najdłuższe ścieżki', 't3TjK1MTsz8c5blVA_C8lwom', 'Obóz OIJ 2020, dzień 3', 4, 'Graf ma n wierzchołków i najwyżej n krawędzi. Jak długa jest najdłuższa z najkrótszych ścieżek i ile ich jest?'),
        { nazwa: 'Islands', url: 'https://oj.uz/problem/view/IOI08_islands', skad: 'IOI 2008', poziom: 4, opis: 'Z każdej wyspy zbudowano jeden most. Przejdź jak najdłuższą trasę, nie wracając na żadną wyspę.' },
        oi('Turystyka', 'QGvPmh3HPUW0aZHn6EZuV-l1', 'XXI OI, III etap', 5, 'Otwórz jak najtaniej punkty informacji, żeby każde miasto miało punkt u siebie albo u sąsiada.', ksiazka(21)),
        oi('Hydrorozgrywka', 'y9HM1ctDU8V8xLMRUYACDIRs', 'XXIII OI, I etap', 5, 'Dwaj gracze płyną po kanałach, każdym tylko raz. Kto wygra, zaczynając z danego miejsca?', ksiazka(23)),
    ],
    18: [
        cf('Dynamic Diameter', '1192B', null, 5, 'Wagi krawędzi się zmieniają. Po każdej zmianie podaj średnicę drzewa (CEOI 2019).'),
        oi('Sieć', 'HJ7uokbn3Syx9m9zRm_ZT_3L', 'XXVII OI, III etap', 5, 'W sieci serwerów pojawiają się wirusy i antywirusy. Odpowiadaj, jak ryzykowna jest dana trasa.'),
    ],
};

const wideo = (tytul, id, autor, czas, jezyk, po = '') => ({ typ: 'film', tytul, url: YT(id), autor, czas, jezyk, po });
const tekst = (tytul, url, autor, jezyk, po = '') => ({ typ: 'tekst', tytul, url, autor, jezyk, po });
const USACO = (s) => 'https://usaco.guide/' + s;

// materialy[część]: najpierw po polsku, potem po angielsku
const materialy = {
    1: [
        wideo('Odcinek 3: Drzewa — Kurs Algorytmiki 2024', 'LSScb6_uXhA', 'MAP', '1:28:43', 'PL', 'Wstęp do drzew. Obejrzyj, jeśli drzewo widzisz pierwszy raz w życiu.'),
        wideo('Drzewa — Poziom II (część 1)', 'M4Y8jV-Xg6Y', 'Olimpijskie Koło Informatyczne', '1:35:11', 'PL', 'Drzewa na poziomie olimpiady.'),
        wideo('Drzewa — Poziom II (część 2)', 'XbtrRI7-WO0', 'Olimpijskie Koło Informatyczne', '1:32:20', 'PL', 'Ciąg dalszy.'),
        tekst('Competitive Programmer’s Handbook, rozdział 14: Tree algorithms', 'https://cses.fi/book/book.pdf', 'Antti Laaksonen', 'EN', 'Kilka stron: przechodzenie drzewa, średnica, najdłuższe ścieżki.'),
    ],
    2: [
        wideo('Dynamiki na drzewach #8 — Poziom II', 'Tfp0J9kGTjA', 'Olimpijskie Koło Informatyczne', '48:11', 'PL', 'Zaczyna od pojęć i wielkości poddrzew, potem średnica i dwa zadania z kodem.'),
        wideo('DP on Trees: Subordinates', 'fGznXJ-LTbI', 'Kartik Arora', '8:36', 'EN', 'Rozwiązanie zadania Subordinates z listy niżej. Najpierw spróbuj sam.'),
    ],
    3: [
        wideo('Odcinek 6: Programowanie dynamiczne na drzewie — Kurs Algorytmiki 2024', 'hZ5OskCwe2Y', 'MAP', '1:31:21', 'PL', 'Główny wykład po polsku do części 3–6.'),
        wideo('Dynamiki na drzewach — Poziom II 2024/25', 'AvF39dxf9fE', 'Olimpijskie Koło Informatyczne', '37:52', 'PL', 'Krótszy wykład na ten sam temat.'),
        tekst('DP on Trees Tutorial', 'https://codeforces.com/blog/entry/20935', 'darkshadows (Codeforces)', 'EN', 'Najbardziej znany tekst o DP na drzewach. Dobry na powtórkę po częściach 3–5.'),
    ],
    4: [
        wideo('Zadania — Dynamiki na drzewach, Poziom II 2024/25', '8Qy8PHr5cUU', 'Olimpijskie Koło Informatyczne', '57:23', 'PL', 'Druga część zajęć: same zadania.'),
        tekst('DP on Trees — Introduction', USACO('gold/dp-trees'), 'USACO Guide', 'EN', 'Tree Matching rozpisane na dwa sposoby, z kodem.'),
        wideo('DP on Trees: Tree Matching', 'RuNAYVTn9qM', 'Kartik Arora', '22:01', 'EN', 'Rozwiązanie Tree Matching z CSES.'),
    ],
    5: [
        wideo('P – Independent Set', 'AIjUg0YmoT0', 'Nachiket Kanore', '13:38', 'EN', 'Rozwiązanie zadania P z AtCodera.'),
        wideo('DP on Trees: Appleman and Tree', 'gj0zp--fBL8', 'Kartik Arora', '33:25', 'EN', 'Rozwiązanie trudniejszego zadania z tej części.'),
    ],
    6: [
        wideo('Zadanie „Średnica drzewa” — Od podstaw #17', 'H8fWSWqe2m4', 'Olimpijskie Koło Informatyczne', '2:02:32', 'PL', 'Spokojne wprowadzenie na jednym zadaniu.'),
        wideo('DP on Trees: Tree Diameter', 'qNObsKl0GGY', 'Kartik Arora', '23:22', 'EN', 'Średnica policzona przez DP.'),
        wideo('Dynamiki na drzewach v1', 'SVFvX16JnFg', 'Olimpijskie Koło Informatyczne', '57:43', 'PL', 'Dodatkowy wykład, gdy chcesz usłyszeć to jeszcze raz.'),
    ],
    7: [
        wideo('Omówienie zadania „Przelewy”', 'kipf7jUYKhM', 'Olimpiada Informatyczna', '30:11', 'PL', 'Oficjalne omówienie. Obejrzyj po własnej próbie.'),
        wideo('DP on Trees: Distance in Tree', 'SOhZqL6HPjQ', 'Kartik Arora', '17:16', 'EN', 'Liczenie par w ich najwyższym wspólnym wierzchołku.'),
    ],
    8: [
        tekst('DP on Trees — Solving For All Roots', USACO('gold/all-roots'), 'USACO Guide', 'EN', 'Krótko i z kodem.'),
        wideo('DP on Trees: Tree Distances II', 'nGhE4Ekmzbc', 'Kartik Arora', '20:10', 'EN', 'Suma odległości dla każdego wierzchołka.'),
        wideo('Dynamiki na drzewach v2', 'SXISODGQhSE', 'Olimpijskie Koło Informatyczne', '1:12:47', 'PL', 'Kolejny wykład OKI o dynamikach na drzewach.'),
    ],
    9: [
        wideo('DP on Trees: Tree Distances I', 'N7e4CTfimkU', 'Kartik Arora', '25:54', 'EN', 'Najdalszy wierzchołek dla każdego startu.'),
        wideo('Rerooting DP on Trees Tutorial', '7_huTWwl5jM', 'Prince Gupta', '39:40', 'EN', 'Ogólny sposób na przekorzenianie.'),
        wideo('V – Subtree', 'kwoTL91rUr4', 'Nachiket Kanore', '20:14', 'EN', 'Rozwiązanie zadania V z AtCodera, w którym nie wolno dzielić.'),
    ],
    10: [
        wideo('#29 Dynamiki na drzewach — Poziom II', 'LDG-IQxq5bk', 'Olimpijskie Koło Informatyczne', '1:43:26', 'PL', 'Najdłuższy wykład OKI na ten temat.'),
        wideo('Zadania z Challenge — Dynamiki / Drzewa', 'KkxGH929UxI', 'Olimpijskie Koło Informatyczne', '1:21:29', 'PL', 'Omówienie zadań z dynamik i drzew.'),
    ],
    11: [
        tekst('Tree DP — część o plecaku na drzewie', 'https://en.oi-wiki.org/dp/tree/', 'OI Wiki', 'EN / ZH', 'Wzory i kod. Część tekstu jest po chińsku, tłumacz w przeglądarce wystarczy.'),
        tekst('O złożoności plecaka na drzewie: O(n²) i O(nk)', 'https://codeforces.com/blog/entry/156205', 'Codeforces', 'EN', 'Dowód, że łączenie tablic nie kosztuje O(n³).'),
    ],
    12: [
        tekst('Książeczka XXI OI', 'https://oi.edu.pl/media/attachment/20151031/oi21.pdf', 'Olimpiada Informatyczna', 'PL', 'Oficjalne opracowania zadań. FarmerCraft otwórz dopiero po własnej próbie.'),
    ],
    13: [
        wideo('Liczby względnie pierwsze, Parada, Park linowy — zajęcia #11', 't04trfRn0ng', 'Olimpijskie Koło Informatyczne', '47:49', 'PL', 'Dwa zadania z finału OI. Obejrzyj po własnej próbie.'),
        wideo('Omówienie zadania „Park linowy”', 'bPgfZ9KhkAU', 'Olimpiada Informatyczna', '7:21', 'PL', 'Oficjalne omówienie.'),
    ],
    14: [
        wideo('Omówienie zadania „Agenci”', '-CorxZMfhfU', 'Olimpiada Informatyczna', '15:19', 'PL', 'Oficjalne omówienie. Obejrzyj po własnej próbie.'),
    ],
    15: [
        tekst('Small-To-Large Merging', USACO('plat/merging'), 'USACO Guide', 'EN', 'Zbiory scalane mniejszy do większego, z kodem.'),
        wideo('DSU on Tree, Small to Large merging', '92unAh2APJ0', 'Vivek Gupta', '14:10', 'EN', 'Ta sama sztuczka na filmie.'),
        tekst('[Tutorial] Sack (dsu on tree)', 'https://codeforces.com/blog/entry/44351', 'Arpa (Codeforces)', 'EN', 'Odmiana bez dodatkowych zbiorów i długa lista zadań.'),
        wideo('Omówienie zadania „Hotele”', 'guUPR-RUUYg', 'Olimpiada Informatyczna', '6:43', 'PL', 'Oficjalne omówienie.'),
    ],
    16: [
        wideo('CP Tutorial: Virtual/Auxiliary Tree', 'czySm7bUHgY', 'Radoslav Dimitrov', '49:26', 'EN', 'Budowa drzewa wirtualnego od początku.'),
        tekst('Drzewo wirtualne', 'https://en.oi-wiki.org/graph/virtual-tree/', 'OI Wiki', 'ZH', 'Po chińsku, ale z bardzo dobrymi rysunkami i kodem.'),
        wideo('Omówienie zadania „Kolacje”', '27DLZ3ZCixI', 'Olimpiada Informatyczna', '51:37', 'PL', 'Oficjalne omówienie trudnego zadania z II etapu.'),
    ],
    17: [
        tekst('Książeczka XXIII OI', 'https://oi.edu.pl/media/attachment/20171006/oi23.pdf', 'Olimpiada Informatyczna', 'PL', 'Opracowanie Hydrorozgrywki, a także Nadajników i Parady.'),
    ],
    18: [
        wideo('Heavy-light decomposition — Poziom II', 'sV6Yz2YeNj0', 'Olimpijskie Koło Informatyczne', '1:29:58', 'PL', 'Potrzebne do DP ze zmianami.'),
        tekst('Dynamic DP', 'https://en.oi-wiki.org/dp/dynamic/', 'OI Wiki', 'EN / ZH', 'Zbiór niezależny, w którym wagi się zmieniają.'),
        wideo('Centroidy', '0OoYB412FIU', 'Olimpijskie Koło Informatyczne', '1:12:09', 'PL', 'Drugi sposób na pytania o ścieżki.'),
        wideo('Complete Trees Practice — Noob to Expert', 'mw2J6lvZZJ4', 'Colin Galen', '4:42:54', 'EN', 'Prawie pięć godzin samych zadań o drzewach.'),
    ],
};

// Całe kursy, zbiory zadań i książki
const kursy = [
    tekst('Książeczki Olimpiady Informatycznej', 'https://oi.edu.pl/l/42/', 'Olimpiada Informatyczna', 'PL', 'Oficjalne opracowania zadań z kolejnych edycji, do pobrania za darmo.'),
    wideo('Odcinek 2: Grafy i drzewa — Kurs Algorytmiki 2024', '8m36NE5CedM', 'MAP', '1:32:33', 'PL', 'Początek działu o grafach. Potem odcinek 3 (Drzewa) i 6 (DP na drzewie).'),
    tekst('USACO Guide: poziomy Gold i Platinum', USACO('gold/dp-trees'), 'USACO Guide', 'EN', 'Krótkie rozdziały z kodem i listami zadań. Drzewa są w kilku kolejnych rozdziałach.'),
    tekst('Seria „DP on Trees”', 'https://codeforces.com/blog/entry/79857', 'Kartik Arora (Codeforces)', 'EN', 'Spis całej serii filmów, z których kilka jest w częściach 2–9.'),
    tekst('Competitive Programmer’s Handbook', 'https://cses.fi/book/book.pdf', 'Antti Laaksonen', 'EN', 'Darmowa książka. Drzewa są w rozdziałach 14 i 18.'),
    tekst('CSES Problem Set, dział Tree Algorithms', 'https://cses.fi/problemset/', 'CSES', 'EN', 'Klasyczne zadania w dobrej kolejności, od Subordinates po pytania o ścieżki.'),
    tekst('Educational DP Contest', 'https://atcoder.jp/contests/dp', 'AtCoder', 'EN', '26 zadań na całe programowanie dynamiczne. O drzewach są P i V.'),
    wideo('DP on Tree — Topic Stream', 'uiQLSp2sVT0', 'Repovive TV', '1:42:50', 'EN', 'Długie nagranie o samym DP na drzewach.'),
];

module.exports = { zadania, materialy, kursy };
