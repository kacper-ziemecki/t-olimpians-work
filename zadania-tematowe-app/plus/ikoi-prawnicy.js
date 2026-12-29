TolPlus.zadanie('ikoi-prawnicy', {
    gen: {
        los: function (r, n, k, m) {
            var t = [n + ' ' + k];
            for (var i = 0; i < n; i++) { var a = r.int(1, m), b = r.int(1, m - 1); if (b >= a) b++; t.push(Math.min(a, b) + ' ' + Math.max(a, b)); }
            return t.join('\n');
        },
        // wszyscy mają wspólny środek dnia, liczy się dokładny dobór
        wspolne: function (r, n, k, m) {
            var t = [n + ' ' + k], s = m >> 1;
            for (var i = 0; i < n; i++) t.push(r.int(1, s) + ' ' + r.int(s + 1, m));
            return t.join('\n');
        },
        // krótkie przedziały o długości do d; k z nich na pewno ma wspólny czas
        krotkie: function (r, n, k, m, d) {
            var t = [], p = r.int(d + 1, m - d), i, a;
            for (i = 0; i < k; i++) t.push((p - r.int(1, d >> 1)) + ' ' + (p + r.int(1, d >> 1)));
            for (; i < n; i++) { a = r.int(1, m - d); t.push(a + ' ' + (a + r.int(1, d))); }
            return n + ' ' + k + '\n' + r.tasuj(t).join('\n');
        }
    },
    check: function (we, wzor, wy, uciete) {
        var D = parseInt(wzor, 10), w = wy.split(/\s+/).map(Number);
        if (w[0] !== D) return 'zła długość spotkania';
        var t = we.split(/\s+/).map(Number), n = t[0], k = t[1], byl = new Uint8Array(n + 1), od = 0, doo = Infinity;
        w.shift();
        if (uciete && w.length < k) w.pop();                       // ostatnia liczba może być ucięta
        if (uciete ? w.length > k : w.length !== k) return 'zła liczba prawników';
        for (var i = 0; i < w.length; i++) {
            var x = w[i];
            if (!(x >= 1 && x <= n) || x % 1) return 'nie ma takiego prawnika';
            if (byl[x]) return 'prawnik wypisany dwa razy';
            byl[x] = 1;
            od = Math.max(od, t[2 * x]);
            doo = Math.min(doo, t[2 * x + 1]);
        }
        return !w.length || doo - od >= D ? true : 'wybrani prawnicy nie mają tyle wspólnego czasu';
    }
});
