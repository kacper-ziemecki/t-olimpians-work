TolPlus.zadanie('ikoi-drogi-zmiennokierunkowe', {
    gen: {
        los: function (r, n, m) {
            var uz = new Set(), t = [];
            while (t.length < m) {
                var a = r.int(1, n), b = r.int(1, n);
                if (a === b || uz.has(a * n + b)) continue;
                uz.add(a * n + b); t.push(a + ' ' + b);
            }
            return n + ' ' + m + '\n' + t.join('\n');
        },
        // Kolejne poziomy po szer. do 3 grup (grupa = cykl); sąsiednie poziomy połączone w całości, do tego drogi na skróty w przód.
        // urwane: tyle grup nie ma dalszych dróg (ślepe zaułki albo osobne wejścia).
        poziomy: function (r, n, m, cykl, urwane) {
            var p = r.perm(n), v = 0, poz = [], e = [], uz = new Set(), i;
            function dodaj(a, b) { if (a !== b && !uz.has(a * (n + 1) + b)) { uz.add(a * (n + 1) + b); e.push(a + ' ' + b); } }
            while (v < n) {
                var sz = r.int(0, 2) ? 1 : r.int(2, 3), w = [];
                for (i = 0; i < sz && v < n; i++) {
                    var g = [], s = Math.min(n - v, r.int(1, cykl));
                    while (s--) g.push(p[v++]);
                    for (var j = 0; j < g.length; j++) dodaj(g[j], g[(j + 1) % g.length]);
                    w.push(g);
                }
                poz.push(w);
            }
            var P = poz.length, bezWyj = {}, bezWej = {};
            for (i = 0; i < urwane; i++) (r.int(0, 1) ? bezWyj : bezWej)[(r.int(0, 1) ? r.int(0, P >> 3) : P - 1 - r.int(0, P >> 3)) + '/0'] = 1;
            function lacz(x, a, y, b) { if (!bezWyj[x + '/' + a] && !bezWej[y + '/' + b]) dodaj(r.z(poz[x][a]), r.z(poz[y][b])); }
            for (i = 0; i + 1 < P; i++) for (var a = 0; a < poz[i].length; a++) for (var b = 0; b < poz[i + 1].length; b++) lacz(i, a, i + 1, b);
            for (i = 0; i < m && e.length < m && P > 1; i++) { var x = r.int(0, P - 2), y = r.int(x + 1, P - 1); lacz(x, r.int(0, poz[x].length - 1), y, r.int(0, poz[y].length - 1)); }
            return n + ' ' + e.length + '\n' + r.tasuj(e).join('\n');
        },
        sciezka: function (r, n) {
            var p = r.perm(n), e = [];
            for (var i = 0; i + 1 < n; i++) e.push(p[i] + ' ' + p[i + 1]);
            return n + ' ' + e.length + '\n' + r.tasuj(e).join('\n');
        }
    }
});
