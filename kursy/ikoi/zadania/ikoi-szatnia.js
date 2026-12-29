module.exports = {
    id: 'ikoi-szatnia',
    szkopul: '5sza',
    zrodlo: 'IKOI 2026/2027',
    title: 'Szatnia',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '128 MB',
    statement: [
        'Podczas wielkiego balu goście zostawią w szatni n przedmiotów. O każdym wiadomo, ile jest wart, w której chwili trafi do szatni i w której chwili właściciel go odbierze.',
        'Szajka złodziei rozważa p planów. Według planu złodzieje wchodzą do szatni w chwili m, biorą kilka przedmiotów o łącznej wartości dokładnie k i uciekają, co zajmuje im czas s. Mogą wziąć tylko przedmioty, które w chwili m są w szatni; przedmiot przyniesiony dokładnie w chwili m już się liczy.',
        'Plan się uda, jeśli da się wybrać takie przedmioty, że do chwili m + s włącznie nikt nie przyjdzie po żaden z nich. Pomóż ochronie i sprawdź każdy plan osobno. Plany są tylko rozważane — żaden przedmiot naprawdę nie znika.',
    ],
    input_format: [
        'W pierwszym wierszu jest liczba całkowita n — liczba przedmiotów.',
        'W każdym z kolejnych n wierszy są trzy liczby c, a i b: wartość przedmiotu, chwila przyniesienia i chwila odebrania.',
        'W następnym wierszu jest liczba p — liczba planów.',
        'W każdym z kolejnych p wierszy są trzy liczby m, k i s: chwila wejścia do szatni, potrzebna łączna wartość i czas ucieczki.',
    ],
    output_format: ['Wypisz p wierszy. Dla każdego planu wypisz TAK, jeśli może się udać, albo NIE w przeciwnym razie.'],
    constraints: ['1 ≤ n ≤ 1000', '1 ≤ c ≤ 1000', '1 ≤ a < b ≤ 1 000 000 000', '1 ≤ p ≤ 1 000 000', '1 ≤ m ≤ 1 000 000 000', '1 ≤ k ≤ 100 000', '0 ≤ s ≤ 1 000 000 000'],
    examples: [
        { input: '4\n3 1 6\n4 2 5\n2 3 9\n5 4 8\n5\n3 5 2\n3 5 3\n2 2 0\n4 7 3\n4 7 4', note: 'Plan 1: w chwili 3 można wziąć przedmioty warte 3 i 2; pierwszy z nich zostanie odebrany w chwili 6, już po ucieczce w chwili 5. W planie 2 ucieczka kończy się dopiero w chwili 6. W planie 3 przedmiotu wartego 2 jeszcze nie ma w szatni. Plan 4: przedmioty warte 5 i 2 są bezpieczne do chwili 7. W planie 5 po przedmiot wart 5 ktoś przyjdzie w chwili 8, a więc przed końcem ucieczki.' },
    ],
    hint: 'Wczytaj wszystkie plany i odpowiadaj w kolejności chwil m, dokładając przedmioty po kolei. Dla każdej wartości k pamiętaj taki zestaw, którego pierwszy odbiór jest jak najpóźniej.',
    testy: ['1\n5 1 10\n3\n1 5 8\n1 5 9\n1 4 1', '2\n1000 1 1000000000\n1000 999999999 1000000000\n3\n999999999 2000 0\n999999999 2000 1\n1000000000 1000 1000000000', ['los', 12, 60, 8, 40], ['los', 100, 1000, 50, 1000], ['los', 1000, 7000, 1000, 1000000000], ['los', 1000, 7000, 7, 1000000000], ['parzyste', 1000, 7000, 1000000000], ['dlugie', 1000, 7000, 1000000000]],
    stres: (r) => {
        const n = r.int(1, 7), p = r.int(1, 8), T = r.int(3, 14), t = [n];
        for (let i = 0; i < n; i++) { const a = r.int(1, T - 1); t.push(`${r.int(1, 6)} ${a} ${r.int(a + 1, T)}`); }
        t.push(p);
        for (let i = 0; i < p; i++) t.push(`${r.int(1, T)} ${r.int(1, 15)} ${r.int(0, 5)}`);
        return t.join('\n');
    },
    brutMax: 60,
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], q = t[1 + 3 * n], out = [];
        for (let i = 0; i < q; i++) {
            const [m, k, s] = t.slice(2 + 3 * n + 3 * i, 5 + 3 * n + 3 * i);
            let ok = false;
            for (let z = 0; z < 1 << n; z++) {
                let suma = 0, da = true;
                for (let j = 0; j < n; j++) if ((z >> j) & 1) { const [c, a, b] = t.slice(1 + 3 * j, 4 + 3 * j); suma += c; if (a > m || b <= m + s) da = false; }
                if (da && suma === k) ok = true;
            }
            out.push(ok ? 'TAK' : 'NIE');
        }
        return out.join('\n');
    },
};
