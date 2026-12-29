TolPlus.zadanie('ikoi-winda', {
    gen: {
        los: function (r, n, lo, hi) { return n + '\n' + r.liczby(n, lo, hi).join(' '); },
        // piętra o wielu różnych dzielnikach pierwszych
        bogate: function (r, n) {
            var t = [];
            for (var i = 0; i < n; i++) { var p = r.z([2310, 30030, 39270, 43890, 510510, 570570, 690690, 746130, 870870, 903210]); t.push(p * r.int(1, Math.floor(1000000 / p))); }
            return n + '\n' + t.join(' ');
        },
        // liczby pierwsze i iloczyny dwóch liczb pierwszych
        pierwsze: function (r, n, maks) {
            var p = [], t = [];
            for (var i = 2; i <= maks; i++) { for (var j = 2; j * j <= i && i % j; j++); if (j * j > i) p.push(i); }
            for (i = 0; i < n; i++) t.push(r.int(0, 2) ? r.z(p) : r.z(p) * r.z(p));
            return n + '\n' + t.join(' ');
        }
    }
});
