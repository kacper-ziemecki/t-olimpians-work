TolPlus.zadanie('ikoi-kamyki', {
    gen: {
        // u gier po n kupek; mniej więcej połowę poprawiamy tak, żeby wygrywał drugi gracz
        gry: function (r, u, n, suma) {
            var t = [u];
            for (var g = 0; g < u; g++) {
                var d = new Array(n + 1).fill(0), razem = 0, i, x = 0, proba;
                for (proba = 0; proba < 3 * n; proba++) {
                    i = r.int(1, n);
                    if (razem + (n - i + 1) * 3 > suma) continue;
                    var ile = r.int(1, 3);
                    d[i] += ile;
                    razem += ile * (n - i + 1);
                }
                for (i = n; i >= 1; i -= 2) x ^= d[i];
                if (g % 2 === 0) d[n] ^= x;
                var a = [], s = 0;
                for (i = 1; i <= n; i++) { s += d[i]; a.push(s); }
                t.push(n, a.join(' '));
            }
            return t.join('\n');
        }
    }
});
