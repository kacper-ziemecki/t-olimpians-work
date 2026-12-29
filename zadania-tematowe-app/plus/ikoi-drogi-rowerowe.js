TolPlus.zadanie('ikoi-drogi-rowerowe', {
    gen: {
        // Sieć zawsze sprawiedliwa. Składowe to „kaktusy” z cykli (w środku jedna trasa między każdą parą).
        // Między składowymi: drzewa schodzące się do części A, dowolne krawędzie z A do B i drzewa rozchodzące się z B.
        siec: function (r, n, m, maxSkl, gleb) {
            var skl = [], e = [], v = 0, i, j, k;
            while (v < n) {
                var s = Math.min(n - v, r.int(1, maxSkl)), w = [++v], reszta = s - 1;
                while (reszta > 0) {
                    var d = r.int(1, reszta), x = r.z(w), pop = x;
                    for (i = 0; i < d; i++) { v++; e.push([pop, v]); w.push(v); pop = v; }
                    e.push([pop, x]);
                    reszta -= d;
                }
                skl.push(w);
            }
            r.tasuj(skl);
            var C = skl.length, a = Math.max(1, Math.floor(C * 0.2)), do_ = [], z = [];
            function lacz(p, q) { e.push([r.z(skl[p]), r.z(skl[q])]); }
            for (i = 0; i < C; i++) {
                if (i < a) do_.push(i);
                else if (i < 2 * a) z.push(i);
                else if (r.int(0, 1) || !z.length) { lacz(i, do_[r.int(Math.max(0, do_.length - gleb), do_.length - 1)]); do_.push(i); }
                else { lacz(z[r.int(Math.max(0, z.length - gleb), z.length - 1)], i); z.push(i); }
            }
            if (z.length) {
                var uz = {}, b = Math.min(a, C - a);
                for (k = 0; k < 3 * m && e.length < m && b > 0; k++) {
                    i = r.int(0, a - 1); j = a + r.int(0, b - 1);
                    if (!uz[i * C + j]) { uz[i * C + j] = 1; lacz(i, j); }
                }
            }
            var p = r.perm(n);
            e = r.tasuj(e).map(function (q) { return p[q[0] - 1] + ' ' + p[q[1] - 1]; });
            return n + ' ' + e.length + '\n' + e.join('\n');
        },
        // k skrzyżowań połączonych każde z każdym i osobna ścieżka przez pozostałe
        klika: function (r, n, k) {
            var p = r.perm(n), e = [], i, j;
            for (i = 0; i < k; i++) for (j = 0; j < k; j++) if (i !== j) e.push(p[i] + ' ' + p[j]);
            for (i = k; i + 1 < n; i++) e.push(p[i] + ' ' + p[i + 1]);
            return n + ' ' + e.length + '\n' + r.tasuj(e).join('\n');
        },
        sciezka: function (r, n, cykl) {
            var p = r.perm(n), e = [];
            for (var i = 0; i + 1 < n; i++) e.push(p[i] + ' ' + p[i + 1]);
            if (cykl) e.push(p[n - 1] + ' ' + p[0]);
            return n + ' ' + e.length + '\n' + r.tasuj(e).join('\n');
        }
    }
});
