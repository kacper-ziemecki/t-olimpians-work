TolPlus.zadanie('ikoi-wirusy', {
    gen: {
        // wszystkie słowa długości d poza fragmentami okresowego ciągu okres, okres, ... (pusty okres: naprawdę wszystkie), a z nich jeszcze co `co`-te
        bez: function (r, d, okres, brak) {
            var wolne = new Set(), t = [], i;
            if (okres) { var s = okres.repeat(d + 2); for (i = 0; i < okres.length; i++) wolne.add(s.slice(i, i + d)); }
            for (i = 0; i < 1 << d; i++) { var x = i.toString(2).padStart(d, '0'); if (!wolne.has(x)) t.push(x); }
            r.tasuj(t);
            if (brak) t = t.slice(brak);
            return t.length + '\n' + t.join('\n');
        },
        los: function (r, n, min, max) { var t = []; for (var i = 0; i < n; i++) t.push(r.slowo(r.int(min, max), '01')); return n + '\n' + t.join('\n'); },
        // 0 i 1^d: jedyny bezpieczny ciąg to za krótki blok jedynek
        blok: function (r, d) { return '2\n0\n' + '1'.repeat(d); },
        // zakazane 00, 11 i długi ciąg na przemian
        przemian: function (r, d) { return '3\n00\n11\n' + '01'.repeat(d / 2); }
    }
});
