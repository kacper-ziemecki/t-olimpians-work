module.exports = {
    id: 'ikoi-deszcze',
    szkopul: '4des',
    zrodlo: 'IKOI 2026/2027 · XXXIII OI, etap III',
    title: 'Deszcze meteorów',
    level: 'trudne',
    time_limit: '3 s',
    memory_limit: '512 MB',
    statement: [
        'Astronomowie podali prognozę deszczów meteorów na n najbliższych dni. Porę dnia mierzymy w milisekundach od północy. Deszcz opisany liczbami d, x, y widać w dniu d o każdej porze t, dla której x ≤ t < y. Deszcze z tego samego dnia nie mają wspólnych chwil.',
        'Zosia wybierze jedną porę t oraz dzień i, od którego zacznie patrzeć w niebo. Będzie to robić codziennie dokładnie o porze t: w dniu i, potem i+1, i+2 i tak dalej, aż do pierwszego dnia, w którym o porze t deszczu nie ma, albo do końca prognozy.',
        'Dla każdego dnia i podaj, przez ile najwięcej kolejnych dni Zosia zobaczy meteory, jeśli zacznie w dniu i i dobierze porę t najlepiej, jak się da. Jeśli w dniu i nie ma żadnego deszczu, odpowiedzią jest 0.',
    ],
    input_format: [
        'W pierwszym wierszu są dwie liczby całkowite n i m: liczba dni i liczba deszczów.',
        'W każdym z kolejnych m wierszy są trzy liczby d, x i y: dzień, początek i koniec deszczu. Deszcze mogą być podane w dowolnej kolejności.',
    ],
    output_format: ['Wypisz n wierszy. W i-tym z nich wypisz odpowiedź dla startu w dniu i.'],
    constraints: ['1 ≤ n, m ≤ 500 000', '1 ≤ d ≤ n', '0 ≤ x < y ≤ 86 400 000'],
    examples: [
        { input: '5 5\n1 2 6\n2 5 9\n4 1 4\n2 0 3\n3 5 7', note: 'Pora t = 5 pasuje w dniach 1, 2 i 3, więc zaczynając pierwszego dnia, można patrzeć 3 dni, a zaczynając drugiego — 2 dni. W dniu 4 o tej porze deszczu już nie ma, żadna inna pora z dnia 3 też nie pasuje do dnia 4, stąd wynik 1. Deszcz z dnia 4 nie ma kontynuacji, a w dniu 5 nie pada wcale.' },
    ],
    hint: 'Dla ustalonej pory t odpowiedź dla dnia i zależy tylko od odpowiedzi dla dnia i+1. Idź więc od ostatniego dnia. Pór jest dużo, ale zmiany dotyczą całych przedziałów.',
    ucinanie: true,
    testy: ['1 1\n1 0 86400000', '3 1\n2 5 6', ['los', 12, 2, 20], ['los', 1000, 5, 1000], ['szerokie', 9000, 20, 55], ['los', 14000, 13, 86400000], ['szerokie', 900, 220, 51], ['jeden', 200000, 3000]],
    stres: (r) => TolPlus.zadania['ikoi-deszcze'].gen.los(r, r.int(1, 7), r.int(1, 2), r.int(2, 12)),
    // najlepsza pora to zawsze początek któregoś deszczu — sprawdzamy wszystkie
    brut: (we) => {
        const t = we.split(/\s+/).map(Number), n = t[0], w = [], dni = Array.from({ length: n + 2 }, () => []), pory = [];
        for (let i = 2; i < t.length; i += 3) {
            const [d, x, y] = t.slice(i, i + 3);
            if (x >= y || dni[d].some(([a, b]) => x < b && a < y)) throw new Error('złe deszcze');
            dni[d].push([x, y]);
            pory.push(x);
        }
        const pada = (d, c) => dni[d].some(([a, b]) => a <= c && c < b);
        for (let d = 1; d <= n; d++) w.push(Math.max(...pory.map((c) => { let k = 0; while (pada(d + k, c)) k++; return k; })));
        return w.join('\n');
    },
};
