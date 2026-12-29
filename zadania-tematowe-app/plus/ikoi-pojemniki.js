TolPlus.zadanie('ikoi-pojemniki', {
    gen: {
        // suma równa dokładnie n * k: kilka dużych porcji, reszta mniejsza niż k
        pelne: function (r, n, k) {
            var a = [], reszta = 0, i;
            for (i = 0; i < n; i++) { a.push(r.int(1, k)); reszta += k - a[i]; }
            while (reszta > 0) {
                i = r.int(0, n - 1);
                var x = Math.min(reszta, r.int(1, 5 * k), 1e12 - a[i]);
                a[i] += x; reszta -= x;
            }
            return n + ' ' + k + '\n' + a.join('\n');
        },
        // jeden ogromny płyn, reszta po 1 litrze
        jeden: function (r, n, k) {
            var a = [], i, d = r.int(0, n - 1);
            for (i = 0; i < n; i++) a.push(1);
            a[d] = Math.min(1e12, n * k - (n - 1));
            return n + ' ' + k + '\n' + a.join('\n');
        },
        // suma o 1 za duża
        zaduzo: function (r, n, k) {
            var a = [], i, x;
            for (i = 0; i + 1 < n; i += 2) { x = r.int(1, k - 1); a.push(k - x); a.push(k + x); }
            if (n % 2) a.push(k);
            a[r.int(0, n - 1)]++;
            return n + ' ' + k + '\n' + r.tasuj(a).join('\n');
        },
        // wszystko mieści się z zapasem, wartości tuż pod k i tuż nad k
        mniejsze: function (r, n, k) {
            var a = [], i;
            for (i = 0; i < n; i++) a.push(i % 2 ? k - r.int(1, 1000) : k + r.int(0, 1000) - (i % 4 ? 1000 : 0));
            a[0] = 1;
            return n + ' ' + k + '\n' + a.join('\n');
        }
    },
    check: function (we, wzor, wy, uciete) {
        var tak = wzor.slice(0, 3) === 'TAK';
        var w = wy.split('\n');
        if (w[0].trim() !== (tak ? 'TAK' : 'NIE')) return 'zła pierwsza linia';
        if (!tak) return w.length === 1 ? true : 'po NIE nie powinno być nic więcej';
        var t = we.split(/\s+/).map(Number), n = t[0], k = t[1], zostalo = t.slice(2), i, j;
        if (uciete) w.pop();
        if (uciete ? w.length > n + 1 : w.length !== n + 1) return 'zła liczba opisów zbiorników';
        for (i = 1; i < w.length; i++) {
            var x = w[i].trim().split(/\s+/).map(Number), suma = 0;
            if (!(x[0] >= 0 && x[0] <= 2) || x.length !== 1 + 2 * x[0]) return 'zły opis zbiornika ' + i;
            for (j = 1; j < x.length; j += 2) {
                if (!(Number.isInteger(x[j]) && x[j] >= 1 && x[j] <= n && Number.isInteger(x[j + 1]) && x[j + 1] >= 0)) return 'zły opis zbiornika ' + i;
                suma += x[j + 1];
                zostalo[x[j] - 1] -= x[j + 1];
                if (zostalo[x[j] - 1] < 0) return 'za dużo płynu ' + x[j];
            }
            if (suma > k) return 'zbiornik ' + i + ' jest przepełniony';
        }
        if (!uciete) for (i = 0; i < n; i++) if (zostalo[i] !== 0) return 'nie cały płyn ' + (i + 1) + ' trafił do zbiorników';
        return true;
    }
});
