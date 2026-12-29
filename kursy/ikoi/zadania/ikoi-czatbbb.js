module.exports = {
    id: 'ikoi-czatbbb',
    szkopul: '5cza',
    zrodlo: 'IKOI 2026/2027 · XXXI OI',
    title: 'CzatBBB',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '512 MB',
    statement: [
        'CzatBBB to program, który dopisuje dalszy ciąg słowa, po jednej literze. Zaczyna od słowa S długości n i ma ustaloną liczbę k.',
        'Kolejną literę wybiera tak. Bierze ostatnie k liter słowa, które ma w tej chwili (razem z już dopisanymi), i znajduje w nim wszystkie wcześniejsze wystąpienia tego fragmentu; wystąpienia mogą na siebie zachodzić. Potem sprawdza, jaka litera stoi zaraz za każdym z nich, i dopisuje tę, która pojawia się najczęściej. Przy remisie wybiera literę wcześniejszą w alfabecie. Jeśli fragment nigdzie wcześniej nie występuje, dopisuje literę a.',
        'Pozycje w słowie liczymy od 1. Podaj litery stojące na pozycjach od a do b po dopisaniu tylu liter, żeby słowo miało długość co najmniej b.',
    ],
    input_format: ['W pierwszym wierszu są cztery liczby całkowite n, k, a i b.', 'W drugim wierszu jest słowo S złożone z n małych liter alfabetu angielskiego.'],
    output_format: ['Wypisz w jednym wierszu b − a + 1 liter: fragment słowa od pozycji a do pozycji b.'],
    constraints: ['2 ≤ n ≤ 1 000 000', '1 ≤ k < n', 'n < a < b < 10^18', 'b − a + 1 ≤ 1 000 000'],
    examples: [
        { input: '6 1 8 10\nabacab', note: 'Ostatnia litera to b. Wcześniej stało za nią a, więc na pozycji 7 pojawia się a. Za wcześniejszymi literami a stały b, c i b, najczęściej b, więc na pozycji 8 jest b. Dalej na zmianę dopisywane są a i b.' },
        { input: '3 2 4 6\nxyz', note: 'Fragment yz nie wystąpił wcześniej, więc dopisujemy a. Potem to samo dotyczy fragmentów za i aa.' },
    ],
    hint: 'Czy po tych samych k ostatnich literach może zostać dopisana raz jedna, a raz inna litera? Z tego wynika, co się stanie, gdy jakiś fragment długości k pojawi się na końcu słowa po raz drugi.',
    testy: ['2 1 3 4\nab', '5 4 999999999999999990 999999999999999999\naaaaa', ['los', 30, 2, 'ab', 20, 100], ['los', 1000, 5, 'ab', 800, 100000], ['los', 1000, 3, 'abc', 800, 1000000000000000], ['los', 1000000, 18, 'ab', 20000, 0], ['los', 1000000, 4, 'abcdefghijklmnopqrstuvwxyz', 20000, 0], ['okres', 1000000, 300000, 100003, 20000], ['litera', 1000000, 999999, 20000], ['koncowka', 1000000, 5, 20000], ['los', 1000000, 500000, 'ab', 20000, 0]],
    stres: (r) => { const n = r.int(2, 12), k = r.int(1, Math.min(n - 1, r.z([1, 2, 3, n]))), a = r.int(n + 1, n + 30); return `${n} ${k} ${a} ${a + r.int(1, 25)}\n${r.slowo(n, r.z(['ab', 'ab', 'abc', 'zyx']))}`; },
    brutMax: 40,
    brut: (we) => {
        const t = we.split(/\s+/), k = +t[1], a = +t[2], b = +t[3];
        let s = t[4];
        while (s.length < b) {
            const R = s.slice(-k), ile = {};
            for (let i = 0; i + k < s.length; i++) if (s.substr(i, k) === R) ile[s[i + k]] = (ile[s[i + k]] || 0) + 1;
            s += Object.keys(ile).sort((x, y) => ile[y] - ile[x] || (x < y ? -1 : 1))[0] || 'a';
        }
        return s.slice(a - 1, b);
    },
};
