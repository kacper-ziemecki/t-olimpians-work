module.exports = {
    id: 'ikoi-plecak',
    szkopul: '4ple',
    zrodlo: 'IKOI 2026/2027 · XXVIII OI',
    title: 'Pakowanie plecaka',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '256 MB',
    statement: [
        'Przed Bajtazarem leży w rzędzie n przedmiotów, od najważniejszego do najmniej ważnego. Bajtazar podchodzi do nich po kolei i pakuje bez zastanowienia: przedmiot trafia do plecaka zawsze, gdy razem z tym, co już jest w środku, nie przekracza udźwigu. W przeciwnym razie Bajtazar zostawia go i idzie dalej. Raz spakowanych rzeczy nie wyjmuje.',
        'Dla każdego k od 1 do n podaj najmniejszy udźwig plecaka, przy którym Bajtazar spakuje co najmniej k przedmiotów.',
    ],
    input_format: ['W pierwszym wierszu jest liczba n — liczba przedmiotów.', 'W drugim wierszu jest n liczb całkowitych w_1, …, w_n: masy przedmiotów w kolejności, w jakiej ogląda je Bajtazar.'],
    output_format: ['Wypisz w jednym wierszu n liczb oddzielonych pojedynczymi odstępami. k-ta z nich to najmniejszy udźwig, przy którym do plecaka trafi co najmniej k przedmiotów.'],
    constraints: ['1 ≤ n ≤ 500 000', '1 ≤ w_i ≤ 1 000 000 000'],
    examples: [
        { input: '5\n7 4 6 2 9', note: 'Przy udźwigu 6 Bajtazar pomija przedmiot o masie 7, bierze 4, pomija 6 i bierze 2 — razem dwa przedmioty. Mniejszy udźwig nie da dwóch. Przy udźwigu 13 weźmie 7, 4 i 2, a przy 12 tylko 7 i 4.' },
        { input: '3\n10 5 4', note: 'Udźwig 9 wystarcza na dwa przedmioty (5 i 4), choć przy udźwigu 10 Bajtazar weźmie tylko pierwszy.' },
    ],
    hint: 'Przeglądaj przedmioty od końca. Jak zmieniają się najmniejsze udźwigi, gdy na początku rzędu dostawisz jeden przedmiot? Przyjrzyj się różnicom między kolejnymi odpowiedziami.',
    ucinanie: true,
    testy: ['1\n1000000000', '6\n1 1 1 1 1 1', ['los', 12, 1, 9], ['los', 300, 1, 50], ['los', 1800, 1, 1000000000], ['los', 2500, 1, 1000], ['los', 500000, 1, 100], ['los', 380000, 1, 1000000000], ['rosnaco', 380000, 1000000000], ['malejaco', 380000, 1000000000]],
    stres: (r) => { const n = r.int(1, 9); return `${n}\n${r.liczby(n, 1, r.z([2, 5, 12, 30])).join(' ')}`; },
    brutMax: 30,
    brut: (we) => {
        const w = we.split(/\s+/).slice(1).map(Number), suma = w.reduce((a, b) => a + b, 0), out = [];
        if (suma > 100000) return String(w.length === 1 ? w[0] : '');
        const ile = [];
        for (let C = 0; C <= suma; C++) { let z = C, k = 0; for (const x of w) if (x <= z) { z -= x; k++; } ile.push(k); }
        for (let k = 1; k <= w.length; k++) out.push(ile.findIndex((x) => x >= k));
        return out.join(' ');
    },
};
