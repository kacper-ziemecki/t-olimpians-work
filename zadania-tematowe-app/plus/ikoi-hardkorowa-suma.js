TolPlus.zadanie('ikoi-hardkorowa-suma', {
    gen: {
        // m operacji, w tym pyt pytań rozłożonych równomiernie; wartości i zmiany z [-zakres, zakres]
        los: function (r, n, m, pyt, zakres, zmiany) {
            var t = [n + ' ' + m, r.liczby(n, -zakres, zakres).join(' ')], co = Math.floor(m / pyt);
            for (var i = 1; i <= m; i++) {
                var a = r.int(1, n), b = r.int(1, n), p = Math.min(a, b) + ' ' + Math.max(a, b);
                t.push(i % co === 0 ? '1 ' + p : '2 ' + p + ' ' + r.int(-zmiany, zmiany));
            }
            return t.join('\n');
        },
        // największe wartości i przedziały: sumy daleko poza zakresem int
        duze: function (r, n, m, pyt) {
            var t = [n + ' ' + m, new Array(n).fill(1000000).join(' ')], co = Math.floor(m / pyt);
            for (var i = 1; i <= m; i++) t.push(i % co === 0 ? '1 ' + r.int(1, 9) + ' ' + (n - r.int(0, 9)) : '2 ' + r.int(1, 9) + ' ' + (n - r.int(0, 9)) + ' 1000000');
            return t.join('\n');
        }
    }
});
