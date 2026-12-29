TolPlus.zadanie('ikoi-igruszka', {
    gen: {
        los: function (r, n, s, k, maks) { return s + ' ' + k + ' ' + n + '\n' + r.liczby(n, 0, maks).join('\n'); },
        // wszyscy zapłacą tyle samo: największy możliwy wynik
        rowne: function (r, n, s, k) { var t = new Array(n); for (var i = 0; i < n; i++) t[i] = 1000000; return s + ' ' + k + ' ' + n + '\n' + t.join('\n'); }
    }
});
