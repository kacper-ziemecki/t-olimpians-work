TolPlus.zadanie('ikoi-wykaz-drog', {
    gen: {
        // m różnych dróg; dag: tylko „w przód” w ukrytej kolejności miast
        los: function (r, n, m, dag) {
            var p = r.perm(n), uz = new Uint8Array(n * n), t = [n + ' ' + m];
            for (var i = 0; i < m;) {
                var a = r.int(0, n - 1), b = r.int(0, n - 1);
                if (a === b) continue;
                if (dag && a > b) { var x = a; a = b; b = x; }
                if (uz[a * n + b]) continue;
                uz[a * n + b] = 1; i++;
                t.push(p[a] + ' ' + p[b]);
            }
            return t.join('\n');
        },
        // k grup miast; w grupie cykl, między grupami m losowych dróg w przód (zasieg: jak daleko od siebie są grupy)
        grupy: function (r, n, k, m, zasieg) {
            var p = r.perm(n), g = [], uz = {}, e = [], i;
            for (i = 0; i < k; i++) g.push([]);
            for (i = 0; i < n; i++) g[i < k ? i : r.int(0, k - 1)].push(p[i]);
            function dodaj(a, b) { if (a !== b && !uz[a * (n + 1) + b]) { uz[a * (n + 1) + b] = 1; e.push(a + ' ' + b); } }
            g.forEach(function (w) { for (var j = 0; j < w.length; j++) dodaj(w[j], w[(j + 1) % w.length]); });
            for (i = 0; i < m; i++) { var x = r.int(0, k - 2), y = r.int(x + 1, Math.min(k - 1, x + zasieg)); dodaj(r.z(g[x]), r.z(g[y])); }
            return n + ' ' + e.length + '\n' + r.tasuj(e).join('\n');
        }
    },
    check: function (we, wzor, wy, uciete) {
        var k = parseInt(wzor, 10), w = wy.split(/\s+/).map(Number);
        if (w[0] !== k) return 'zła liczba dróg';
        if (uciete && wy.length < 25000) return 'za krótki wynik';
        if (uciete) w.pop();                 // ostatnia liczba może być urwana
        if (!uciete && w.length !== 1 + 2 * k) return 'zła liczba opisów dróg';
        var t = we.split(/\s+/).map(Number), n = t[0], S = (n + 31) >> 5, R = new Int32Array(n * S), i, j, a, b;
        function jest(x, y) { return (R[x * S + (y >> 5)] >>> (y & 31)) & 1; }
        function dolacz(x, y) { for (var q = 0; q < S; q++) R[x * S + q] |= R[y * S + q]; }
        for (i = 0; i < n; i++) R[i * S + (i >> 5)] |= 1 << (i & 31);
        for (i = 0; i < t[1]; i++) { a = t[2 + 2 * i] - 1; b = t[3 + 2 * i] - 1; R[a * S + (b >> 5)] |= 1 << (b & 31); }
        for (j = 0; j < n; j++) for (i = 0; i < n; i++) if (i !== j && jest(i, j)) dolacz(i, j);
        for (i = 1; i + 1 < w.length; i += 2) {
            a = w[i] - 1; b = w[i + 1] - 1;
            if (!(a >= 0 && a < n && b >= 0 && b < n)) return 'nie ma takiego miasta';
            if (jest(a, b)) return 'droga ' + (i + 1) / 2 + ' łączy miasta, między którymi da się już przejechać';
            for (j = 0; j < n; j++) if (jest(j, a) && !jest(j, b)) dolacz(j, b);
        }
        return true;
    }
});
