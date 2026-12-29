TolPlus.zadanie('ikoi-czestosc', {
    gen: {
        // s = a^n i wzorce a^1, ..., a^w
        jednolite: function (r, n, w) { var t = []; for (var i = 1; i <= w; i++) t.push(r.int(1, r.int(0, 3) ? 40 : n) + ' ' + 'a'.repeat(i)); return 'a'.repeat(n) + '\n' + w + '\n' + r.tasuj(t).join('\n'); },
        // różne fragmenty s (długości 1..max), a co dziesiąty wzorzec losowy
        fragmenty: function (r, n, w, max, alfabet, maxK) {
            var s = r.slowo(n, alfabet), byly = new Set(), t = [], prob = 0;
            while (t.length < w && prob++ < 20 * w) {
                var d = r.int(1, max), i = r.int(0, n - d), m = r.int(0, 9) ? s.slice(i, i + d) : r.slowo(d, alfabet);
                if (byly.has(m)) continue;
                byly.add(m); t.push(r.int(1, maxK) + ' ' + m);
            }
            return s + '\n' + t.length + '\n' + t.join('\n');
        },
        // s okresowe: (a^d b)^...
        okresowe: function (r, n, d, w) {
            var s = ('a'.repeat(d) + 'b').repeat(Math.ceil(n / (d + 1))).slice(0, n), byly = new Set(), t = [];
            for (var i = 1; i <= w; i++) { var p = r.int(0, d), m = s.slice(p, p + i); if (!byly.has(m)) { byly.add(m); t.push(r.int(1, 100) + ' ' + m); } }
            return s + '\n' + t.length + '\n' + t.join('\n');
        }
    }
});
