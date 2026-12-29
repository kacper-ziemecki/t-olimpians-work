TolPlus.zadanie('ikoi-wyscig', {
    gen: {
        // drzewo ulic od skrzyżowania 1 i dodatkowe ulice między skrzyżowaniami o bliskich numerach (blisko — największa różnica)
        drzewo: function (r, n, typ, dodatkowe, blisko, q) {
            var e = TolPlus.drzewo(r, n, typ, false), num = r.perm(n), i, j = num.indexOf(1), t, u;
            num[j] = num[0]; num[0] = 1;
            for (i = 0; i < dodatkowe; i++) { u = r.int(1, n); e.push([u, Math.max(1, Math.min(n, u + r.int(-blisko, blisko)))]); }
            t = [n + ' ' + e.length].concat(r.tasuj(e).map(function (k) { return num[k[0] - 1] + ' ' + num[k[1] - 1]; }), [q]);
            for (i = 0; i < q; i++) t.push(r.int(1, n) + ' ' + r.int(1, n));
            return t.join('\n');
        }
    }
});
