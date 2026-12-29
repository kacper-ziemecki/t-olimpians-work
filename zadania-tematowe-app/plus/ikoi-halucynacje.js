TolPlus.zadanie('ikoi-halucynacje', {
    gen: {
        // p pytań wśród q czynności, zwiększenia o 0..v na fragmentach długości co najmniej d
        los: function (r, n, q, p, v, d) {
            var t = [n + ' ' + q, r.liczby(n, 0, Math.min(100000, v * 10)).join(' ')];
            for (var i = 0; i < q; i++) {
                var pyt = Math.floor((i + 1) * p / q) > Math.floor(i * p / q), a, b;
                if (pyt) { a = r.int(1, n); t.push('-1 ' + a + ' ' + r.int(a, n)); }
                else { a = r.int(1, n - d + 1); b = r.int(a + d - 1, n); t.push(r.int(0, v) + ' ' + a + ' ' + b); }
            }
            return t.join('\n');
        }
    }
});
