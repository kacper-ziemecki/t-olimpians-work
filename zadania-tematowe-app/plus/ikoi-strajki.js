(function () {
    function zapis(n, e, z) {
        return [n].concat(e.map(function (k) { return Math.min(k[0], k[1]) + ' ' + Math.max(k[0], k[1]); }), [z.length], z).join('\n');
    }
    // przełącza stan miasta v i dopisuje informację
    function przelacznik(z) { var s = {}; return function (v) { s[v] = !s[v]; z.push(s[v] ? v : -v); }; }
    TolPlus.zadanie('ikoi-strajki', {
        gen: {
            drzewo: function (r, n, typ, m) {
                var z = [], p = przelacznik(z);
                for (var i = 0; i < m; i++) p(r.int(1, n));
                return zapis(n, TolPlus.drzewo(r, n, typ), z);
            },
            // najpierw wszystkie miasta zaczynają strajk, potem wszystkie kończą
            wszystkie: function (r, n, typ) {
                var z = [], p = przelacznik(z);
                r.perm(n).forEach(p);
                r.perm(n).forEach(p);
                return zapis(n, TolPlus.drzewo(r, n, typ), z);
            },
            // miasto 1 ma drogi do wszystkich i ciągle zmienia stan
            gwiazda: function (r, n, m) {
                var z = [], p = przelacznik(z);
                for (var i = 0; i < m; i++) p(i % 8 === 7 ? r.int(2, n) : 1);
                return zapis(n, TolPlus.drzewo(r, n, 'gwiazda', false), z);
            }
        }
    });
})();
