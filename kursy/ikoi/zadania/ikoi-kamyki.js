module.exports = {
    id: 'ikoi-kamyki',
    szkopul: '2kam',
    zrodlo: 'IKOI 2026/2027 · OI',
    title: 'Kamyki',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '128 MB',
    statement: [
        'Na ławce leży w rzędzie n kupek kamyków. Idąc od lewej do prawej, kupki nigdy nie maleją: każda ma co najmniej tyle kamyków, ile jej lewa sąsiadka.',
        'Ola i Kuba grają na przemian, a zaczyna Ola. W jednym ruchu trzeba wybrać kupkę i zdjąć z niej co najmniej jeden kamyk, ale tak, żeby kupki dalej nigdy nie malały od lewej do prawej. Kto nie może wykonać ruchu, przegrywa.',
        'Dla każdego z podanych ustawień sprawdź, czy Ola może wygrać bez względu na to, jak zagra Kuba.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita u — liczba ustawień.', 'Opis każdego ustawienia zajmuje dwa wiersze. W pierwszym jest liczba całkowita n, a w drugim n liczb całkowitych a_1, a_2, …, a_n: wielkości kupek od lewej do prawej.'],
    output_format: ['Wypisz u wierszy. Dla każdego ustawienia wypisz TAK, jeśli Ola może zapewnić sobie wygraną, albo NIE w przeciwnym razie.'],
    constraints: ['1 ≤ u ≤ 10', '1 ≤ n ≤ 1000', '0 ≤ a_1 ≤ a_2 ≤ … ≤ a_n', 'w każdym ustawieniu jest łącznie co najwyżej 10 000 kamyków'],
    examples: [
        { input: '3\n2\n1 3\n3\n1 1 2\n1\n5', note: 'W pierwszym ustawieniu Ola zdejmuje 2 kamyki z prawej kupki. Zostaje 1 1: Kuba musi opróżnić lewą kupkę, a Ola zdejmuje ostatni kamyk. W drugim ustawieniu Ola może tylko opróżnić lewą kupkę albo zdjąć jeden kamyk z prawej i po obu ruchach wygrywa Kuba. W trzecim zabiera od razu całą kupkę.' },
    ],
    hint: 'Zamiast wielkości kupek zapisz różnice między sąsiednimi. Co robi z nimi jeden ruch?',
    testy: ['1\n1\n0', '2\n3\n0 0 0\n4\n2 2 2 2', '4\n2\n3 3\n2\n3 4\n5\n1 2 3 4 5\n6\n0 1 1 4 4 5', ['gry', 10, 10, 100], ['gry', 10, 100, 3000], ['gry', 10, 999, 9500], ['gry', 10, 1000, 9500], ['gry', 10, 37, 9500]],
    stres: (r) => {
        const u = r.int(1, 10), t = [u];
        for (let i = 0; i < u; i++) { const n = r.int(1, 5); t.push(n, r.liczby(n, 0, r.z([2, 4, 6])).sort((a, b) => a - b).join(' ')); }
        return t.join('\n');
    },
    brutMax: 90,
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), out = [], pam = new Map();
        const f = (a) => {
            const k = a.join();
            if (pam.has(k)) return pam.get(k);
            let w = false;
            for (let i = 0; i < a.length && !w; i++) for (let x = i ? a[i - 1] : 0; x < a[i] && !w; x++) { const b = a.slice(); b[i] = x; if (!f(b)) w = true; }
            pam.set(k, w);
            return w;
        };
        for (let i = 1; i < t.length; i += t[i] + 1) out.push(f(t.slice(i + 1, i + 1 + t[i])) ? 'TAK' : 'NIE');
        return out.join('\n');
    },
};
