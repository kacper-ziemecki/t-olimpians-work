module.exports = {
    id: 'ikoi-mikolandia',
    szkopul: '2tot',
    zrodlo: 'IKOI 2026/2027',
    title: 'Totalitarna Mikolandia',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '128 MB',
    statement: [
        'Mikosław chce pociąć napis s na niepuste kawałki. Kawałki leżą w tej samej kolejności co w napisie i razem dają cały napis. Cięcie jest symetryczne, gdy pierwszy kawałek jest taki sam jak ostatni, drugi taki sam jak przedostatni i tak dalej. Same kawałki nie muszą być palindromami.',
        'Napisu można też nie ciąć wcale — wtedy jest jeden kawałek. Dla każdego z t napisów podaj, na ile najwięcej kawałków da się go symetrycznie pociąć.',
    ],
    input_format: ['W pierwszym wierszu jest liczba t — liczba napisów.', 'W każdym z kolejnych t wierszy jest jeden niepusty napis złożony z małych liter alfabetu angielskiego.'],
    output_format: ['Wypisz t wierszy. W i-tym wierszu wypisz największą liczbę kawałków dla i-tego napisu.'],
    constraints: ['1 ≤ t ≤ 10', 'Suma długości wszystkich napisów nie przekracza 1 000 000.'],
    examples: [
        { input: '4\nkotokot\nmama\nbarbara\nananasana', note: 'Najlepsze cięcia to: (kot)(o)(kot), (ma)(ma), (barbara) oraz (a)(n)(a)(nas)(a)(n)(a). Napisu barbara nie da się pociąć, bo żaden krótszy kawałek z początku nie powtarza się na końcu bez nachodzenia.' },
    ],
    hint: 'Czy opłaca się odciąć dłuższą parę kawałków, skoro pasuje krótsza? Do szybkiego porównywania początku z końcem użyj haszowania.',
    testy: ['1\na', '3\naa\nab\naba', '2\nabcabc\nabcxabc', ['mix', 10, 200], ['mix', 10, 3000], ['litera', 1000000], ['mix', 10, 100000], ['ogon', 1000000], ['bloki', 1000000, 30000], ['fib', 10]],
    stres: (r) => {
        const t = r.int(1, 5), w = [String(t)];
        for (let i = 0; i < t; i++) {
            if (r.int(0, 1)) { w.push(r.slowo(r.int(1, 12), 'ab')); continue; }
            let s = r.slowo(r.int(0, 2), 'abc');
            for (let j = r.int(1, 3); j--;) { const x = r.slowo(r.int(1, 3), 'abc'); s = x + s + x; }
            w.push(s);
        }
        return w.join('\n');
    },
    brut: (we) => {
        const naj = (s, pam) => {
            if (!s) return 0;
            if (pam[s]) return pam[s];
            let w = 1;
            for (let d = 1; 2 * d <= s.length; d++) if (s.slice(0, d) === s.slice(-d)) w = Math.max(w, 2 + naj(s.slice(d, s.length - d), pam));
            return (pam[s] = w);
        };
        return we.split(/\s+/).slice(1).map((s) => naj(s, {})).join('\n');
    },
};
