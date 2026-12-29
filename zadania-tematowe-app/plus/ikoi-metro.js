TolPlus.zadanie('ikoi-metro', {
    gen: {
        drzewo: function (r, n, l, typ) { return n + ' ' + l + '\n' + TolPlus.drzewo(r, n, typ).map(function (e) { return e[0] + ' ' + e[1]; }).join('\n'); }
    }
});
