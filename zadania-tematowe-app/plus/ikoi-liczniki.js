(function () {
    // wskazania rosną o losowe wartości i są tasowane, więc poprawne przypisanie istnieje
    function dane(r, n, m, krok, maks) {
        var start = Math.max(0, maks - krok * m), a = r.liczby(n, 0, start), w = [r.liczby(n, 1, 1000000), a.slice()], i, j;
        for (j = 0; j < m; j++) {
            a = a.slice();
            for (i = 0; i < n; i++) if (r.int(0, 2)) a[i] = Math.min(maks, a[i] + r.int(0, r.int(0, 3) ? krok >> 3 : krok));
            r.tasuj(a);
            w.push(a);
        }
        return w;
    }
    function tekst(n, m, w) { return n + ' ' + m + '\n' + w.map(function (x) { return x.join(' '); }).join('\n'); }
    TolPlus.zadanie('ikoi-liczniki', {
        gen: {
            los: function (r, n, m, krok, maks) { return tekst(n, m, dane(r, n, m, krok, maks)); },
            // w ostatnim miesiącu jedno wskazanie jest za małe
            nie: function (r, n, m, krok, maks) {
                var w = dane(r, n, m, krok, maks), p = w[w.length - 2].slice().sort(function (x, y) { return x - y; });
                w[w.length - 1] = p.slice();
                w[w.length - 1][n >> 1] = Math.max(0, p[n >> 2] - 1);
                r.tasuj(w[w.length - 1]);
                return tekst(n, m, w);
            }
        }
    });
})();
