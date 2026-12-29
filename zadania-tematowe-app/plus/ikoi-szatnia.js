(function () {
    function test(r, n, p, T, rzecz, plan) {
        var t = [n], i;
        for (i = 0; i < n; i++) t.push(rzecz(i));
        t.push(p);
        for (i = 0; i < p; i++) t.push(plan(i));
        return t.join('\n');
    }
    function para(r, T) { var a = r.int(1, T), b = r.int(1, T - 1); if (b >= a) b++; return Math.min(a, b) + ' ' + Math.max(a, b); }
    TolPlus.zadanie('ikoi-szatnia', {
        gen: {
            los: function (r, n, p, c, T) {
                var K = Math.min(100000, Math.ceil(n * c / 6));
                return test(r, n, p, T, function () { return r.int(1, c) + ' ' + para(r, T); },
                    function () { return r.int(1, T) + ' ' + r.int(1, K) + ' ' + r.int(0, T >> 1); });
            },
            parzyste: function (r, n, p, T) {
                return test(r, n, p, T, function () { return 2 * r.int(1, 500) + ' ' + para(r, T); },
                    function () { return r.int(1, T) + ' ' + r.int(1, 100000) + ' ' + r.int(0, T >> 2); });
            },
            // wszystko przyniesione na początku i odbierane późno: długie ucieczki, duże wartości
            dlugie: function (r, n, p, T) {
                return test(r, n, p, T, function () { return r.int(1, 300) + ' ' + r.int(1, 1000) + ' ' + r.int(T >> 1, T); },
                    function () { return r.int(900, 2000) + ' ' + r.int(1, 100000) + ' ' + r.int(T >> 1, T); });
            }
        }
    });
})();
