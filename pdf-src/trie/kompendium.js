#!/usr/bin/env node
/*
 * Temat „Trie” w kompendium (net.html → Struktury Danych). Wstawia ten temat do network-data.json
 * (za „Union-find — zadania”) albo podmienia go w miejscu, jeśli już jest.
 *
 * 6 zagadnień „Krok N · …”, w każdym po kolei:
 *   — prezentacje T-Olimpians: slajdy HTML i PDF (pdf-src/trie/NN-….js, budowane przez pdf-src/build-prezentacja-trie.js),
 *   — filmy Strivera z playlisty „Trie Series” (wszystkie 7, każdy w pasującym kroku),
 *   — zadania od najłatwiejszego, z poziomem, wskazówką i linkiem do omówienia (slajdy albo film).
 *
 *     node pdf-src/trie/kompendium.js
 *
 * Skrypt podmienia cały temat, więc zmiany w nim rób tutaj, a nie ręcznie w JSON-ie. Postęp uczniów
 * (localStorage, Firestore) jest związany z nazwami zagadnień i zadań — nie zmieniaj ich bez potrzeby.
 */
const fs = require('fs');
const path = require('path');
const TALIE = require('./talie');

const ROOT = path.resolve(__dirname, '..', '..');
const NETWORK_JSON = path.join(ROOT, 'network-data.json');
const SITE = 'https://t-olimpians.com';
const KATEGORIA = 'Struktury Danych';
const TEMAT = 'Trie';
const ZA_TEMATEM = 'Union-find — zadania';

const STRIVER = 'take U forward (Striver)';
const yt = (id, title, duration) => ({ title, url: `https://www.youtube.com/watch?v=${id}`, author: STRIVER, duration });
const FILM = {
    L1: yt('dBGUmUQhjaM', 'L1. Implement TRIE | INSERT | SEARCH | STARTSWITH', '31:25'),
    L2: yt('K5pcpkEMCN0', 'L2. Implement Trie-2 | INSERT | countWordsEqualTo() | countWordsStartingWith() | C++ | Java', '23:32'),
    L3: yt('AWnBa91lThI', 'L3. Longest Word With All Prefixes | Complete String | Trie', '25:31'),
    L4: yt('RV0QeTyHZxo', 'L4. Number of Distinct Substrings in a String | Trie | C++ | Java', '18:10'),
    L5: yt('5iyuU4hQFrw', 'L5. Bit PreRequisites for TRIE Problems', '9:29'),
    L6: yt('EIhAwfHubE8', 'L6. Maximum XOR of Two Numbers in an Array | C++ | Java', '36:17'),
    L7: yt('Q8LhG9Pi5KM', 'L7. Maximum XOR With an Element From Array | Queries | C++ | Java', '24:15'),
};
const PLAYLISTA = 'https://www.youtube.com/playlist?list=PLgUwDviBIf0pcIDCZnxhv0LkHf5KzG9zp';

const talia = (nr) => {
    const t = TALIE.find((x) => x.nr === nr);
    if (!t) throw new Error(`brak części ${nr} w pdf-src/trie/talie.js`);
    return t;
};
const slajdy = (nr) => `${SITE}/pdf-src/${talia(nr).plik}.html`;
const pdf = (nr) => `${SITE}/${talia(nr).plik}-t-olimpians.pdf`;

const lc = (nr, slug, tytul) => ({ name: `${nr}. ${tytul}`, url: `https://leetcode.com/problems/${slug}/description/`, platform: 'LeetCode' });
const gfg = (slug, tytul) => ({ name: tytul, url: `https://www.geeksforgeeks.org/problems/${slug}/1`, platform: 'GeeksforGeeks' });
const spoj = (kod, tytul) => ({ name: `${tytul} (${kod})`, url: `https://www.spoj.com/problems/${kod}/`, platform: 'SPOJ' });
const cc = (kod, tytul) => ({ name: `${tytul} (${kod})`, url: `https://www.codechef.com/problems/${kod}`, platform: 'CodeChef' });
const zad = (baza, level, hint, solution) => Object.assign({}, baza, { level, hint }, solution ? { solution } : {});

