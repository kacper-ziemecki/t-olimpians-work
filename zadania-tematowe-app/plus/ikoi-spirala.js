(function () {
    // najkrótsza długość odcinka i, przy której linia dotknie samej siebie (Infinity: nie dotknie)
    function granica(x, i) {
        var g = Infinity;
        if (i >= 3 && x[i - 1] <= x[i - 3]) g = x[i - 2];
        if (i >= 4 && x[i - 1] === x[i - 3]) g = Math.min(g, x[i - 2] - x[i - 4]);
        if (i >= 5 && x[i - 2] >= x[i - 4] && x[i - 1] <= x[i - 3] && x[i - 1] + x[i - 5] >= x[i - 3]) g = Math.min(g, x[i - 2] - x[i - 4]);
        return g;
    }
    // rozwija się przez pierwszych m odcinków (kroki do c), potem zwija; przy psuj ostatni odcinek dotyka linii
    function linia(r, n, m, c, psuj) {
        var x = [], i, g;
        for (i = 0; i < n; i++) {
            if (i < m) x.push((i > 1 ? x[i - 2] : 0) + r.int(1, c));
            else if (i < m + 2) x.push(x[i - 2] + (n - m) * c);       // miejsce na zwijanie
            else {
                g = granica(x, i);
                if (g === Infinity) g = x[i - 2];
                if (g < 2) break;
                x.push(Math.max(1, g - r.int(1, c)));
            }
        }
        if (psuj) {
            i = x.length - 1;
            while (i > 3 && (granica(x, i) === Infinity || granica(x, i) < 1)) i--;
            g = granica(x, i);
            if (g === Infinity || g < 1) { x[1] = 1; x[2] = 1; x[3] = 1; }
            else { x[i] = g; x.length = i + 1; }
        }
        return x;
    }
    function zloz(t) { return t.length + '\n' + t.map(function (x) { return x.length + '\n' + x.join(' '); }).join('\n'); }
    TolPlus.zadanie('ikoi-spirala', {
        gen: {
            los: function (r, q, n, m) { var t = []; for (var i = 0; i < q; i++) t.push(r.liczby(r.int(4, n), 1, m)); return zloz(t); },
            rosnace: function (r, q, n, c) { var t = []; for (var i = 0; i < q; i++) t.push(linia(r, n, n, c, false)); return zloz(t); },
            mieszane: function (r, q, n, c) {
                var t = [];
                for (var i = 0; i < q; i++) t.push(linia(r, n - r.int(0, n >> 3), r.int(2, n * 3 >> 2), c, i % 2 === 1));
                return zloz(r.tasuj(t));
            }
        }
    });
})();
