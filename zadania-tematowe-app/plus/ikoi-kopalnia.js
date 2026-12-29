TolPlus.zadanie('ikoi-kopalnia', {
    gen: {
        los: function (r, s, w, n, m) { var t = [s + ' ' + w, n]; for (var i = 0; i < n; i++) t.push(r.int(-m, m) + ' ' + r.int(-m, m)); return t.join('\n'); },
        skupiska: function (r, s, w, n) {
            var t = [s + ' ' + w, n], sr = [], i;
            for (i = 0; i < 12; i++) sr.push([r.int(-28000, 28000), r.int(-28000, 28000)]);
            for (i = 0; i < n; i++) { var c = r.z(sr); t.push((c[0] + r.int(-1000, 1000)) + ' ' + (c[1] + r.int(-1000, 1000))); }
            return t.join('\n');
        },
        // tylko dwa różne x, wszystkie samorodki w jednym pasie
        kolumna: function (r, s, w, n) { var t = [s + ' ' + w, n]; for (var i = 0; i < n; i++) t.push(r.int(29999, 30000) + ' ' + r.int(-30000, 30000)); return t.join('\n'); }
    }
});
