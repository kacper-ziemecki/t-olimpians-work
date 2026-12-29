module.exports = {
    id: 'ikoi-szablon',
    szkopul: '4sza',
    zrodlo: 'IKOI 2026/2027 · XII OI',
    title: 'Szablon',
    level: 'srednie',
    time_limit: '1 s',
    memory_limit: '32 MB',
    statement: [
        'Na ścianie ma powstać napis malowany przez szablon. Szablon to krótszy lub równy mu napis: po przyłożeniu do ściany maluje się wszystkie jego litery naraz, jedna obok drugiej.',
        'Szablon można przyłożyć wiele razy. Przyłożenia mogą na siebie zachodzić, ale tam, gdzie litera jest malowana ponownie, musi być taka sama. Na koniec na ścianie ma być dokładnie podany napis, bez żadnych liter poza nim. Podaj długość najkrótszego szablonu, którym da się go namalować.',
    ],
    input_format: ['W jedynym wierszu jest napis złożony z małych liter alfabetu angielskiego.'],
    output_format: ['Wypisz jedną liczbę całkowitą: długość najkrótszego szablonu.'],
    constraints: ['Napis ma od 1 do 500 000 liter.'],
    examples: [
        { input: 'ababaaba', note: 'Szablon aba przykładamy od pozycji 1, 3 i 6: drugie przyłożenie zachodzi na pierwsze jedną literą, a trzecie zaczyna się zaraz za drugim. Szablon jedno- ani dwuliterowy nie wystarczy.' },
        { input: 'kajak', note: 'Krótszy szablon musiałby zaczynać się i kończyć literą k, a zostaje tylko samo k, którym nie da się namalować liter a i j.' },
    ],
    hint: 'Szablon musi być jednocześnie początkiem i końcem napisu. Policz funkcję prefiksową z KMP i zastanów się, jak wynik dla całego napisu wiąże się z wynikami dla jego prefiksów.',
    testy: ['a', 'zzzzzz', 'abcabcabca', ['naklejki', 60, 5], ['naklejki', 3000, 40], ['naklejki', 500000, 7], ['naklejki', 500000, 1200], ['naklejki', 500000, 90000], ['litera', 500000], ['ogon', 500000], ['fib', 500000], ['los', 500000, 'ab']],
    stres: (r) => {
        if (r.int(0, 2) === 0) return r.slowo(r.int(1, 12), r.z(['a', 'ab', 'ab']));
        const x = r.slowo(r.int(1, 5), 'ab');
        let s = x;
        for (let i = r.int(0, 4); i--;) { const d = [0]; for (let k = 1; k < x.length; k++) if (x.slice(0, k) === x.slice(-k)) d.push(k); s += x.slice(r.z(d)); }
        return s;
    },
    brutMax: 100,
    brut: (we) => {
        const s = we.trim(), n = s.length;
        for (let d = 1; ; d++) {
            let kon = 0;
            for (let i = 0; i + d <= n && i <= kon; i++) if (s.substr(i, d) === s.slice(0, d)) kon = i + d;
            if (kon === n) return String(d);
        }
    },
};
