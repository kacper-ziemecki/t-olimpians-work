TolPlus.zadanie('ikoi-wyszukiwanie', {
    gen: {
        los: function (r, n, max, alfabet) { var t = []; for (var i = 0; i < n; i++) t.push(r.slowo(r.int(1, max), alfabet)); return n + '\n' + t.join('\n'); },
        // napisy o długościach 1..n, każdy powstaje z następnego przez obcięcie jednego końca
        obcinane: function (r, n, alfabet) {
            var s = r.slowo(n, alfabet), t = [];
            while (s) { t.push(s); s = r.int(0, 1) ? s.slice(1) : s.slice(0, -1); }
            return n + '\n' + r.tasuj(t).join('\n');
        },
        // jeden długi napis i jego losowe fragmenty
        fragmenty: function (r, dl, suma, max, alfabet) {
            var s = r.slowo(dl, alfabet), t = [s], razem = dl;
            while (true) {
                var d = r.int(1, max);
                if (razem + d > suma) break;
                var i = r.int(0, dl - d);
                t.push(s.slice(i, i + d)); razem += d;
            }
            return t.length + '\n' + r.tasuj(t).join('\n');
        },
        // same a: n napisów o długości d
        jednakowe: function (r, n, d) { return n + '\n' + new Array(n).fill('a'.repeat(d)).join('\n'); }
    }
});
