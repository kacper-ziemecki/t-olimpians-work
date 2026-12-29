(function () {
    // największa wartość na odcinku [l, r] (od 0): tablica rzadka
    function maksima(t) {
        var P = [Int32Array.from(t)], n = t.length;
        for (var k = 1; (1 << k) <= n; k++) {
            var a = P[k - 1], b = new Int32Array(n - (1 << k) + 1), h = 1 << (k - 1);
            for (var i = 0; i < b.length; i++) b[i] = Math.max(a[i], a[i + h]);
            P.push(b);
        }
        return function (l, r) { if (l > r) return 0; var k = 31 - Math.clz32(r - l + 1); return Math.max(P[k][l], P[k][r - (1 << k) + 1]); };
    }
    TolPlus.zadanie('ikoi-pustynia', {
        gen: {
            // Pomiary zgodne z ukrytymi głębokościami (różne wielokrotności liczby mnoz). Połowa to długie odcinki z jednym punktem,
            // reszta to krótkie odcinki z najwyżej maxk punktami. zle = 1: jeden pomiar przeczy innemu.
            los: function (r, n, s, m, maxk, mnoz, zle) {
                var h = r.perm(n).map(function (x) { return x * mnoz; }), gdzie = {}, i, t = [], pom = [], suma = 0;
                h.forEach(function (x, j) { gdzie[x] = j; });
                var mx = maksima(h), stud = r.perm(n).slice(0, s).sort(function (a, b) { return a - b; });
                stud.forEach(function (p) { t.push(p + ' ' + h[p - 1]); });
                for (i = 0; i < m; i++) {
                    var l, p, x = [];
                    if (r.int(0, 1) || suma + (m - i) > 190000) {   // suma k najwyżej 200 000
                        l = r.int(0, n - 2); p = r.int(l + 1, n - 1);
                        x = [gdzie[mx(l, p)] + 1];
                    } else {
                        l = r.int(0, n - 2); p = Math.min(n - 1, l + r.int(1, 2 * maxk));
                        for (var j = l; j <= p; j++) x.push(j + 1);
                        x.sort(function (a, b) { return h[b - 1] - h[a - 1]; });
                        x = x.slice(0, r.int(1, Math.min(maxk, p - l))).sort(function (a, b) { return a - b; });
                    }
                    suma += x.length;
                    pom.push((l + 1) + ' ' + (p + 1) + ' ' + x.length + ' ' + x.join(' '));
                }
                if (zle) {
                    var a = r.int(1, n - 1), b = gdzie[mx(a - 1, n - 1)] + 1;
                    pom[0] = a + ' ' + n + ' 1 ' + b;
                    pom[1] = (b > a ? a + ' ' + b + ' 1 ' + a : b + ' ' + (b + 1) + ' 1 ' + (b + 1));
                }
                return n + ' ' + s + ' ' + m + '\n' + t.concat(r.tasuj(pom)).join('\n');
            },
            // punkt i jest głębiej niż i - 1, a na końcu jest studnia o głębokości d
            lancuch: function (r, n, d) {
                var t = [];
                for (var i = 2; i <= n; i++) t.push((i - 1) + ' ' + i + ' 1 ' + i);
                return n + ' 1 ' + (n - 1) + '\n' + n + ' ' + d + '\n' + r.tasuj(t).join('\n');
            },
            // jeden pomiar z co drugim punktem na całej trasie i pomiary: i głębiej niż wszystkie poprzednie parzyste… na początku trasy
            parzyste: function (r, n) {
                var x = [], t = [];
                for (var i = 2; i <= n; i += 2) x.push(i);
                t.push('1 ' + n + ' ' + x.length + ' ' + x.join(' '));
                for (i = 0; i < n / 2; i++) { var a = r.int(1, n - 1); t.push(a + ' ' + (a + 1) + ' 1 ' + (a % 2 ? a + 1 : a)); }
                return n + ' 2 ' + t.length + '\n1 5\n' + n + ' ' + (n % 2 ? 5 : 1000000000) + '\n' + r.tasuj(t).join('\n');
            }
        },
        check: function (we, wzor, wy, uciete) {
            var w = wy.split(/\s+/);
            if (w[0] !== wzor.split(/\s+/)[0]) return 'zła odpowiedź TAK/NIE';
            if (w[0] === 'NIE') return w.length === 1 ? true : 'coś więcej po słowie NIE';
            if (uciete && wy.length < 25000) return 'za krótki wynik';
            if (uciete) w.pop();                 // ostatnia liczba może być urwana
            var t = we.split(/\s+/).map(Number), n = t[0], s = t[1], m = t[2], c = 3, h = w.slice(1).map(Number), H = h.length, i;
            if (uciete ? H > n : H !== n) return 'zła liczba głębokości';
            for (i = 0; i < H; i++) if (!(h[i] >= 1 && h[i] <= 1000000000) || h[i] !== Math.floor(h[i])) return 'głębokość spoza zakresu';
            for (i = 0; i < s; i++, c += 2) if (t[c] <= H && h[t[c] - 1] !== t[c + 1]) return 'zła głębokość studni w punkcie ' + t[c];
            var mx = maksima(H ? h : [0]);
            for (i = 0; i < m; i++) {
                var l = t[c], r = t[c + 1], k = t[c + 2], plyt = 0, gleb = Infinity;
                c += 3;
                if (r > H) { c += k; continue; }
                for (var j = 0; j < k; j++) { var x = t[c++]; plyt = Math.max(plyt, mx(l - 1, x - 2)); gleb = Math.min(gleb, h[x - 1]); l = x + 1; }
                plyt = Math.max(plyt, mx(l - 1, r - 1));
                if (gleb <= plyt) return 'niezgodność z pomiarem ' + (i + 1);
            }
            return true;
        }
    });
})();
