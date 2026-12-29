(function () {
    function inny(r, n, x, z) { for (;;) { var y = r.int(Math.max(1, x - z), Math.min(n, x + z)); if (y !== x) return y; } }
    TolPlus.zadanie('ikoi-przyjaciele', {
        gen: {
            // y leży najwyżej z od x
            los: function (r, n, m, a, z) {
                var t = [n + ' ' + m, r.liczby(n, 1, a).join(' ')];
                for (var i = 0; i < m; i++) { var x = r.int(1, n); t.push(r.int(1, 2) + ' ' + x + ' ' + inny(r, n, x, z)); }
                return t.join('\n');
            },
            // ukryty podział na zespoły długości do z, z którym zgadza się większość wymagań
            zespoly: function (r, n, m, a, z) {
                var t = [n + ' ' + m, r.liczby(n, 1, a).join(' ')], nr = [], i, j = 0;
                while (nr.length < n) { for (i = r.int(1, z); i > 0; i--) nr.push(j); j++; }
                for (i = 0; i < m; i++) { var x = r.int(1, n), y = inny(r, n, x, z); t.push((nr[x - 1] === nr[y - 1] !== (r.int(0, 9) === 0) ? 1 : 2) + ' ' + x + ' ' + y); }
                return t.join('\n');
            },
            sasiedzi: function (r, n, m, a) {
                var t = [n + ' ' + m, r.liczby(n, 1, a).join(' ')];
                for (var i = 0; i < m; i++) { var x = r.int(1, n); t.push(r.int(1, 2) + ' ' + x + ' ' + inny(r, n, x, 1)); }
                return t.join('\n');
            }
        }
    });
})();
