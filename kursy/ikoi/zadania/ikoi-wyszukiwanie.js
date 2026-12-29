module.exports = {
    id: 'ikoi-wyszukiwanie',
    szkopul: '2ela',
    zrodlo: 'IKOI 2026/2027 · Codeforces Gym 103107E',
    title: 'Elastyczne wyszukiwanie',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '256 MB',
    statement: [
        'Na liście jest n napisów, niektóre mogą się powtarzać. Wybierz z listy jak najwięcej pozycji i ustaw je w kolejce tak, żeby każdy napis poza pierwszym był spójnym fragmentem napisu stojącego tuż przed nim. Napis jest też fragmentem samego siebie.',
        'Każdą pozycję z listy można wykorzystać najwyżej raz, ale dwie pozycje z takim samym napisem to różne pozycje. Podaj największą możliwą długość kolejki.',
    ],
    input_format: ['W pierwszym wierszu jest liczba całkowita n.', 'W każdym z kolejnych n wierszy jest jeden niepusty napis z małych liter od a do z.'],
    output_format: ['Wypisz jedną liczbę całkowitą: długość najdłuższej kolejki.'],
    constraints: ['1 ≤ n ≤ 500 000', 'łączna długość napisów nie przekracza 500 000'],
    examples: [
        { input: '6\nkotka\nkot\not\ntka\nkot\nmotek', note: 'Najdłuższa kolejka to kotka, kot, kot, ot. Napis tka też jest fragmentem napisu kotka, ale nie zawiera się w kot ani nie zawiera ot.' },
        { input: '3\nab\nba\naa', note: 'Żaden napis nie jest fragmentem innego, więc kolejka ma tylko jeden napis.' },
    ],
    hint: 'Automat Aho-Corasick. Każdy fragment napisu krótszy od niego mieści się w napisie bez ostatniej albo bez pierwszej litery.',
    testy: ['1\na', '4\nz\nz\nz\nz', '5\nabcab\nbca\nca\nab\ncab', ['los', 40, 4, 'ab'], ['los', 2000, 6, 'ab'], ['obcinane', 60, 'abc'], ['obcinane', 999, 'a'], ['obcinane', 999, 'abc'], ['fragmenty', 250000, 500000, 20, 'ab'], ['fragmenty', 200000, 500000, 60000, 'a'], ['jednakowe', 500000, 1], ['los', 90000, 9, 'ab'], ['jednakowe', 2, 250000]],
    stres: (r) => { const n = r.int(1, 9), a = r.z(['a', 'ab', 'ab', 'abc']); const t = []; for (let i = 0; i < n; i++) t.push(r.slowo(r.int(1, 6), a)); return `${n}\n${t.join('\n')}`; },
    brut: (we) => {
        const s = we.split(/\s+/).slice(1).sort((x, y) => x.length - y.length || (x < y ? -1 : 1));
        const d = [];
        s.forEach((x, i) => { d[i] = 1; for (let j = 0; j < i; j++) if (x.includes(s[j])) d[i] = Math.max(d[i], d[j] + 1); });
        return String(Math.max(...d));
    },
};
