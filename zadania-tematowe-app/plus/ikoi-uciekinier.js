(function () {
    // zmiana() → [a, b, v]; szukamy koloru losowej osoby, więc szukana osoba zawsze istnieje
    function test(r, n, q, p, kolory, zmiana) {
        var t = [n + ' ' + q, kolory.join(' ')], roz = new Float64Array(n + 2), i, j;
        for (i = 1; i <= n; i++) roz[i] = kolory[i - 1] - (i > 1 ? kolory[i - 2] : 0);
        for (i = 0; i < q; i++) {
            if (Math.floor((i + 1) * p / q) > Math.floor(i * p / q)) {
                var a = r.int(1, r.int(0, 1) ? n : Math.ceil(n / 10)), kto = r.int(a, n), kolor = 0, o = 0, k = 1;
                for (j = 1; j <= kto; j++) kolor += roz[j];
                for (j = kto; j > a; j--) { o += roz[j]; if (o === 0) k++; }       // o: kolor[kto] - kolor[j - 1]
                t.push('1 ' + a + ' ' + kolor + ' ' + k);
            } else {
                var z = zmiana();
                roz[z[0]] += z[2]; roz[z[1] + 1] -= z[2];
                t.push('0 ' + z.join(' '));
            }
        }
        return t.join('\n');
    }
    TolPlus.zadanie('ikoi-uciekinier', {
        gen: {
            // kolory 1..c, zmiany o 0..v
            los: function (r, n, q, p, c, v) { return test(r, n, q, p, r.liczby(n, 1, Math.min(n, c)), function () { var a = r.int(1, n), b = r.int(1, n); return [Math.min(a, b), Math.max(a, b), r.int(0, v)]; }); },
            // prawie cały szereg rośnie o prawie 100 000
            duze: function (r, n, q, p) { return test(r, n, q, p, r.liczby(n, 1, 3), function () { return [r.int(1, 20), n - r.int(0, 20), r.int(99999, 100000)]; }); }
        }
    });
})();
