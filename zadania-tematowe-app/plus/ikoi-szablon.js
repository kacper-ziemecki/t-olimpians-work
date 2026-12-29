TolPlus.zadanie('ikoi-szablon', {
    gen: {
        // napis malowany losowym szablonem długości d, który sam ma prefikso-sufiksy
        naklejki: function (r, n, d) {
            var y = r.slowo(Math.max(1, Math.ceil(d / 5)), 'ab'), x = (y + r.slowo(Math.max(1, d - 2 * y.length), 'ab') + y), z = [0, y.length], w = [], ile = 0;
            while (ile + x.length <= n) { var k = ile ? r.z(z) : 0; w.push(x.slice(k)); ile += x.length - k; }
            return w.join('');
        },
        litera: function (r, n) { return 'a'.repeat(n); },
        ogon: function (r, n) { return 'a'.repeat(n - 1) + 'b'; },
        fib: function (r, n) { var a = 'a', b = 'ab'; while (b.length < n) { var c = b + a; a = b; b = c; } return b.slice(0, n); },
        los: function (r, n, alf) { return r.slowo(n, alf); }
    }
});
