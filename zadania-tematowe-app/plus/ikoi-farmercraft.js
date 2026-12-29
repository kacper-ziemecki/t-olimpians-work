TolPlus.zadanie('ikoi-farmercraft', {
    gen: {
        drzewo: function (r, n, typ, maks) {
            return n + '\n' + r.liczby(n, 1, maks).join(' ') + '\n' +
                TolPlus.drzewo(r, n, typ).map(function (k) { return Math.min(k[0], k[1]) + ' ' + Math.max(k[0], k[1]); }).join('\n');
        }
    }
});
