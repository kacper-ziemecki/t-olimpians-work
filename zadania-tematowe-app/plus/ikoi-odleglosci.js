TolPlus.zadanie('ikoi-odleglosci', {
    gen: {
        drzewo: function (r, n, q, typ, tmax) {
            return [n + ' ' + q].concat(TolPlus.drzewo(r, n, typ).map(function (k) { return k[0] + ' ' + k[1] + ' ' + r.int(1, tmax); }), r.liczby(q, 1, n)).join('\n');
        },
        // ścieżka: nowe osoby mieszkają coraz dalej, raz z jednej, raz z drugiej strony
        rosnaca: function (r, n, q, tmax) {
            var p = r.perm(n), e = [], z = [], s = n >> 1, i, j = p.indexOf(1);
            p[j] = p[s]; p[s] = 1;
            for (i = 1; i < n; i++) e.push((r.int(0, 1) ? p[i - 1] + ' ' + p[i] : p[i] + ' ' + p[i - 1]) + ' ' + r.int(1, tmax));
            for (i = 1; i <= q; i++) { var d = Math.min(s, Math.floor(i * s / q)); z.push(p[i % 2 ? Math.min(n - 1, s + d) : s - d]); }
            return [n + ' ' + q].concat(r.tasuj(e), z).join('\n');
        }
    }
});
