TolPlus.zadanie('ikoi-chaos', {
    gen: {
        // gangi 1..m, fragmenty długości co najmniej d
        los: function (r, n, q, m, d) {
            var t = [n + ' ' + q, r.liczby(n, 1, m).join(' ')];
            for (var i = 0; i < q; i++) { var l = r.int(1, n - d + 1); t.push(l + ' ' + r.int(l + d - 1, n)); }
            return t.join('\n');
        }
    }
});
