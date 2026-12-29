TolPlus.zadanie('ikoi-loty', {
    gen: {
        los: function (r, n, m) { var t = [n + ' ' + m]; for (var i = 0; i < m; i++) t.push(r.int(1, n) + ' ' + r.int(1, n)); return t.join('\n'); },
        // krawędzie tylko „w przód”, dużo źródeł i ujść
        warstwy: function (r, n, m) {
            var p = r.perm(n), t = [n + ' ' + m];
            for (var i = 0; i < m; i++) { var a = r.int(0, n - 2), b = Math.min(n - 1, a + r.int(1, 1000)); t.push(p[a] + ' ' + p[b]); }
            return t.join('\n');
        },
        sciezka: function (r, n) { var p = r.perm(n), t = []; for (var i = 1; i < n; i++) t.push(p[i - 1] + ' ' + p[i]); return n + ' ' + (n - 1) + '\n' + r.tasuj(t).join('\n'); }
    },
    check: function (we, wzor, wy, uciete) {
        var k = parseInt(wzor, 10), w = wy.split(/\s+/).map(Number);
        if (w[0] !== k) return 'zła liczba lotów';
        if (uciete) return wy.length > 25000 ? true : 'brakuje opisów lotów';
        if (w.length !== 1 + 2 * k) return 'zła liczba opisów lotów';
        var t = we.split(/\s+/).map(Number), n = t[0], przod = [], tyl = [], i;
        for (i = 0; i <= n; i++) { przod.push([]); tyl.push([]); }
        function dodaj(a, b) { przod[a].push(b); tyl[b].push(a); }
        for (i = 0; i < t[1]; i++) dodaj(t[2 + 2 * i], t[3 + 2 * i]);
        for (i = 0; i < k; i++) {
            var a = w[1 + 2 * i], b = w[2 + 2 * i];
            if (!(a >= 1 && a <= n && b >= 1 && b <= n)) return 'nie ma takiego miasta';
            dodaj(a, b);
        }
        function wszedzie(g) {
            var byl = new Uint8Array(n + 1), st = [1], ile = 1; byl[1] = 1;
            while (st.length) g[st.pop()].forEach(function (x) { if (!byl[x]) { byl[x] = 1; ile++; st.push(x); } });
            return ile === n;
        }
        return wszedzie(przod) && wszedzie(tyl) ? true : 'nie z każdego miasta da się dolecieć do każdego innego';
    }
});
