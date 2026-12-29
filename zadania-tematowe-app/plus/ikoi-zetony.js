TolPlus.zadanie('ikoi-zetony', {
    gen: {
        los: function (r, n, max) { return n + '\n' + r.liczby(n, 0, max).join(' '); },
        // duże stosy na zmianę z małymi: branie większego z końców przegrywa
        naprzemian: function (r, n) { var t = []; for (var i = 0; i < n; i++) t.push(i % 2 ? r.int(90000, 100000) : r.int(0, 100) + (i % 50 === 0 ? 100 : 0)); return n + '\n' + t.join(' '); },
        rosnace: function (r, n) { var t = r.liczby(n, 0, 100000).sort(function (a, b) { return a - b; }); return n + '\n' + t.join(' '); }
    }
});
