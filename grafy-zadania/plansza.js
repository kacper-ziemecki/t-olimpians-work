// Rozdział „Plansza”: 20 zadań. Pola jak w tresci-*.js, f = program liczący wynik (razem.js sprawdza nim przykłady).
const { L, T, D4, D8, KN, plansza, zalej, YN, arg } = require('./pomoc.js');
const nm = (N = '100', co = '') => `W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ ${N}): liczba wierszy i kolumn${co}.`;
const zn = (x) => `W każdym z kolejnych n wierszy znajduje się m znaków: ${x}.`;
const wys = (x) => `W każdym z kolejnych n wierszy znajduje się m liczb całkowitych ${x}.`;
const TN = (x) => `Jedno słowo: \`TAK\`, jeśli ${x}, albo \`NIE\` w przeciwnym razie.`;
const pole = (B, c) => { for (let i = 0; i < B.length; i++) { const j = B[i].indexOf(c); if (j >= 0) return [i, j]; } };
const brzeg = (B, i, j) => !i || !j || i === B.length - 1 || j === B[0].length - 1;
const obszary = (B, ok, D = D4) => { const v = new Set(), o = []; B.forEach((w, i) => [...w].forEach((c, j) => { if (ok(c) && !v.has(i + ',' + j)) o.push(zalej(B, i, j, ok, D, v)); })); return o; };
const FUN = 'Zadanie polega na napisaniu funkcji, więc danych nie trzeba wczytywać. ';
const own = (t, l, o) => ({ typ: 'own', t, l, ...o }), link = (t, l, zr, url, o) => ({ typ: 'link', t, l, zr, url, ...o });

