TolPlus.zadanie('ikoi-nawiasy', {
    gen: {
        los: function (r, n, m) {
            var t = [r.slowo(n, '()'), m];
            for (var i = 0; i < m; i++) { var a = r.int(1, n), b = r.int(1, n); t.push(Math.min(a, b) + ' ' + Math.max(a, b)); }
            return t.join('\n');
        },
        // zapytania o prawie cały napis; procent mówi, jak często w pierwszej połowie jest „(”
        dlugie: function (r, n, m, procent) {
            var s = new Array(n), i, t;
            for (i = 0; i < n; i++) s[i] = (r.int(1, 100) <= procent) === (i < n / 2) ? '(' : ')';
            t = [s.join(''), m];
            for (i = 0; i < m; i++) t.push(r.int(1, n >> 4) + ' ' + (n - r.int(0, n >> 4)));
            return t.join('\n');
        }
    }
});
