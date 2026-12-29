TolPlus.zadanie('ikoi-zwoje', {
    gen: {
        los: function (r, n, q) { return n + ' ' + q + '\n' + r.slowo(n, '()') + '\n' + r.liczby(q, 1, n).join('\n'); },
        // poprawny napis, a zmiany parami psują go i naprawiają, więc odpowiedzi są różne
        blisko: function (r, n, q) {
            n -= n % 2;
            var s = [], b = 0, i, z = [];
            for (i = 0; i < n; i++) { if (b === 0 || (b < n - i && r.int(0, 1))) { s.push('('); b++; } else { s.push(')'); b--; } }
            for (i = 0; i < q; i += 2) { var p = r.int(1, n); z.push(p); z.push(r.int(0, 3) ? p : Math.min(n, p + 1)); }
            return n + ' ' + q + '\n' + s.join('') + '\n' + z.slice(0, q).join('\n');
        },
        gleboki: function (r, n, q) {
            var m = n >> 1, z = [], i;
            for (i = 0; i < q; i++) z.push(i % 2 ? n - (i >> 1) : 1 + (i >> 1));
            return 2 * m + ' ' + q + '\n' + '('.repeat(m) + ')'.repeat(m) + '\n' + z.join('\n');
        }
    }
});
