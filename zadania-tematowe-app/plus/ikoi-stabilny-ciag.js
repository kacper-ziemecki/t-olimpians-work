(function () {
    function nwd(a, b) { while (b) { var c = a % b; a = b; b = c; } return a; }
    TolPlus.zadanie('ikoi-stabilny-ciag', {
        gen: {
            los: function (r, n, lo, hi) { return n + '\n' + r.liczby(n, lo, hi).join(' '); },
            // iloczyny losowych liczb pierwszych z podanego zakresu, najwyżej maks
            iloczyny: function (r, n, lo, hi, maks) {
                var p = [], t = [];
                for (var i = Math.max(2, lo); i <= hi; i++) { for (var d = 2, ok = true; d * d <= i && ok; d++) if (i % d === 0) ok = false; if (ok) p.push(i); }
                for (i = 0; i < n; i++) { var x = r.z(p), ile = r.int(1, 7); while (ile--) { var y = r.z(p); if (x * y <= maks) x *= y; } t.push(x); }
                return n + '\n' + t.join(' ');
            }
        },
        check: function (we, wzor, wy, uciete) {
            var R = parseInt(wzor, 10), w = wy.split(/\s+/).map(Number), a = we.split(/\s+/).map(Number), n = a[0];
            if (w[0] !== R) return 'zła liczba elementów';
            if (uciete && wy.length < 25000) return 'za krótki wynik';
            if (uciete) w.pop();                 // ostatnia liczba może być urwana
            if (!uciete && w.length !== R + 1) return 'zła liczba numerów';
            for (var i = 1; i < w.length; i++) {
                if (!(w[i] >= 1 && w[i] <= n) || w[i] !== Math.floor(w[i])) return 'nie ma takiego elementu';
                if (i > 1 && w[i] <= w[i - 1]) return 'numery nie rosną';
                if (i > 1 && nwd(a[w[i]], a[w[i - 1]]) === 1) return 'elementy ' + w[i - 1] + ' i ' + w[i] + ' mają NWD równy 1';
            }
            return true;
        }
    });
})();
