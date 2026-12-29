TolPlus.zadanie('ikoi-pole-minowe-2', {
    check: function (we, wzor, wy) {
        var t = wy.split(/\s+/), n = Number(t[0]);
        if (!(n >= 1 && n <= 100 && n === Math.floor(n))) return 'n spoza zakresu 1..100';
        if (t.length !== n + 1) return 'zła liczba wierszy planszy';
        var d = [];
        for (var j = 0; j < n; j++) d.push(0n);
        for (var i = 0; i < n; i++) {
            if (t[i + 1].length !== n || /[^.#]/.test(t[i + 1])) return 'zły wiersz planszy';
            for (j = 0; j < n; j++) d[j] = t[i + 1][j] === '#' ? 0n : i + j === 0 ? 1n : d[j] + (j ? d[j - 1] : 0n);
        }
        return d[n - 1] === BigInt(we.trim()) ? true : 'zła liczba dróg';
    }
});
