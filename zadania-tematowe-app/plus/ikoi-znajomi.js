TolPlus.zadanie('ikoi-znajomi', {
    gen: {
        // dl — największa długość przedziału w pytaniu
        drzewo: function (r, n, m, q, typ, tmax, dl) {
            var t = [n + ' ' + m + ' ' + q].concat(TolPlus.drzewo(r, n, typ).map(function (k) { return k[0] + ' ' + k[1] + ' ' + r.int(1, tmax); }));
            t.push(r.liczby(m, 1, n).join(' '));
            for (var i = 0; i < q; i++) { var d = r.int(1, Math.min(m, dl)), l = r.int(1, m - d + 1); t.push(l + ' ' + (l + d - 1)); }
            return t.join('\n');
        },
        // ścieżka, a kolejni znajomi mieszkają niedaleko poprzednich
        spacer: function (r, n, m, q, tmax, dl) {
            var p = r.perm(n), e = [], z = [], x = n >> 1, i;
            for (i = 1; i < n; i++) e.push(p[i - 1] + ' ' + p[i] + ' ' + r.int(1, tmax));
            for (i = 0; i < m; i++) { x = Math.max(0, Math.min(n - 1, x + r.int(-50, 50))); z.push(p[x]); }
            var t = [n + ' ' + m + ' ' + q].concat(r.tasuj(e), [z.join(' ')]);
            for (i = 0; i < q; i++) { var d = r.int(1, Math.min(m, dl)), l = r.int(1, m - d + 1); t.push(l + ' ' + (l + d - 1)); }
            return t.join('\n');
        }
    }
});
