TolPlus.zadanie('ikoi-wakacje', {
    gen: {
        drzewo: function (r, n, typ, maks) {
            return n + '\n' + r.liczby(n, 1, maks).join(' ') + '\n' + TolPlus.drzewo(r, n, typ).map(function (k) { return k.join(' '); }).join('\n');
        },
        // ścieżka długości dl, z której wyrastają losowe drzewa: duże n, a najlepszy plan mieści się w limicie wyjścia
        kregoslup: function (r, n, dl, maks) {
            var num = r.perm(n), t = [];
            for (var i = 1; i < n; i++) t.push(num[i] + ' ' + num[i < dl ? i - 1 : r.int(0, i - 1)]);
            return n + '\n' + r.liczby(n, 1, maks).join(' ') + '\n' + r.tasuj(t).join('\n');
        }
    },
    check: function (we, wzor, wy, uciete) {
        var W = Number(wzor.split(/\s+/)[0]), t = wy.split(/\s+/).map(Number), k = t[1];
        if (t[0] !== W) return 'zła suma atrakcyjności';
        if (uciete) t.pop();                       // ostatnia liczba mogła zostać przecięta
        else if (t.length !== 2 + 2 * k - 1) return 'zła długość ciągu miast';
        var d = we.split(/\s+/).map(Number), n = d[0], krawedzie = new Set(), i;
        for (i = 0; i < n - 1; i++) {
            var a = d[1 + n + 2 * i], b = d[2 + n + 2 * i];
            krawedzie.add(Math.min(a, b) * 1048576 + Math.max(a, b));
        }
        var byl = new Uint8Array(n + 1), suma = 0;
        for (i = 2; i < t.length; i++) {
            var v = t[i], p = t[i - 1];
            if (!(v >= 1 && v <= n && v === Math.floor(v))) return 'nie ma takiego miasta';
            if (i > 2 && !krawedzie.has(Math.min(v, p) * 1048576 + Math.max(v, p))) return 'miast z kolejnych dni nie łączy droga';
            if (i % 2 === 0) {
                if (byl[v]) return 'miasto zwiedzone dwa razy';
                byl[v] = 1;
                suma += d[v];
            }
        }
        if (uciete) return suma <= W ? true : 'suma nie zgadza się z trasą';
        return suma === W ? true : 'suma nie zgadza się z trasą';
    }
});
