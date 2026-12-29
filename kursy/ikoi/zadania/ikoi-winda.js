module.exports = {
    id: 'ikoi-winda',
    szkopul: '4win',
    zrodlo: 'IKOI 2026/2027',
    title: 'Winda',
    level: 'srednie',
    time_limit: '4 s',
    memory_limit: '256 MB',
    statement: [
        'Dostawca pizzy ma n zamówień w jednym wieżowcu, wypisanych w ustalonej kolejności: i-te trzeba zawieźć na piętro a_i. Winda w tym budynku działa nietypowo. Z piętra 1, czyli z wejścia, można pojechać na dowolne inne. Z piętra x > 1 winda najpierw zjeżdża na wybrane piętro d, które jest dzielnikiem x (może być d = x), a potem wjeżdża na wybrane piętro będące wielokrotnością d (może to być samo d). Jeśli jednak zjedzie na piętro d = 1, wyrzuca pasażerów z budynku i to koniec dostaw.',
        'Dostawca wchodzi do budynku tylko raz. Może pominąć dowolne zamówienia, ale te, które realizuje, musi dostarczać w kolejności z listy. Na każdym piętrze, na którym kończy się przejazd, musi dostarczyć następne z wybranych zamówień; pośrednie piętro d się nie liczy. Dwa kolejne zamówienia mogą być na tym samym piętrze.',
        'Oblicz, ile najwięcej zamówień może dostarczyć i ile jest niepustych zbiorów zamówień, które da się w ten sposób zrealizować.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W drugim wierszu jest n liczb a_1, a_2, …, a_n — piętra kolejnych zamówień.'],
    output_format: ['Wypisz w jednym wierszu dwie liczby: największą liczbę zamówień, które da się dostarczyć, oraz resztę z dzielenia liczby możliwych zbiorów przez 86 769 420.'],
    constraints: ['1 ≤ n ≤ 1 000 000', '2 ≤ a_i ≤ 1 000 000'],
    examples: [
        { input: '5\n6 9 2 4 5', note: 'Trzy zamówienia, na piętra 6, 2 i 4, da się dostarczyć tak: z 6 winda zjeżdża na 2 i tam zostaje, a potem z 2 wjeżdża na 4. Możliwe zbiory to każde z 5 zamówień osobno, pary 6 i 9, 6 i 2, 6 i 4, 2 i 4 oraz trójka 6, 2, 4 — razem 10.' },
    ],
    hint: 'Zastanów się, kiedy winda może przejechać z piętra x na piętro y. Potem licz ciągi kończące się na kolejnych zamówieniach i trzymaj sumy osobno dla dzielników.',
    testy: ['1\n2', '4\n2 3 5 7', '3\n1000000 1000000 1000000', ['los', 20, 2, 30], ['los', 200, 2, 1000], ['los', 1000, 2, 1000000], ['pierwsze', 1000, 100], ['los', 500000, 2, 1000000], ['bogate', 500000], ['pierwsze', 600000, 1000], ['los', 1000000, 2, 40]],
    stres: (r) => { const n = r.int(1, 12); return `${n}\n${r.liczby(n, 2, r.z([6, 12, 40])).join(' ')}`; },
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], a = t.slice(1), M = 86769420, nwd = (x, y) => (y ? nwd(y, x % y) : x);
        const dl = [], ile = [];
        let naj = 0, suma = 0;
        for (let i = 0; i < n; i++) {
            dl[i] = ile[i] = 1;
            for (let j = 0; j < i; j++) if (nwd(a[i], a[j]) > 1) { dl[i] = Math.max(dl[i], dl[j] + 1); ile[i] = (ile[i] + ile[j]) % M; }
            naj = Math.max(naj, dl[i]);
            suma = (suma + ile[i]) % M;
        }
        return `${naj} ${suma}`;
    },
    brutMax: 9000,
};
