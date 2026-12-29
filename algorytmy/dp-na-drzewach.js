/* Lekcja „DP na drzewach”: rysowanie drzew (używa go też generator strony), ramki „krok po kroku” i odhaczanie zadań. */
var Drzewo = (function () {
    'use strict';
    var KOL = 88, RZAD = 76, PROMIEN = 17;
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    // kr: [[ojciec, dziecko, waga?], …] — ojciec zawsze pojawia się przed dziećmi; o: { pod: {v: napis | [napis, napis]}, kl: {v: klasa}, klk: {'o-d': klasa}, et: {v: napis w kółku}, opis }
    function rysuj(kr, o) {
        o = o || {};
        var dz = {}, korzen = o.korzen || (kr.length ? kr[0][0] : 1), poz = {}, lisci = 0, gl = 0;
        kr.forEach(function (k) { (dz[k[0]] = dz[k[0]] || []).push(k[1]); });
        (function ustaw(v, p) {
            var d = dz[v] || [];
            gl = Math.max(gl, p);
            if (!d.length) poz[v] = [lisci++, p];
            else { d.forEach(function (u) { ustaw(u, p + 1); }); poz[v] = [(poz[d[0]][0] + poz[d[d.length - 1]][0]) / 2, p]; }
        })(korzen, 0);
        var szer = lisci * KOL + 30, wys = gl * RZAD + 56;
        function X(v) { return Math.round((poz[v][0] + 0.5) * KOL * 10) / 10; }
        function Y(v) { return poz[v][1] * RZAD + 28; }
        var s = '<svg class="drz" viewBox="0 0 ' + szer + ' ' + wys + '" style="max-width:' + szer + 'px;min-width:' + Math.round(szer * 0.72) + 'px" role="img" aria-label="' + esc(o.opis || 'Drzewo') + '">';
        kr.forEach(function (k) {
            var a = k[0], b = k[1], kl = (o.klk || {})[a + '-' + b] || '';
            s += '<line class="drz-kr ' + kl + '" x1="' + X(a) + '" y1="' + Y(a) + '" x2="' + X(b) + '" y2="' + Y(b) + '"/>';
            if (k[2] !== undefined) s += '<text class="drz-waga ' + kl + '" x="' + ((X(a) + X(b)) / 2 + (X(b) < X(a) ? -9 : 9)) + '" y="' + ((Y(a) + Y(b)) / 2 + 4) + '" text-anchor="' + (X(b) < X(a) ? 'end' : 'start') + '">' + esc(k[2]) + '</text>';
        });
        // dodatkowe krawędzie spoza drzewa: łuk pod wierzchołkami
        (o.dod || []).forEach(function (k) {
            var xa = X(k[0]), ya = Y(k[0]), xb = X(k[1]), yb = Y(k[1]);
            s += '<path class="drz-kr zle" fill="none" d="M' + xa + ' ' + ya + ' Q' + (xa + xb) / 2 + ' ' + (Math.max(ya, yb) + 46) + ' ' + xb + ' ' + yb + '"/>';
        });
        Object.keys(poz).forEach(function (v) {
            var pod = (o.pod || {})[v], x = X(v), y = Y(v);
            s += '<g class="drz-w ' + ((o.kl || {})[v] || '') + '"><circle cx="' + x + '" cy="' + y + '" r="' + PROMIEN + '"/><text class="drz-nr" x="' + x + '" y="' + (y + 5) + '">' + esc(o.et && o.et[v] !== undefined ? o.et[v] : v) + '</text>';
            if (pod !== undefined && pod !== null) [].concat(pod).forEach(function (t, i, l) {
                if (t !== '') s += '<text class="drz-pod' + (i === l.length - 1 ? ' drz-wynik' : '') + '" x="' + (x + 21) + '" y="' + (y + (l.length > 1 ? (i ? 9 : -7) : -4)) + '">' + esc(t) + '</text>';
            });
            s += '</g>';
        });
        return s + '</svg>';
    }
    return { rysuj: rysuj };
})();
if (typeof module === 'object' && module.exports) module.exports = Drzewo;
else (function () {
    'use strict';
    var W = window.Ramki, los = W.los, naw = W.naw, zn = W.zn, INF = Infinity;

    /* ── Ramki „krok po kroku” ── data-kr="1-2 1-3 …", data-a="wartości", data-tryb */
    function plus(t) { return t.map(function (x, i) { return i ? (x < 0 ? ' − ' + -x : ' + ' + x) : zn(x); }).join(''); }
    function licz(kr) {
        var T = { kr: kr, dz: {}, oj: {}, kol: [1] };
        kr.forEach(function (k) { (T.dz[k[0]] = T.dz[k[0]] || []).push(k[1]); T.oj[k[1]] = k[0]; });
        T.n = kr.length + 1;
        T.dzieci = function (v) { return T.dz[v] || []; };
        T.post = [];
        (function f(v) { T.dzieci(v).forEach(f); T.post.push(v); })(1);
        T.pre = [];
        (function f(v) { T.pre.push(v); T.dzieci(v).forEach(f); })(1);
        T.roz = {};
        T.post.forEach(function (v) { T.roz[v] = T.dzieci(v).reduce(function (s, u) { return s + T.roz[u]; }, 1); });
        return T;
    }
    function lista(d) { return d.length === 1 ? 'dziecko ' + d[0] : 'dzieci ' + d.slice(0, -1).join(', ') + ' i ' + d[d.length - 1]; }
    function nies(x) { return x === INF ? '∞' : String(x); }
    // Tryb zwraca listę kroków: { v, pod: napis przy wierzchołku, t: opis, kr: podświetlona krawędź, inne: [wierzchołki] }
    var TRYBY = {
        rozmiar: { start: 'Zaczynamy od liści i idziemy w górę. Kliknij „Krok”.', kroki: function (T) {
            return T.post.map(function (v) {
                var d = T.dzieci(v);
                return { v: v, pod: T.roz[v], inne: d, t: d.length ? 'Wierzchołek ' + v + ' ma ' + lista(d) + '. Rozmiar: ' + plus([1].concat(d.map(function (u) { return T.roz[u]; }))) + ' = <b>' + T.roz[v] + '</b>.' : 'Wierzchołek ' + v + ' to liść. Jego poddrzewo to tylko on sam: rozmiar <b>1</b>.' };
            });
        }, koniec: function (T) { return ' Korzeń ma rozmiar ' + T.n + ', czyli tyle, ile jest wierzchołków.'; } },
        kawalek: { wart: [-6, 8], start: 'Szare liczby to wartości wierzchołków. Kliknij „Krok”.', kroki: function (T, a) {
            var dp = {}, b = -INF, kto = 0;
            return T.post.map(function (v) {
                var d = T.dzieci(v), bierze = d.filter(function (u) { return dp[u] > 0; }), odrz = d.filter(function (u) { return dp[u] <= 0; });
                dp[v] = bierze.reduce(function (s, u) { return s + dp[u]; }, a[v]);
                if (dp[v] > b) { b = dp[v]; kto = v; }
                return { v: v, pod: 'dp ' + zn(dp[v]), inne: bierze, t: (d.length ? 'Wierzchołek ' + v + ': ' + plus([a[v]].concat(bierze.map(function (u) { return dp[u]; }))) + ' = <b>' + zn(dp[v]) + '</b>.' + (odrz.length ? ' Pomijamy ' + lista(odrz) + ', bo dp nie jest dodatnie.' : '') : 'Liść ' + v + ': dp = jego wartość = <b>' + zn(dp[v]) + '</b>.') + ' Rekord: ' + zn(b) + ' (w ' + kto + ').' };
            });
        } },
        namioty: { start: 'Przy każdym wierzchołku pojawi się para: wynik bez namiotu w v | wynik z namiotem w v.', kroki: function (T) {
            var b = {}, z = {};
            return T.post.map(function (v) {
                var d = T.dzieci(v);
                b[v] = d.reduce(function (s, u) { return s + Math.max(b[u], z[u]); }, 0);
                z[v] = d.reduce(function (s, u) { return s + b[u]; }, 1);
                return { v: v, pod: b[v] + ' | ' + z[v], inne: d, t: d.length ? 'Wierzchołek ' + v + '. Bez namiotu: dzieci robią, co chcą: ' + plus(d.map(function (u) { return Math.max(b[u], z[u]); })) + ' = <b>' + b[v] + '</b>. Z namiotem: 1 i dzieci bez namiotów: ' + plus([1].concat(d.map(function (u) { return b[u]; }))) + ' = <b>' + z[v] + '</b>.' : 'Liść ' + v + ': bez namiotu <b>0</b>, z namiotem <b>1</b>.' };
            });
        }, koniec: function (T, a, K) { return ' Odpowiedź to większa z liczb przy korzeniu.'; } },
        srednica: { start: 'Przy wierzchołku zapisujemy, jak głęboko sięga jego najdłuższa gałąź w dół.', kroki: function (T) {
            var g = {}, b = 0;
            return T.post.map(function (v) {
                var d = T.dzieci(v), g2 = d.map(function (u) { return g[u] + 1; }).sort(function (x, y) { return y - x; });
                g[v] = g2[0] || 0;
                var przez = (g2[0] || 0) + (g2[1] || 0);
                b = Math.max(b, przez);
                return { v: v, pod: g[v], inne: d, t: d.length ? 'Wierzchołek ' + v + ': gałęzie w dół mają długości ' + g2.join(', ') + '. Najdłuższa: <b>' + g[v] + '</b>. Ścieżka ze szczytem w ' + v + ': ' + (g2.length > 1 ? g2[0] + ' + ' + g2[1] + ' = ' : '') + '<b>' + przez + '</b>. Rekord: ' + b + '.' : 'Liść ' + v + ': w dół nie ma nic, więc <b>0</b>.' };
            });
        }, koniec: function () { return ' Rekord to średnica.'; } },
        krawedz: { start: 'Będziemy oglądać krawędzie po kolei. Kliknij „Krok”.', kroki: function (T) {
            var s = 0;
            return T.post.filter(function (v) { return v !== 1; }).map(function (v) {
                var r = T.roz[v], w = r * (T.n - r), st = s;
                s += w;
                return { v: v, pod: r, kr: T.oj[v] + '-' + v, t: 'Krawędź ' + T.oj[v] + '–' + v + ': pod nią ' + r + ' wierzch., po drugiej stronie ' + (T.n - r) + '. Przechodzi nią ' + r + ' · ' + (T.n - r) + ' = <b>' + w + '</b> tras. Suma: ' + st + ' + ' + w + ' = <b>' + s + '</b>.' };
            });
        } },
        korzen: { start: '', kroki: function (T) {
            var gl = { 1: 0 }, S = {};
            T.pre.forEach(function (v) { if (v !== 1) gl[v] = gl[T.oj[v]] + 1; });
            return T.pre.map(function (v) {
                if (v === 1) { S[1] = T.pre.reduce(function (s, u) { return s + gl[u]; }, 0); return { v: 1, pod: S[1], t: 'Korzeń liczymy zwyczajnie: suma wszystkich głębokości to <b>' + S[1] + '</b>.' }; }
                var o = T.oj[v], r = T.roz[v];
                S[v] = S[o] + T.n - 2 * r;
                return { v: v, pod: S[v], kr: o + '-' + v, inne: [o], t: 'Przechodzimy z ' + o + ' do ' + v + '. Bliżej ma ' + r + ', dalej ' + (T.n - r) + '. Wynik: ' + S[o] + ' − ' + r + ' + ' + (T.n - r) + ' = <b>' + S[v] + '</b>.' };
            });
        } },
        straz: { start: 'Trójka przy wierzchołku: strażnik w v / pilnuje go dziecko / czeka na ojca.', kroki: function (T) {
            var s = {}, d = {}, c = {};
            return T.post.map(function (v) {
                var dz = T.dzieci(v), dop = INF;
                s[v] = 1; c[v] = 0;
                dz.forEach(function (u) { var m = Math.min(s[u], d[u]); s[v] += Math.min(m, c[u]); c[v] += m; dop = Math.min(dop, s[u] - m); });
                d[v] = c[v] + dop;
                return { v: v, pod: [s[v], d[v], c[v]].map(nies).join('/'), inne: dz, t: dz.length ? 'Wierzchołek ' + v + ': strażnik tutaj <b>' + nies(s[v]) + '</b>, strażnik w dziecku <b>' + nies(d[v]) + '</b>, czeka na ojca <b>' + nies(c[v]) + '</b>.' : 'Liść ' + v + ': strażnik tutaj kosztuje <b>1</b>. Dzieci nie ma, więc drugi stan jest niemożliwy (<b>∞</b>). Czekanie na ojca kosztuje <b>0</b>.' };
            });
        }, koniec: function () { return ' W korzeniu bierzemy mniejszą z dwóch pierwszych liczb, bo korzeń nie ma ojca.'; } },
    };
    function losoweDrzewo() {
        var n = los(7, 9), kr = [], dz = {}, gl = { 1: 0 };
        for (var i = 2; i <= n; i++) {
            var o;
            do o = los(Math.max(1, i - 5), i - 1); while ((dz[o] || 0) >= 3 || gl[o] >= 4);
            dz[o] = (dz[o] || 0) + 1; gl[i] = gl[o] + 1; kr.push([o, i]);
        }
        return kr;
    }
    W.ramki('w-drzewo', function (box) {
        var tryb = TRYBY[box.dataset.tryb], T, a, K, ile;
        function wczytaj(kr, wart) {
            T = licz(kr); a = { }; (wart || []).forEach(function (x, i) { a[i + 1] = x; });
            K = tryb.kroki(T, a); ile = 0;
            rysuj(tryb.start || 'Kliknij „Krok”.');
        }
        function rysuj(tekst) {
            var pod = {}, kl = {}, klk = {}, ost = K[ile - 1];
            for (var v = 1; v <= T.n; v++) if (tryb.wart) pod[v] = [zn(a[v]), ''];
            K.slice(0, ile).forEach(function (k) { pod[k.v] = tryb.wart ? [zn(a[k.v]), k.pod] : zn(k.pod); kl[k.v] = 'gotowy'; if (k.kr) klk[k.kr] = 'gotowa'; });
            if (ost) { (ost.inne || []).forEach(function (u) { kl[u] = 'dziecko'; }); kl[ost.v] = 'teraz'; if (ost.kr) klk[ost.kr] = 'teraz'; }
            box.querySelector('.drz-rys').innerHTML = Drzewo.rysuj(T.kr, { pod: pod, kl: kl, klk: klk, opis: 'Drzewo o ' + T.n + ' wierzchołkach' });
            box.querySelector('.anim-stan').innerHTML = tekst;
        }
        var start = box.dataset.kr.split(' ').map(function (x) { return x.split('-').map(Number); }), startA = box.dataset.a ? box.dataset.a.split(',').map(Number) : null;
        W.sterowanie(box, {
            koniec: function () { return ile >= K.length; },
            reset: function () { ile = 0; rysuj(tryb.start || 'Kliknij „Krok”.'); },
            krok: function () { if (ile >= K.length) return; ile++; rysuj(K[ile - 1].t + (ile === K.length && tryb.koniec ? tryb.koniec(T, a, K) : '')); },
            nowe: function () { var kr = losoweDrzewo(), w = tryb.wart; wczytaj(kr, w && Array.from({ length: kr.length + 1 }, function () { return los(w[0], w[1]) || 1; })); },
            tempo: 1800,
        });
        wczytaj(start, startA);
    });

    /* ── Zadania z innych sprawdzarek: odhaczanie i filtry (localStorage) ── */
    var KLUCZ = 'tolimpians:dp-drzewa';
    function wczytajZrobione() { try { var t = JSON.parse(localStorage.getItem(KLUCZ) || '[]'); return new Set(Array.isArray(t) ? t : []); } catch (e) { return new Set(); } }
    var zrobione = wczytajZrobione(), pola = Array.from(document.querySelectorAll('.zz-poz input'));
    function odswiez() {
        pola.forEach(function (p) { p.checked = zrobione.has(p.value); p.closest('.zz-poz').classList.toggle('zrobione', p.checked); });
        document.querySelectorAll('.zz').forEach(function (b) {
            var l = b.querySelector('.zz-licz'), w = b.querySelectorAll('.zz-poz');
            if (l) l.textContent = b.querySelectorAll('.zz-poz.zrobione').length + ' / ' + w.length + ' zrobionych';
        });
        filtruj();
    }
    var baza = document.querySelector('.zz-baza'), filtr = { poziom: '0', co: 'wszystkie' };
    function filtruj() {
        if (!baza) return;
        var ile = 0;
        baza.querySelectorAll('.zz-poz').forEach(function (p) {
            var ok = (filtr.poziom === '0' || p.dataset.poziom === filtr.poziom) && (filtr.co === 'wszystkie' || (filtr.co === 'oi' ? p.dataset.oi === '1' : !p.classList.contains('zrobione')));
            p.hidden = !ok; if (ok) ile++;
        });
        baza.querySelectorAll('.zz-grupa').forEach(function (g) { g.hidden = !g.querySelector('.zz-poz:not([hidden])'); });
        baza.querySelector('.zz-pusto').hidden = ile > 0;
    }
    pola.forEach(function (p) {
        p.addEventListener('change', function () {
            zrobione = wczytajZrobione();
            if (p.checked) zrobione.add(p.value); else zrobione.delete(p.value);
            try { localStorage.setItem(KLUCZ, JSON.stringify(Array.from(zrobione))); } catch (e) { /* tryb prywatny */ }
            odswiez();
        });
    });
    if (baza) baza.querySelectorAll('[data-filtr]').forEach(function (b) {
        b.addEventListener('click', function () {
            filtr[b.dataset.filtr] = b.dataset.w;
            baza.querySelectorAll('[data-filtr="' + b.dataset.filtr + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
            filtruj();
        });
    });
    window.addEventListener('storage', function (e) { if (e.key === KLUCZ) { zrobione = wczytajZrobione(); odswiez(); } });
    odswiez();
})();
