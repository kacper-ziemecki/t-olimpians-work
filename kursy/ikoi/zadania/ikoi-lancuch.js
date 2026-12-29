module.exports = {
    id: 'ikoi-lancuch',
    szkopul: 'lan',
    zrodlo: 'IKOI 2026/2027 · Codeforces 2129C',
    title: 'Świąteczny łańcuch',
    level: 'trudne',
    time_limit: '4 s',
    memory_limit: '256 MB',
    statement: [
        'To zadanie jest interaktywne: Twój program rozmawia z biblioteką lanlib.h.',
        'Biblioteka ukrywa łańcuch, czyli napis s złożony z n nawiasów „(” i „)”. Jest w nim co najmniej jeden nawias otwierający i co najmniej jeden zamykający. Odgadnij cały napis.',
        'Napis z nawiasów jest poprawny, jeśli każdy nawias otwierający ma dalej swój zamykający i wszystkie nawiasy są w ten sposób połączone w pary, które się nie przeplatają. Niech f(w) oznacza, ile niepustych spójnych fragmentów napisu w jest poprawnych; fragmenty zaczynające lub kończące się w innym miejscu liczymy osobno.',
        'W zapytaniu podajesz ciąg pozycji łańcucha, w dowolnej kolejności i z powtórzeniami. Biblioteka składa napis w ze znaków stojących na tych pozycjach i zwraca f(w).',
        'Na początku programu napisz #include "lanlib.h". Biblioteka daje trzy funkcje:',
        'int DajN() — zwraca n. Nie liczy się jako zapytanie.',
        'int Zapytaj(const std::vector<int>& indeksy) — zwraca f(w) dla podanych pozycji. W wektorze może być od 1 do 1000 liczb od 1 do n.',
        'void Odpowiedz(const std::string& s) — zgłasza odgadnięty napis; wywołaj ją raz, na samym końcu.',
        'Liczba zapytań jest ograniczona: w części testów do 550, w części do 200, a w pozostałych do 100. Nie czytaj niczego ze standardowego wejścia i niczego nie wypisuj.',
    ],
    input_format: ['Dane czyta biblioteka, a nie Twój program. Do testów u siebie podaj w pierwszym wierszu liczby całkowite n i q (długość łańcucha i limit zapytań), a w drugim ukryty napis.'],
    output_format: ['Wynik wypisuje biblioteka: OK, jeśli napis został odgadnięty, albo ZLE z powodem.'],
    constraints: ['2 ≤ n ≤ 1000', 'limit zapytań: 550, 200 albo 100'],
    examples: [
        { input: '4 100\n(())', note: 'Przykładowa rozmowa: Zapytaj({1, 4}) składa napis () i zwraca 1. Zapytaj({1, 4, 2, 3}) składa ()() i zwraca 3, bo poprawne są oba krótkie fragmenty i całość. Zapytaj({3, 1}) składa )( i zwraca 0. Na koniec Odpowiedz("(())").' },
    ],
    hint: 'Najpierw znajdź jedną pozycję, na której na pewno stoi „)”. Potem spróbuj ułożyć takie zapytanie, żeby z jednej liczby odczytać kilka nieznanych znaków naraz.',
    testy: ['2 550\n()', '2 550\n)(', '5 200\n)))((', '7 200\n((((()(', ['los', 60, 100], ['los', 500, 550], ['los', 1000, 550], ['prosto', 1000, 550, 500], ['los', 999, 200], ['odwrotnie', 1000, 200, 500], ['los', 1000, 100], ['los', 1000, 100], ['odwrotnie', 1000, 100, 1], ['odwrotnie', 1000, 100, 999], ['prosto', 1000, 100, 999], ['prosto', 1000, 100, 1], ['prosto', 1000, 100, 600]],
    stres: (r) => {
        const n = r.int(2, r.z([5, 40])), t = [...r.slowo(n, '()')];
        if (!t.includes('(')) t[r.int(0, n - 1)] = '(';
        if (!t.includes(')')) t[r.int(0, n - 1)] = ')';
        return `${n} 100\n${t.join('')}`;
    },
    brut: () => 'OK',
};
