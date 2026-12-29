TolPlus.zadanie('ikoi-uprawnienia', {
    gen: {
        // skok — o ile najwyżej rośnie poziom między przełożonym a podwładnym; pisma mają tajność do wmax
        drzewo: function (r, n, m, typ, skok, wmax) {
            var e = TolPlus.drzewo(r, n, typ, false), p = new Array(n + 1).fill(0), t = [n + ' ' + m], i;
            for (i = 0; i < e.length; i++) {
                p[e[i][1]] = Math.min(1000000000, p[e[i][0]] + r.int(0, skok));
                t.push(e[i][0] + ' ' + p[e[i][1]]);
            }
            for (i = 0; i < m; i++) t.push(r.int(Math.max(1, n >> 1), n) + ' ' + r.int(0, wmax));
            return t.join('\n');
        }
    }
});