const TEMAT_NOTE =
    'Drzewo Trie (drzewo prefiksów) od zera w 6 krokach: najpierw Trie na napisach — wstawianie, wyszukiwanie, liczniki, ' +
    'usuwanie, pamięć, zadania na prefiksy i sufiksy — a potem Trie binarne na bitach liczb: maksymalny XOR i pary z XOR mniejszym od K. ' +
    'W każdym kroku najpierw przejrzyj prezentacje T-Olimpians (rysunki drzew krok po kroku i kod C++), potem obejrzyj filmy Strivera ' +
    'z playlisty „Trie Series”, a na końcu zrób zadania — są ułożone od najłatwiejszego i każde ma wskazówkę. Kroki budują jeden na drugim, ' +
    'więc przerabiaj je po kolei. Algorytm Aho-Corasick (Trie z linkami sufiksowymi) jest w temacie „Drzewo Trie, algorytm Aho-Corasick” ' +
    'w dziale Algorytmy Tekstowe.';

const KROKI = [
    {
        name: 'Krok 1 · Po co Trie i jak je zbudować',
        note: 'Dwa pytania o zbiór słów: czy X jest w słowniku i ile słów zaczyna się od X. Najpierw bez Trie — siłowo, set, ' +
            'sortowanie + lower_bound — i ile to kosztuje. Potem budujemy Trie: każdy węzeł to prefiks, w węźle 26 dzieci i flaga końca słowa, ' +
            'litera to numer dziecka. Wstawianie słowo po słowie, kod węzła i szkielet całej struktury.',
        talie: [1, 2],
        videos: [FILM.L1],
        extraLinks: [{ label: 'playlista Strivera: Trie Series (7 filmów)', url: PLAYLISTA }],
        tasks: [
            zad(lc(208, 'implement-trie-prefix-tree', 'Implement Trie (Prefix Tree)'), 'latwe',
                'To dokładnie Trie z części 2: węzeł z 26 dziećmi i flagą końca słowa. search sprawdza flagę w węźle na końcu ścieżki, ' +
                'a startsWith tylko to, czy cała ścieżka istnieje.',
                FILM.L1.url),
        ],
    },
    {
        name: 'Krok 2 · Operacje, liczniki i pamięć',
        note: 'Dodaj, szukaj, ile słów z prefiksem i usuń — każda operacja w O(|X|). Liczniki ilePrzechodzi i ileKonczy zamiast ' +
            'przeszukiwania poddrzewa, usuwanie z oddawaniem pamięci przez delete. Potem: ile węzłów i bajtów zajmuje Trie ' +
            'i wersja na tablicach, w której węzły to numery zamiast wskaźników.',
        talie: [3, 4],
        videos: [FILM.L2],
        tasks: [
            zad(lc(677, 'map-sum-pairs', 'Map Sum Pairs'), 'srednie',
                'Jak licznik ilePrzechodzi, tylko w węźle trzymasz sumę wartości kluczy z tym prefiksem. Gdy klucz już był, ' +
                'dodaj na ścieżce różnicę: nowa wartość − stara (stare wartości trzymaj w map).'),
            zad(lc(2416, 'sum-of-prefix-scores-of-strings', 'Sum of Prefix Scores of Strings'), 'srednie',
                'Wstaw wszystkie słowa z licznikiem ilePrzechodzi. Każdy węzeł na ścieżce słowa to jeden jego niepusty prefiks, ' +
                'więc wynik słowa to suma liczników na tej ścieżce.'),
        ],
    },
    {
        name: 'Krok 3 · Trie w zadaniach na prefiksy',
        note: 'Dwa zadania omówione na slajdach: Phone List (licznik ilePrzechodzi mówi, czy numer jest prefiksem innego) ' +
            'i Replace Words (spacer po literach słowa do pierwszego końca = najkrótszy rdzeń). Te dwa pomysły — licznik w węźle ' +
            'i spacer po Trie z flagą końca — rozwiązują też pozostałe zadania tego kroku.',
        talie: [5, 6],
        videos: [FILM.L3],
        tasks: [
            zad(spoj('PHONELST', 'Phone List'), 'latwe',
                'Najpierw wstaw wszystkie numery z licznikiem ilePrzechodzi, potem dla każdego numeru sprawdź licznik w węźle jego końca: ' +
                'więcej niż 1 znaczy, że to prefiks innego numeru (NO). Na każdy test nowe drzewo.',
                slajdy(5)),
            zad(lc(648, 'replace-words', 'Replace Words'), 'latwe',
                'Trie z rdzeni. Dla każdego słowa zdania idź po jego literach — pierwszy węzeł z flagą końca to najkrótszy rdzeń; ' +
                'gdy ścieżka się urwie, słowo zostaje bez zmian.',
                slajdy(6)),
            zad(gfg('shortest-unique-prefix-for-every-word', 'Shortest Unique Prefix for Every Word'), 'srednie',
                'Licznik ilePrzechodzi: najkrótszy unikalny prefiks słowa kończy się w pierwszym węźle jego ścieżki, ' +
                'przez który przechodzi tylko to jedno słowo (licznik = 1).'),
            zad(lc(720, 'longest-word-in-dictionary', 'Longest Word in Dictionary'), 'srednie',
                'Słowo się nadaje, gdy każdy jego prefiks też jest słowem — czyli każdy węzeł na jego ścieżce ma flagę końca. ' +
                'Z takich słów wybierz najdłuższe, a przy remisie najmniejsze leksykograficznie (film L3 to to samo zadanie).',
                FILM.L3.url),
            zad(gfg('phone-directory4628', 'Phone Directory with Prefix Matching'), 'srednie',
                'Trie z kontaktów (bez powtórzeń). Idź po kolejnych literach s i w każdym węźle zbierz wszystkie słowa z poddrzewa ' +
                'DFS-em po literach od a do z — wyjdą posortowane. Gdy ścieżka się urwie, dla reszty prefiksów odpowiedź to ["0"].'),
            zad(cc('WSITES01', 'Blocked websites'), 'trudne',
                'Trie ze wszystkich stron; w węźle zapamiętaj, czy pod nim jest strona zablokowana i czy dozwolona. ' +
                'Filtr to pierwszy węzeł na ścieżce zablokowanej strony, pod którym nie ma dozwolonych. Gdy zablokowana strona ' +
                'jest prefiksem dozwolonej, odpowiedź to -1.'),
        ],
    },
    {
        name: 'Krok 4 · Prefiksy i sufiksy naraz',
        note: 'Sufiks czytany od tyłu to prefiks odwróconego słowa, więc drugie Trie budujemy ze słów od tyłu. Sklejanie dwóch słów ' +
            '(tablice pref i suf z dwóch spacerów), zapytania o prefiks i sufiks naraz (listy indeksów w węzłach + dwa wskaźniki) ' +
            'i liczenie różnych podsłów przez Trie wszystkich sufiksów (film L4).',
        talie: [7, 8],
        videos: [FILM.L4],
        tasks: [
            zad(spoj('DISUBSTR', 'Distinct Substrings'), 'srednie',
                'Każde podsłowo to prefiks jakiegoś sufiksu. Wstaw do Trie wszystkie sufiksy napisu — liczba węzłów bez korzenia ' +
                'to liczba różnych niepustych podsłów.',
                FILM.L4.url),
            zad(lc(745, 'prefix-and-suffix-search', 'Prefix and Suffix Search'), 'trudne',
                'Dwa drzewa: słowa normalnie i od tyłu, a w każdym węźle rosnąca lista numerów słów, które przez niego przechodzą. ' +
                'Zapytanie daje dwie listy; odpowiedź to ich największy wspólny element — dwa wskaźniki od końca list.',
                slajdy(8)),
            zad(cc('NPLFLF', 'Query On Strings'), 'trudne',
                'Wspólny sufiks to wspólny prefiks słów od tyłu: Trie ze słów odwróconych z licznikiem ilePrzechodzi (usuwanie zmniejsza liczniki). ' +
                'Pytanie (k, l): czy na głębokości l jest węzeł z licznikiem ≥ k — dla każdej głębokości trzymaj multiset liczników jej węzłów.'),
        ],
    },
    {
        name: 'Krok 5 · Trie binarne i maksymalny XOR',
        note: 'Liczby jako napisy z bitów, od najstarszego: węzeł ma dwoje dzieci, a liście wychodzą posortowane. Maksymalny XOR ' +
            'dwóch liczb zachłannie — na każdym bicie idziemy do przeciwnego bitu, jeśli się da — i warianty: największy XOR podtablicy ' +
            '(XOR-y prefiksowe) oraz zapytania z ograniczeniem (offline, po posortowaniu).',
        talie: [9, 10],
        videos: [FILM.L5, FILM.L6, FILM.L7],
        tasks: [
            zad(lc(421, 'maximum-xor-of-two-numbers-in-an-array', 'Maximum XOR of Two Numbers in an Array'), 'srednie',
                'Wstaw wszystkie liczby do Trie binarnego (31 bitów, od najstarszego). Dla każdej liczby x schodź zachłannie: ' +
                'na każdym bicie wybierz dziecko z przeciwnym bitem, jeśli istnieje.',
                FILM.L6.url),
            zad(gfg('maximum-xor-subarray--141631', 'Maximum XOR Subarray'), 'srednie',
                'XOR podtablicy [l, r] to P[r + 1] ^ P[l], gdzie P to XOR-y prefiksowe i P[0] = 0. Szukasz więc największego XOR dwóch liczb z P: ' +
                'dokładaj kolejne P do Trie i pytaj o najlepszego partnera.',
                slajdy(10)),
            zad(gfg('maximum-xor-with-an-element-from-array', 'Maximum XOR With an Element From Array'), 'trudne',
                'Offline: posortuj tablicę i zapytania po m. Idąc od najmniejszego m, dokładaj do Trie liczby ≤ m i pytaj o najlepszy XOR z x; ' +
                'pusty Trie daje -1. To samo zadanie co LeetCode 1707 z filmu L7.',
                FILM.L7.url),
        ],
    },
    {
        name: 'Krok 6 · AND i pary z XOR mniejszym od K',
        note: 'Zadanie, które wygląda na Trie, ale nim nie jest: maksymalny AND pary liczymy zachłannie po bitach. Potem Trie binarne ' +
            'z licznikami w poddrzewach: ile par ma XOR mniejszy od K (porównanie z K od najstarszego bitu) i ten sam pomysł w innych ' +
            'zadaniach — przedziały [L, R], silne pary, liczniki zamiast usuwania.',
        talie: [11, 12],
        videos: [],
        tasks: [
            zad(gfg('maximum-and-value-1587115620', 'Maximum AND Value'), 'srednie',
                'Uwaga, to nie Trie! Buduj wynik od najstarszego bitu: zapal bit, jeśli co najmniej dwie liczby mają wszystkie bity ' +
                'dotychczasowego wyniku i ten nowy bit.',
                slajdy(11)),
            zad(gfg('count-pairs-having-bitwise-xor-less-than-k', 'XOR Pairs less than K'), 'srednie',
                'Trie binarne z licznikiem ilePrzechodzi. Dla liczby x schodź po bitach K: gdy bit K to 1, cała gałąź dająca bit XOR 0 ' +
                'jest mniejsza — dodaj jej licznik i idź w drugą. Licz pary z liczbami wstawionymi wcześniej, a dopiero potem wstaw x.',
                slajdy(12)),
            zad(lc(2935, 'maximum-strong-pair-xor-ii', 'Maximum Strong Pair XOR II'), 'trudne',
                'Posortuj. Dla x ≤ y para jest silna, gdy y ≤ 2x. Idź po y i trzymaj w Trie okno liczb x z 2x ≥ y — dodawanie i usuwanie ' +
                'licznikami ilePrzechodzi. Największy XOR szukaj tylko po węzłach z licznikiem > 0.',
                slajdy(12)),
        ],
    },
];