module.exports = { nr: 7, id: 'plansza', t: 'Plansza', z: [
own('Robot sprzątający', 1, {
  s: ['Robot sprzątający jeździ po pokoju podzielonym na kwadratowe pola. Wykonuje po kolei polecenia: `G` w górę, `D` w dół, `L` w lewo, `P` w prawo. Jeśli polecenie każe mu wjechać na mebel albo w ścianę pokoju, robot zostaje na miejscu i przechodzi do następnego polecenia.', 'Robot czyści każde pole, na którym stanie, także to, z którego startuje. Ile różnych pól wyczyści?'],
  we: [nm(), zn('`.` to wolne pole, `#` to mebel, a `S` to pole startowe robota. Znak `S` występuje dokładnie raz'), 'W ostatnim wierszu znajduje się napis złożony z liter `G`, `D`, `L` i `P`, o długości od 1 do 10 000: polecenia dla robota.'],
  wy: ['Jedna liczba: ile różnych pól wyczyści robot.'],
  f: (s) => { const W = s.trim().split('\n'), n = +W[0].split(' ')[0], B = W.slice(1, n + 1), v = new Set(); let [i, j] = pole(B, 'S'); v.add(i + ',' + j); for (const c of W[n + 1].trim()) { const [y, x] = { G: [-1, 0], D: [1, 0], L: [0, -1], P: [0, 1] }[c], p = B[i + y]?.[j + x]; if (p && p !== '#') { i += y; j += x; v.add(i + ',' + j); } } return '' + v.size; },
  ex: [['3 4\nS.#.\n....\n#...\nPPDDPG', '6', 'Drugie polecenie `P` nic nie zmienia, bo po prawej stoi mebel. Robot staje kolejno na sześciu różnych polach.'], ['1 3\nS..\nPLPLL', '2', 'Robot jeździ tam i z powrotem po dwóch polach. Ostatnie `L` prowadzi w ścianę.']] }),
own('Bezpieczne pola', 1, {
  s: ['Na dużej szachownicy stoją wieże. Wieża atakuje wszystkie pola w swoim wierszu i w swojej kolumnie, nawet jeśli po drodze stoją inne wieże.', 'Ile jest wolnych pól, których nie atakuje żadna wieża?'],
  we: [nm('200'), zn('`W` to wieża, a `.` to wolne pole')], wy: ['Jedna liczba: ile wolnych pól nie jest atakowanych.'],
  f: (s) => { const B = plansza(s); const r = B.filter((w) => !w.includes('W')).length; let k = 0; for (let j = 0; j < B[0].length; j++) if (B.every((w) => w[j] !== 'W')) k++; return '' + r * k; },
  ex: [['4 5\n..W..\n.....\nW....\n.....', '6', 'Bezpieczne są pola w wierszach 2 i 4 oraz w kolumnach 2, 4 i 5.'], ['2 2\nW.\n.W', '0', 'Oba wolne pola są atakowane przez obie wieże.']] }),
own('Szczyty', 1, {
  s: ['Mapa gór jest podzielona na pola, a dla każdego pola znamy jego wysokość. Szczyt to pole, które jest wyższe od wszystkich pól stykających się z nim bokiem.', 'Ile szczytów jest na mapie?'],
  we: [nm(), wys('od 0 do 9999: wysokości pól')], wy: ['Jedna liczba: liczba szczytów.'],
  f: (s) => { const [, ...B] = L(s); let r = 0; B.forEach((w, i) => w.forEach((h, j) => { if (D4.every(([y, x]) => !(B[i + y]?.[j + x] >= h))) r++; })); return '' + r; },
  ex: [['3 4\n1 5 2 3\n4 2 8 1\n7 3 1 6', '5', 'Szczytami są pola o wysokościach 5, 3 (w prawym górnym rogu), 8, 7 i 6.'], ['2 2\n5 5\n5 5', '0', 'Każde pole ma sąsiada o tej samej wysokości, więc żadne nie jest szczytem.']] }),
own('Statki', 1, {
  s: ['Bajtek i Bitek skończyli grać w statki. Każdy statek to jedno pole albo kilka pól w linii prostej, poziomo lub pionowo. Statki nie stykają się ani bokami, ani rogami.', 'Ile statków stoi na planszy i ile pól ma najdłuższy z nich?'],
  we: [nm(), zn('`X` to część statku, a `.` to woda')], wy: ['Dwie liczby oddzielone spacją: liczba statków i długość najdłuższego. Jeśli statków nie ma, wypisz `0 0`.'],
  f: (s) => { const o = obszary(plansza(s), (c) => c === 'X').map((x) => x.length); return o.length + ' ' + Math.max(0, ...o); },
  ex: [['4 6\nX..XXX\nX.....\n...X..\nXX....', '4 3', 'Na planszy są statki o długościach 2, 3, 1 i 2.'], ['2 3\n...\n...', '0 0', 'Na planszy jest sama woda.']] }),
own('Miejsce na biwak', 1, {
  s: ['Harcerze szukają na polanie miejsca na namiot. Chcą rozbić go na wolnym polu, wokół którego rośnie jak najwięcej drzew. Liczą się drzewa na wszystkich polach stykających się z namiotem bokiem lub rogiem.', 'Które pole wybiorą? Jeśli kilka pól jest tak samo dobrych, wybiorą to w wierszu o mniejszym numerze, a w tym samym wierszu to w kolumnie o mniejszym numerze.'],
  we: [nm(), zn('`D` to drzewo, a `.` to wolne pole. Co najmniej jedno pole jest wolne')], wy: ['Trzy liczby oddzielone spacjami: wiersz i kolumna wybranego pola (liczone od 1) oraz liczba drzew wokół niego.'],
  f: (s) => { const B = plansza(s); let b = null; B.forEach((w, i) => [...w].forEach((c, j) => { if (c !== '.') return; const k = D8.filter(([y, x]) => B[i + y]?.[j + x] === 'D').length; if (!b || k > b[2]) b = [i + 1, j + 1, k]; })); return b.join(' '); },
  ex: [['3 4\nD..D\n.D..\nD.D.', '2 1 3', 'Wokół pola w wierszu 2 i kolumnie 1 rosną trzy drzewa. Dwa inne pola też mają po trzy, ale leżą dalej w kolejności.'], ['1 3\nD.D', '1 2 2', 'Jest tylko jedno wolne pole.']] }),
link('Grid Repainting 2', 1, 'AtCoder ABC 096 C', 'https://atcoder.jp/contests/abc096/tasks/abc096_c', {
  s: ['Białe płótno jest podzielone na pola. Malarz potrafi tylko jedno: wybrać dwa pola stykające się bokiem i pomalować oba na czarno. Może to zrobić dowolnie wiele razy, a czarne pole można pomalować jeszcze raz.', 'Czy da się w ten sposób otrzymać dany obraz?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite H i W (1 ≤ H, W ≤ 50): liczba wierszy i kolumn.', 'W każdym z kolejnych H wierszy znajduje się W znaków: `#` to pole, które ma być czarne, a `.` białe.'], wy: [YN('da się namalować obraz')],
  f: (s) => { const B = plansza(s); return B.every((w, i) => [...w].every((c, j) => c === '.' || D4.some(([y, x]) => B[i + y]?.[j + x] === '#'))) ? 'Yes' : 'No'; },
  ex: [['2 4\n##..\n..##', 'Yes', 'Wystarczą dwa ruchy: jeden w górnym wierszu i jeden w dolnym.'], ['3 3\n##.\n...\n..#', 'No', 'Pola w prawym dolnym rogu nie da się pomalować bez zabrudzenia któregoś z białych sąsiadów.']] }),
link('Island Perimeter', 1, 'LeetCode 463', 'https://leetcode.com/problems/island-perimeter/', {
  s: ['Mapa składa się z pól lądu i wody. Jest na niej dokładnie jedna wyspa: wszystkie pola lądu są połączone bokami, a w środku nie ma jezior. Mapę otacza woda.', 'Każde pole to kwadrat o boku 1. Jaką długość ma brzeg wyspy?'],
  we: [FUN + 'Funkcja dostaje tablicę `grid`, która ma od 1 do 100 wierszy i od 1 do 100 kolumn. Liczba 1 oznacza ląd, a 0 wodę.'], wy: ['Funkcja zwraca jedną liczbę: długość brzegu wyspy.'],
  f: (s) => { const g = arg(s).grid; let r = 0; g.forEach((w, i) => w.forEach((c, j) => { if (c) r += D4.filter(([y, x]) => !g[i + y]?.[j + x]).length; })); return '' + r; },
  ex: [['grid = [[0,1,1],[0,1,0]]', '8', 'Wyspa ma trzy pola. Ich boki to razem 12, ale dwa miejsca styku leżą w środku wyspy, więc na brzeg zostaje 8.'], ['grid = [[1,1,1]]', '8', 'Wyspa jest prostokątem 1 × 3.']] }),
own('Kolorowa mozaika', 2, {
  s: ['Podłoga w pałacu to mozaika z kwadratowych płytek. Każda litera oznacza kolor płytki. Płytki tego samego koloru, które stykają się bokiem, tworzą jedną plamę. Do tej samej plamy należą też płytki połączone przez kolejne płytki tego koloru.', 'Ile plam jest na podłodze i ile płytek ma największa z nich?'],
  we: [nm(), 'W każdym z kolejnych n wierszy znajduje się m wielkich liter: kolory płytek.'], wy: ['Dwie liczby oddzielone spacją: liczba plam i liczba płytek w największej.'],
  f: (s) => { const B = plansza(s), v = new Set(), o = []; B.forEach((w, i) => [...w].forEach((c, j) => { if (!v.has(i + ',' + j)) o.push(zalej(B, i, j, (x) => x === c, D4, v).length); })); return o.length + ' ' + Math.max(...o); },
  ex: [['3 4\nAABB\nABBA\nAAAA', '2 8', 'Na podłodze jest jedna plama koloru B (4 płytki) i jedna plama koloru A (8 płytek).'], ['2 2\nAB\nBA', '4 1', 'Płytki tego samego koloru stykają się tylko rogami, więc każda jest osobną plamą.']] }),
own('Zamknięte jeziora', 2, {
  s: ['Zdjęcie z drona pokazuje fragment Bajtocji. Pola wody, które stykają się bokiem, tworzą jedno jezioro. Jeśli jezioro dochodzi do brzegu zdjęcia, to nie wiadomo, jakie jest duże, bo może ciągnąć się dalej.', 'Ile jezior widać na zdjęciu w całości?'],
  we: [nm(), zn('`W` to woda, a `.` to ląd')], wy: ['Jedna liczba: ile jezior nie dotyka brzegu zdjęcia.'],
  f: (s) => { const B = plansza(s); return '' + obszary(B, (c) => c === 'W').filter((o) => !o.some(([i, j]) => brzeg(B, i, j))).length; },
  ex: [['4 6\nWW....\n..WW.W\n.W...W\n....W.', '2', 'W całości widać jezioro z dwóch pól w drugim wierszu i jezioro z jednego pola w trzecim. Pozostałe trzy dochodzą do brzegu zdjęcia.'], ['3 3\nWWW\nW.W\nWWW', '0', 'Jest tylko jedno jezioro i dochodzi do brzegu.']] }),
own('Powódź', 2, {
  s: ['Wyspa ma kształt prostokąta i ze wszystkich stron otacza ją morze. Podczas sztormu poziom wody podniósł się do wysokości h. Woda wdziera się z morza na pola o wysokości co najwyżej h, a z każdego zalanego pola przelewa się na pola stykające się z nim bokiem, jeśli one też mają wysokość co najwyżej h.', 'Ile pól wyspy zostanie suchych?'],
  we: ['W pierwszym wierszu znajdują się trzy liczby całkowite n, m i h (1 ≤ n, m ≤ 100, 0 ≤ h ≤ 9999): liczba wierszy, liczba kolumn i poziom wody.', wys('od 0 do 9999: wysokości pól')], wy: ['Jedna liczba: ile pól zostanie suchych.'],
  f: (s) => { const [[n, m, h], ...B] = L(s), v = new Set(); B.forEach((w, i) => w.forEach((x, j) => { if (brzeg(B, i, j) && x <= h && !v.has(i + ',' + j)) zalej(B, i, j, (c) => c <= h, D4, v); })); return '' + (n * m - v.size); },
  ex: [['4 5 4\n5 2 6 7 9\n8 3 9 1 8\n9 4 2 9 7\n6 9 8 3 9', '15', 'Woda zalewa pola o wysokościach 2, 3, 4 i 2, wchodząc od góry, oraz pole o wysokości 3 na dolnym brzegu. Pole o wysokości 1 zostaje suche, bo ze wszystkich stron chronią je wyższe pola.'], ['1 3 2\n3 3 3', '3', 'Cała wyspa leży wyżej niż woda.']] }),
own('Wędrówka skoczka', 2, {
  s: ['Na planszy stoi skoczek szachowy. Skacze o dwa pola w pionie i jedno w poziomie albo o jedno pole w pionie i dwa w poziomie. Może przeskakiwać nad zajętymi polami, ale nie może na nich stawać.', 'Na ilu różnych polach może się znaleźć, jeśli wykona dowolnie wiele skoków? Pole, z którego startuje, też się liczy.'],
  we: [nm(), zn('`.` to wolne pole, `#` to pole zajęte, a `S` to skoczek. Znak `S` występuje dokładnie raz')], wy: ['Jedna liczba: na ilu polach może się znaleźć skoczek.'],
  f: (s) => { const B = plansza(s), [i, j] = pole(B, 'S'); return '' + zalej(B, i, j, (c) => c !== '#', KN, new Set()).length; },
  ex: [['3 3\nS..\n...\n...', '8', 'Skoczek może dotrzeć na każde pole oprócz środkowego.'], ['3 4\nS...\n..#.\n.#..', '1', 'Oba pola, na które mógłby skoczyć, są zajęte.']] }),
own('Owce i wilki', 2, {
  s: ['Pastwisko jest otoczone płotem, a w środku stoją jeszcze inne płoty. Owce i wilki chodzą w górę, w dół, w lewo i w prawo, ale nie przejdą przez płot. W nocy na każdym zamkniętym kawałku pastwiska dochodzi do walki. Jeśli owiec jest tam więcej niż wilków, owce przeganiają wszystkie wilki. W przeciwnym razie wilki zjadają wszystkie owce z tego kawałka.', 'Ile owiec i ile wilków zostanie rano na całym pastwisku?'],
  we: [nm(), zn('`.` to trawa, `#` to płot, `O` to owca, a `W` to wilk')], wy: ['Dwie liczby oddzielone spacją: liczba owiec i liczba wilków, które zostaną.'],
  f: (s) => { const B = plansza(s); let o = 0, w = 0; for (const x of obszary(B, (c) => c !== '#')) { const a = x.filter(([i, j]) => B[i][j] === 'O').length, b = x.filter(([i, j]) => B[i][j] === 'W').length; if (a > b) o += a; else w += b; } return o + ' ' + w; },
  ex: [['4 6\n.O#W..\nO.#..O\n####..\nW.O#.W', '2 3', 'W lewym górnym kawałku są dwie owce i żadnego wilka. W prawym dwa wilki zjadają jedną owcę. W lewym dolnym jest po jednym zwierzęciu, więc wygrywa wilk.'], ['1 4\nOO.W', '2 0', 'Dwie owce przeganiają jednego wilka.']] }),
own('Klucz i drzwi', 2, {
  s: ['Bajtek utknął w zamku. Chodzi w górę, w dół, w lewo i w prawo, ale nie przejdzie przez mur. Gdzieś w zamku są zamknięte drzwi i klucz, który do nich pasuje. Bajtek może wejść na pole z drzwiami dopiero wtedy, gdy ma już klucz. Klucz zabiera, gdy stanie na jego polu.', 'Czy Bajtek może dojść do wyjścia?'],
  we: [nm(), zn('`.` to podłoga, `#` to mur, `S` to Bajtek, `K` to klucz, `D` to drzwi, a `W` to wyjście. Każda z tych liter występuje dokładnie raz')], wy: [TN('Bajtek może dojść do wyjścia')],
  f: (s) => { const B = plansza(s), [i, j] = pole(B, 'S'); const ide = (z) => new Set(zalej(B, i, j, (c) => !z.includes(c), D4, new Set()).map(([a, b]) => B[a][b])); let r = ide('#D'); if (r.has('K')) r = ide('#'); return T(r.has('W')); },
  ex: [['3 5\nS.#.W\n.##D#\nK....', 'TAK', 'Bajtek idzie w dół po klucz, potem w prawo do drzwi, a za drzwiami skręca do wyjścia.'], ['2 5\nS.D.K\n..#.W', 'NIE', 'Klucz leży za drzwiami, więc Bajtek nie może go zdobyć.']] }),
link('Counting Rooms', 2, 'CSES 1192', 'https://cses.fi/problemset/task/1192', {
  s: ['Dany jest plan budynku podzielony na pola. Po podłodze można chodzić w górę, w dół, w lewo i w prawo, a przez ściany nie da się przejść. Pokój to wszystkie pola podłogi, między którymi można przejść.', 'Ile pokoi jest w budynku?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (1 ≤ n, m ≤ 1000): wysokość i szerokość planu.', zn('`.` to podłoga, a `#` to ściana')], wy: ['Jedna liczba: liczba pokoi.'],
  f: (s) => '' + obszary(plansza(s), (c) => c === '.').length,
  ex: [['4 7\n#######\n#.#...#\n#.###.#\n#######', '2', 'Lewy pokój ma dwa pola, a prawy cztery.'], ['3 3\n.#.\n###\n.#.', '4', 'Każde pole w rogu jest osobnym pokojem.']] }),
link('Getting Gold', 2, 'Kattis', 'https://open.kattis.com/problems/gold', {
  s: ['Gracz chodzi po planszy w górę, w dół, w lewo i w prawo i zbiera złoto. Nie widzi planszy. Gdy stoi obok pułapki (stykając się z nią bokiem), czuje przeciąg, ale nie wie, z której strony. Nie wie też, ile pułapek jest obok.', 'Gracz nigdy nie zaryzykuje: wchodzi na nowe pole tylko wtedy, gdy ma pewność, że nie ma tam pułapki. Ile złota może zebrać?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite W i H (od 3 do 50): szerokość i wysokość planszy. Uwaga na kolejność.', 'W każdym z kolejnych H wierszy znajduje się W znaków: `P` to gracz (dokładnie jeden), `G` to złoto, `T` to pułapka, `#` to ściana, a `.` to podłoga. Cały brzeg planszy to ściany.'], wy: ['Jedna liczba: ile sztuk złota gracz zbierze bez ryzyka.'],
  f: (s) => { const B = plansza(s), [a, b] = pole(B, 'P'), v = new Set([a + ',' + b]), q = [[a, b]]; let r = 0; for (const [i, j] of q) { if (B[i][j] === 'G') r++; if (D4.some(([y, x]) => B[i + y][j + x] === 'T')) continue; for (const [y, x] of D4) { const k = (i + y) + ',' + (j + x); if (B[i + y][j + x] !== '#' && !v.has(k)) { v.add(k); q.push([i + y, j + x]); } } } return '' + r; },
  ex: [['7 4\n#######\n#PG.TG#\n#.G..G#\n#######', '2', 'Gracz zbiera dwie sztuki złota po lewej. Potem na polu obok pułapki czuje przeciąg i dalej w górnym wierszu nie idzie. Na polu pod pułapką też czuje przeciąg, więc do złota po prawej nie dojdzie.'], ['5 3\n#####\n#PTG#\n#####', '0', 'Gracz od razu czuje przeciąg i nie rusza się z miejsca.']] }),
own('Jedna ściana', 3, {
  s: ['Bajtek kopie tunel. Stoi na polu S i chce dotrzeć do kolegi na polu K. Chodzi w górę, w dół, w lewo i w prawo. Skały są twarde i Bajtek ma siłę rozkruszyć najwyżej jedną. Po rozkruszeniu skały jej pole staje się wolne.', 'Czy Bajtek może dotrzeć do kolegi?'],
  we: [nm(), zn('`.` to wolne pole, `#` to skała, `S` to Bajtek, a `K` to kolega. Litery `S` i `K` występują dokładnie raz')], wy: [TN('Bajtek może dotrzeć do kolegi')],
  f: (s) => { const B = plansza(s), z = (c) => { const [i, j] = pole(B, c), v = new Set(); zalej(B, i, j, (x) => x !== '#', D4, v); return v; }, a = z('S'), b = z('K'); if (b.has(pole(B, 'S').join())) return 'TAK'; const obok = (v, i, j) => D4.some(([y, x]) => v.has((i + y) + ',' + (j + x))); return T(B.some((w, i) => [...w].some((c, j) => c === '#' && obok(a, i, j) && obok(b, i, j)))); },
  ex: [['3 5\nS.#..\n..#.#\n###.K', 'TAK', 'Bajtek kruszy na przykład skałę w pierwszym wierszu, a dalej ma wolną drogę.'], ['1 5\nS##.K', 'NIE', 'Bajtek musiałby rozkruszyć dwie skały.']] }),
own('Portale', 3, {
  s: ['Bajtek gra w grę na planszy z portalami. Chodzi w górę, w dół, w lewo i w prawo, ale nie przejdzie przez ścianę. Portale występują parami oznaczonymi tą samą małą literą. Gdy Bajtek stoi na polu z portalem, może przenieść się na drugie pole z tą samą literą, ale nie musi.', 'Na ilu różnych polach może się znaleźć? Pole startowe też się liczy.'],
  we: [nm(), zn('`.` to wolne pole, `#` to ściana, `S` to Bajtek (dokładnie jeden), a mała litera od `a` do `z` to portal. Każda litera występuje na planszy dokładnie dwa razy albo wcale')], wy: ['Jedna liczba: na ilu polach może się znaleźć Bajtek.'],
  f: (s) => { const B = plansza(s), P = {}; B.forEach((w, i) => [...w].forEach((c, j) => { if (/[a-z]/.test(c)) (P[c] ??= []).push([i, j]); })); const v = new Set([pole(B, 'S').join()]), q = [pole(B, 'S')]; for (const [i, j] of q) for (const [a, b] of [...D4.map(([y, x]) => [i + y, j + x]), ...(P[B[i][j]] || [])]) { const k = a + ',' + b; if (B[a]?.[b] && B[a][b] !== '#' && !v.has(k)) { v.add(k); q.push([a, b]); } } return '' + v.size; },
  ex: [['3 6\nS.#..b\n.a#.##\n###b#a', '5', 'Bajtek przenosi się portalem `a` w prawy dolny róg, ale stamtąd nie ma innego wyjścia niż powrót. Do części planszy z portalami `b` nie dojdzie.'], ['1 5\nS#a.a', '1', 'Bajtek nie może nawet dojść do portalu.']] }),
own('Takie same wyspy', 3, {
  s: ['Kartograf rysuje mapę archipelagu. Pola lądu, które stykają się bokiem, tworzą jedną wyspę. Żeby oszczędzić pracy, kartograf robi pieczątkę dla każdego kształtu wyspy. Tej samej pieczątki może użyć w różnych miejscach mapy, ale nie może jej obracać ani odbijać.', 'Ile pieczątek musi zrobić?'],
  we: [nm(), zn('`X` to ląd, a `.` to morze')], wy: ['Jedna liczba: ile różnych kształtów mają wyspy.'],
  f: (s) => { const S = new Set(); for (const o of obszary(plansza(s), (c) => c === 'X')) { const a = Math.min(...o.map((x) => x[0])), b = Math.min(...o.map((x) => x[1])); S.add(o.map(([i, j]) => (i - a) * 1000 + j - b).sort((x, y) => x - y).join()); } return '' + S.size; },
  ex: [['4 7\nXX..XX.\nX...X..\n......X\n.XX..XX', '3', 'Na mapie są cztery wyspy. Dwie górne mają ten sam kształt. Wyspa w prawym dolnym rogu ma też trzy pola, ale to inny kształt, bo pieczątki nie wolno obracać.'], ['2 3\nX.X\nX.X', '1', 'Obie wyspy to pionowe paski z dwóch pól.']] }),
link('Fox And Two Dots', 3, 'Codeforces 510B', 'https://codeforces.com/problemset/problem/510/B', {
  s: ['Na każdym polu planszy leży kropka w jakimś kolorze. Szukamy pętli, czyli co najmniej czterech różnych kropek tego samego koloru, które można obejść w kółko. Każda następna kropka musi stykać się bokiem z poprzednią, a ostatnia z pierwszą.', 'Czy na planszy jest taka pętla?'],
  we: ['W pierwszym wierszu znajdują się dwie liczby całkowite n i m (2 ≤ n, m ≤ 50): liczba wierszy i kolumn.', 'W każdym z kolejnych n wierszy znajduje się m wielkich liter: kolory kropek.'], wy: [YN('na planszy jest pętla')],
  f: (s) => { const B = plansza(s), v = new Set(); let r = false; B.forEach((w, i) => [...w].forEach((c, j) => { if (v.has(i + ',' + j)) return; const o = zalej(B, i, j, (x) => x === c, D4, v); const e = o.reduce((a, [p, q]) => a + D4.filter(([y, x]) => B[p + y]?.[q + x] === c).length, 0) / 2; if (e >= o.length) r = true; })); return r ? 'Yes' : 'No'; },
  ex: [['3 4\nCAAA\nCABA\nCAAA', 'Yes', 'Kropki koloru A tworzą pętlę wokół kropki B.'], ['3 3\nAAA\nABA\nACA', 'No', 'Kropki koloru A tworzą łuk, który jest otwarty u dołu.']] }),
link('Pacific Atlantic Water Flow', 3, 'LeetCode 417', 'https://leetcode.com/problems/pacific-atlantic-water-flow/', {
  s: ['Prostokątna wyspa leży między dwoma oceanami. Pacyfik oblewa jej górny i lewy brzeg, a Atlantyk dolny i prawy. Deszczówka spływa z pola na pole stykające się bokiem, jeśli tamto jest nie wyżej. Z pola na brzegu woda spływa też wprost do oceanu.', 'Znajdź wszystkie pola, z których woda może spłynąć do obu oceanów.'],
  we: [FUN + 'Funkcja dostaje tablicę `heights`, która ma od 1 do 200 wierszy i od 1 do 200 kolumn, z wysokościami od 0 do 100 000.'], wy: ['Funkcja zwraca listę pól [r, c], gdzie r to numer wiersza, a c numer kolumny, liczone od 0. Kolejność może być dowolna.'],
  f: (s) => { const B = arg(s).heights, o = []; B.forEach((w, i) => w.forEach((_, j) => { const v = new Set([i + ',' + j]), q = [[i, j]]; let a = 0, b = 0; for (const [p, k] of q) { if (!p || !k) a = 1; if (p === B.length - 1 || k === B[0].length - 1) b = 1; for (const [y, x] of D4) { const h = B[p + y]?.[k + x], z = (p + y) + ',' + (k + x); if (h !== undefined && h <= B[p][k] && !v.has(z)) { v.add(z); q.push([p + y, k + x]); } } } if (a && b) o.push([i, j]); })); return JSON.stringify(o); },
  ex: [['heights = [[1,2,3],[2,9,1],[4,1,1]]', '[[0,2],[1,1],[2,0]]', 'Rogi [0,2] i [2,0] leżą przy obu oceanach. Z pola [1,1] o wysokości 9 woda spływa we wszystkie strony.'], ['heights = [[5]]', '[[0,0]]', 'Jedyne pole styka się z oboma oceanami.']] }),
] };
