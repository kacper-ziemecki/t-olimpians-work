(function () {
    function pierwsza(x) { if (x % 2 === 0) return x === 2; for (var d = 3; d * d <= x; d += 2) if (x % d === 0) return false; return x > 1; }
    // różne liczby pierwsze z [lo, hi]
    function pula(r, ile, lo, hi) { var t = []; while (t.length < ile) { var x = r.int(lo, hi); if (pierwsza(x) && t.indexOf(x) < 0) t.push(x); } return t; }
    TolPlus.zadanie('ikoi-dzielnik', {
        gen: {
            los: function (r, n, hi) { var t = []; for (var i = 0; i < n; i++) t.push(r.big(2, hi)); return n + '\n' + t.join(' '); },
            // iloczyny par z puli dużych liczb pierwszych; co dziesiąta liczba to kwadrat, a co dziesiąta sama liczba pierwsza
            pary: function (r, n, ile, lo, hi) {
                var p = pula(r, ile, lo, hi), t = [];
                for (var i = 0; i < n; i++) {
                    var a = BigInt(r.z(p)), b = BigInt(r.z(p)), c = r.int(0, 9);
                    t.push(c === 0 ? a * a : c === 1 ? a : a * b);
                }
                return n + '\n' + t.join(' ');
            },
            // te same iloczyny p * q powtórzone po ile razy: każda duża liczba pierwsza ma ten sam wykładnik
            kopie: function (r, n, ile) {
                var p = pula(r, 2 * Math.floor(n / ile), 100000000, 999999999), t = [];
                for (var i = 0; i + 1 < p.length; i += 2) for (var j = 0; j < ile; j++) t.push(BigInt(p[i]) * BigInt(p[i + 1]));
                while (t.length < n) t.push(6n);
                return n + '\n' + r.tasuj(t).join(' ');
            },
            // kolejne różne liczby pierwsze upakowane w n liczb: wszystkie wykładniki równe 1
            rozne: function (r, n) {
                var t = [], x = 2, a = 1n;
                while (t.length < n) {
                    if (pierwsza(x)) { if (a * BigInt(x) > 1000000000000000000n) { t.push(a); a = 1n; } a *= BigInt(x); }
                    x++;
                }
                return n + '\n' + r.tasuj(t).join(' ');
            }
        }
    });
})();
