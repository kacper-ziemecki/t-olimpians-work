// Rozdział „Drzewo”: 20 zadań. Pola jak w tresci-*.js, f = program liczący wynik (razem.js sprawdza nim przykłady).
const { L, T, G, up, und, reach, comps, YN, arg } = require('./pomoc.js');
const own = (t, l, o) => ({ typ: 'own', t, l, ...o }), link = (t, l, zr, url, o) => ({ typ: 'link', t, l, zr, url, ...o });
const TN = (x) => `Jedno słowo: \`TAK\`, jeśli ${x}, albo \`NIE\` w przeciwnym razie.`;
const kraw = (x, m = 'n − 1') => `W każdym z kolejnych ${m} wierszy znajdują się dwie liczby całkowite a i b (1 ≤ a, b ≤ n, a ≠ b), oznaczające ${x} między a i b.`;
const FUN = 'Zadanie polega na napisaniu funkcji, więc danych nie trzeba wczytywać. ';
// rodzice i dzieci drzewa o korzeniu r oraz kolejność, w której rodzic jest zawsze przed dzieckiem
const kol = (g, r = 1) => { const p = Array(g.length).fill(0), o = [r]; for (const u of o) for (const x of g[u]) if (x !== p[u]) { p[x] = u; o.push(x); } return { p, o }; };
const dzieci = (p) => { const g = G(p.length); p.forEach((x, i) => { if (x) g[x].push(i + 1); }); return { g, r: p.indexOf(0) + 1 }; };
const wGore = (p, v) => { const o = []; for (; v; v = p[v - 1]) o.push(v); return o; };

