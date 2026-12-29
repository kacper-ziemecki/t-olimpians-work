TolPlus.zadanie('ikoi-chatgpt', {
    gen: {
        los: function (r, n, alf, k) { return r.slowo(n, alf) + '\n' + k; },
        litera: function (r, n, k) { return 'a'.repeat(n) + '\n' + k; },
        okres: function (r, n, d, k) { return r.slowo(d, 'ab').repeat(Math.ceil(n / d)).slice(0, n) + '\n' + k; },
        // słowo Thuego-Morse'a: psuje hasze liczone modulo 2^64
        morse: function (r, n, k) { var s = 'a', t = 'b'; while (s.length < n) { var x = s + t; t = t + s; s = x; } return s.slice(0, n) + '\n' + k; },
        fib: function (r, n, k) { var a = 'a', b = 'ab'; while (b.length < n) { var c = b + a; a = b; b = c; } return b.slice(0, n) + '\n' + k; }
    }
});
