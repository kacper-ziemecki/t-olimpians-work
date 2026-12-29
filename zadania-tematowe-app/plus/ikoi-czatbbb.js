(function () {
    // pytamy o ile liter: od zadanej pozycji albo (gdy od = 0) tuż przed 10^18
    function gdzie(r, n, ile, od) {
        var a = od ? BigInt(od) + BigInt(r.int(0, 1000)) : 999999999999999999n - BigInt(ile) - BigInt(r.int(0, 1000000000));
        if (a <= BigInt(n)) a = BigInt(n + 1);
        return a + ' ' + (a + BigInt(ile - 1));
    }
    TolPlus.zadanie('ikoi-czatbbb', {
        gen: {
            los: function (r, n, k, alf, ile, od) { return n + ' ' + k + ' ' + gdzie(r, n, ile, od) + '\n' + r.slowo(n, alf); },
            okres: function (r, n, k, d, ile) { return n + ' ' + k + ' ' + gdzie(r, n, ile, 0) + '\n' + r.slowo(d, 'abcdz').repeat(Math.ceil(n / d)).slice(0, n); },
            litera: function (r, n, k, ile) { return n + ' ' + k + ' ' + gdzie(r, n, ile, 0) + '\n' + 'z'.repeat(n); },
            // same z, na końcu inna litera; odczyt zaczyna się zaraz za słowem
            koncowka: function (r, n, k, ile) { return n + ' ' + k + ' ' + gdzie(r, n, ile, n + 1) + '\n' + 'z'.repeat(n - 1) + 'y'; }
        }
    });
})();
