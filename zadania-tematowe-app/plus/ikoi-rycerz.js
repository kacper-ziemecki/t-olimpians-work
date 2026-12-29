TolPlus.zadanie('ikoi-rycerz', {
    gen: {
        drzewo: function (r, n, typ, maks) {
            return n + ' ' + r.int(1, n) + '\n' + r.liczby(n, 1, maks).join(' ') + '\n' + TolPlus.drzewo(r, n, typ).map(function (e) { return e[0] + ' ' + e[1]; }).join('\n');
        },
        // długie ścieżki od stolicy, na których populacja rośnie: grupy sklejają się przez cały czas
        rosnace: function (r, n) {
            var p = [1], e = [], i;
            for (i = 2; i <= n; i++) { p.push(Math.min(1000000, 5 * (Math.floor(i / 7)) + r.int(1, 30))); e.push((i <= 8 ? 1 : i - 7) + ' ' + i); }
            return n + ' 1\n' + p.join(' ') + '\n' + r.tasuj(e).join('\n');
        }
    }
});
