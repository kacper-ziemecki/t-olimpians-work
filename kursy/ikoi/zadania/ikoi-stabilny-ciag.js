module.exports = {
    id: 'ikoi-stabilny-ciag',
    szkopul: '1sta',
    zrodlo: 'XVI OIJ, etap III',
    title: 'Stabilny ciąg',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '512 MB',
    statement: [
        'Ciąg liczb jest stabilny, jeśli każde dwie sąsiednie liczby mają w nim wspólny dzielnik większy od 1, czyli ich NWD jest większy od 1. Ciąg złożony z jednej liczby jest zawsze stabilny.',
        'Z danego ciągu n liczb usuń jak najmniej elementów (może zero) tak, żeby reszta, w niezmienionej kolejności, była ciągiem stabilnym. Podaj, które elementy zostają.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n: długość ciągu.', 'W drugim wierszu jest n liczb całkowitych a_1, …, a_n.'],
    output_format: ['W pierwszym wierszu wypisz największą możliwą liczbę elementów, które zostają.', 'W drugim wierszu wypisz rosnąco ich numery w danym ciągu (liczone od 1). Jeśli jest wiele rozwiązań, wypisz dowolne.'],
    constraints: ['1 ≤ n ≤ 30 000', '1 ≤ a_i ≤ 100 000 000'],
    examples: [
        { input: '6\n4 9 6 35 10 21', note: 'Mogą zostać trzy liczby, na przykład 4, 6 i 10: NWD(4, 6) = 2 i NWD(6, 10) = 2. Inne dobre rozwiązanie to liczby 9, 6 i 21. Czterech elementów nie da się zostawić.' },
        { input: '3\n1 5 1', note: 'Liczba 1 z żadną inną nie ma wspólnego dzielnika większego od 1, więc zostaje tylko jeden element. Może to być dowolny z trzech.' },
    ],
    hint: 'Dwie liczby mają NWD większy od 1 wtedy, gdy dzielą się przez tę samą liczbę pierwszą. Dla każdej liczby pierwszej wystarczy pamiętać jeden, najlepszy dotychczasowy ciąg.',
    ucinanie: true,
    testy: ['1\n1', '1\n99999989', '5\n7 7 7 7 7', '8\n6 35 10 14 15 21 22 33', ['los', 500, 1, 100], ['los', 5000, 1, 100000000], ['iloczyny', 5000, 100, 9973, 100000000], ['iloczyny', 30000, 3000, 9999, 100000000], ['los', 30000, 90000000, 100000000], ['iloczyny', 30000, 2, 40, 100000000], ['los', 30000, 1, 1000]],
    stres: (r, i) => { const n = r.int(1, 12), g = r.z([6, 30, 200, 100000000]); return `${n}\n${i % 2 ? r.liczby(n, 1, g).join(' ') : TolPlus.zadania['ikoi-stabilny-ciag'].gen.iloczyny(r, n, 2, 23, r.z([40, 1000, 100000000])).split('\n')[1]}`; },
    // zwykłe programowanie dynamiczne w O(n^2), podaje tylko długość
    brut: (we) => {
        const [n, ...a] = we.split(/\s+/).map(Number), nwd = (x, y) => (y ? nwd(y, x % y) : x), dp = [];
        for (let i = 0; i < n; i++) { dp.push(1); for (let j = 0; j < i; j++) if (nwd(a[i], a[j]) > 1) dp[i] = Math.max(dp[i], dp[j] + 1); }
        return String(Math.max(...dp));
    },
};
