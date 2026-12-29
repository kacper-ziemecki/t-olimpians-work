TolPlus.zadanie('ikoi-pole-minowe', {
    gen: {
        // różne pola; odch > 0 trzyma miny blisko przekątnej
        los: function (r, n, m, odch) {
            var byly = new Set(), t = [n + ' ' + m];
            while (byly.size < m) {
                var x = r.int(1, n), y = odch ? Math.max(1, Math.min(n, x + r.int(-odch, odch))) : r.int(1, n);
                if (x + y === 2 || x + y === 2 * n || byly.has(x * 2097152 + y)) continue;
                byly.add(x * 2097152 + y);
                t.push(x + ' ' + y);
            }
            return t.join('\n');
        },
        // mur w poprzek planszy z jedną dziurą
        mur: function (r, n, dziura) {
            var t = [];
            for (var x = 1; x <= n; x++) if (x !== dziura) t.push(x + ' ' + (n + 1 - x));
            return n + ' ' + (n - 1) + '\n' + r.tasuj(t).join('\n');
        }
    }
});
