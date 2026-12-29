TolPlus.zadanie('ikoi-piekne-podtablice', {
    gen: { los: function (r, n, max, k) { return n + ' ' + k + '\n' + r.liczby(n, 0, max).join(' '); } }
});
