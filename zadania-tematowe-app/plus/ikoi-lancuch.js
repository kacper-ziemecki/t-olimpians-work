TolPlus.zadanie('ikoi-lancuch', {
    biblioteka: 'lanlib.h',
    gen: {
        los: function (r, n, q) { var s; do s = r.slowo(n, '()'); while (s.indexOf('(') < 0 || s.indexOf(')') < 0); return n + ' ' + q + '\n' + s; },
        // najpierw a znaków „)”, potem same „(”
        odwrotnie: function (r, n, q, a) { return n + ' ' + q + '\n' + ')'.repeat(a) + '('.repeat(n - a); },
        // a znaków „(”, a potem same „)”
        prosto: function (r, n, q, a) { return n + ' ' + q + '\n' + '('.repeat(a) + ')'.repeat(n - a); }
    }
});
