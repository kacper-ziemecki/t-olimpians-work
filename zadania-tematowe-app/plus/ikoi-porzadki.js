TolPlus.zadanie('ikoi-porzadki', {
    biblioteka: 'porlib.h',
    gen: {
        los: function (r, n, m) { return n + ' ' + m + '\n' + r.perm(n).join(' '); },
        malejacy: function (r, n, m) { var t = []; for (var i = n; i >= 1; i--) t.push(i); return n + ' ' + m + '\n' + t.join(' '); },
        // najpierw parzyste malejąco, potem nieparzyste rosnąco
        przeplot: function (r, n, m) { var t = [], i; for (i = n - n % 2; i >= 2; i -= 2) t.push(i); for (i = 1; i <= n; i += 2) t.push(i); return n + ' ' + m + '\n' + t.join(' '); },
        // przesunięcie cykliczne o k
        przesuniety: function (r, n, m, k) { var t = []; for (var i = 0; i < n; i++) t.push((i + k) % n + 1); return n + ' ' + m + '\n' + t.join(' '); }
    }
});
