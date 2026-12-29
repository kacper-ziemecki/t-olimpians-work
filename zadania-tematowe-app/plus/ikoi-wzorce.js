TolPlus.zadanie('ikoi-wzorce', {
    gen: {
        // wzorce z losowych słów: początek i koniec tego samego słowa, czasem zachodzące na siebie
        los: function (r, n, q, max, alfabet) {
            var w = [], z = [], i;
            for (i = 0; i < n; i++) w.push(r.slowo(r.int(1, max), alfabet));
            for (i = 0; i < q; i++) {
                var s = r.z(w), a = r.int(0, Math.min(s.length, r.int(0, 3) ? 3 : s.length)), b = r.int(0, Math.min(s.length, r.int(0, 3) ? 3 : s.length));
                z.push(s.slice(0, a) + '*' + s.slice(s.length - b));
            }
            return n + ' ' + q + '\n' + w.join('\n') + '\n' + z.join('\n');
        },
        // słowa a^i (i = 1..n) i wzorce a^x*a^y
        litery: function (r, n, q) {
            var w = [], z = [], i;
            for (i = 1; i <= n; i++) w.push('a'.repeat(i));
            for (i = 0; i < q; i++) z.push('a'.repeat(r.int(0, n / 2)) + '*' + 'a'.repeat(r.int(0, n / 2)));
            return n + ' ' + q + '\n' + r.tasuj(w).join('\n') + '\n' + z.join('\n');
        },
        // kilka bardzo długich słów okresowych i wzorców, których początek i koniec mocno na siebie zachodzą
        dlugie: function (r, ile, d, okres) {
            var s = okres.repeat(Math.ceil(2 * d / okres.length)), w = [], z = [];
            for (var i = 0; i < ile; i++) {
                w.push(s.slice(0, d - i));
                z.push(s.slice(0, d - okres.length * i) + '*' + s.slice(okres.length, d - r.int(0, 3)));
                z.push(s.slice(0, r.int(1, d / 2)) + '*' + s.slice(d - r.int(1, d / 2), d));
            }
            return w.length + ' ' + z.length + '\n' + w.join('\n') + '\n' + z.join('\n');
        }
    }
});
