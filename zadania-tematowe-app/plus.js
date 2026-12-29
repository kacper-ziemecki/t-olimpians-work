/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — dodatki sprawdzarki dla zadań z pełnymi limitami (kursy, np. ikoi-*).

   Zwykłe zadanie ma w testy/<id>.json pary { input, output } i wynik porównywany znak po znaku.
   Zadanie, którego pierwszy test ma pole "plus": true, ma jeszcze plik plus/<id>.js, a w nim (co jest potrzebne):
     gen         generatory dużych testów. Test { g: [nazwa, ziarno, ...parametry], output } nie trzyma wejścia
                 w repozytorium (bywa, że to kilka MB) — przeglądarka tworzy je tuż przed uruchomieniem;
     check       sprawdza wynik, gdy poprawnych odpowiedzi jest wiele: check(wejście, wzór, wynik, ucięte) → true albo powód;
     biblioteka  nazwa nagłówka zadania interaktywnego (biblioteki/<nazwa>), wklejanego w miejsce #include "<nazwa>".
   Test z "cut": true ma wynik dłuższy niż 32 KB, a tyle oddaje Compiler Explorer — porównujemy sam początek.

   Ten sam plik działa w przeglądarce (window.TolPlus) i w Node (kursy/narzedzia.js).
   ══════════════════════════════════════════════════════════════════ */
