module.exports = {
    id: 'ikoi-zetony',
    szkopul: '0baj',
    zrodlo: 'IKOI 2026/2027 · AtCoder',
    title: 'Bajtek i żetony',
    level: 'latwe',
    time_limit: '0.5 s',
    memory_limit: '256 MB',
    statement: [
        'W rzędzie leży n stosów żetonów; znamy wysokość każdego z nich. Bajtek i Algosia na przemian zabierają po jednym całym stosie, ale zawsze pierwszy albo ostatni z tych, które jeszcze leżą w rzędzie. Zaczyna Bajtek, a gra kończy się, gdy rząd jest pusty.',
        'Każde z nich chce skończyć z jak największą przewagą nad drugą osobą i gra bezbłędnie. O ile żetonów więcej od Algosi zbierze Bajtek? Jeśli zbierze ich mniej, wynik jest ujemny.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W drugim wierszu jest n liczb całkowitych a_1, a_2, …, a_n — wysokości kolejnych stosów.'],
    output_format: ['Wypisz jedną liczbę całkowitą: liczbę żetonów Bajtka pomniejszoną o liczbę żetonów Algosi przy najlepszej grze obojga.'],
    constraints: ['1 ≤ n ≤ 3000', '0 ≤ a_i ≤ 100 000'],
    examples: [
        { input: '4\n3 9 1 2', note: 'Bajtek bierze stos z 2 żetonami i zostaje rząd 3 9 1. Cokolwiek teraz weźmie Algosia, Bajtek zabierze stos z 9 żetonami, a jej przypadnie ostatni. Wychodzi 11 do 4, czyli różnica 7.' },
        { input: '3\n2 7 4', note: 'Po każdym ruchu Bajtka stos z 7 żetonami trafia na koniec rzędu i zabiera go Algosia. Bajtek zbierze razem 6 żetonów, więc wynik to 6 − 7 = −1.' },
    ],
    hint: 'Policz najlepszą przewagę osoby na ruchu dla każdego spójnego kawałka rzędu, zaczynając od najkrótszych.',
    testy: ['1\n0', '1\n100000', '2\n5 8', '5\n0 0 0 0 0', '9\n4 1 7 3 9 9 2 6 5', ['los', 300, 100000], ['naprzemian', 299], ['los', 2999, 100000], ['naprzemian', 3000], ['rosnace', 3000]],
    stres: (r) => { const n = r.int(1, 9); return `${n}\n${r.liczby(n, 0, r.z([3, 20])).join(' ')}`; },
    // pełne przeszukiwanie gry
    brutMax: 40,
    brut: (we) => {
        const a = we.split(/\s+/).slice(1).map(Number);
        const f = (t) => (t.length ? Math.max(t[0] - f(t.slice(1)), t[t.length - 1] - f(t.slice(0, -1))) : 0);
        return String(f(a));
    },
};
