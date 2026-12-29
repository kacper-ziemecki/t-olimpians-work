(function () {
    function test(r, n, k, polecenie) {
        var t = [n + ' ' + k];
        for (var i = 0; i < k; i++) { var p = polecenie(); if (p[1] === 1) p[2] = 1; t.push(p.join(' ')); }
        return t.join('\n');
    }
    TolPlus.zadanie('ikoi-kontenery', {
        gen: {
            los: function (r, n, k) {
                return test(r, n, k, function () { var a = r.int(1, n), d = r.int(1, r.int(1, n)); return [a, r.int(1, Math.floor((n - a) / d) + 1), d]; });
            },
            // odstępy od d1 do d2 i prawie najdłuższe możliwe polecenia
            geste: function (r, n, k, d1, d2) {
                return test(r, n, k, function () { var d = r.int(d1, d2), a = r.int(1, Math.min(n, 3 * d)), m = Math.floor((n - a) / d) + 1; return [a, Math.max(1, m - r.int(0, m >> 3)), d]; });
            }
        }
    });
})();
