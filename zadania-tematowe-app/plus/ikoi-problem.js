(function () {
    function test(r, n, q, gang, d, k) {
        var t = [n + ' ' + q], a = [], i;
        for (i = 0; i < n; i++) a.push(gang());
        t.push(a.join(' '));
        for (i = 0; i < q; i++) { var l = r.int(1, n - d + 1), p = r.int(l + d - 1, n); t.push(l + ' ' + p + ' ' + k(p - l + 1)); }
        return t.join('\n');
    }
    TolPlus.zadanie('ikoi-problem', {
        gen: {
            // gangi 1..m, fragmenty długości co najmniej d, k do km
            los: function (r, n, q, m, d, km) { return test(r, n, q, function () { return r.int(1, m); }, d, function () { return r.int(1, km); }); },
            // gangi o bardzo różnej wielkości: małe numery są częste
            skos: function (r, n, q, m, d) {
                return test(r, n, q, function () { return 1 + Math.floor(m * Math.pow(r.los(), 3)); }, d,
                    function (dl) { return Math.max(1, Math.floor(dl / m * r.los() * (r.int(0, 3) ? 1 : 8))); });
            }
        }
    });
})();
