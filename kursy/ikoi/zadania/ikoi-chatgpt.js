module.exports = {
    id: 'ikoi-chatgpt',
    szkopul: '1cha',
    zrodlo: 'IKOI 2026/2027',
    title: 'ChatGPT nie rozwiązał tego zadania',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '128 MB',
    statement: [
        'Dany jest napis S i liczba K. Policz, ile jest różnych napisów długości K, które są spójnymi fragmentami napisu S. Napis, który występuje w S wiele razy, liczymy raz.',
    ],
    input_format: ['W pierwszym wierszu jest napis S złożony z małych liter alfabetu angielskiego.', 'W drugim wierszu jest liczba całkowita K.'],
    output_format: ['Wypisz jedną liczbę całkowitą: liczbę różnych fragmentów długości K.'],
    constraints: ['1 ≤ |S| ≤ 500 000', '1 ≤ K ≤ |S|'],
    examples: [
        { input: 'abababca\n3', note: 'Fragmenty długości 3 to kolejno: aba, bab, aba, bab, abc, bca. Różne są cztery: aba, bab, abc, bca.' },
    ],
    hint: 'Hasz fragmentu przesuniętego o jedną pozycję można policzyć z hasza poprzedniego. Na końcu wystarczy zliczyć różne wartości — zadbaj o to, żeby hasze miały mało kolizji.',
    testy: ['a\n1', 'zzzzz\n5', 'abcabcabc\n4', ['los', 2000, 'ab', 9], ['los', 500000, 'ab', 18], ['los', 500000, 'abcdefghijklmnopqrstuvwxyz', 1], ['los', 500000, 'abcdefghijklmnopqrstuvwxyz', 250000], ['okres', 500000, 90001, 200000], ['morse', 500000, 2048], ['fib', 500000, 123456], ['litera', 500000, 250000]],
    stres: (r) => { const n = r.int(1, 14); return `${r.slowo(n, r.z(['a', 'ab', 'ab', 'abc']))}\n${r.int(1, n)}`; },
    brutMax: 3000,
    brut: (we) => { const [s, k] = we.split(/\s+/), z = new Set(); for (let i = 0; i + +k <= s.length; i++) z.add(s.substr(i, +k)); return String(z.size); },
};
