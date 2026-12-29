TolPlus.zadanie('ikoi-mikolandia', {
    gen: {
        // kawałki dokładane symetrycznie z obu stron, o bardzo różnych długościach
        mix: function (r, t, n) {
            var w = [t];
            for (var i = 0; i < t; i++) {
                var alf = r.z(['ab', 'abc', 'abcdefghijklmnopqrstuvwxyz']), lewe = [], s = 0, maks = r.z([3, 20, n / 4 | 0]);
                while (s < n) { var x = r.slowo(Math.min(r.int(1, Math.max(1, maks)), Math.max(1, (n - s) >> 1)), alf); lewe.push(x); s += 2 * x.length; }
                if (s > n) { s -= 2 * lewe.pop().length; }
                w.push((lewe.join('') + r.slowo(Math.max(1, n - s), alf) + lewe.reverse().join('')).slice(0, n));
            }
            return w.join('\n');
        },
        litera: function (r, n) { return '1\n' + 'a'.repeat(n); },
        // początek i koniec różnią się dopiero ostatnim znakiem
        ogon: function (r, n) { return '1\n' + 'a'.repeat(n - 1) + 'c'; },
        // takie same długie bloki, w środku jeden inny
        bloki: function (r, n, d) {
            var x = 'a'.repeat(d - 1) + 'b', w = [], ile = Math.floor(n / d);
            for (var i = 0; i < ile; i++) w.push(i === ile >> 1 ? 'a'.repeat(d - 2) + 'cb' : x);
            return '1\n' + w.join('');
        },
        fib: function (r, t) {
            var w = [t], a = 'a', b = 'ab';
            while (b.length < 60000) { var c = b + a; a = b; b = c; }
            for (var i = 0; i < t; i++) w.push(b.slice(0, 60000 + i));
            return w.join('\n');
        }
    }
});
