TolPlus.zadanie('ikoi-spojna-suma', {
    gen: {
        // q operacji, w tym pyt pytań rozłożonych równomiernie; dl — największa długość ustawianego przedziału
        los: function (r, n, q, pyt, zakres, dl) {
            var t = [n + ' ' + q, r.liczby(n, -zakres, zakres).join(' ')], co = Math.floor(q / pyt), i, a, b;
            for (i = 1; i <= q; i++) {
                if (i % co === 0) { a = r.int(1, n); b = r.int(1, n); t.push('2 ' + Math.min(a, b) + ' ' + Math.max(a, b)); }
                else { a = r.int(1, n); b = Math.min(n, a + r.int(0, dl - 1)); t.push('1 ' + a + ' ' + b + ' ' + r.int(-zakres, zakres)); }
            }
            return t.join('\n');
        },
        // prawie same duże dodatnie liczby i pytania o całość
        dodatnie: function (r, n, q, pyt) {
            var t = [n + ' ' + q, r.liczby(n, 999999000, 1000000000).join(' ')], co = Math.floor(q / pyt);
            for (var i = 1; i <= q; i++) {
                if (i % co === 0) t.push('2 ' + r.int(1, Math.min(n, 9)) + ' ' + n);
                else { var a = r.int(1, n); t.push('1 ' + a + ' ' + a + ' ' + (r.int(0, 9) ? 1 : -1) * r.int(999999000, 1000000000)); }
            }
            return t.join('\n');
        }
    }
});