// ------------------------------------------------------------------ zapis JSON-a (zachowuje CRLF i końcówkę pliku)

function readJson(file) {
    const raw = fs.readFileSync(file, 'utf8');
    return { data: JSON.parse(raw), crlf: raw.includes('\r\n'), trailing: /\n$/.test(raw) };
}

function writeJson(file, meta, data) {
    let s = JSON.stringify(data, null, 2);
    if (meta.trailing) s += '\n';
    if (meta.crlf) s = s.replace(/\n/g, '\r\n');
    fs.writeFileSync(file, s, 'utf8');
}

function zbudujTemat() {
    const uzyte = KROKI.flatMap((k) => k.talie).sort((a, b) => a - b);
    const wszystkie = TALIE.map((t) => t.nr).sort((a, b) => a - b);
    if (uzyte.join() !== wszystkie.join()) throw new Error(`każda część prezentacji ma być w dokładnie jednym kroku: ${uzyte} vs ${wszystkie}`);
    const linki = new Set();
    for (const k of KROKI) for (const t of k.tasks) {
        if (linki.has(t.url)) throw new Error(`zadanie dwa razy: ${t.url}`);
        linki.add(t.url);
        if (!['latwe', 'srednie', 'trudne'].includes(t.level)) throw new Error(`zły poziom: ${t.name}`);
    }
    const filmy = KROKI.flatMap((k) => k.videos.map((v) => v.url));
    if (new Set(filmy).size !== Object.keys(FILM).length || filmy.length !== Object.keys(FILM).length) throw new Error('każdy film Strivera ma być w dokładnie jednym kroku');

    return {
        name: TEMAT,
        tag: 'trzeba',
        note: TEMAT_NOTE,
        sections: KROKI.map((k) => ({
            name: k.name,
            note: k.note,
            videos: k.videos,
            links: [
                ...k.talie.flatMap((nr) => [
                    { label: `slajdy (część ${nr}): ${talia(nr).tytul}`, url: slajdy(nr) },
                    { label: `slajdy w PDF (część ${nr})`, url: pdf(nr) },
                ]),
                ...(k.extraLinks || []),
            ],
            tasks: k.tasks,
        })),
    };
}

function main() {
    const temat = zbudujTemat();
    const meta = readJson(NETWORK_JSON);
    const kat = meta.data.find((c) => c.cat === KATEGORIA);
    if (!kat) throw new Error(`brak kategorii ${KATEGORIA} w network-data.json`);
    const stary = kat.topics.findIndex((t) => t.name === TEMAT);
    if (stary >= 0) kat.topics[stary] = temat;
    else {
        const za = kat.topics.findIndex((t) => t.name === ZA_TEMATEM);
        kat.topics.splice(za < 0 ? kat.topics.length : za + 1, 0, temat);
    }
    writeJson(NETWORK_JSON, meta, meta.data);
    const ile = temat.sections.reduce((s, z) => s + z.tasks.length, 0);
    console.log(`${stary >= 0 ? 'Podmieniony' : 'Dodany'} temat „${TEMAT}” (${KATEGORIA}): ${temat.sections.length} kroków, ` +
        `${ile} zadań, ${temat.sections.reduce((s, z) => s + z.videos.length, 0)} filmów, ${TALIE.length} prezentacji.`);
}

main();
