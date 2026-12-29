(function () {
    function nwd(a, b) { while (b) { var c = a % b; a = b; b = c; } return a; }
    function pierwsze(lo, hi) {
        var z = new Uint8Array(hi + 1), t = [];
        for (var i = 2; i <= hi; i++) if (!z[i]) { if (i >= lo) t.push(i); for (var j = i * i; j <= hi; j += i) z[j] = 1; }
        return t;
    }
    TolPlus.zadanie('ikoi-pajaki', {
        gen: {
            los: function (r, n, lo, hi) { return n + '\n' + r.liczby(n, lo, hi).join(' ') + '\n' + r.int(1, n) + ' ' + r.int(1, n); },
            // Łańcuch iloczynów sąsiednich liczb pierwszych ukryty wśród dużych liczb pierwszych; dl = liczba ogniw (0: najdłuższy możliwy).
            // przerwa: jednego ogniwa brakuje. Każde ogniwo występuje kop razy.
            lancuch: function (r, n, dl, przerwa, kop) {
                var p = pierwsze(2, 550), duze = pierwsze(150001, 300000), t = [], i, k;
                while (p[p.length - 2] * p[p.length - 1] > 300000) p.pop();
                if (dl) p = p.slice(-dl - 1);
                var brak = przerwa ? r.int(1, p.length - 3) : -1;
                t.push(p[0], p[p.length - 1]);
                for (k = 0; k < kop; k++) for (i = 0; i + 1 < p.length; i++) if (i !== brak) t.push(p[i] * p[i + 1]);
                while (t.length < n) t.push(r.int(0, 9) ? r.z(duze) : 1);
                var kol = r.perm(n), a = new Array(n);
                for (i = 0; i < n; i++) a[kol[i] - 1] = t[i];
                return n + '\n' + a.join(' ') + '\n' + kol[0] + ' ' + kol[1];
            }
        },
        check: function (we, wzor, wy) {
            var k = parseInt(wzor, 10), w = wy.split(/\s+/).map(Number), t = we.split(/\s+/).map(Number), n = t[0], byl = {};
            if (w[0] !== k) return 'zła liczba pająków na trasie';
            if (k === -1) return w.length === 1 ? true : 'coś więcej po -1';
            if (w.length !== k + 1) return 'zła długość trasy';
            if (w[1] !== t[n + 1] || w[k] !== t[n + 2]) return 'trasa nie prowadzi od s do t';
            for (var i = 1; i <= k; i++) {
                if (!(w[i] >= 1 && w[i] <= n) || w[i] !== Math.floor(w[i]) || byl[w[i]]) return 'zły numer pająka na trasie';
                byl[w[i]] = 1;
                if (i > 1 && nwd(t[w[i]], t[w[i - 1]]) === 1) return 'pająki ' + w[i - 1] + ' i ' + w[i] + ' się nie przyjaźnią';
            }
            return true;
        }
    });
})();
