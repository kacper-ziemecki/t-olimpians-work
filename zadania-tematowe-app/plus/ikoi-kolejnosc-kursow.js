TolPlus.zadanie('ikoi-kolejnosc-kursow', {
    gen: {
        // ukryta dobra kolejność; blisko > 0: wymagania łączą kursy leżące w niej blisko siebie
        los: function (r, n, m, blisko) {
            var p = r.perm(n), t = [n + ' ' + m];
            for (var i = 0; i < m; i++) {
                var a = r.int(0, n - 2), b = r.int(a + 1, blisko ? Math.min(n - 1, a + blisko) : n - 1);
                t.push(p[a] + ' ' + p[b]);
            }
            return t.join('\n');
        },
        // większy numer przed mniejszym, w łańcuchach po dl kursów
        malejace: function (r, n, dl) {
            var t = [];
            for (var i = n; i > 1; i--) if ((n - i + 1) % dl) t.push(i + ' ' + (i - 1));
            return n + ' ' + t.length + '\n' + r.tasuj(t).join('\n');
        }
    }
});