module.exports = { nr: 8, id: 'drzewo', t: 'Drzewo', z: [
own('Foldery', 1, {
  s: ['Na dysku Bajtka jest n folderów. Każdy z nich, oprócz folderu głównego, leży bezpośrednio w jednym innym folderze.', 'Dla każdego folderu policz, ile innych folderów leży bezpośrednio w nim.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (1 ≤ n ≤ 5000): liczba folderów.', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer folderu, w którym bezpośrednio leży folder i, albo 0, jeśli i jest folderem głównym. Dane opisują poprawne drzewo.'],
  wy: ['Jeden wiersz z n liczbami oddzielonymi spacjami: ile folderów leży bezpośrednio w folderze 1, 2, …, n.'],
  f: (s) => { const [[n], p] = L(s), d = Array(n + 1).fill(0); for (const x of p) d[x]++; return d.slice(1).join(' '); },
  ex: [['6\n0 1 1 3 3 3', '2 0 3 0 0 0', 'W folderze głównym 1 leżą foldery 2 i 3, a w folderze 3 leżą foldery 4, 5 i 6.'], ['3\n2 0 2', '0 2 0', 'Folderem głównym jest 2 i leżą w nim dwa pozostałe.']] }),
own('Rodzeństwo', 1, {
  s: ['W drzewie genealogicznym smoków każdy smok, oprócz najstarszego, ma dokładnie jednego rodzica. Smoki, które mają tego samego rodzica, są rodzeństwem.', 'Znajdź całe rodzeństwo smoka v.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i v (1 ≤ v ≤ n ≤ 5000): liczba smoków i numer wybranego smoka.', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer rodzica smoka i albo 0, jeśli i jest najstarszym smokiem. Dane opisują poprawne drzewo.'],
  wy: ['Numery rodzeństwa smoka v w kolejności rosnącej, oddzielone spacjami. Jeśli smok v nie ma rodzeństwa, wypisz `BRAK`.'],
  f: (s) => { const [[n, v], p] = L(s), o = []; for (let i = 1; i <= n; i++) if (i !== v && p[i - 1] && p[i - 1] === p[v - 1]) o.push(i); return o.join(' ') || 'BRAK'; },
  ex: [['7 4\n0 1 1 2 2 2 3', '5 6', 'Rodzicem smoka 4 jest smok 2. Ma on jeszcze dwoje dzieci: 5 i 6.'], ['3 1\n0 1 1', 'BRAK', 'Najstarszy smok nie ma rodzica ani rodzeństwa.']] }),
own('Mrówka schodzi z drzewa', 1, {
  s: ['Mrówka siedzi na drzewie w miejscu v. Drzewo ma n miejsc: korzeń i rozwidlenia gałęzi. Z każdego miejsca oprócz korzenia prowadzi w dół dokładnie jedna gałąź. Mrówka schodzi cały czas w dół, aż dotrze do korzenia.', 'Wypisz po kolei wszystkie miejsca, w których będzie.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i v (1 ≤ v ≤ n ≤ 5000): liczba miejsc i miejsce, w którym siedzi mrówka.', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer miejsca, do którego schodzi się z miejsca i, albo 0, jeśli i jest korzeniem. Dane opisują poprawne drzewo.'],
  wy: ['Numery miejsc od v do korzenia, w kolejności schodzenia, oddzielone spacjami.'],
  f: (s) => { const [[, v], p] = L(s); return wGore(p, v).join(' '); },
  ex: [['8 7\n0 1 1 2 3 3 5 7', '7 5 3 1', 'Z miejsca 7 schodzi się do 5, potem do 3, a na końcu do korzenia 1.'], ['3 2\n2 0 2', '2', 'Mrówka już siedzi w korzeniu.']] }),
own('Spacer po drzewie', 1, {
  s: ['Bajtek obszedł narysowane na kartce drzewo, zaczynając i kończąc w korzeniu. Każdą krawędzią przeszedł dokładnie dwa razy: raz w dół, do nowego wierzchołka, i raz z powrotem w górę. Zapisywał litery `D`, gdy szedł w dół, i `G`, gdy wracał w górę.', 'Kartka zginęła i zostały tylko zapiski. Ile wierzchołków miało drzewo i ile kroków w dół dzieli korzeń od najgłębszego wierzchołka?'],
  we: ['W jedynym wierszu znajduje się napis z liter `D` i `G` o długości od 2 do 20 000: poprawne zapiski Bajtka.'], wy: ['Dwie liczby oddzielone spacją: liczba wierzchołków i odległość korzenia od najgłębszego z nich.'],
  f: (s) => { let g = 0, m = 0, n = 1; for (const c of s.trim()) { if (c === 'D') { n++; m = Math.max(m, ++g); } else g--; } return n + ' ' + m; },
  ex: [['DDGDGG', '4 2', 'Korzeń ma jedno dziecko, a ono ma dwoje dzieci.'], ['DGDGDG', '4 1', 'Korzeń ma troje dzieci i żadne z nich nie ma swoich.']] }),
own('Spływ kajakowy', 1, {
  s: ['W Bajtocji jest n jezior. Z każdego jeziora oprócz ostatniego, zwanego Wielkim, wypływa dokładnie jedna rzeka i wpada do innego jeziora. Płynąc z prądem, zawsze dotrze się do Wielkiego Jeziora.', 'Kajakarz startuje z jeziora v i płynie z prądem do Wielkiego Jeziora. Ile kilometrów przepłynie rzekami?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i v (1 ≤ v ≤ n ≤ 5000): liczba jezior i numer jeziora, z którego startuje kajakarz.', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer jeziora, do którego wpada rzeka z jeziora i, albo 0, jeśli i jest Wielkim Jeziorem.', 'W trzecim wierszu znajduje się n liczb całkowitych od 0 do 10⁹. Liczba i-ta to długość rzeki wypływającej z jeziora i (dla Wielkiego Jeziora jest to 0).'],
  wy: ['Jedna liczba: ile kilometrów przepłynie kajakarz.'],
  f: (s) => { const [[, v], p, d] = L(s); return '' + wGore(p, v).reduce((a, x) => a + d[x - 1], 0); },
  ex: [['5 4\n2 0 2 3 3\n6 0 5 8 1', '13', 'Kajakarz płynie z jeziora 4 do 3 (8 km), a potem z 3 do 2 (5 km). Jezioro 2 to Wielkie Jezioro.'], ['2 1\n0 1\n0 7', '0', 'Kajakarz już jest na Wielkim Jeziorze.']] }),
own('Czy to drzewo?', 2, {
  s: ['Drzewo to graf, w którym z każdego wierzchołka da się dojść do każdego innego, a przy tym nie ma w nim żadnego cyklu.', 'Sprawdź, czy dany graf jest drzewem.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n ≤ 5000, 0 ≤ m ≤ 10 000): liczba wierzchołków i liczba krawędzi.', kraw('krawędź', 'm') + ' Żadna krawędź się nie powtarza.'], wy: [TN('graf jest drzewem')],
  f: (s) => { const [[n, m], ...e] = L(s); return T(m === n - 1 && reach(und(e, n), 1).size === n); },
  ex: [['5 4\n1 2\n1 3\n3 4\n3 5', 'TAK', 'Z każdego wierzchołka da się dojść do każdego innego, a cyklu nie ma.'], ['5 4\n1 2\n2 3\n3 1\n4 5', 'NIE', 'Wierzchołki 1, 2 i 3 tworzą cykl, a do 4 i 5 nie da się z nich dojść.']] }),
own('Jedyna droga', 2, {
  s: ['W Bajtocji jest n miast i n − 1 dwukierunkowych dróg. Z każdego miasta da się dojechać do każdego innego, a skoro dróg jest tak mało, to zawsze tylko na jeden sposób (jeśli żadnego miasta nie odwiedza się dwa razy).', 'Bajtek jedzie z miasta x do miasta y. Wypisz po kolei wszystkie miasta na jego drodze.'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, x i y (2 ≤ n ≤ 5000, 1 ≤ x, y ≤ n, x ≠ y): liczba miast, początek i koniec podróży.', kraw('drogę')], wy: ['Numery miast na drodze z x do y, razem z x i y, oddzielone spacjami.'],
  f: (s) => { const [[n, x, y], ...e] = L(s), { p } = kol(und(e, n), y), o = []; for (let v = x; v; v = p[v]) o.push(v); return o.join(' '); },
  ex: [['6 5 3\n1 2\n1 3\n2 4\n4 5\n2 6', '5 4 2 1 3', 'Z miasta 5 można wyjechać tylko do 4, a z 4 dalej do 2. Do miasta 3 prowadzi jedna droga, z miasta 1.'], ['3 1 3\n1 3\n3 2', '1 3', 'Miasta 1 i 3 łączy bezpośrednia droga.']] }),
own('Wspólny szef', 2, {
  s: ['W firmie Bajtsoft każdy pracownik oprócz prezesa ma dokładnie jednego bezpośredniego szefa. Przełożeni pracownika to jego szef, szef jego szefa i tak dalej, aż do prezesa.', 'Pracownicy x i y pokłócili się. Spór rozstrzygnie osoba, która jest przełożonym ich obu i stoi w firmie najniżej ze wszystkich takich osób. Jeśli jeden z pokłóconych jest przełożonym drugiego, to on sam rozstrzyga spór. Kto to będzie?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, x i y (2 ≤ n ≤ 5000, 1 ≤ x, y ≤ n, x ≠ y): liczba pracowników i numery pokłóconych osób.', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer bezpośredniego szefa pracownika i albo 0, jeśli i jest prezesem. Dane opisują poprawne drzewo.'],
  wy: ['Jedna liczba: numer osoby, która rozstrzygnie spór.'],
  f: (s) => { const [[, x, y], p] = L(s), a = wGore(p, x); return '' + wGore(p, y).find((v) => a.includes(v)); },
  ex: [['8 6 7\n0 1 1 2 2 4 5 3', '2', 'Przełożeni pracownika 6 to 4, 2 i 1, a pracownika 7 to 5, 2 i 1. Wspólni są 2 i 1, a niżej stoi 2.'], ['4 4 2\n0 1 2 3', '2', 'Pracownik 2 jest przełożonym pracownika 4, więc sam rozstrzyga spór.']] }),
own('Rozcięte drzewo', 2, {
  s: ['Bajtek ma łańcuch lampek w kształcie drzewa: n lampek połączonych n − 1 kablami tak, że wszystkie są ze sobą połączone. Pies przegryzł kabel numer k i łańcuch rozpadł się na dwie części. Kable są ponumerowane od 1 w kolejności, w jakiej podano je na wejściu.', 'Wtyczka jest przy lampce 1, więc świeci tylko część z tą lampką. Ile lampek świeci, a ile zgasło?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i k (2 ≤ n ≤ 5000, 1 ≤ k ≤ n − 1): liczba lampek i numer przegryzionego kabla.', kraw('kabel')], wy: ['Dwie liczby oddzielone spacją: ile lampek świeci i ile zgasło.'],
  f: (s) => { const [[n, k], ...e] = L(s), r = reach(und(e.filter((_, i) => i !== k - 1), n), 1).size; return r + ' ' + (n - r); },
  ex: [['7 2\n1 2\n2 3\n3 4\n3 5\n1 6\n6 7', '4 3', 'Pies przegryzł kabel między lampkami 2 i 3. Świecą lampki 1, 2, 6 i 7, a gasną 3, 4 i 5.'], ['2 1\n2 1', '1 1', 'Nie ma już żadnego kabla: świeci tylko lampka 1, a lampka 2 zgasła.']] }),
link('Kitten on a Tree', 2, 'Kattis', 'https://open.kattis.com/problems/kitten', {
  s: ['Kotek wszedł na drzewo i nie umie zejść. Gałęzie są ponumerowane, a dla każdego rozwidlenia wiadomo, z których gałęzi schodzi się na którą.', 'Wypisz drogę kotka na ziemię, czyli do korzenia.'],
  we: ['W pierwszym wierszu znajduje się numer gałęzi, na której siedzi kotek.', 'Każdy kolejny wiersz opisuje rozwidlenie: najpierw numer gałęzi a, a potem co najmniej jeden numer gałęzi, z których schodzi się na a. Numery są od 1 do 100. Opis kończy wiersz z liczbą `-1`.'], wy: ['Numery gałęzi na drodze od kotka do korzenia, razem z obiema, oddzielone spacjami.'],
  f: (s) => { const [[k], ...w] = L(s), p = {}; for (const [a, ...b] of w) for (const x of b) p[x] = a; const o = []; for (let v = k; v; v = p[v]) o.push(v); return o.join(' '); },
  ex: [['9\n4 9 2\n7 4 5\n-1', '9 4 7', 'Z gałęzi 9 schodzi się na 4, a z 4 na 7. Gałąź 7 jest korzeniem, bo z niej nie schodzi się na żadną inną.'], ['3\n10 3 8\n-1', '3 10', 'Kotek siedzi tuż nad korzeniem.']] }),
link('Ki', 2, 'AtCoder ABC 138 D', 'https://atcoder.jp/contests/abc138/tasks/abc138_d', {
  s: ['Dane jest drzewo o korzeniu 1. W każdym wierzchołku jest licznik, który na początku pokazuje 0. Potem wykonujemy Q operacji. Operacja p x zwiększa o x liczniki w wierzchołku p i we wszystkich wierzchołkach pod nim.', 'Co pokażą liczniki na końcu?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite N i Q (2 ≤ N ≤ 200 000, 1 ≤ Q ≤ 200 000).', 'W każdym z kolejnych N − 1 wierszy znajdują się dwie liczby a i b (a < b), oznaczające krawędź między a i b.', 'W każdym z kolejnych Q wierszy znajdują się liczby p i x (1 ≤ x ≤ 10 000), opisujące operację.'], wy: ['Jeden wiersz z N liczbami: wskazania liczników w wierzchołkach 1, 2, …, N.'],
  f: (s) => { const [[n], ...e] = L(s), { p, o } = kol(und(e.slice(0, n - 1), n)), c = Array(n + 1).fill(0); for (const [a, x] of e.slice(n - 1)) c[a] += x; for (const u of o) if (p[u]) c[u] += c[p[u]]; return c.slice(1).join(' '); },
  ex: [['5 3\n1 2\n1 3\n3 4\n3 5\n3 10\n1 1\n5 100', '1 1 11 11 111', 'Pierwsza operacja dodaje 10 w wierzchołkach 3, 4 i 5, druga 1 wszędzie, a trzecia 100 tylko w wierzchołku 5.'], ['2 2\n1 2\n2 5\n2 5', '0 10', 'Obie operacje dotyczą tylko wierzchołka 2.']] }),
link('Takahashi Tour', 2, 'AtCoder ABC 213 D', 'https://atcoder.jp/contests/abc213/tasks/abc213_d', {
  s: ['W kraju jest N miast i N − 1 dróg, a z każdego miasta da się dojechać do każdego innego. Podróżnik startuje z miasta 1. Zawsze jedzie do sąsiedniego miasta o najmniejszym numerze, w którym jeszcze nie był. Jeśli takiego nie ma, wraca do miasta, z którego pierwszy raz tu przyjechał, a jeśli stoi w mieście 1, kończy podróż.', 'Wypisz po kolei wszystkie miasta na jego trasie.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita N (2 ≤ N ≤ 200 000).', 'W każdym z kolejnych N − 1 wierszy znajdują się dwie liczby a i b, oznaczające drogę między a i b.'], wy: ['Numery miast w kolejności odwiedzania, razem z miastem 1 na początku i na końcu, oddzielone spacjami.'],
  f: (s) => { const [[n], ...e] = L(s), g = und(e, n), o = []; const d = (u, r) => { o.push(u); for (const x of g[u]) if (x !== r) { d(x, u); o.push(u); } }; d(1, 0); return o.join(' '); },
  ex: [['5\n1 4\n4 2\n1 3\n4 5', '1 3 1 4 2 4 5 4 1', 'Z miasta 1 podróżnik jedzie najpierw do 3, bo to mniejszy numer niż 4. Wraca i jedzie do 4, skąd odwiedza 2 i 5.'], ['2\n2 1', '1 2 1', 'Podróżnik jedzie do miasta 2 i wraca.']] }),
link('Erase Leaves', 2, 'AtCoder ABC 333 D', 'https://atcoder.jp/contests/abc333/tasks/abc333_d', {
  s: ['Dane jest drzewo o N wierzchołkach. W jednym ruchu można usunąć liść, czyli wierzchołek, z którego wychodzi co najwyżej jedna krawędź. Razem z nim znika jego krawędź.', 'Ile najmniej ruchów trzeba, żeby usunąć wierzchołek 1?'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita N (2 ≤ N ≤ 300 000).', 'W każdym z kolejnych N − 1 wierszy znajdują się dwie liczby u i v (u < v), oznaczające krawędź między u i v.'], wy: ['Jedna liczba: najmniejsza liczba ruchów.'],
  f: (s) => { const [[n], ...e] = L(s), g = und(e, n); const roz = (u, r) => 1 + g[u].filter((x) => x !== r).reduce((a, x) => a + roz(x, u), 0); return '' + (n - Math.max(...g[1].map((x) => roz(x, 1)))); },
  ex: [['6\n1 2\n1 3\n3 4\n3 5\n5 6', '2', 'Wystarczy usunąć wierzchołek 2. Wtedy wierzchołek 1 jest liściem i można go usunąć w drugim ruchu.'], ['3\n1 2\n2 3', '1', 'Wierzchołek 1 od początku jest liściem.']] }),
link('Even Relation', 2, 'AtCoder ABC 126 D', 'https://atcoder.jp/contests/abc126/tasks/abc126_d', {
  s: ['Dane jest drzewo, w którym każda krawędź ma długość. Pokoloruj wierzchołki na biało i czarno tak, żeby odległość między każdymi dwoma wierzchołkami tego samego koloru była parzysta.', 'Takie kolorowanie zawsze istnieje. Można użyć tylko jednego koloru.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita N (1 ≤ N ≤ 100 000).', 'W każdym z kolejnych N − 1 wierszy znajdują się trzy liczby u, v i w (u < v, 1 ≤ w ≤ 10⁹), oznaczające krawędź o długości w między u i v.'], wy: ['N wierszy: w i-tym liczba 0, jeśli wierzchołek i jest biały, albo 1, jeśli czarny. Można wypisać dowolne poprawne kolorowanie.'],
  f: (s) => { const [[n], ...e] = L(s), k = [0, 0]; const { p, o } = kol(und(e, n)); for (const u of o) if (p[u]) k[u] = (k[p[u]] + e.find(([a, b]) => (a === u && b === p[u]) || (b === u && a === p[u]))[2]) % 2; return k.slice(1, n + 1).join('\n'); },
  ex: [['4\n1 2 3\n2 3 4\n1 4 2', '0\n1\n1\n0', 'Białe wierzchołki 1 i 4 dzieli odległość 2, a czarne 2 i 3 odległość 4. Obie liczby są parzyste.'], ['2\n1 2 6', '0\n0', 'Odległość jest parzysta, więc oba wierzchołki mogą być białe.']] }),
link('Coloring a Tree', 2, 'Codeforces 902B', 'https://codeforces.com/problemset/problem/902/B', {
  s: ['Dane jest drzewo o korzeniu 1. Na początku żaden wierzchołek nie ma koloru. W jednym kroku wybiera się wierzchołek v i kolor x, a potem maluje na kolor x wierzchołek v i wszystkie wierzchołki pod nim. Nowy kolor zakrywa stary.', 'Ile najmniej kroków trzeba, żeby każdy wierzchołek miał podany kolor?'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (2 ≤ n ≤ 10 000).', 'W drugim wierszu znajduje się n − 1 liczb: rodzice wierzchołków 2, 3, …, n. Rodzic ma zawsze mniejszy numer niż dziecko.', 'W trzecim wierszu znajduje się n liczb od 1 do n: kolory, które mają mieć wierzchołki 1, 2, …, n.'], wy: ['Jedna liczba: najmniejsza liczba kroków.'],
  f: (s) => { const [[n], p, c] = L(s); let r = 1; for (let i = 2; i <= n; i++) if (c[i - 1] !== c[p[i - 2] - 1]) r++; return '' + r; },
  ex: [['5\n1 1 3 3\n2 2 4 4 2', '3', 'Najpierw całe drzewo na kolor 2, potem wierzchołek 3 i wszystko pod nim na 4, a na końcu wierzchołek 5 na 2.'], ['3\n1 2\n1 1 1', '1', 'Całe drzewo ma jeden kolor, więc wystarczy jeden krok od korzenia.']] }),
own('Najlepszy dział', 3, {
  s: ['Każdy pracownik firmy Bajtsoft przynosi jej w miesiącu zysk albo stratę. Dział pracownika to on sam, jego bezpośredni podwładni, ich podwładni i tak dalej. Dział prezesa to cała firma.', 'Znajdź dział, który przynosi największy łączny zysk.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (1 ≤ n ≤ 5000): liczba pracowników.', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer bezpośredniego szefa pracownika i albo 0, jeśli i jest prezesem. Dane opisują poprawne drzewo.', 'W trzecim wierszu znajduje się n liczb całkowitych od −10⁹ do 10⁹: zyski pracowników 1, 2, …, n (liczba ujemna to strata).'],
  wy: ['Dwie liczby oddzielone spacją: numer kierownika najlepszego działu i łączny zysk tego działu. Przy remisie wybierz kierownika z mniejszym numerem.'],
  f: (s) => { const [[n], p, z] = L(s), { g, r } = dzieci(p), o = [r], w = [0, ...z]; for (const u of o) o.push(...g[u]); for (const u of o.reverse()) if (p[u - 1]) w[p[u - 1]] += w[u]; let b = 1; for (let i = 2; i <= n; i++) if (w[i] > w[b]) b = i; return b + ' ' + w[b]; },
  ex: [['6\n0 1 1 2 2 3\n-5 2 -1 4 -3 7', '6 7', 'Dział pracownika 6 to tylko on sam, z zyskiem 7. Dział pracownika 3 ma zysk −1 + 7 = 6, a cała firma 4.'], ['3\n0 1 1\n-1 -2 -3', '2 -2', 'Każdy dział przynosi stratę. Najmniejszą ma pracownik 2.']] }),
own('Czy to mój przełożony?', 3, {
  s: ['W firmie Bajtsoft każdy pracownik oprócz prezesa ma dokładnie jednego bezpośredniego szefa. Przełożeni pracownika to jego szef, szef jego szefa i tak dalej, aż do prezesa.', 'Dział kadr zadaje q pytań: czy pracownik a jest przełożonym pracownika b? Odpowiedz na wszystkie.'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i q (2 ≤ n ≤ 5000, 1 ≤ q ≤ 5000): liczba pracowników i liczba pytań.', 'W drugim wierszu znajduje się n liczb całkowitych. Liczba i-ta to numer bezpośredniego szefa pracownika i albo 0, jeśli i jest prezesem. Dane opisują poprawne drzewo.', 'W każdym z kolejnych q wierszy znajdują się dwie różne liczby a i b: pytanie o pracowników a i b.'],
  wy: ['Dla każdego pytania jeden wiersz: `TAK`, jeśli a jest przełożonym b, albo `NIE` w przeciwnym razie.'],
  f: (s) => { const [, p, ...q] = L(s); return q.map(([a, b]) => T(wGore(p, b).includes(a))).join('\n'); },
  ex: [['7 4\n0 1 1 2 2 3 6\n2 5\n3 4\n1 7\n5 2', 'TAK\nNIE\nTAK\nNIE', 'Pracownik 2 jest szefem 5. Przełożeni pracownika 4 to 2 i 1, więc 3 nim nie jest. Prezes 1 jest przełożonym wszystkich. Pracownik 5 jest podwładnym 2, a nie odwrotnie.'], ['2 2\n2 0\n1 2\n2 1', 'NIE\nTAK', 'Prezesem jest pracownik 2.']] }),
own('Najdalsze wioski', 3, {
  s: ['W dolinie jest n wiosek połączonych n − 1 dwukierunkowymi ścieżkami. Z każdej wioski da się dojść do każdej innej, a każda ścieżka ma swoją długość.', 'Listonosz chce wiedzieć, jak długa jest najdłuższa trasa między dwiema wioskami, jeśli nie zawraca po drodze. Podaj jej długość.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (2 ≤ n ≤ 5000): liczba wiosek.', 'W każdym z kolejnych n − 1 wierszy znajdują się trzy liczby całkowite a, b i d (1 ≤ a, b ≤ n, a ≠ b, 1 ≤ d ≤ 10⁹): ścieżka o długości d łączy wioski a i b.'], wy: ['Jedna liczba: długość najdłuższej trasy między dwiema wioskami.'],
  f: (s) => { const [[n], ...e] = L(s), g = G(n); for (const [a, b, d] of e) { g[a].push([b, d]); g[b].push([a, d]); } const da = (r) => { const w = Array(n + 1).fill(-1), q = [r]; w[r] = 0; for (const u of q) for (const [x, d] of g[u]) if (w[x] < 0) { w[x] = w[u] + d; q.push(x); } let b = 1; for (let i = 2; i <= n; i++) if (w[i] > w[b]) b = i; return [b, w[b]]; }; return '' + da(da(1)[0])[1]; },
  ex: [['6\n1 2 3\n2 3 4\n2 4 2\n4 5 6\n1 6 5', '16', 'Najdłuższa trasa prowadzi z wioski 6 do 5: 6–1–2–4–5, czyli 5 + 3 + 2 + 6 = 16.'], ['2\n1 2 10', '10', 'Są tylko dwie wioski i jedna ścieżka.']] }),
own('Stolica', 3, {
  s: ['W Bajtocji jest n miast i n − 1 dwukierunkowych dróg, a z każdego miasta da się dojechać do każdego innego. Podczas święta stolica jest zamknięta i nie można przez nią przejechać. Reszta kraju rozpada się wtedy na części, między którymi nie ma przejazdu.', 'Król chce wybrać stolicę tak, żeby największa z tych części miała jak najmniej miast. Jeśli kilka miast jest tak samo dobrych, wybierze to z najmniejszym numerem.'],
  we: ['W pierwszym wierszu znajduje się liczba całkowita n (2 ≤ n ≤ 5000): liczba miast.', kraw('drogę')], wy: ['Dwie liczby oddzielone spacją: numer miasta, które zostanie stolicą, i liczba miast w największej części.'],
  f: (s) => { const [[n], ...e] = L(s), { p, o } = kol(und(e, n)), r = Array(n + 1).fill(1), m = Array(n + 1).fill(0); for (const u of o.slice().reverse()) { m[u] = Math.max(m[u], n - r[u]); if (p[u]) { r[p[u]] += r[u]; m[p[u]] = Math.max(m[p[u]], r[u]); } } let b = 1; for (let i = 2; i <= n; i++) if (m[i] < m[b]) b = i; return b + ' ' + m[b]; },
  ex: [['7\n1 2\n2 3\n2 4\n4 5\n4 6\n6 7', '4 3', 'Bez miasta 4 zostają części {1, 2, 3}, {5} i {6, 7}. Największa ma 3 miasta, a przy każdym innym wyborze miałaby co najmniej 4.'], ['2\n1 2', '1 1', 'Oba miasta są tak samo dobre, więc wygrywa mniejszy numer.']] }),
link('Minimum Time to Collect All Apples in a Tree', 3, 'LeetCode 1443', 'https://leetcode.com/problems/minimum-time-to-collect-all-apples-in-a-tree/', {
  s: ['Dane jest drzewo o wierzchołkach od 0 do n − 1. W niektórych wierzchołkach leżą jabłka. Przejście jedną krawędzią trwa sekundę.', 'Startujesz z wierzchołka 0, zbierasz wszystkie jabłka i wracasz do wierzchołka 0. Ile najmniej sekund to zajmie?'],
  we: [FUN + 'Funkcja dostaje liczbę n (1 ≤ n ≤ 100 000), listę krawędzi `edges` i tablicę `hasApple`, w której wartość `true` na miejscu i oznacza jabłko w wierzchołku i.'], wy: ['Funkcja zwraca jedną liczbę: najkrótszy czas w sekundach.'],
  f: (s) => { const { n, edges, hasApple } = arg(s), g = Array.from({ length: n }, () => []); for (const [a, b] of edges) { g[a].push(b); g[b].push(a); } const d = (u, r) => { let t = 0; for (const x of g[u]) if (x !== r) { const y = d(x, u); if (y || hasApple[x]) t += y + 2; } return t; }; return '' + d(0, -1); },
  ex: [['n = 5\nedges = [[0,1],[0,2],[2,3],[2,4]]\nhasApple = [false,false,false,true,true]', '6', 'Trasa 0–2–3–2–4–2–0 ma sześć krawędzi. Do wierzchołka 1 nie trzeba iść.'], ['n = 2\nedges = [[0,1]]\nhasApple = [true,false]', '0', 'Jedyne jabłko leży tam, gdzie startujesz.']] }),
] };
