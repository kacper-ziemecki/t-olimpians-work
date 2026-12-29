module.exports = {
    id: 'ikoi-choinka',
    szkopul: 'tre',
    zrodlo: 'IKOI 2026/2027 · Tree Search (ISC)',
    title: 'Prezent na choince',
    level: 'srednie',
    time_limit: '4 s',
    memory_limit: '256 MB',
    statement: [
        'To zadanie jest interaktywne: Twój program rozmawia z biblioteką trelib.h.',
        'Choinka to drzewo ukorzenione o N wierzchołkach. Korzeń ma numer 1, a każdy wierzchołek ma najwyżej dwoje dzieci. W jednym z wierzchołków biblioteka ukryła prezent. Kształt drzewa znasz, miejsca prezentu nie.',
        'Możesz pytać, czy prezent jest w poddrzewie wierzchołka x, czyli w samym x albo gdziekolwiek pod nim. Znajdź prezent, zadając najwyżej 35 pytań.',
        'Na początku programu napisz #include "trelib.h". Biblioteka daje cztery funkcje:',
        'int DajN() — zwraca N.',
        'std::vector<int> DajRodzicow() — zwraca N − 1 liczb; element o indeksie i to rodzic wierzchołka i + 2. Rodzic ma zawsze mniejszy numer niż dziecko.',
        'int Zapytaj(int x) — zwraca 1, jeśli prezent jest w poddrzewie x, a 0 w przeciwnym razie. Tylko te wywołania liczą się do limitu.',
        'void Odpowiedz(int x) — zgłasza, że prezent jest w wierzchołku x; wywołaj ją raz, na samym końcu.',
        'Nie czytaj niczego ze standardowego wejścia i niczego nie wypisuj.',
    ],
    input_format: ['Dane czyta biblioteka, a nie Twój program. Do testów u siebie podaj w pierwszym wierszu N, w drugim N − 1 liczb całkowitych (rodzice wierzchołków 2, 3, …, N), a w trzecim numer wierzchołka z prezentem.'],
    output_format: ['Wynik wypisuje biblioteka: OK, jeśli wskazany wierzchołek jest właściwy, albo ZLE z powodem.'],
    constraints: ['2 ≤ N ≤ 100 000', 'najwyżej 35 pytań'],
    examples: [
        { input: '6\n1 1 2 2 3\n5', note: 'Dziećmi wierzchołka 1 są 2 i 3, dziećmi 2 są 4 i 5, a dzieckiem 3 jest 6. Przykładowa rozmowa: Zapytaj(2) zwraca 1, Zapytaj(4) zwraca 0, Zapytaj(5) zwraca 1, więc Odpowiedz(5).' },
    ],
    hint: 'Po każdym pytaniu zostaje mniejszy zbiór wierzchołków, w których może być prezent. Jak dużą jego część da się na pewno odrzucić jednym dobrze dobranym pytaniem?',
    testy: ['2\n1\n1', '2\n1\n2', '5\n1 2 3 4\n3', ['choinka', 35, 'los', 0], ['choinka', 35, 'sciezka', 35], ['choinka', 1000, 'los', 0], ['choinka', 100000, 'sciezka', 1], ['choinka', 100000, 'sciezka', 66667], ['choinka', 100000, 'binarne', 99999], ['choinka', 99999, 'binarne', 0], ['choinka', 100000, 'gasienica', 0], ['choinka', 100000, 'gasienica', 100000], ['choinka', 100000, 'glebokie', 0], ['choinka', 100000, 'miotla', 50000], ['choinka', 100000, 'miotla', 0], ['choinka', 100000, 'los', 0], ['choinka', 100000, 'los', 1]],
    stres: (r) => {
        const n = r.int(2, r.z([5, 40, 200])), p = [], ile = Array(n + 1).fill(0);
        for (let i = 2; i <= n; i++) { let x; do x = r.int(r.int(0, 1) ? 1 : Math.max(1, i - 3), i - 1); while (ile[x] === 2); ile[x]++; p.push(x); }
        return `${n}\n${p.join(' ')}\n${r.int(1, n)}`;
    },
    brut: () => 'OK',
};
