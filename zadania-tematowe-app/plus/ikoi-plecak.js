TolPlus.zadanie('ikoi-plecak', {
    gen: {
        los: function (r, n, lo, hi) { return n + '\n' + r.liczby(n, lo, hi).join(' '); },
        rosnaco: function (r, n, maks) { return n + '\n' + r.liczby(n, 1, maks).sort(function (a, b) { return a - b; }).join(' '); },
        malejaco: function (r, n, maks) { return n + '\n' + r.liczby(n, 1, maks).sort(function (a, b) { return b - a; }).join(' '); }
    }
});
