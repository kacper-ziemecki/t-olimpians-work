(function () {
    // pola osiągalne z zamku w kolejności rosnącej odległości (bez samego zamku)
    function osiagalne(p, n) {
        var byl = new Uint8Array(n * n), k = [0], i, d;
        byl[0] = 1;
        for (i = 0; i < k.length; i++) {
            var x = Math.floor(k[i] / n), y = k[i] % n;
            for (d = 0; d < 4; d++) {
                var a = x + (d === 0) - (d === 1), b = y + (d === 2) - (d === 3);
                if (a < 0 || b < 0 || a >= n || b >= n || byl[a * n + b] || p[a][b] === '#') continue;
                byl[a * n + b] = 1;
                k.push(a * n + b);
            }
        }
        return k.slice(1);
    }
    function plansza(n, f) { var p = []; for (var i = 0; i < n; i++) { p.push([]); for (var j = 0; j < n; j++) p[i].push(f(i, j)); } p[0][0] = 'Z'; return p; }
    function pole(n, x) { return (Math.floor(x / n) + 1) + ' ' + (x % n + 1); }
    function zapis(n, p, zmiany) {
        return [n + ' ' + zmiany.length].concat(p.map(function (w) { return w.join(''); }), zmiany.map(function (x) { return pole(n, x); })).join('\n');
    }
    function forty(r, n, p, o, procent) { o.forEach(function (x) { if (r.int(1, 1000) <= procent * 10) p[Math.floor(x / n)][x % n] = 'F'; }); }
    TolPlus.zadanie('ikoi-dostawy', {
        gen: {
            // przeszkody i forty w procentach; pierwszy wiersz jest wolny, więc zawsze jest gdzie budować
            los: function (r, n, q, przeszkody, ileFortow) {
                var p = plansza(n, function (i) { return i && r.int(1, 100) <= przeszkody ? '#' : '.'; }), o = osiagalne(p, n), z = [];
                forty(r, n, p, o, ileFortow);
                for (var i = 0; i < q; i++) z.push(r.z(o));
                return zapis(n, p, z);
            },
            // jeden długi korytarz: odległości do około n²/2
            waz: function (r, n, q, ileFortow) {
                var p = plansza(n, function (i, j) { return i % 2 && j !== (i % 4 === 1 ? n - 1 : 0) ? '#' : '.'; }), o = osiagalne(p, n), z = [];
                forty(r, n, p, o, ileFortow);
                // na zmianę: przełączamy losowe pole i burzymy najdalszy fort
                var stoi = new Uint8Array(o.length), i, j;
                o.forEach(function (x, k) { stoi[k] = p[Math.floor(x / n)][x % n] === 'F' ? 1 : 0; });
                var ostatni = o.length - 1;
                for (i = 0; i < q; i++) {
                    while (ostatni >= 0 && !stoi[ostatni]) ostatni--;
                    j = i % 3 === 2 && ostatni >= 0 ? ostatni : r.int(0, o.length - 1);
                    stoi[j] ^= 1;
                    if (stoi[j] && j > ostatni) ostatni = j;
                    z.push(o[j]);
                }
                return zapis(n, p, z);
            },
            // pusta plansza: forty przybywają od najdalszego pola, a potem znikają w tej samej kolejności
            otwarta: function (r, n, q) {
                var p = plansza(n, function () { return '.'; }), o = osiagalne(p, n).reverse(), z = [], i;
                for (i = 0; i < q; i++) z.push(o[i % (q >> 1)]);
                return zapis(n, p, z);
            }
        }
    });
})();
