module.exports = {
    id: 'ikoi-dostawy',
    szkopul: '3dos',
    zrodlo: 'IKOI 2026/2027 · XXXIII OI, etap I',
    title: 'Dostawy',
    level: 'trudne',
    time_limit: '2 s',
    memory_limit: '256 MB',
    statement: [
        'Plansza ma n wierszy i n kolumn. Na polu (1, 1) stoi zamek. Każde inne pole jest wolne, zajęte przez przeszkodę albo stoi na nim fort.',
        'Do każdego fortu trzeba zanieść jedną wiadomość. Czas płynie w turach. Na początku tury można wysłać z zamku jednego nowego gońca z wiadomością do wybranego fortu. Potem każdy goniec, także ten nowy, może przejść na pole sąsiadujące bokiem. Gońcy mogą przechodzić przez pola z fortami, ale nie przez przeszkody. Na koniec tury na żadnym polu nie może stać dwóch gońców. Interesuje nas najmniejsza liczba tur, po której wszystkie wiadomości są na miejscu. Jeśli nie ma żadnego fortu, wynosi ona 0.',
        'Dostajemy kolejno q zmian. Każda dotyczy jednego pola: jeśli stoi na nim fort, zostaje zburzony, a jeśli nie — powstaje tam nowy. Zmiany się kumulują. Podaj najmniejszą liczbę tur dla planszy początkowej i dla planszy po każdej zmianie. Za każdym razem zaczynamy od nowa: bez gońców na planszy.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i q: rozmiar planszy i liczba zmian.',
        'W kolejnych n wierszach jest opis planszy, po n znaków w wierszu: „Z” — zamek (zawsze pole w wierszu 1 i kolumnie 1), „#” — przeszkoda, „F” — fort, „.” — wolne pole.',
        'W każdym z kolejnych q wierszy są dwie liczby x i y — wiersz i kolumna zmienianego pola. Nie jest to pole z zamkiem ani z przeszkodą.',
    ],
    output_format: ['Wypisz q + 1 wierszy: w pierwszym najmniejszą liczbę tur dla planszy początkowej, a w kolejnych — dla planszy po każdej następnej zmianie.'],
    constraints: ['2 ≤ n ≤ 1 000', '0 ≤ q ≤ 500 000', '1 ≤ x, y ≤ n', 'Do każdego istniejącego fortu da się dojść z zamku.'],
    examples: [
        { input: '3 2\nZ.F\n.#.\nF.F\n3 2\n3 3', note: 'Na początku są trzy forty. Jeden goniec idzie do (3, 3) w turach 1–4, drugi do (1, 3) w turach 2–3, trzeci do (3, 1) w turach 3–4. Szybciej się nie da, bo sama droga do (3, 3) ma długość 4. Po zbudowaniu fortu (3, 2) potrzeba 5 tur. Po zburzeniu fortu (3, 3) zostają forty (1, 3), (3, 1) i (3, 2) i wystarczają 4 tury.' },
    ],
    hint: 'Liczą się tylko odległości fortów od zamku. Do którego fortu opłaca się wysłać gońca najpierw? Zapisz wynik wzorem, a potem zastanów się, jak go odświeżać po jednej zmianie.',
    testy: ['2 0\nZ.\n..', '2 4\nZF\n#F\n1 2\n2 2\n2 2\n1 2', ['los', 6, 40, 20, 30], ['los', 60, 1500, 25, 10], ['waz', 41, 1500, 2], ['otwarta', 1000, 5000], ['los', 1000, 4000, 25, 50], ['waz', 1000, 4000, 0], ['los', 1000, 0, 10, 100]],
    stres: (r) => TolPlus.zadania['ikoi-dostawy'].gen[r.z(['los', 'waz'])](r, r.int(2, 5), r.int(0, 8), r.int(0, 40), r.int(0, 60)),
    // osobne sortowanie odległości dla każdej planszy
    brut: (we) => {
        const t = we.split(/\s+/), n = +t[0], q = +t[1], p = t.slice(2, 2 + n).map((w) => [...w]), d = p.map((w) => w.map(() => -1)), k = [[0, 0]], out = [];
        d[0][0] = 0;
        for (const [x, y] of k) for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (p[a] && p[a][b] && p[a][b] !== '#' && d[a][b] < 0) { d[a][b] = d[x][y] + 1; k.push([a, b]); }
        const licz = () => {
            const o = [];
            p.forEach((w, i) => w.forEach((c, j) => { if (c === 'F') { if (d[i][j] < 0) throw new Error('fort odcięty'); o.push(d[i][j]); } }));
            o.sort((a, b) => b - a);
            out.push(Math.max(0, ...o.map((x, i) => x + i)));
        };
        licz();
        for (let i = 0; i < q; i++) { const x = t[2 + n + 2 * i] - 1, y = t[3 + n + 2 * i] - 1; if ('Z#'.includes(p[x][y])) throw new Error('zmiana na złym polu'); p[x][y] = p[x][y] === 'F' ? '.' : 'F'; licz(); }
        return out.join('\n');
    },
};
