TolPlus.zadanie('ikoi-wieze', {
    gen: {
        // q operacji, w tym pyt pytań rozłożonych równomiernie
        los: function (r, n, q, pyt, hmax) {
            var t = [n + ' ' + q, r.liczby(n, 1, hmax).join(' ')], co = Math.floor(q / pyt), i;
            for (i = 1; i <= q; i++) {
                if (i % co === 0) { var a = r.int(1, n), b = r.int(1, n); t.push('2 ' + Math.min(a, b) + ' ' + Math.max(a, b)); }
                else t.push('1 ' + r.int(1, n) + ' ' + r.int(1, hmax));
            }
            return t.join('\n');
        },
        // wysokości rosną, więc schodki powstają tylko tam, gdzie obniżono wieżę: wyniki małe, przedziały długie
        rosnace: function (r, n, q, pyt) {
            var h = [], t, co = Math.floor(q / pyt), i, dolki = [];
            for (i = 1; i <= n; i++) h.push(i * 1000);
            t = [n + ' ' + q, h.join(' ')];
            for (i = 1; i <= q; i++) {
                if (i % co === 0) t.push('2 ' + r.int(1, n >> 4) + ' ' + (n - r.int(0, n >> 4)));
                else if (dolki.length > 6) { var x = dolki.shift(); t.push('1 ' + x + ' ' + x * 1000); }
                else { var y = r.int(2, n - 1); dolki.push(y); t.push('1 ' + y + ' ' + r.int(1, 1000)); }
            }
            return t.join('\n');
        }
    }
});
