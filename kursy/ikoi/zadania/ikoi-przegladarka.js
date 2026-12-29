module.exports = {
    id: 'ikoi-przegladarka',
    szkopul: '0prz',
    zrodlo: 'IKOI 2026/2027 · XXXIII OI, etap I',
    title: 'Przeglądarka internetowa',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '1 GB',
    statement: [
        'Trzeba odwiedzić n stron o różnych adresach, każdą dokładnie raz, w dowolnej kolejności. Innych stron odwiedzać nie wolno. Pasek adresu jest na początku pusty, a obsługuje się go wyłącznie klawiaturą:',
        'Litera od a do z dopisuje się na końcu paska.',
        'BACKSPACE kasuje ostatnią literę (przy pustym pasku nic nie robi).',
        'ENTER otwiera stronę o adresie z paska i czyści pasek.',
        'TAB zamienia zawartość paska na adres strony otwartej najpóźniej spośród już otwartych stron, których adres zaczyna się od tego, co jest teraz w pasku. Jeśli takiej strony nie ma, nic się nie dzieje. Pusty pasek jest początkiem każdego adresu.',
        'Podaj najmniejszą liczbę naciśnięć klawiszy, która wystarczy do odwiedzenia wszystkich stron, i przykładowy ciąg klawiszy tej długości.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W każdym z kolejnych n wierszy jest jeden adres: niepusty napis z małych liter od a do z. Adresy są parami różne.'],
    output_format: ['W pierwszym wierszu wypisz k — najmniejszą liczbę naciśnięć.', 'W drugim wierszu wypisz k znaków: kolejne klawisze. BACKSPACE oznacz literą B, ENTER literą E, a TAB literą T. Jeśli jest wiele rozwiązań, wypisz dowolne.'],
    constraints: ['1 ≤ n ≤ 1 000 000', 'łączna długość adresów nie przekracza 1 000 000'],
    examples: [
        { input: '3\nkomorka\nkot\nkomora', note: 'Jedna z możliwości: wpisujemy kot i ENTER, potem komora i ENTER. TAB przywraca komora, BACKSPACE zostawia komor, a po dopisaniu ka i naciśnięciu ENTER otwiera się komorka. Razem 4 + 7 + 5 = 16 naciśnięć.' },
        { input: '2\nab\ncd', note: 'Adresy nie mają wspólnego początku, więc najkrócej jest wpisać oba w całości: 3 + 3 = 6 naciśnięć.' },
    ],
    hint: 'Ile naciśnięć oszczędza TAB, gdy znamy dwie kolejno odwiedzane strony? Ułóż adresy w drzewo trie i zastanów się, w jakiej kolejności przechodzić przez jego poddrzewa.',
    ucinanie: true,
    testy: ['1\na', '4\na\naa\naaa\naaaa', '5\nabcde\nabcdf\nabcd\nabc\nxbcde', ['los', 60, 6, 'ab'], ['wszystkie', 9], ['drzewko', 20000, 12, 'abc'], ['zagniezdzone', 10, 1800], ['wspolny', 26, 20000], ['zagniezdzone', 1400, 1], ['wszystkie', 15], ['drzewko', 1000000, 40, 'ab'], ['los', 170000, 10, 'abcdefghijklmnopqrstuvwxyz'], ['wspolny', 2, 499000]],
    stres: (r) => {
        const n = r.int(1, 5), s = new Set(), alf = r.z(['a', 'ab', 'ab', 'abc']), max = alf === 'a' ? 7 : r.int(2, 6);
        for (let i = 0; i < 40 && s.size < n; i++) s.add(r.slowo(r.int(1, max), alf));
        return `${s.size}\n${[...s].join('\n')}`;
    },
    // przeszukiwanie wszerz po stanach (pasek, kolejność odwiedzonych stron)
    brutMax: 40,
    brut: (we) => {
        const s = we.split(/\s+/).slice(1), pocz = new Set(['']);
        for (const x of s) for (let i = 1; i <= x.length; i++) pocz.add(x.slice(0, i));
        const byl = new Set(['|']);
        let war = [['', []]], k = 0;
        for (;;) {
            const nast = [];
            for (const [p, o] of war) {
                const dodaj = (q, o2) => { const key = q + '|' + o2.join(); if (!byl.has(key)) { byl.add(key); nast.push([q, o2]); } };
                for (let c = 97; c < 123; c++) { const q = p + String.fromCharCode(c); if (pocz.has(q)) dodaj(q, o); }
                if (p) dodaj(p.slice(0, -1), o);
                for (let i = o.length - 1; i >= 0; i--) if (s[o[i]].startsWith(p)) { dodaj(s[o[i]], o); break; }
                const j = s.indexOf(p);
                if (j >= 0 && !o.includes(j)) { if (o.length + 1 === s.length) return String(k + 1); dodaj('', o.concat(j)); }
            }
            war = nast;
            k++;
        }
    },
};
