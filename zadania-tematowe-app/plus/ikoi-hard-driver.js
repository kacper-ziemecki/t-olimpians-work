TolPlus.zadanie('ikoi-hard-driver', {
    gen: {
        drzewo: function (r, n, typ) {
            return n + '\n' + TolPlus.drzewo(r, n, typ).map(function (k) { return Math.min(k[0], k[1]) + ' ' + Math.max(k[0], k[1]); }).join('\n');
        }
    }
});
