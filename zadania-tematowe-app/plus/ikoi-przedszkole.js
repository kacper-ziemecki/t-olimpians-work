TolPlus.zadanie('ikoi-przedszkole', (function () {
    function zapisz(r, n, e, z, maks) {
        var num = r.perm(n);
        return n + ' ' + e.length + ' ' + z + '\n' + r.tasuj(e).map(function (k) { return num[k[0]] + ' ' + num[k[1]] + '\n'; }).join('') + r.liczby(z, 1, maks).join('\n');
    }
    return {
        gen: {
            // m różnych losowych par
            los: function (r, n, m, z, maks) {
                var byly = new Set(), e = [];
                while (e.length < m) {
                    var a = r.int(0, n - 1), b = r.int(0, n - 1), k = Math.min(a, b) * 131072 + Math.max(a, b);
                    if (a === b || byly.has(k)) continue;
                    byly.add(k);
                    e.push([a, b]);
                }
                return zapisz(r, n, e, z, maks);
            },
            drzewo: function (r, n, m, z, maks) {
                var e = [];
                for (var i = 1; i <= m; i++) e.push([r.int(0, i - 1), i]);
                return zapisz(r, n, e, z, maks);
            },
            // rozłączne cykle: 'rozne' — długości 3, 4, 5…, 'jeden' — jeden cykl, 'male' — długości od 3 do 6
            cykle: function (r, n, typ, z, maks) {
                var e = [], od = 0, dl = 3;
                while (od < n) {
                    var l = typ === 'jeden' ? n : typ === 'rozne' ? dl++ : r.int(3, 6);
                    if (n - od - l < 3) l = n - od;
                    for (var i = 0; i < l; i++) e.push([od + i, od + (i + 1) % l]);
                    od += l;
                }
                return zapisz(r, n, e, z, maks);
            }
        }
    };
})());
