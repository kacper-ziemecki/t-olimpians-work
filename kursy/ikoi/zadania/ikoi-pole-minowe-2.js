module.exports = {
    id: 'ikoi-pole-minowe-2',
    szkopul: '2pmn',
    zrodlo: 'IKOI 2026/2027 · XXVIII OI',
    title: 'Pole minowe 2',
    level: 'trudne',
    time_limit: '1 s',
    memory_limit: '64 MB',
    statement: [
        'Tym razem to Ty układasz planszę dla łazika. Łazik startuje w lewym górnym rogu kwadratowej planszy o boku n i jedzie do prawego dolnego rogu. W jednym ruchu przejeżdża o jedno pole w prawo albo w dół i nie może wjechać na pole z miną.',
        'Dana jest liczba k. Wybierz bok planszy (najwyżej 100) i rozłóż miny tak, żeby łazik miał dokładnie k różnych dróg. Min możesz użyć dowolnie wielu.',
    ],
    input_format: ['W jedynym wierszu jest liczba całkowita k.'],
    output_format: [
        'W pierwszym wierszu wypisz n — bok planszy (1 ≤ n ≤ 100).',
        'W kolejnych n wierszach wypisz planszę: n znaków w wierszu, kropka „.” to puste pole, a „#” to mina.',
        'Taka plansza zawsze istnieje. Jeśli jest wiele rozwiązań, wypisz dowolne.',
    ],
    constraints: ['0 ≤ k ≤ 1 000 000 000 000 000 000'],
    examples: [
        { input: '3', note: 'Z pierwszej kolumny do drugiej łazik może przejechać w każdym z trzech wierszy, a z drugiej do trzeciej tylko na samym dole. Dróg jest więc dokładnie 3. Każda inna plansza z 3 drogami też jest dobrą odpowiedzią.' },
    ],
    hint: 'Zbuduj wąski pasek pustych pól i zapisuj na jego końcu, iloma drogami da się dojść do dwóch sąsiednich pól. Co dzieje się z tą parą liczb, gdy pasek przedłużysz w prawo, a co, gdy w dół?',
    testy: ['0', '1', '2', '7', '50', '1999', '1024', '65535', '999999937', '1000000000', '999999999999999989', '1000000000000000000', '576460752303423488', '679891637638612258', '897612484786617600', '999999999999999999'],
    stres: (r, i) => (i < 280 ? String(i) : String(r.big(0, r.z(['1000000', '1000000000000', '1000000000000000000'])))),
    brut: (we) => '0'.repeat(we.length < 4 ? 600 : 7000),   // o poprawności planszy decyduje check; długość służy tylko do podziału na paczki
};
