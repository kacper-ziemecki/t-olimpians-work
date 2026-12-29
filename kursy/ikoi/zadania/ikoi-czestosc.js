module.exports = {
    id: 'ikoi-czestosc',
    szkopul: '4cze',
    zrodlo: 'IKOI 2026/2027 · Codeforces 963D',
    title: 'Częstość napisu',
    level: 'trudne',
    time_limit: '1.5 s',
    memory_limit: '512 MB',
    statement: [
        'Dany jest napis s oraz n zapytań. Zapytanie składa się z liczby k i napisu m. Znajdź najkrótszy spójny fragment napisu s, w którym m pojawia się co najmniej k razy, i podaj jego długość.',
        'Wystąpienia napisu m mogą na siebie zachodzić, ale każde musi w całości leżeć w wybranym fragmencie.',
    ],
    input_format: ['W pierwszym wierszu jest napis s.', 'W drugim wierszu jest liczba całkowita n — liczba zapytań.', 'W każdym z kolejnych n wierszy jest liczba całkowita k oraz niepusty napis m, oddzielone spacją.', 'Wszystkie napisy składają się z małych liter od a do z, a napisy m w zapytaniach są parami różne.'],
    output_format: ['Wypisz n wierszy: odpowiedzi na kolejne zapytania. Jeśli m występuje w całym s mniej niż k razy, wypisz −1.'],
    constraints: ['1 ≤ |s| ≤ 100 000', '1 ≤ n ≤ 100 000', '1 ≤ k ≤ |s|', 'łączna długość s i wszystkich napisów m nie przekracza 100 000'],
    examples: [
        { input: 'abababa\n5\n2 aba\n3 ab\n4 a\n1 baba\n2 ababab', note: 'Dwa zachodzące na siebie aba mieszczą się w ababa (5 liter). Trzy razy ab jest w ababab, a cztery razy a dopiero w całym napisie. Napis ababab występuje w s tylko raz, stąd −1 w ostatnim zapytaniu.' },
        { input: 'zaazza\n3\n2 z\n2 a\n1 zz', note: 'Dwie litery z stoją obok siebie, tak samo jak dwie litery a, więc obie odpowiedzi to 2. Napis zz sam ma długość 2.' },
    ],
    hint: 'Ile różnych długości mogą mieć napisy m, skoro łącznie mają najwyżej 100 000 liter? Ile to daje wystąpień w s?',
    testy: ['a\n1\n1 a', 'abc\n4\n1 d\n1 abc\n1 abcd\n2 b', ['fragmenty', 200, 60, 4, 'ab', 6], ['fragmenty', 3000, 400, 6, 'abc', 12], ['jednolite', 50000, 312], ['okresowe', 50000, 50, 300], ['fragmenty', 50000, 4200, 20, 'ab', 30], ['fragmenty', 90000, 600, 15, 'ab', 5], ['jednolite', 99000, 40], ['fragmenty', 40000, 200, 580, 'abcdefghijklmnopqrstuvwxyz', 2]],
    stres: (r) => {
        const s = r.slowo(r.int(1, 14), r.z(['a', 'ab', 'abc'])), n = r.int(1, 8), t = new Map();
        for (let i = 0; i < n; i++) t.set(r.int(0, 4) ? (() => { const p = r.int(0, s.length - 1); return s.slice(p, p + r.int(1, 4)); })() : r.slowo(r.int(1, 3), 'abc'), r.int(1, Math.min(s.length, 5)));
        return `${s}\n${t.size}\n${[...t].map(([m, k]) => k + ' ' + m).join('\n')}`;
    },
    brut: (we) => {
        const t = we.split(/\s+/), s = t[0], out = [];
        for (let q = 0; q < Number(t[1]); q++) {
            const k = Number(t[2 + 2 * q]), m = t[3 + 2 * q], p = [];
            for (let i = 0; i + m.length <= s.length; i++) if (s.startsWith(m, i)) p.push(i);
            let w = -1;
            for (let i = 0; i + k <= p.length; i++) { const d = p[i + k - 1] - p[i] + m.length; if (w < 0 || d < w) w = d; }
            out.push(w);
        }
        return out.join('\n');
    },
};
