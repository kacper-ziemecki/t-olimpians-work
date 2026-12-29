TolPlus.zadanie('ikoi-tetris', {
    gen: {
        // klocki o szerokości od lmin do lmax
        los: function (r, d, n, lmin, lmax) {
            var t = [d + ' ' + n];
            for (var i = 0; i < n; i++) { var l = r.int(lmin, lmax); t.push(l + ' ' + r.int(0, d - l)); }
            return t.join('\n');
        },
        // schody: każdy klocek zachodzi na poprzedni o jedno pole, co jakiś czas spada coś bardzo szerokiego
        schody: function (r, d, n, l) {
            var t = [d + ' ' + n], x = 0;
            for (var i = 0; i < n; i++) {
                if (i % 100 === 99) { t.push((d - 1) + ' ' + r.int(0, 1)); continue; }
                if (x + l > d) x = r.int(0, l - 1);
                t.push(l + ' ' + x);
                x += l - 1;
            }
            return t.join('\n');
        }
    }
});
