TolPlus.zadanie('ikoi-przegladarka', {
    gen: {
        los: function (r, n, max, alfabet) {
            var byly = new Set();
            while (byly.size < n) byly.add(r.slowo(r.int(1, max), alfabet));
            return n + '\n' + Array.from(byly).join('\n');
        },
        // wszystkie słowa z liter a, b o długości do g
        wszystkie: function (r, g) {
            var t = [], poz = [''];
            for (var i = 0; i < g; i++) { var nowe = []; poz.forEach(function (s) { nowe.push(s + 'a', s + 'b'); }); t = t.concat(nowe); poz = nowe; }
            return t.length + '\n' + r.tasuj(t).join('\n');
        },
        // długi wspólny początek i krótkie różne końce
        wspolny: function (r, n, dl) {
            var p = r.slowo(dl, 'ab'), t = [];
            for (var i = 0; i < n; i++) t.push(p + String.fromCharCode(97 + i) + r.slowo(r.int(0, 30)));
            return n + '\n' + r.tasuj(t).join('\n');
        },
        // nowe słowo to początek wcześniejszego i losowy koniec
        drzewko: function (r, suma, koniec, alfabet) {
            var t = [], byly = new Set(), razem = 0;
            while (true) {
                var s = '';
                if (t.length) { s = r.z(t); s = s.slice(0, r.int(Math.max(0, s.length - koniec), s.length)); }
                s += r.slowo(r.int(1, koniec), alfabet);
                if (byly.has(s)) continue;
                if (razem + s.length > suma) break;
                razem += s.length; byly.add(s); t.push(s);
            }
            return t.length + '\n' + r.tasuj(t).join('\n');
        },
        // a^krok, a^(2*krok), ...
        zagniezdzone: function (r, n, krok) { var t = []; for (var i = 1; i <= n; i++) t.push('a'.repeat(i * krok)); return n + '\n' + r.tasuj(t).join('\n'); }
    },
    check: function (we, wzor, wy, uciete) {
        var w = wy.split(/\s+/), k = parseInt(wzor, 10);
        if (Number(w[0]) !== k) return 'zła najmniejsza liczba naciśnięć';
        if (uciete) return true;
        if (w.length !== 2 || w[1].length !== k) return 'drugi wiersz nie ma dokładnie k klawiszy';
        // trie ze stron: pierwsze dziecko i następne rodzeństwo
        var slowa = we.split(/\s+/).slice(1), max = 2, i, j, v, u;
        slowa.forEach(function (s) { max += s.length; });
        var dziecko = new Int32Array(max), brat = new Int32Array(max), lit = new Uint8Array(max), rodzic = new Int32Array(max), strona = new Int32Array(max), ost = new Int32Array(max), ile = 2;
        function idz(x, c, tworz) {
            var y = dziecko[x];
            while (y && lit[y] !== c) y = brat[y];
            if (!y && tworz) { y = ile++; lit[y] = c; rodzic[y] = x; brat[y] = dziecko[x]; dziecko[x] = y; }
            return y;
        }
        for (i = 0; i < slowa.length; i++) {
            for (v = 1, j = 0; j < slowa[i].length; j++) v = idz(v, slowa[i].charCodeAt(j), true);
            strona[v] = 1;
        }
        // poza: ile liter wychodzi już poza trie
        var poza = 0, odwiedzone = 0;
        for (v = 1, i = 0; i < k; i++) {
            var z = w[1][i];
            if (z === 'B') { if (poza) poza--; else if (v !== 1) v = rodzic[v]; }
            else if (z === 'T') { if (!poza && ost[v]) v = ost[v]; }
            else if (z === 'E') {
                if (poza || strona[v] !== 1) return 'wejście na stronę spoza listy albo odwiedzoną drugi raz';
                strona[v] = 2; odwiedzone++;
                for (u = v; u; u = rodzic[u]) ost[u] = v;
                v = 1;
            } else if (z >= 'a' && z <= 'z') {
                if (poza) poza++;
                else if ((u = idz(v, z.charCodeAt(0), false))) v = u;
                else poza = 1;
            } else return 'nie ma takiego klawisza';
        }
        return odwiedzone === slowa.length ? true : 'nie wszystkie strony zostały odwiedzone';
    }
});
