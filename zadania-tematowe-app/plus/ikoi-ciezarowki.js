TolPlus.zadanie('ikoi-ciezarowki', {
    gen: {
        graf: function (r, n, m, k, c, typ) {
            var e = TolPlus.drzewo(r, n, typ), byla = new Set(), i, p = r.perm(n);
            e.forEach(function (d) { byla.add(Math.min(d[0], d[1]) * 1000000 + Math.max(d[0], d[1])); });
            while (e.length < m) {
                var a = r.int(1, n), b = r.int(1, n), kl = Math.min(a, b) * 1000000 + Math.max(a, b);
                if (a === b || byla.has(kl)) continue;
                byla.add(kl);
                e.push([a, b]);
            }
            var t = [n + ' ' + m];
            for (i = 0; i < m; i++) t.push(e[i][0] + ' ' + e[i][1] + ' ' + r.int(1, c));
            t.push(k, p.slice(0, k).join(' '), p.slice(k, 2 * k).join(' '));
            return t.join('\n');
        }
    }
});
