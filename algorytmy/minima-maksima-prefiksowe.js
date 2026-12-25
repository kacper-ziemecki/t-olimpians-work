/* Lekcja „Minima i maksima prefiksowe”: interaktywne ramki. Każda czyta swoje dane z data-… i rysuje się sama. Wspólne klocki: ramki.js. */
(function () {
    'use strict';
    var W = window.Ramki, KOLORY = W.KOLORY, los = W.los, zn = W.zn, naw = W.naw, liczby = W.liczby, prefiksy = W.prefiksy,
        ramki = W.ramki, wiersz = W.wiersz, kafel = W.kafel, sterowanie = W.sterowanie;
    var ZIELONY = '#5a9e6c', SZARY = '#3f5a49', POM = '#a87c56', WODA = '#5f9fb8';

    function max(t) { return Math.max.apply(null, t); }
    function min(t) { return Math.min.apply(null, t); }
    function odLewej(t, f) { var w = []; t.forEach(function (x, i) { w.push(i ? f(w[i - 1], x) : x); }); return w; }
    function odPrawej(t, f) { return odLewej(t.slice().reverse(), f).reverse(); }
    function losowe(n, a, b) { return Array.from({ length: n }, function () { return los(a, b); }); }
    function wSrodku(a, b, k) { return function (i) { return i >= a && i <= b ? k : ''; }; }
    function ustaw(box, klasa, tekst) { box.querySelector('.' + klasa + '-w').textContent = tekst; }

    // słupki; o.kolor(i), o.linie = [{ od, do, y, kolor }] (numery słupków od 1), o.woda[i] = poziom lustra
    function slupki(t, o) {
        var n = t.length, mx = Math.max(o.mx || 0, max(t), 5), H = 170, szer = 560, k = szer / n, Y = function (v) { return H - v / mx * (H - 24); };
        var s = '<svg viewBox="0 0 ' + szer + ' ' + (H + 26) + '" role="img" aria-label="' + o.opis + ': ' + t.join(', ') + '">';
        t.forEach(function (x, i) {
            var x0 = i * k;
            if (o.woda && o.woda[i] > x) s += '<rect class="mm-woda" x="' + x0 + '" y="' + Y(o.woda[i]) + '" width="' + k + '" height="' + (Y(x) - Y(o.woda[i])) + '"/>';
            s += '<rect class="sl-slup" x="' + (x0 + (o.woda ? 1 : 5)) + '" y="' + Y(x) + '" width="' + (k - (o.woda ? 2 : 10)) + '" height="' + Math.max(H - Y(x), 2) + '" rx="' + (o.woda ? 2 : 5) + '" style="fill:' + o.kolor(i + 1) + '"/>' +
                '<text class="kr-w" x="' + (x0 + k / 2) + '" y="' + (Y(x) - 7) + '">' + zn(x) + '</text><text class="kr-i" x="' + (x0 + k / 2) + '" y="' + (H + 19) + '">' + (i + 1) + '</text>';
        });
        (o.linie || []).forEach(function (l) {
            s += '<line class="mm-linia" x1="' + (l.od - 1) * k + '" x2="' + l.do * k + '" y1="' + Y(l.y) + '" y2="' + Y(l.y) + '" style="stroke:' + l.kolor + '"/>';
        });
        if (o.odcinek) { // pionowy odcinek nad słupkiem: { i, a, b, kolor }
            var c = o.odcinek, xs = (c.i - 0.5) * k + k / 2 - 8;
            s += '<line class="mm-odcinek" x1="' + xs + '" x2="' + xs + '" y1="' + Y(c.a) + '" y2="' + Y(c.b) + '" style="stroke:' + c.kolor + '"/>';
        }
        return s + '</svg>';
    }

    /* 1 i 3 · Rekord idzie od lewej (max) albo od prawej (smax) */
    ramki('w-rekord', function (box) {
        var start = liczby(box), t = start, n = t.length, odKonca = box.dataset.tryb === 'smax', nazwa = odKonca ? 'sm' : 'pm', ile, pm;
        function nr(k) { return odKonca ? n + 1 - k : k; } // numer pola oglądanego w kroku k
        function rysuj(tekst) {
            var i = nr(ile), gotowe = function (j) { return ile > 0 && (odKonca ? j >= i : j <= i); };
            box.querySelector('.sl-rys').innerHTML = slupki(t, {
                opis: 'Liczby', kolor: function (j) { return j === i && ile ? ZIELONY : gotowe(j) ? '#4b6f59' : '#2f4237'; },
                linie: pm.map(function (x, j) { return x === null ? null : { od: j + 1, do: j + 1, y: x, kolor: '#d5b493' }; }).filter(Boolean),
            });
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (j) { return ile && j === i ? 'w-zakresie' : ''; }) +
                wiersz(nazwa, pm, 1, function (j) { return pm[j - 1] === null ? 'puste' : j === i ? 'p-r' : ile > 1 && j === nr(ile - 1) ? 'p-l' : ''; });
            box.querySelector('.anim-stan').innerHTML = tekst;
        }
        function reset() { ile = 0; pm = t.map(function () { return null; }); rysuj('Zaczynamy od ' + (odKonca ? 'prawej, od miejsca ' + n : 'lewej, od miejsca 1') + '. Kliknij „Krok”.'); }
        function krok() {
            if (ile >= n) return;
            ile++;
            var i = nr(ile), x = t[i - 1], stary = ile > 1 ? pm[nr(ile - 1) - 1] : null;
            pm[i - 1] = stary === null ? x : Math.max(stary, x);
            var t1 = stary === null ? 'Pierwsza oglądana liczba, ' + x + ', od razu jest rekordem.' :
                nazwa + '[' + i + '] = max(' + stary + ', ' + x + ') = <b>' + pm[i - 1] + '</b>. ' + (x > stary ? 'Nowy rekord!' : x === stary ? 'Rekord tylko wyrównany.' : 'Rekord zostaje.');
            rysuj(t1 + (ile === n ? ' Koniec: to największa liczba całego ciągu.' : ''));
        }
        sterowanie(box, { krok: krok, reset: reset, koniec: function () { return ile >= n; }, tempo: 1400, nowe: function () { t = losowe(n, 1, 9); reset(); } });
        reset();
    });

    /* 2 · Wartość startowa */
    ramki('w-start', function (box) {
        var t = liczby(box), s = box.querySelector('.st-s');
        function rysuj() {
            var st = Number(s.value), dobre = odLewej(t, Math.max), pm = odLewej([st].concat(t), Math.max).slice(1), zle = pm.filter(function (x, i) { return x !== dobre[i]; }).length;
            ustaw(box, 'st-s', zn(st));
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1) + wiersz('pm', pm, 1, function (i) { return pm[i - 1] === dobre[i - 1] ? 'p-r' : 'p-l'; });
            box.querySelector('.anim-stan').innerHTML = zle ? 'Start ' + zn(st) + ' jest za duży. Na pomarańczowych polach stoi liczba, <b>której nie ma w danych</b> albo której jeszcze nie było.' :
                'Start ' + zn(st) + ' nie wygrał z żadną prawdziwą liczbą. Cała tablica jest dobra. ' + (st === t[0] ? 'To największy bezpieczny start: równy pierwszej liczbie.' : 'Czy da się wziąć jeszcze większy?');
        }
        s.addEventListener('input', rysuj);
        rysuj();
    });

    /* 4 · Bez jednej liczby */
    ramki('w-bez-jednego', function (box) {
        var start = liczby(box), t = start, n = t.length, s = box.querySelector('.bj-i');
        function rysuj() {
            var i = Number(s.value), pm = odLewej(t, Math.max), sm = odPrawej(t, Math.max), l = i > 1 ? pm[i - 2] : null, p = i < n ? sm[i] : null, w = Math.max(l === null ? -1 : l, p === null ? -1 : p);
            ustaw(box, 'bj-i', i);
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (j) { return j < i ? 'p-r' : j > i ? 'p-l' : 'puste'; }) +
                wiersz('pm', pm, 1, function (j) { return j === i - 1 ? 'p-r' : ''; }) + wiersz('sm', sm, 1, function (j) { return j === i + 1 ? 'p-l' : ''; });
            box.querySelector('.kafle').innerHTML = kafel('z lewej: pm[' + (i - 1) + ']', l === null ? 'pusto' : l, '#9ccfae') + kafel('z prawej: sm[' + (i + 1) + ']', p === null ? 'pusto' : p, '#d5b493') + kafel('największa bez a[' + i + ']', w, '#a9cfb3', true);
            box.querySelector('.anim-stan').innerHTML = w < max(t) ? 'Wyjęliśmy jedyną największą liczbę, ' + t[i - 1] + ', więc wynik spadł do <b>' + w + '</b>.' : 'Największa liczba, ' + w + ', dalej jest w ciągu.' + (i === 1 || i === n ? ' Jedna strona jest pusta i to nic nie psuje.' : '');
        }
        s.addEventListener('input', rysuj);
        sterowanie(box, { nowe: function () { t = losowe(n, 1, 9); rysuj(); }, reset: function () { t = start; rysuj(); } });
        rysuj();
    });

    /* 5 · Woda między murami */
    ramki('w-woda', function (box) {
        var start = liczby(box), t = start.slice(), n = t.length, licz = box.querySelector('.kr-liczby');
        licz.innerHTML = t.map(function (x, i) {
            return '<div class="kr-kol"><button type="button" data-z="1" data-i="' + i + '" aria-label="Podwyższ słupek ' + (i + 1) + '">+</button><b></b><button type="button" data-z="-1" data-i="' + i + '" aria-label="Obniż słupek ' + (i + 1) + '">−</button><i>' + (i + 1) + '</i></div>';
        }).join('');
        function rysuj() {
            var pm = odLewej(t, Math.max), sm = odPrawej(t, Math.max), lustro = t.map(function (x, i) { return Math.min(pm[i], sm[i]); }), woda = lustro.map(function (x, i) { return x - t[i]; });
            var razem = woda.reduce(function (a, b) { return a + b; }, 0), naj = max(woda), g = woda.indexOf(naj) + 1;
            box.querySelector('.sl-rys').innerHTML = slupki(t, { opis: 'Mury', mx: 9, woda: lustro, kolor: function () { return ZIELONY; } });
            licz.querySelectorAll('b').forEach(function (b, i) { b.textContent = t[i]; });
            box.querySelector('.pr-tablice').innerHTML = wiersz('pm', pm, 1) + wiersz('sm', sm, 1) + wiersz('woda', woda, 1, function (i) { return woda[i - 1] ? 'mm-mokre' : ''; });
            box.querySelector('.anim-stan').innerHTML = razem ? 'Razem <b>' + razem + '</b> wody. Najgłębiej nad słupkiem ' + g + ': min(' + pm[g - 1] + ', ' + sm[g - 1] + ') − ' + t[g - 1] + ' = ' + naj + '.' : 'Sucho. Każda kropla spływa na lewo albo na prawo.';
        }
        licz.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var i = Number(b.dataset.i); t[i] = Math.max(0, Math.min(9, t[i] + Number(b.dataset.z))); rysuj(); });
        sterowanie(box, { nowe: function () { t = losowe(n, 0, 8); rysuj(); }, reset: function () { t = start.slice(); rysuj(); } });
        rysuj();
    });

    /* 6 · Kup i sprzedaj */
    ramki('w-para', function (box) {
        var start = liczby(box), t = start, n = t.length, j, g, naj, para;
        function rysuj(tekst, linia) {
            box.querySelector('.sl-rys').innerHTML = slupki(t, {
                opis: 'Ceny', mx: 10, kolor: function (i) { return i === j ? POM : i === linia ? ZIELONY : i < j ? '#4b6f59' : '#2f4237'; },
                linie: j > 1 && linia ? [{ od: 1, do: j, y: t[linia - 1], kolor: WODA }] : [],
                odcinek: j > 1 && linia ? { i: j, a: t[linia - 1], b: t[j - 1], kolor: t[j - 1] >= t[linia - 1] ? '#9ccfae' : '#d79aa8' } : null,
            });
            box.querySelector('.anim-zm').innerHTML = '<span>najtaniej = <b>' + t[g - 1] + '</b> (dzień ' + g + ')</span><span>rekord zysku = <b>' + (naj === null ? '—' : zn(naj)) + '</b></span>' + (para ? '<span>dni <b>' + para[0] + ' → ' + para[1] + '</b></span>' : '');
            box.querySelector('.anim-stan').innerHTML = tekst;
        }
        function reset() { j = 1; g = 1; naj = null; para = null; rysuj('Dzień 1: nie ma jeszcze czego sprzedać. Zapamiętujemy cenę <b>' + t[0] + '</b>.', 0); }
        function krok() {
            if (j >= n) return;
            j++;
            var stare = g, z = t[j - 1] - t[g - 1], rek = naj === null || z > naj;
            if (rek) { naj = z; para = [g, j]; }
            if (t[j - 1] < t[g - 1]) g = j;
            rysuj('Dzień ' + j + ': zysk ' + t[j - 1] + ' − ' + t[stare - 1] + ' = <b>' + zn(z) + '</b>' + (rek ? ', nowy rekord. ' : ', bez rekordu. ') + (g !== stare ? 'Dopiero teraz dopisujemy: najtaniej jest dziś, za ' + t[g - 1] + '.' : 'Najniższa cena się nie zmienia.') +
                (j === n ? ' <b>Koniec: ' + zn(naj) + '.</b>' : ''), stare);
        }
        sterowanie(box, { krok: krok, reset: reset, koniec: function () { return j >= n; }, tempo: 2000, nowe: function () { t = losowe(n, 1, 9); reset(); } });
        reset();
    });

    /* 7 · Rozbij wzór na i oraz j */
    ramki('w-rozbij', function (box) {
        var t = liczby(box), n = t.length, si = box.querySelector('.rb-i'), sj = box.querySelector('.rb-j'), A = t.map(function (x, i) { return x - i - 1; }), B = t.map(function (x, i) { return x + i + 1; });
        var naj = -1e9;
        for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) naj = Math.max(naj, A[a] + B[b]);
        function rysuj(e) {
            var i = Number(si.value), j = Number(sj.value);
            if (i >= j) { if (e && e.target === sj) i = Math.max(1, j - 1); else j = Math.min(n, i + 1); if (i >= j) { if (i === n) i = n - 1; else j = i + 1; } si.value = i; sj.value = j; }
            ustaw(box, 'rb-i', i); ustaw(box, 'rb-j', j);
            var w = A[i - 1] + B[j - 1];
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (k) { return k === i ? 'p-r' : k === j ? 'p-l' : ''; }) + wiersz('a[i] − i', A, 1, function (k) { return k === i ? 'p-r' : ''; }) + wiersz('a[j] + j', B, 1, function (k) { return k === j ? 'p-l' : ''; });
            box.querySelector('.kafle').innerHTML = kafel('stary wzór', t[i - 1] + ' + ' + t[j - 1] + ' + (' + j + ' − ' + i + ') = ' + zn(w), '#a8a8b8') + kafel('po rozbiciu', naw(A[i - 1]) + ' + ' + B[j - 1] + ' = ' + zn(w), '#9ccfae', true);
            box.querySelector('.anim-stan').innerHTML = w === naj ? 'To jest <b>najlepsza para</b>. Lepiej się nie da.' : 'Najlepsza para daje o ' + (naj - w) + ' więcej. Szukaj dużej liczby w środkowym rzędzie, a na prawo od niej dużej w dolnym.';
        }
        si.addEventListener('input', rysuj); sj.addEventListener('input', rysuj);
        rysuj();
    });

    /* 8 · Najlepszy okres kończący się w r — wykres sum prefiksowych */
    ramki('w-sumy', function (box) {
        var start = liczby(box), t = start, n = t.length, s = box.querySelector('.sm-r');
        function rysuj() {
            var r = Number(s.value), P = prefiksy(t), g = 0;
            for (var i = 1; i < r; i++) if (P[i] < P[g]) g = i;
            var w = P[r] - P[g], szer = 620, H = 210, gora = max(P), dol = min(P), X = function (i) { return 28 + i * (szer - 56) / n; }, Y = function (v) { return 24 + (gora - v) / Math.max(1, gora - dol) * (H - 54); };
            var o = '<svg viewBox="0 0 ' + szer + ' ' + H + '" role="img" aria-label="Sumy prefiksowe: ' + P.join(', ') + '"><line class="kr-zero" x1="10" x2="' + (szer - 10) + '" y1="' + Y(0) + '" y2="' + Y(0) + '"/>';
            o += '<rect class="mp-dobre" x="' + X(g) + '" y="8" width="' + (X(r) - X(g)) + '" height="' + (H - 32) + '"/>';
            o += '<line class="mm-linia" x1="' + X(0) + '" x2="' + X(r) + '" y1="' + Y(P[g]) + '" y2="' + Y(P[g]) + '" style="stroke:' + WODA + '"/>';
            o += '<polyline class="kr-linia" points="' + P.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ') + '"/>';
            o += '<line class="mm-odcinek" x1="' + X(r) + '" x2="' + X(r) + '" y1="' + Y(P[g]) + '" y2="' + Y(P[r]) + '" style="stroke:' + (w >= 0 ? '#9ccfae' : '#d79aa8') + '"/>';
            P.forEach(function (v, i) { o += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="' + (i === g || i === r ? 7 : 4.5) + '" fill="' + (i === g ? '#74b68c' : i === r ? '#d5b493' : '#5b6a61') + '"/><text class="kr-w" x="' + X(i) + '" y="' + (Y(v) - 11) + '">' + zn(v) + '</text><text class="kr-i" x="' + X(i) + '" y="' + (H - 4) + '">' + i + '</text>'; });
            box.querySelector('.kr-rys').innerHTML = o + '</svg>';
            ustaw(box, 'sm-r', r);
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, wSrodku(g + 1, r, 'w-zakresie'));
            box.querySelector('.anim-stan').innerHTML = 'Najniższy punkt przed r = ' + r + ' to P[' + g + '] = ' + zn(P[g]) + '. Najlepszy okres kończący się w dniu ' + r + ' to dni <b>' + (g + 1) + '–' + r + '</b>, suma ' + zn(P[r]) + ' − ' + naw(P[g]) + ' = <b>' + zn(w) + '</b>.';
        }
        s.addEventListener('input', rysuj);
        sterowanie(box, { nowe: function () { t = losowe(n, -7, 7).map(function (x) { return x || 1; }); rysuj(); }, reset: function () { t = start; rysuj(); } });
        rysuj();
    });

    /* 9 · Kreska między dwoma fragmentami */
    ramki('w-ciecie', function (box) {
        var start = liczby(box), t = start, n = t.length, s = box.querySelector('.ci-i');
        // najlepszy fragment w t[a..b] (numery od 0): [suma, l, r]
        function naj(a, b) { var w = null; for (var l = a; l <= b; l++) { var x = 0; for (var r = l; r <= b; r++) { x += t[r]; if (!w || x > w[0]) w = [x, l, r]; } } return w; }
        function rysuj() {
            var i = Number(s.value), L = t.map(function (x, k) { return naj(0, k)[0]; }), Q = t.map(function (x, k) { return naj(k, n - 1)[0]; }), l = naj(0, i - 1), p = naj(i, n - 1), rek = -1e9;
            for (var k = 1; k < n; k++) rek = Math.max(rek, L[k - 1] + Q[k]);
            ustaw(box, 'ci-i', i);
            var ciecie = function (k) { return k === i + 1 ? ' po-cieciu' : ''; };
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (k) { return (k - 1 >= l[1] && k - 1 <= l[2] ? 'p-r' : k - 1 >= p[1] && k - 1 <= p[2] ? 'p-l' : '') + ciecie(k); }) +
                wiersz('L', L, 1, function (k) { return (k === i ? 'p-r' : '') + ciecie(k); }) + wiersz('R', Q, 1, function (k) { return (k === i + 1 ? 'p-l' : '') + ciecie(k); });
            box.querySelector('.kafle').innerHTML = kafel('L[' + i + ']', zn(l[0]), '#9ccfae') + kafel('R[' + (i + 1) + ']', zn(p[0]), '#d5b493') + kafel('razem', zn(l[0] + p[0]), '#a9cfb3', true);
            box.querySelector('.anim-stan').innerHTML = l[0] + p[0] === rek ? 'To jest <b>największa możliwa suma</b> dwóch fragmentów.' : 'Dla innej kreski wychodzi więcej. Szukaj dalej.';
        }
        s.addEventListener('input', rysuj);
        sterowanie(box, { nowe: function () { t = losowe(n, -8, 8); rysuj(); }, reset: function () { t = start; rysuj(); } });
        rysuj();
    });

    /* 10 · Oś cen */
    ramki('w-os-cen', function (box) {
        var r = box.dataset.v.split(',').map(function (x) { return x.split('-').map(Number); }), n = Number(box.dataset.n), s = box.querySelector('.oc-x');
        var naj = losowe(n, 0, 0);
        r.forEach(function (p) { naj[p[0] - 1] = Math.max(naj[p[0] - 1], p[1]); });
        var pm = odLewej(naj, Math.max);
        function rysuj() {
            var x = Number(s.value), szer = 620, H = 200, X = function (c) { return 20 + (c - 0.5) * (szer - 40) / n; }, Y = function (w) { return H - 26 - w * 14.5; }, w = pm[x - 1], kto = r.filter(function (p) { return p[0] <= x && p[1] === w; })[0];
            var o = '<svg viewBox="0 0 ' + szer + ' ' + H + '" role="img" aria-label="Rowery na osi cen"><rect class="mp-dobre" x="20" y="6" width="' + (x * (szer - 40) / n) + '" height="' + (H - 30) + '"/><line class="mp-linia" x1="20" x2="' + (szer - 20) + '" y1="' + (H - 24) + '" y2="' + (H - 24) + '"/>';
            if (kto) o += '<line class="mm-linia" x1="' + X(kto[0]) + '" x2="' + (20 + x * (szer - 40) / n) + '" y1="' + Y(w) + '" y2="' + Y(w) + '" style="stroke:#d5b493"/>';
            for (var c = 1; c <= n; c++) o += '<text class="kr-i" x="' + X(c) + '" y="' + (H - 6) + '">' + c + '</text>';
            r.forEach(function (p, i) { var ok = p[0] <= x; o += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="' + (p === kto ? 10 : 7) + '" fill="' + (ok ? KOLORY[0] : '#4a564f') + '"' + (p === kto ? ' stroke="#d5b493" stroke-width="3"' : '') + '/><text class="kr-w" x="' + X(p[0]) + '" y="' + (Y(p[1]) + 26) + '">' + p[1] + '</text>'; });
            box.querySelector('.kr-rys').innerHTML = o + '</svg>';
            ustaw(box, 'oc-x', x);
            box.querySelector('.pr-tablice').innerHTML = wiersz('naj', naj, 1, function (i) { return i > x ? 'puste' : naj[i - 1] ? 'p-r' : ''; }) + wiersz('pm', pm, 1, function (i) { return i === x ? 'p-l' : ''; });
            box.querySelector('.anim-stan').innerHTML = kto ? 'Za najwyżej ' + x + ' najlepszy jest rower za <b>' + kto[0] + '</b> o jakości <b>' + w + '</b>. Odczytaliśmy to z jednego pola: pm[' + x + '].' : 'Za ' + x + ' nie da się jeszcze nic kupić, pm[' + x + '] = 0.';
        }
        s.addEventListener('input', rysuj);
        rysuj();
    });

    /* 11 · Maksimum od rogu na planszy */
    ramki('w-rog', function (box) {
        var a = box.dataset.v.split('/').map(function (w) { return w.split(',').map(Number); }), W1 = a.length, K = a[0].length, wi = 2, wj = 3, el = box.querySelector('.rg-plansze');
        function plansza(nazwa, t, klasa, klik) {
            return '<div class="rg-blok"><span class="pr-nazwa">' + nazwa + '</span><div class="rg-siatka" style="--k:' + K + '">' + t.map(function (w, i) {
                return w.map(function (v, j) { var z = klik ? 'button' : 'span'; return '<' + z + (klik ? ' type="button" aria-label="Wiersz ' + (i + 1) + ', kolumna ' + (j + 1) + ', liczba ' + v + '"' : '') + ' class="rg-pole ' + klasa(i + 1, j + 1) + '" data-i="' + (i + 1) + '" data-j="' + (j + 1) + '">' + v + '</' + z + '>'; }).join('');
            }).join('') + '</div></div>';
        }
        function rysuj() {
            var pm = a.map(function (w) { return w.slice(); });
            for (var i = 0; i < W1; i++) for (var j = 0; j < K; j++) pm[i][j] = Math.max(a[i][j], i ? pm[i - 1][j] : 0, j ? pm[i][j - 1] : 0);
            var gora = wi > 1 ? pm[wi - 2][wj - 1] : 0, lewo = wj > 1 ? pm[wi - 1][wj - 2] : 0;
            el.innerHTML = plansza('a', a, function (i, j) { return i === wi && j === wj ? 'rg-wybrane' : i <= wi && j <= wj ? 'rg-w' : ''; }, true) +
                plansza('pm', pm, function (i, j) { return i === wi && j === wj ? 'rg-wybrane' : (i === wi - 1 && j === wj) || (i === wi && j === wj - 1) ? 'rg-zrodlo' : ''; });
            box.querySelector('.anim-stan').innerHTML = 'pm[' + wi + '][' + wj + '] = max(z góry ' + gora + ', z lewej ' + lewo + ', samo pole ' + a[wi - 1][wj - 1] + ') = <b>' + pm[wi - 1][wj - 1] + '</b>.' + (wi === 1 || wj === 1 ? ' Za brzegiem planszy stoją zera.' : '');
        }
        el.addEventListener('click', function (e) {
            var b = e.target.closest('button');
            if (!b) return;
            wi = Number(b.dataset.i); wj = Number(b.dataset.j);
            rysuj();
            el.querySelector('button[data-i="' + wi + '"][data-j="' + wj + '"]').focus({ preventScroll: true });
        });
        sterowanie(box, { nowe: function () { a = a.map(function (w) { return losowe(w.length, 1, 9); }); rysuj(); } });
        rysuj();
    });
})();
