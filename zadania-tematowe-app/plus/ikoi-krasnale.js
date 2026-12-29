TolPlus.zadanie('ikoi-krasnale', {
    gen: {
        // Ścieżki rozłączne krawędziowo od krasnala 1 do 2 w ukrytej kolejności czapek — odpowiedź TAK.
        // zle = 1: do tego osobna trójka przyjaciół (NIE); zle = 2: kilka par przyjaciół zamienionych miejscami.
        sciezki: function (r, n, m, skok, zle) {
            var kol = r.tasuj(r.perm(n).filter(function (x) { return x > 2; })), wolne = zle === 1 ? kol.splice(0, 3) : [];
            kol = [1].concat(kol, [2]);
            var K = kol.length, uz = new Set(), sc = [], ile = 0, proby = 0;
            while (ile < m && proby < 20 * m) {
                var x = 0, dr = [];
                while (x < K - 1) {
                    var y = 0;
                    for (var t = 0; t < 8 && !y; t++) { proby++; y = Math.min(K - 1, x + r.int(1, skok)); if (uz.has(x * K + y)) y = 0; }
                    if (!y) break;
                    dr.push([x, y]); x = y;
                }
                proby++;
                if (x < K - 1) continue;
                dr.forEach(function (q) { uz.add(q[0] * K + q[1]); });
                sc.push(dr); ile += dr.length;
            }
            if (sc.length % 2) sc.pop();
            var e = [];
            sc.forEach(function (d) { d.forEach(function (q) { e.push([kol[q[0]], kol[q[1]]]); }); });
            if (zle === 1) e.push([wolne[0], wolne[1]], [wolne[1], wolne[2]], [wolne[2], wolne[0]]);
            if (zle === 2 && e.length > 1) {
                var jest = new Set();
                function kl(a, b) { return Math.min(a, b) * (n + 1) + Math.max(a, b); }
                e.forEach(function (q) { jest.add(kl(q[0], q[1])); });
                for (var i = 0; i < 5; i++) {
                    var a = r.z(e), b = r.z(e);
                    if (a[0] === b[1] || b[0] === a[1] || a === b || jest.has(kl(a[0], b[1])) || jest.has(kl(b[0], a[1]))) continue;
                    jest.delete(kl(a[0], a[1])); jest.delete(kl(b[0], b[1]));
                    var c = a[1]; a[1] = b[1]; b[1] = c;
                    jest.add(kl(a[0], a[1])); jest.add(kl(b[0], b[1]));
                }
            }
            e = r.tasuj(e).map(function (q) { return r.int(0, 1) ? q[0] + ' ' + q[1] : q[1] + ' ' + q[0]; });
            return n + ' ' + e.length + (e.length ? '\n' + e.join('\n') : '');
        }
    },
    check: function (we, wzor, wy, uciete) {
        var w = wy.split(/\s+/);
        if (w[0] !== wzor.split(/\s+/)[0]) return 'zła odpowiedź TAK/NIE';
        if (w[0] === 'NIE') return w.length === 1 ? true : 'coś więcej po słowie NIE';
        if (uciete && wy.length < 25000) return 'za krótki wynik';
        if (uciete) w.pop();                 // ostatnia liczba może być urwana
        var t = we.split(/\s+/).map(Number), n = t[0], m = t[1], h = w.slice(1).map(Number), i;
        if (uciete ? h.length > n : h.length !== n) return 'zła liczba czapek';
        var byla = new Uint8Array(n + 1), stopien = new Int32Array(n + 1), znane = new Int32Array(n + 1), nizsi = new Int32Array(n + 1), wyzsi = new Int32Array(n + 1);
        for (i = 0; i < h.length; i++) {
            if (!(h[i] >= 1 && h[i] <= n) || h[i] !== Math.floor(h[i]) || byla[h[i]]) return 'czapki to nie są różne liczby od 1 do n';
            byla[h[i]] = 1;
        }
        for (i = 0; i < m; i++) {
            var a = t[2 + 2 * i], b = t[3 + 2 * i];
            stopien[a]++; stopien[b]++;
            if (a > h.length || b > h.length) continue;
            znane[a]++; znane[b]++;
            if (h[a - 1] < h[b - 1]) { wyzsi[a]++; nizsi[b]++; } else { nizsi[a]++; wyzsi[b]++; }
        }
        for (i = 3; i <= h.length; i++) if (2 * nizsi[i] > stopien[i] || 2 * wyzsi[i] > stopien[i]) return 'krasnal ' + i + ' nie stoi na swoim zdjęciu w środku';
        return true;
    }
});