(function (root) {
    'use strict';

    // Generator liczb losowych: to samo ziarno daje ten sam test wszędzie (tylko działania na int32).
    function rng(ziarno) {
        var a = ziarno >>> 0;
        function next() {
            a = (a + 0x6D2B79F5) | 0;
            var t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return (t ^ (t >>> 14)) >>> 0;
        }
        var r = {
            u32: next,
            los: function () { return next() / 4294967296; },
            // liczba całkowita z [a, b]; zakres do 2^53
            int: function (lo, hi) {
                var z = hi - lo + 1;
                if (z <= 4294967296) return lo + Math.floor(next() / 4294967296 * z);
                return lo + Math.floor((next() * 2097152 + (next() >>> 11)) / 9007199254740992 * z);
            },
            // BigInt z [a, b]
            big: function (lo, hi) {
                lo = BigInt(lo); hi = BigInt(hi);
                var x = (BigInt(next()) << 64n) | (BigInt(next()) << 32n) | BigInt(next());
                return lo + x % (hi - lo + 1n);
            },
            z: function (t) { return t[r.int(0, t.length - 1)]; },
            tasuj: function (t) {
                for (var i = t.length - 1; i > 0; i--) { var j = r.int(0, i), x = t[i]; t[i] = t[j]; t[j] = x; }
                return t;
            },
            // permutacja 1..n (tablica od indeksu 0)
            perm: function (n) { var t = []; for (var i = 1; i <= n; i++) t.push(i); return r.tasuj(t); },
            slowo: function (n, alfabet) {
                alfabet = alfabet || 'abcdefghijklmnopqrstuvwxyz';
                var t = new Array(n);
                for (var i = 0; i < n; i++) t[i] = alfabet[r.int(0, alfabet.length - 1)];
                return t.join('');
            },
            liczby: function (n, lo, hi) { var t = new Array(n); for (var i = 0; i < n; i++) t[i] = r.int(lo, hi); return t; }
        };
        return r;
    }

    // Krawędzie [a, b] drzewa o wierzchołkach 1..n. typ: los | sciezka | gwiazda | binarne | glebokie | miotla | gasienica.
    // tasuj === false zostawia numery po kolei (rodzic ma zawsze mniejszy numer).
    function drzewo(r, n, typ, tasuj) {
        var e = [], i, p;
        for (i = 2; i <= n; i++) {
            if (typ === 'sciezka') p = i - 1;
            else if (typ === 'gwiazda') p = 1;
            else if (typ === 'binarne') p = i >> 1;
            else if (typ === 'glebokie') p = r.int(Math.max(1, i - 5), i - 1);
            else if (typ === 'miotla') p = i <= n / 2 ? i - 1 : Math.floor(n / 2);
            else if (typ === 'gasienica') p = i % 2 ? Math.max(1, i - 2) : i - 1;
            else p = r.int(1, i - 1);
            e.push([p, i]);
        }
        if (tasuj === false) return e;
        var num = r.perm(n);
        e = e.map(function (k) { return r.int(0, 1) ? [num[k[0] - 1], num[k[1] - 1]] : [num[k[1] - 1], num[k[0] - 1]]; });
        return r.tasuj(e);
    }

    var zadania = {};
    var baza = '/zadania-tematowe-app/';
    var wczytywane = {};

    function norma(s) {
        return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n')
            .map(function (l) { return l.replace(/[ \t]+$/, ''); }).join('\n').trim();
    }

    var ostatnie = { g: null, we: '' };      // ten sam test czytamy kilka razy pod rząd (wysłanie, check, podgląd)
    function wejscie(id, test) {
        if (!test.g) return test.input || '';
        if (ostatnie.g !== test.g) {
            ostatnie = { g: test.g, we: String(zadania[id].gen[test.g[0]].apply(null, [rng(test.g[1])].concat(test.g.slice(2)))).trim() };
        }
        return ostatnie.we;
    }

    function wczytaj(id) {
        if (!wczytywane[id]) {
            wczytywane[id] = new Promise(function (ok, zle) {
                var s = document.createElement('script');
                s.src = baza + 'plus/' + encodeURIComponent(id) + '.js';
                s.onload = function () { zadania[id] ? ok(zadania[id]) : zle(new Error('plus/' + id + '.js')); };
                s.onerror = function () { wczytywane[id] = null; zle(new Error('plus/' + id + '.js')); };
                document.head.appendChild(s);
            }).then(function (z) {
                if (!z.biblioteka || z._kod) return z;
                return fetch(baza + 'biblioteki/' + z.biblioteka, { cache: 'no-cache' }).then(function (res) {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.text();
                }).then(function (kod) { z._kod = kod; return z; });
            });
            wczytywane[id].catch(function () { wczytywane[id] = null; });
        }
        return wczytywane[id];
    }

    var TolPlus = {
        rng: rng, drzewo: drzewo, norma: norma, wejscie: wejscie, zadania: zadania,
        zadanie: function (id, z) { zadania[id] = z; },

        /** Testy z testy/<id>.json gotowe do użycia (Promise); zwykłych zadań nie zmienia. */
        testy: function (id, testy) {
            if (!testy.length || !testy[0].plus) return Promise.resolve(testy);
            return wczytaj(id).then(function () {
                testy.forEach(function (t) {
                    t.plus = id;
                    // wejście powstaje dopiero przy odczycie i nie zostaje w pamięci
                    if (t.g) Object.defineProperty(t, 'input', { get: function () { return wejscie(id, t); }, configurable: true, enumerable: false });
                });
                return testy;
            });
        },

        /** Kod do wysłania: w zadaniu interaktywnym #include "biblioteka.h" zamienia się w treść biblioteki. */
        kod: function (id, kod) {
            var z = zadania[id];
            if (!z || !z._kod) return kod;
            var re = new RegExp('^[ \\t]*#[ \\t]*include[ \\t]*["<]' + z.biblioteka.replace('.', '\\.') + '[">].*$', 'm');
            return kod.replace(re, function () { return z._kod; });
        },

        /** Czy serwis uciął wyjście (po 32 KB)? Ubity wtedy program ma niezerowy kod wyjścia, choć nie zrobił nic złego. */
        uciete: function (wynik) { return /\n?\[Truncated\]\s*$/.test(String(wynik || '')); },

        /** Czy wynik programu jest dobry? Zastępuje proste porównanie wyjść. */
        dobrze: function (test, wynik) {
            var z = test.plus && zadania[test.plus];
            var wy = norma(wynik), wz = norma(test.output);
            if (!z) return wy === wz;
            var uciete = /\n?\[Truncated\]$/.test(wy);
            if (uciete) wy = wy.replace(/\n?\[Truncated\]$/, '');
            if (z.check) {
                try { return z.check(wejscie(test.plus, test), wz, wy, uciete || !!test.cut) === true; } catch (e) { return false; }
            }
            if (test.cut) return wy.slice(0, wz.length) === wz;
            return !uciete && wy === wz;
        }
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = TolPlus;
    root.TolPlus = TolPlus;
})(typeof window !== 'undefined' ? window : globalThis);
