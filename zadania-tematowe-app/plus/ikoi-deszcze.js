(function () {
    function zapis(r, n, p) { return n + ' ' + p.length + '\n' + r.tasuj(p).join('\n'); }
    TolPlus.zadanie('ikoi-deszcze', {
        gen: {
            // losowe rozłączne przedziały: k na dzień (od 0 do 2k), pory do Y
            los: function (r, n, k, Y) {
                var p = [];
                for (var d = 1; d <= n; d++) {
                    var c = r.liczby(2 * r.int(d === 1 ? 1 : 0, 2 * k), 0, Y).sort(function (a, b) { return a - b; });
                    for (var i = 0; i < c.length; i += 2) if (c[i] < c[i + 1]) p.push(d + ' ' + c[i] + ' ' + c[i + 1]);
                }
                return zapis(r, n, p.length ? p : ['1 0 1']);
            },
            // k szerokich deszczów dziennie z krótkimi przerwami, więc niektóre pory powtarzają się przez wiele dni
            szerokie: function (r, n, k, przerwa) {
                var p = [], w = Math.floor(86400000 / k);
                for (var d = 1; d <= n; d++) {
                    for (var i = 0; i < k; i++) {
                        var a = i * w + r.int(0, Math.floor(w * przerwa / 100)), b = (i + 1) * w - r.int(0, Math.floor(w * przerwa / 100));
                        if (a < b) p.push(d + ' ' + a + ' ' + b);
                    }
                }
                return zapis(r, n, p);
            },
            // jeden deszcz dziennie, z dnia na dzień trochę później
            jeden: function (r, n, szer) {
                var p = [], x = 0;
                for (var d = 1; d <= n; d++) { x += r.int(0, 100); p.push(d + ' ' + x + ' ' + (x + r.int(1, szer))); }
                return zapis(r, n, p);
            }
        }
    });
})();
