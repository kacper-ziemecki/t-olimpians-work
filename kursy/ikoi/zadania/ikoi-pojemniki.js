module.exports = {
    id: 'ikoi-pojemniki',
    szkopul: '1poj',
    zrodlo: 'IKOI 2026/2027 · XXXI OI',
    title: 'Pojemniki',
    level: 'srednie',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'W magazynie jest n płynów i n jednakowych zbiorników, każdy o pojemności k litrów. Płynu o numerze i jest dokładnie a_i litrów. Płyny trzeba przelać do zbiorników, ale w jednym zbiorniku mogą się znaleźć najwyżej dwie porcje płynów, razem nie więcej niż k litrów.',
        'Płyn wolno dzielić na dowolnie wiele porcji o całkowitej liczbie litrów i rozlewać go do różnych zbiorników. Nic nie może się zmarnować: cały zapas każdego płynu musi trafić do zbiorników. Podaj taki podział albo stwierdź, że nie istnieje.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i k: liczba płynów (i zarazem zbiorników) oraz pojemność zbiornika.',
        'W każdym z kolejnych n wierszy jest jedna liczba a_i — ilość i-tego płynu w litrach.',
    ],
    output_format: [
        'W pierwszym wierszu wypisz TAK, jeśli podział istnieje, albo NIE w przeciwnym razie.',
        'Jeśli odpowiedź to TAK, w kolejnych n wierszach opisz zawartość zbiorników. Opis zaczyna się od liczby porcji m (0, 1 albo 2), a po niej jest m par liczb: numer płynu i liczba litrów tej porcji. Porcja może mieć 0 litrów, a obie porcje w zbiorniku mogą być tym samym płynem. Jeśli jest wiele podziałów, wypisz dowolny.',
    ],
    constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ k ≤ 1 000 000 000 000', '1 ≤ a_i ≤ 1 000 000 000 000'],
    examples: [
        { input: '4 10\n17\n3\n12\n7', note: 'W podziale obok 7 litrów płynu 4 dzieli zbiornik z 3 litrami płynu 3, pozostałe 9 litrów płynu 3 — z 1 litrem płynu 1, a 3 litry płynu 2 — z 7 litrami płynu 1. Ostatnie 9 litrów płynu 1 jest w zbiorniku samo.' },
        { input: '3 5\n1\n14\n1', note: 'Płynów jest razem 16 litrów, a wszystkie zbiorniki mieszczą 15.' },
    ],
    hint: 'Kiedy na pewno się nie da? Zastanów się, co zrobić z najmniejszym i największym płynem, żeby po jednym kroku zostało to samo zadanie z n − 1 płynami i n − 1 zbiornikami.',
    ucinanie: true,
    testy: ['1 5\n5', '1 5\n6', '2 1000000000000\n1000000000000\n1000000000000', '6 7\n1\n1\n1\n1\n1\n37', ['pelne', 200, 1000], ['pelne', 1100, 100000], ['jeden', 1500, 40], ['pelne', 200000, 300], ['pelne', 200000, 40000000000], ['jeden', 150000, 6000000], ['zaduzo', 1000000, 400], ['zaduzo', 300000, 400000000000], ['mniejsze', 200000, 999999999000]],
    stres: (r) => {
        const n = r.int(1, 7), k = r.int(1, 12), a = Array(n).fill(1);
        let s = n * k - n + r.z([0, 0, 0, -1, -3, 1, 2]);
        while (s > 0) { const x = r.int(1, s); a[r.int(0, n - 1)] += x; s -= x; }
        return `${n} ${k}\n${a.join('\n')}`;
    },
    // suma większa niż n·k to na pewno NIE; w drugą stronę dowodem jest sam podział, który sprawdza check
    brut: (we) => { const [n, k, ...a] = we.split(/\s+/).map(BigInt); return a.reduce((x, y) => x + y, 0n) <= n * k ? 'TAK' : 'NIE'; },
};
