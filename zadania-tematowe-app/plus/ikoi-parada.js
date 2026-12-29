TolPlus.zadanie('ikoi-parada', {
    gen: {
        drzewo: function (r, n, typ) { return n + '\n' + TolPlus.drzewo(r, n, typ).map(function (k) { return k.join(' '); }).join('\n'); },
        // długi kręgosłup, z którego w losowych miejscach wyrastają pęki liści
        kregoslup: function (r, n, dl) {
            var num = r.perm(n), t = [];
            for (var i = 1; i < n; i++) t.push(num[i] + ' ' + num[i < dl ? i - 1 : r.int(0, 3) ? r.int(0, dl - 1) : r.int(0, 20) * Math.floor(dl / 21)]);
            return n + '\n' + r.tasuj(t).join('\n');
        }
    }
});
