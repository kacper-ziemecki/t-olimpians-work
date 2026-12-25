/* Lekcja „Sumy prefiksowe”: interaktywne ramki. Każda czyta swoje liczby z data-v i rysuje się sama. */
(function () {
    'use strict';
    function odmiana(n, a, b, c) {
        n = Math.abs(n);
        if (n === 1) return a;
        var d = n % 10, s = n % 100;
        return d >= 2 && d <= 4 && (s < 12 || s > 14) ? b : c;
    }
    function los(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function grupy(x) { return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    function zn(x) { return String(x).replace('-', '−'); }
    function naw(x) { return x < 0 ? '(' + zn(x) + ')' : zn(x); }
    function prefiksy(t) { var p = [0]; t.forEach(function (x, i) { p.push(p[i] + x); }); return p; }
    function liczby(box) { return box.dataset.v.split(',').map(Number); }
    function ramki(klasa, f) { document.querySelectorAll('.anim.' + klasa).forEach(f); }
    // rząd pudełek z numerami; klasa(i) i styl(i) dostają numer pola
    function wiersz(nazwa, wart, od, klasa, styl) {
        return '<div class="pr-wiersz od' + od + '"><span class="pr-nazwa">' + nazwa + '</span><div class="pr-kom">' + wart.map(function (v, i) {
            var nr = i + od;
            return '<div class="pr-k ' + ((klasa && klasa(nr)) || '') + '"' + (styl && styl(nr) ? ' style="' + styl(nr) + '"' : '') + ' data-i="' + nr + '"><span class="w">' + (v === null ? '' : zn(v)) + '</span><span class="i">' + nr + '</span></div>';
        }).join('') + '</div></div>';
    }
    function kafel(opis, wart, kolor, wazny) {
        return '<div class="kafel' + (wazny ? ' wazny' : '') + '" style="--k:' + kolor + '"><i>' + opis + '</i><b>' + wart + '</b></div>';
    }
    // przyciski Krok / Odtwórz / Od nowa / Nowe
    function sterowanie(box, a) {
        var timer = null, graj = box.querySelector('[data-a="graj"]');
        function stop() { if (timer) { clearInterval(timer); timer = null; } if (graj) graj.textContent = 'Odtwórz'; }
        box.querySelectorAll('[data-a]').forEach(function (b) {
            b.addEventListener('click', function () {
                var co = b.dataset.a;
                if (co === 'graj') {
                    if (timer) { stop(); return; }
                    if (a.koniec()) a.reset();
                    b.textContent = 'Pauza';
                    a.krok();
                    timer = setInterval(function () { if (a.koniec()) stop(); else a.krok(); }, a.tempo || 1300);
                } else { stop(); a[co](); }
            });
        });
        return stop;
    }
    // dwa suwaki l i r, które nie mogą się minąć
    function paraSuwakow(sl, sr, n, rysuj) {
        sl.max = n; sr.max = n;
        function zmiana(ktory) {
            var l = Number(sl.value), r = Number(sr.value);
            if (l > r) { if (ktory === sl) sr.value = r = l; else sl.value = l = r; }
            rysuj(l, r);
        }
        sl.addEventListener('input', function () { zmiana(sl); });
        sr.addEventListener('input', function () { zmiana(sr); });
        zmiana(sr);
        return function () { zmiana(sr); };
    }

    /* 1 · Budujemy P krok po kroku */
    ramki('w-budowa', function (box) {
        var t = liczby(box), n = t.length, P = prefiksy(t), i = 0;
        var tab = box.querySelector('.pr-tablice'), stan = box.querySelector('.anim-stan');
        function rysuj() {
            tab.innerHTML = wiersz('a', t, 1, function (j) { return j === i ? 'w-zakresie' : ''; }) +
                wiersz('P', P.map(function (x, j) { return j <= i ? x : null; }), 0, function (j) { return j > i ? 'puste' : j === i ? 'p-r' : i > 0 && j === i - 1 ? 'p-l' : ''; });
            stan.innerHTML = i === 0 ? 'Start: P[0] = 0, bo suma zera liczb to zero. Ile wyniesie P[1]?' :
                'P[' + i + '] = P[' + (i - 1) + '] + a[' + i + '] = ' + zn(P[i - 1]) + ' + ' + naw(t[i - 1]) + ' = <b>' + zn(P[i]) + '</b>' + (i < n ? '. Zgadnij następne pole!' : '. Gotowe! Ostatnie pole to suma wszystkich liczb.');
        }
        sterowanie(box, {
            krok: function () { if (i < n) { i++; rysuj(); } },
            reset: function () { i = 0; rysuj(); },
            nowe: function () { t = t.map(function () { return los(-4, 9); }); P = prefiksy(t); i = 0; rysuj(); },
            koniec: function () { return i >= n; },
        });
        rysuj();
    });

    /* 2 · Suma od l do r */
    ramki('w-przedzial', function (box) {
        var t = liczby(box), P = prefiksy(t), sl = box.querySelector('.pr-sl'), sr = box.querySelector('.pr-sr');
        paraSuwakow(sl, sr, t.length, function (l, r) {
            box.querySelector('.pr-sl-w').textContent = l;
            box.querySelector('.pr-sr-w').textContent = r;
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (i) { return i >= l && i <= r ? 'w-zakresie' : i < l ? 'przed' : ''; }) +
                wiersz('P', P, 0, function (i) { return i === r ? 'p-r' : i === l - 1 ? 'p-l' : ''; });
            var s = P[r] - P[l - 1], ile = r - l;
            box.querySelector('.kafle').innerHTML = kafel('pętlą: ' + ile + ' ' + odmiana(ile, 'dodawanie', 'dodawania', 'dodawań'), t.slice(l - 1, r).join(' + ') + (ile ? ' = ' + s : ''), '#a9cfb3') +
                kafel('z tablicy P: 1 odejmowanie', 'P[' + r + '] − P[' + (l - 1) + '] = ' + P[r] + ' − ' + P[l - 1] + ' = ' + s, '#9ccfae', true);
            box.querySelector('.anim-stan').innerHTML = l === 1 ? 'Kawałek zaczyna się od początku, więc nic nie trzeba wyrzucać: P[0] = 0.' :
                'P[' + r + '] to suma od 1 do ' + r + '. Za dużo jest ' + (l === 2 ? 'liczba numer 1' : 'liczb od 1 do ' + (l - 1)) + ', razem <b>' + P[l - 1] + '</b>, więc je odejmujemy.';
        });
    });

    /* 3 · Ile kroków: n · q kontra n + q */
    ramki('w-tempo', function (box) {
        var sn = box.querySelector('.tm-n'), sq = box.querySelector('.tm-q'), gora = ['', '10', '100', '1000', '10 000', '100 000', '1 000 000', '10 000 000'];
        function czas(k) {
            var s = k / 1e8;
            if (s < 0.01) return 'mniej niż 0,01 s';
            if (s < 1) return 'ok. ' + String(Math.round(s * 100) / 100).replace('.', ',') + ' s';
            if (s < 120) return 'ok. ' + Math.round(s) + ' s';
            if (s < 7200) return 'ok. ' + Math.round(s / 60) + ' min';
            if (s < 172800) return 'ok. ' + Math.round(s / 3600) + ' godz.';
            return 'ok. ' + Math.round(s / 86400) + ' dni';
        }
        function rysuj() {
            var a = Number(sn.value), b = Number(sq.value), n = Math.pow(10, a), q = Math.pow(10, b);
            box.querySelector('.tm-n-w').textContent = gora[a];
            box.querySelector('.tm-q-w').textContent = gora[b];
            box.querySelector('.kafle').innerHTML = kafel('pętla: do n · q = ' + grupy(n * q), czas(n * q), '#d09090') + kafel('tablica P: n + q = ' + grupy(n + q), czas(n + q), '#9ccfae', true);
            var razy = Math.round(n * q / (n + q));
            box.querySelector('.anim-stan').innerHTML = razy < 20 ? 'Tu różnica jest mała. Przy tak niewielu pytaniach wystarczy zwykła pętla.' :
                'Tablica P robi około <b>' + grupy(razy) + '</b> razy mniej kroków.' + (n * q <= 1e8 ? ' Obie wersje zmieszczą się w sekundzie, ale pętla już się męczy.' : ' Pętla nie zdąży w limicie 1 sekundy.');
        }
        sn.addEventListener('input', rysuj); sq.addEventListener('input', rysuj);
        rysuj();
    });

    /* 4 · Zera, jedynki i tablica C */
    ramki('w-zerojeden', function (box) {
        var t = liczby(box), tab = box.querySelector('.pr-tablice');
        var odswiez = paraSuwakow(box.querySelector('.zj-l'), box.querySelector('.zj-r'), t.length, function (l, r) {
            var C = prefiksy(t), ile = C[r] - C[l - 1], dl = r - l + 1;
            box.querySelector('.zj-l-w').textContent = l;
            box.querySelector('.zj-r-w').textContent = r;
            tab.innerHTML = wiersz('czy', t, 1, function (i) { return 'klik ' + (i >= l && i <= r ? 'w-zakresie' : ''); }) +
                wiersz('C', C, 0, function (i) { return i === r ? 'p-r' : i === l - 1 ? 'p-l' : ''; });
            tab.querySelectorAll('.klik').forEach(function (k) {
                k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0');
                k.setAttribute('aria-label', 'Pole ' + k.dataset.i + ': ' + t[k.dataset.i - 1] + ', kliknij, żeby zmienić');
                function zmien() { var i = Number(k.dataset.i); t[i - 1] = 1 - t[i - 1]; odswiez(); var nowy = tab.querySelector('.klik[data-i="' + i + '"]'); if (nowy) nowy.focus({ preventScroll: true }); }
                k.addEventListener('click', zmien);
                k.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zmien(); } });
            });
            box.querySelector('.kafle').innerHTML = kafel('ile jedynek od ' + l + ' do ' + r, 'C[' + r + '] − C[' + (l - 1) + '] = ' + C[r] + ' − ' + C[l - 1] + ' = ' + ile, '#9ccfae', true) + kafel('ile zer', dl + ' − ' + ile + ' = ' + (dl - ile), '#a9cfb3');
            box.querySelector('.anim-stan').innerHTML = ile === 0 ? 'Zero: w tym kawałku nie ma ani jednej jedynki.' : ile === dl ? 'Jedynek jest tyle, ile miejsc (' + dl + '), więc <b>wszystkie</b> pola w kawałku to jedynki.' : 'W kawałku jest ' + dl + ' ' + odmiana(dl, 'miejsce', 'miejsca', 'miejsc') + ', w tym <b>' + ile + '</b> ' + odmiana(ile, 'jedynka', 'jedynki', 'jedynek') + '.';
        });
    });

    /* 5 · Okno długości k */
    ramki('w-okno', function (box) {
        var t = liczby(box), n = t.length, P = prefiksy(t), sk = box.querySelector('.ok-k'), si = box.querySelector('.ok-i');
        function rysuj() {
            var k = Number(sk.value);
            si.min = k; if (Number(si.value) < k) si.value = k;
            var i = Number(si.value), rek = -Infinity, gdzie = 0;
            for (var j = k; j <= n; j++) if (P[j] - P[j - k] > rek) { rek = P[j] - P[j - k]; gdzie = j; }
            box.querySelector('.ok-k-w').textContent = k;
            box.querySelector('.ok-i-w').textContent = i;
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (j) { return j > i - k && j <= i ? 'w-zakresie' : ''; }) + wiersz('P', P, 0, function (j) { return j === i ? 'p-r' : j === i - k ? 'p-l' : ''; });
            box.querySelector('.kafle').innerHTML = kafel('to okno', 'P[' + i + '] − P[' + (i - k) + '] = ' + P[i] + ' − ' + P[i - k] + ' = ' + (P[i] - P[i - k]), '#9ccfae', true) + kafel('wszystkich okien', n + ' − ' + k + ' + 1 = ' + (n - k + 1), '#a9cfb3');
            box.querySelector('.anim-stan').innerHTML = i === gdzie ? 'To jest najlepsze okno długości ' + k + '. Ma sumę <b>' + rek + '</b>.' : 'Przesuwaj i w prawo. Czy znajdziesz okno o sumie <b>' + rek + '</b>?';
        }
        sk.addEventListener('input', rysuj); si.addEventListener('input', rysuj);
        rysuj();
    });

    /* 6 · Cięcie na dwie części */
    ramki('w-ciecie', function (box) {
        var t = liczby(box), n = t.length, P = prefiksy(t), si = box.querySelector('.ci-i');
        function rysuj() {
            var i = Number(si.value), a = P[i], b = P[n] - P[i];
            box.querySelector('.ci-i-w').textContent = i;
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (j) { return (j <= i ? 'p-r' : 'p-l') + (j === i + 1 ? ' po-cieciu' : ''); });
            box.querySelector('.kafle').innerHTML = kafel('lewa = P[' + i + ']', a, '#9ccfae') + kafel('prawa = ' + P[n] + ' − ' + a, b, '#d5b493');
            box.querySelector('.anim-stan').innerHTML = a === b ? 'Równo! Obie części mają sumę <b>' + a + '</b>.' : 'Różnica: <b>' + Math.abs(a - b) + '</b>. ' + (a < b ? 'Lewa jest mniejsza, przesuń cięcie w prawo.' : 'Lewa jest większa, przesuń cięcie w lewo.');
        }
        si.addEventListener('input', rysuj);
        rysuj();
    });

    /* 7 · Krajobraz: równe wysokości = suma zero */
    var KOLORY = ['#9ccfae', '#d5b493', '#b9aee0', '#86c5d8', '#d79aa8', '#cbbf74', '#8fb0e6', '#c9d6a3', '#e0a878', '#a8a8b8', '#7fd1b0', '#d8a0d0'];
    ramki('w-krajobraz', function (box) {
        var start = liczby(box), t = start.slice(), n = t.length;
        var rys = box.querySelector('.kr-rys'), licz = box.querySelector('.kr-liczby'), stan = box.querySelector('.anim-stan');
        licz.innerHTML = t.map(function (x, i) {
            return '<div class="kr-kol"><button type="button" data-z="1" data-i="' + i + '" aria-label="Zwiększ liczbę ' + (i + 1) + '">+</button><b></b><button type="button" data-z="-1" data-i="' + i + '" aria-label="Zmniejsz liczbę ' + (i + 1) + '">−</button><i>' + (i + 1) + '</i></div>';
        }).join('');
        function rysuj() {
            var P = prefiksy(t), gdzie = {}, W = 620, H = 220, lewy = 34, dol = 24;
            P.forEach(function (x, i) { (gdzie[x] = gdzie[x] || []).push(i); });
            var mn = Math.min.apply(null, P), mx = Math.max.apply(null, P);
            if (mn === mx) mx = mn + 1;
            var X = function (i) { return lewy + i * (W - lewy - 16) / n; }, Y = function (v) { return 18 + (mx - v) * (H - 18 - dol) / (mx - mn); };
            var powt = Object.keys(gdzie).filter(function (k) { return gdzie[k].length > 1; }).sort(function (a, b) { return a - b; });
            var kolor = {}; powt.forEach(function (k, i) { kolor[k] = KOLORY[i % KOLORY.length]; });
            var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Wykres sum prefiksowych: ' + P.join(', ') + '">';
            s += '<line class="kr-zero" x1="' + lewy + '" x2="' + (W - 10) + '" y1="' + Y(Math.max(mn, Math.min(mx, 0))) + '" y2="' + Y(Math.max(mn, Math.min(mx, 0))) + '"/>';
            powt.forEach(function (k) { var g = gdzie[k]; s += '<line x1="' + X(g[0]) + '" x2="' + X(g[g.length - 1]) + '" y1="' + Y(k) + '" y2="' + Y(k) + '" stroke="' + kolor[k] + '" stroke-width="2" stroke-dasharray="5 5"/>'; });
            s += '<polyline class="kr-linia" points="' + P.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ') + '"/>';
            P.forEach(function (v, i) {
                s += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="7" fill="' + (kolor[v] || '#5b6a61') + '"/><text class="kr-w" x="' + X(i) + '" y="' + (Y(v) - 12 < 12 ? Y(v) + 22 : Y(v) - 12) + '">' + zn(v) + '</text><text class="kr-i" x="' + X(i) + '" y="' + (H - 4) + '">' + i + '</text>';
            });
            rys.innerHTML = s + '</svg>';
            licz.querySelectorAll('b').forEach(function (b, i) { b.textContent = zn(t[i]); });
            var pary = 0, wzor = [];
            powt.forEach(function (k) { var g = gdzie[k]; pary += g.length * (g.length - 1) / 2; if (wzor.length < 3) wzor.push('od ' + (g[0] + 1) + ' do ' + g[1]); });
            stan.innerHTML = pary ? 'Fragmentów o sumie zero: <b>' + pary + '</b>. Na przykład ' + wzor.join(', ') + '.' : 'Wszystkie wysokości są różne, więc żaden fragment nie ma sumy zero. Zmień coś!';
        }
        licz.addEventListener('click', function (e) {
            var b = e.target.closest('button'); if (!b) return;
            var i = Number(b.dataset.i); t[i] = Math.max(-5, Math.min(5, t[i] + Number(b.dataset.z))); rysuj();
        });
        sterowanie(box, { nowe: function () { t = t.map(function () { return los(-3, 3); }); rysuj(); }, reset: function () { t = start.slice(); rysuj(); } });
        rysuj();
    });

    /* 8 · Mapa: ile fragmentów ma sumę k */
    ramki('w-mapa', function (box) {
        var t = liczby(box), n = t.length, P = prefiksy(t), sel = box.querySelector('.mp-k'), i, wynik, mapa, opis;
        for (var k0 = -3; k0 <= 10; k0++) sel.add(new Option(zn(k0), k0, false, k0 === Number(box.dataset.k)));
        function rysuj() {
            var k = Number(sel.value);
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (j) { return j === i ? 'w-zakresie' : ''; }) +
                wiersz('P', P.map(function (x, j) { return j <= i ? x : null; }), 0, function (j) { return j > i ? 'puste' : j === i ? 'p-r' : i > 0 && P[j] === P[i] - k ? 'p-l' : ''; });
            box.querySelector('.anim-zm').innerHTML = '<span>wynik = <b>' + wynik + '</b></span>' + Array.from(mapa).map(function (e) { return '<span' + (i > 0 && e[0] === P[i] ? ' class="swiezy"' : '') + '>ile[' + zn(e[0]) + '] = <b>' + e[1] + '</b></span>'; }).join('');
            box.querySelector('.anim-stan').innerHTML = opis;
        }
        function reset() { i = 0; wynik = 0; mapa = new Map([[0, 1]]); opis = 'Start: w mapie jest tylko pusty prefiks, ile[0] = 1.'; rysuj(); }
        function krok() {
            if (i >= n) return;
            i++;
            var k = Number(sel.value), szuk = P[i] - k, ile = mapa.get(szuk) || 0;
            wynik += ile;
            mapa.set(P[i], (mapa.get(P[i]) || 0) + 1);
            opis = 'Suma to ' + zn(P[i]) + '. Szukam wcześniejszej sumy ' + zn(P[i]) + ' − ' + naw(k) + ' = <b>' + zn(szuk) + '</b>. ' + (ile ? 'Była ' + ile + ' ' + odmiana(ile, 'raz', 'razy', 'razy') + ', więc wynik rośnie o ' + ile + '.' : 'Nie było takiej.') + ' Potem dopisuję ' + zn(P[i]) + ' do mapy.' + (i === n ? ' Koniec: <b>' + wynik + '</b> ' + odmiana(wynik, 'fragment', 'fragmenty', 'fragmentów') + ' o sumie ' + zn(k) + '.' : '');
            rysuj();
        }
        var stop = sterowanie(box, { krok: krok, reset: reset, koniec: function () { return i >= n; }, tempo: 2600 });
        sel.addEventListener('change', function () { stop(); reset(); });
        reset();
    });

    /* 9 · Reszty sum prefiksowych */
    ramki('w-reszty', function (box) {
        var t = liczby(box), P = prefiksy(t), sk = box.querySelector('.rs-k');
        function rysuj() {
            var k = Number(sk.value), r = P.map(function (x) { return x % k; }), ile = {};
            r.forEach(function (x) { ile[x] = (ile[x] || 0) + 1; });
            var kol = function (x) { return ile[x] > 1 ? KOLORY[x % KOLORY.length] : ''; };
            var styl = function (i) { var c = kol(r[i]); return c ? '--kr:' + c : ''; }, kl = function (i) { return kol(r[i]) ? 'kolor' : ''; };
            box.querySelector('.rs-k-w').textContent = k;
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1) + wiersz('P', P, 0, kl, styl) + wiersz('%' + k, r, 0, kl, styl);
            var suma = 0, wz = [];
            Object.keys(ile).forEach(function (x) { var g = ile[x]; if (g > 1) { suma += g * (g - 1) / 2; wz.push(kafel('reszta ' + x + ': ' + g + ' razy', g + ' · ' + (g - 1) + ' / 2 = ' + g * (g - 1) / 2, kol(x))); } });
            box.querySelector('.kafle').innerHTML = wz.join('');
            box.querySelector('.anim-stan').innerHTML = suma ? 'Fragmentów o sumie podzielnej przez ' + k + ' jest <b>' + suma + '</b>.' + (k === 1 ? ' Przez 1 dzieli się wszystko, więc to po prostu liczba wszystkich fragmentów.' : '') : 'Wszystkie reszty są różne, więc żaden fragment nie ma sumy podzielnej przez ' + k + '.';
        }
        sk.addEventListener('input', rysuj);
        rysuj();
    });
})();
