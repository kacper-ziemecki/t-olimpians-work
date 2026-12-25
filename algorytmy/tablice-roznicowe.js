/* Lekcja „Tablice różnicowe”: interaktywne ramki. Każda czyta swoje dane z data-… i rysuje się sama. Wspólne klocki: ramki.js. */
(function () {
    'use strict';
    var W = window.Ramki, KOLORY = W.KOLORY, odmiana = W.odmiana, los = W.los, zn = W.zn, naw = W.naw, liczby = W.liczby,
        ramki = W.ramki, wiersz = W.wiersz, kafel = W.kafel, sterowanie = W.sterowanie, paraSuwakow = W.paraSuwakow;

    function zera(n) { return new Array(n).fill(0); }
    function plus(x) { return x > 0 ? '+' + x : zn(x); }
    // różnice ciągu t; zKoncem: także zejście do zera za ostatnią liczbą
    function roznice(t, zKoncem) {
        var d = t.map(function (x, i) { return x - (i ? t[i - 1] : 0); });
        if (zKoncem) d.push(-t[t.length - 1]);
        return d;
    }
    function sumy(d, n) { var s = 0; return d.slice(0, n).map(function (x) { s += x; return s; }); }
    function losowyKawalek(n) { var a = los(1, n), b = los(1, n); return [Math.min(a, b), Math.max(a, b)]; }
    // słupki od zera w górę; kolor(i) dla słupka numer i (od 1)
    function slupki(t, kolor, opis) {
        var n = t.length, mx = Math.max.apply(null, t.concat([5])), H = 170, szer = 560, krok = szer / n;
        var s = '<svg viewBox="0 0 ' + szer + ' ' + (H + 26) + '" role="img" aria-label="' + opis + ': ' + t.join(', ') + '">';
        t.forEach(function (x, i) {
            var h = x / mx * (H - 22), lewy = i * krok + 5;
            s += '<rect class="sl-slup" x="' + lewy + '" y="' + (H - h) + '" width="' + (krok - 10) + '" height="' + Math.max(h, 2) + '" rx="5" style="fill:' + kolor(i + 1) + '"/>' +
                '<text class="kr-w" x="' + (lewy + krok / 2 - 5) + '" y="' + (H - h - 7) + '">' + zn(x) + '</text><text class="kr-i" x="' + (lewy + krok / 2 - 5) + '" y="' + (H + 19) + '">' + (i + 1) + '</text>';
        });
        return s + '</svg>';
    }
    // rząd przycisków + / − pod rysunkiem; zmien(i, o)
    function plusMinus(el, n, zmien) {
        el.innerHTML = zera(n).map(function (x, i) {
            return '<div class="kr-kol"><button type="button" data-z="1" data-i="' + i + '" aria-label="Zwiększ liczbę ' + (i + 1) + '">+</button><b></b><button type="button" data-z="-1" data-i="' + i + '" aria-label="Zmniejsz liczbę ' + (i + 1) + '">−</button><i>' + (i + 1) + '</i></div>';
        }).join('');
        el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) zmien(Number(b.dataset.i), Number(b.dataset.z)); });
    }

    /* 1 · Słupki i ich różnice */
    ramki('w-roznice', function (box) {
        var start = liczby(box), t = start.slice(), n = t.length, ruszone = [];
        var rys = box.querySelector('.sl-rys'), stan = box.querySelector('.anim-stan'), licz = document.createElement('div');
        licz.className = 'kr-liczby';
        rys.after(licz);
        function rysuj(tekst) {
            rys.innerHTML = slupki(t, function (i) { return ruszone[0] === i ? '#5a9e6c' : '#3f5a49'; }, 'Wysokości słupków');
            licz.querySelectorAll('b').forEach(function (b, i) { b.textContent = t[i]; });
            box.querySelector('.pr-tablice').innerHTML = wiersz('a', t, 1, function (i) { return ruszone[0] === i ? 'w-zakresie' : ''; }) +
                wiersz('D', roznice(t), 1, function (i) { return ruszone[0] === i ? 'p-r' : ruszone[0] + 1 === i ? 'p-l' : ''; });
            stan.innerHTML = tekst;
        }
        plusMinus(licz, n, function (i, o) {
            if (t[i] + o < 0 || t[i] + o > 9) return;
            t[i] += o; ruszone = [i + 1];
            rysuj('a[' + (i + 1) + '] zmieniło się o ' + plus(o) + '. Dlatego D[' + (i + 1) + '] zmieniło się o <b>' + plus(o) + '</b>' +
                (i + 1 < n ? ', a D[' + (i + 2) + '] o <b>' + plus(-o) + '</b>. Reszta różnic stoi w miejscu.' : '. Prawej sąsiadki nie ma, więc zmieniła się tylko jedna różnica.'));
        });
        var powitanie = 'Kliknij + albo − pod dowolnym słupkiem.';
        sterowanie(box, {
            nowe: function () { t = t.map(function () { return los(0, 7); }); ruszone = []; rysuj(powitanie); },
            reset: function () { t = start.slice(); ruszone = []; rysuj(powitanie); },
        });
        rysuj(powitanie);
    });

    /* 2 · Dodaj v od l do r: dwa zapisy */
    ramki('w-dwa-zapisy', function (box) {
        var t = liczby(box), n = t.length, sv = box.querySelector('.dz-v');
        var odswiez = paraSuwakow(box.querySelector('.dz-l'), box.querySelector('.dz-r'), n, function (l, r) {
            var v = Number(sv.value), po = t.map(function (x, i) { return i + 1 >= l && i + 1 <= r ? x + v : x; }), D = roznice(t).concat([0]);
            D[l - 1] += v; D[r] -= v;
            box.querySelector('.dz-l-w').textContent = l;
            box.querySelector('.dz-r-w').textContent = r;
            box.querySelector('.dz-v-w').textContent = zn(v);
            box.querySelector('.pr-tablice').innerHTML = wiersz('było', t, 1) + wiersz('D', D, 1, function (i) { return i === l ? 'p-r' : i === r + 1 ? 'p-l' : ''; }) +
                wiersz('jest', po, 1, function (i) { return i >= l && i <= r ? 'w-zakresie' : ''; });
            box.querySelector('.kafle').innerHTML = kafel('pętlą po ciągu a', (r - l + 1) + ' ' + odmiana(r - l + 1, 'zmiana', 'zmiany', 'zmian'), '#d09090') +
                kafel('w tablicy D', 'D[' + l + '] ' + (v < 0 ? '−= ' + -v : '+= ' + v) + ', D[' + (r + 1) + '] ' + (v < 0 ? '+= ' + -v : '−= ' + v), '#9ccfae', true);
            box.querySelector('.anim-stan').innerHTML = v === 0 ? 'Dodajemy zero, więc nic się nie zmienia.' :
                r === n ? 'Kawałek sięga do końca. Drugi zapis trafia do pola D[' + (n + 1) + '], którego nikt już nie czyta. To nasz <b>śmietnik</b>.' :
                l === r ? 'Jedno pole: oba zapisy stoją obok siebie, w D[' + l + '] i D[' + (r + 1) + '].' :
                'Pierwsze pole bez dodatku to <b>' + (r + 1) + '</b>, dlatego tam wpisujemy odwrotną zmianę.';
        });
        sv.addEventListener('input', odswiez);
    });

    /* 3 · Notatki, a potem odtwarzanie */
    ramki('w-operacje', function (box) {
        var n = Number(box.dataset.n), start = box.dataset.v.split(',').map(function (x) { return x.split('-').map(Number); }), ops = start, krok, D, a, suma;
        function rysuj(tekst) {
            var q = ops.length, ost = krok > 0 && krok <= q ? ops[krok - 1] : null, pole = krok - q;
            box.querySelector('.anim-zm').innerHTML = ops.map(function (o, i) { return '<span' + (i === krok - 1 ? ' class="swiezy"' : '') + (i >= krok ? ' style="opacity:.5"' : '') + '>' + (i < krok ? '✓ ' : '') + 'od ' + o[0] + ' do ' + o[1] + ': <b>+' + o[2] + '</b></span>'; }).join('') +
                (krok >= q ? '<span>suma = <b>' + suma + '</b></span>' : '');
            box.querySelector('.pr-tablice').innerHTML = wiersz('D', D, 1, function (i) { return ost ? (i === ost[0] ? 'p-r' : i === ost[1] + 1 ? 'p-l' : '') : pole > 0 && i === pole ? 'p-r' : ''; }) +
                wiersz('a', a, 1, function (i) { return i > pole ? 'puste' : i === pole ? 'w-zakresie' : ''; });
            box.querySelector('.anim-stan').innerHTML = tekst;
        }
        function reset() { krok = 0; suma = 0; D = zera(n + 1); a = zera(n).map(function () { return null; }); rysuj('Start: same zera w D. Najpierw wszystkie operacje, po dwa zapisy na każdą.'); }
        function dalej() {
            var q = ops.length;
            if (krok >= q + n) return;
            krok++;
            if (krok <= q) {
                var o = ops[krok - 1];
                D[o[0] - 1] += o[2]; D[o[1]] -= o[2];
                rysuj('Operacja ' + krok + ': D[' + o[0] + '] += ' + o[2] + ' oraz D[' + (o[1] + 1) + '] −= ' + o[2] + '.' + (krok === q ? ' To już wszystkie. Teraz odtwarzamy: suma idzie od lewej do prawej.' : ''));
            } else {
                var i = krok - q, przed = suma;
                suma += D[i - 1]; a[i - 1] = suma;
                rysuj('Pole ' + i + ': suma = ' + przed + ' + ' + naw(D[i - 1]) + ' = <b>' + suma + '</b>' + (i === n ? '. Gotowe! Pola D[' + (n + 1) + '] nie czytamy.' : '. Jaka będzie suma na polu ' + (i + 1) + '?'));
            }
        }
        sterowanie(box, {
            krok: dalej, reset: reset, koniec: function () { return krok >= ops.length + n; }, tempo: 1500,
            nowe: function () { ops = zera(3).map(function () { return losowyKawalek(n).concat([los(1, 6)]); }); reset(); },
        });
        reset();
    });

    /* 4 · n · q kontra n + q */
    ramki('w-tempo', function (box) {
        W.tempo(box, { petla: 'pętla', szybko: 'różnice', kto: 'Tablica różnicowa', malo: 'Tu różnica jest mała. Przy tak niewielu operacjach wystarczy zwykła pętla.' });
    });

    /* 5 · Ile przedziałów naraz */
    ramki('w-naraz', function (box) {
        var n = Number(box.dataset.n), start = box.dataset.v.split(',').map(function (x) { return x.split('-').map(Number); }), prz = start, sk = box.querySelector('.nr-k');
        function rysuj() {
            var k = Number(sk.value), D = zera(n + 1);
            prz.forEach(function (p) { D[p[0] - 1]++; D[p[1]]--; });
            var ile = sumy(D, n), dobre = [], seria = 0, rekord = 0;
            ile.forEach(function (x, i) { if (x >= k) { dobre.push(i + 1); seria++; } else seria = 0; rekord = Math.max(rekord, seria); });
            box.querySelector('.nr-k-w').textContent = k;
            box.querySelector('.nr-paski').innerHTML = '<div class="nr-siatka" style="--n:' + n + '">' + prz.map(function (p, i) {
                return '<span class="nr-pas" style="grid-row:' + (i + 1) + ';grid-column:' + p[0] + '/' + (p[1] + 1) + ';--k:' + KOLORY[i % KOLORY.length] + '">' + p[0] + '–' + p[1] + '</span>';
            }).join('') + ile.map(function (x, i) { return '<span class="nr-ile' + (x >= k ? ' dobre' : '') + '" style="grid-row:' + (prz.length + 1) + '"><b>' + x + '</b><i>' + (i + 1) + '</i></span>'; }).join('') + '</div>';
            box.querySelector('.pr-tablice').innerHTML = wiersz('D', D, 1, function (i) { return D[i - 1] > 0 ? 'p-r' : D[i - 1] < 0 ? 'p-l' : ''; });
            box.querySelector('.kafle').innerHTML = kafel('dni z licznikiem ≥ ' + k, dobre.length, '#9ccfae', true) + kafel('największy tłok', Math.max.apply(null, ile), '#d5b493') + kafel('najdłuższa seria', rekord, '#a9cfb3');
            box.querySelector('.anim-stan').innerHTML = dobre.length ? 'Co najmniej ' + k + ' naraz: ' + (dobre.length === 1 ? 'dzień' : 'dni') + ' <b>' + dobre.join(', ') + '</b>.' : 'W żadnym dniu licznik nie doszedł do ' + k + '.';
        }
        sk.addEventListener('input', rysuj);
        sterowanie(box, { nowe: function () { prz = zera(4).map(function () { return losowyKawalek(n); }).sort(function (a, b) { return a[0] - b[0]; }); rysuj(); }, reset: function () { prz = start; rysuj(); } });
        rysuj();
    });

    /* 6 · Przedział na kółku */
    ramki('w-kolko', function (box) {
        var n = Number(box.dataset.n), sl = box.querySelector('.ko-l'), sr = box.querySelector('.ko-r');
        function rysuj() {
            var l = Number(sl.value), r = Number(sr.value), wSrodku = function (i) { return l <= r ? i >= l && i <= r : i >= l || i <= r; }, D = zera(n + 1);
            D[l - 1]++; D[r]--; if (l > r) { D[0]++; D[n]--; }
            box.querySelector('.ko-l-w').textContent = l;
            box.querySelector('.ko-r-w').textContent = r;
            var s = '<svg viewBox="0 0 300 220" role="img" aria-label="Kółko z ' + n + ' polami, zaznaczone pola od ' + l + ' do ' + r + '"><circle class="kr-zero" cx="150" cy="110" r="78" fill="none"/>';
            for (var i = 1; i <= n; i++) {
                var kat = (i - 1) / n * 2 * Math.PI - Math.PI / 2 + Math.PI / n, x = 150 + 78 * Math.cos(kat), y = 110 + 78 * Math.sin(kat), pierwszy = l > r && i <= r;
                s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="19" class="ko-pole" style="' + (wSrodku(i) ? 'fill:' + (pierwszy ? '#8a6544' : '#4c8a60') : '') + '"/><text class="kr-w" x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '">' + i + '</text>';
            }
            s += '<line class="ko-ciecie" x1="150" x2="150" y1="8" y2="62"/></svg>';
            box.querySelector('.ko-rys').innerHTML = s;
            box.querySelector('.pr-tablice').innerHTML = wiersz('D', D, 1, function (i) { return D[i - 1] > 0 ? 'p-r' : D[i - 1] < 0 ? 'p-l' : ''; });
            box.querySelector('.anim-stan').innerHTML = l <= r ? 'l ≤ r: zwykły kawałek, nie przechodzi przez kreskę między ' + n + ' a 1.' :
                'l > r: przedział przechodzi przez kreskę. Dzielimy go na <b>' + l + '–' + n + '</b> (zielone) i <b>1–' + r + '</b> (brązowe).';
        }
        sl.addEventListener('input', rysuj); sr.addEventListener('input', rysuj);
        rysuj();
    });

    /* 7 · Wędrówka po zdarzeniach */
    ramki('w-mapa', function (box) {
        var start = box.dataset.v.split(',').map(function (x) { return x.split('-').map(Number); }), prz = start, k = Number(box.dataset.k), zd, i, ile, razem, dl;
        function rysuj(tekst) {
            var szer = 620, X = function (x) { return 14 + x / 1000 * (szer - 28); }, H = 26 + prz.length * 20;
            var s = '<svg viewBox="0 0 ' + szer + ' ' + (H + 30) + '" role="img" aria-label="Przedziały na osi od 0 do 1000">';
            for (var j = 1; j <= i && j < zd.length; j++) if (zd[j - 1].po >= k) s += '<rect class="mp-dobre" x="' + X(zd[j - 1].x) + '" y="6" width="' + (X(zd[j].x) - X(zd[j - 1].x)) + '" height="' + (H - 6) + '"/>';
            prz.forEach(function (p, j) { s += '<line x1="' + X(p[0]) + '" x2="' + X(p[1]) + '" y1="' + (20 + j * 20) + '" y2="' + (20 + j * 20) + '" stroke="' + KOLORY[j % KOLORY.length] + '" stroke-width="7" stroke-linecap="round"/>'; });
            s += '<line class="mp-linia" x1="14" x2="' + (szer - 14) + '" y1="' + H + '" y2="' + H + '"/>';
            zd.forEach(function (z, j) { s += '<circle cx="' + X(z.x) + '" cy="' + H + '" r="' + (j === i ? 8 : 5) + '" fill="' + (j === i ? '#9ccfae' : j < i ? '#74b68c' : '#5b6a61') + '"/>'; });
            if (i >= 0) s += '<line class="mp-palec" x1="' + X(zd[i].x) + '" x2="' + X(zd[i].x) + '" y1="4" y2="' + H + '"/><text class="kr-w" x="' + Math.max(30, Math.min(szer - 30, X(zd[i].x))) + '" y="' + (H + 25) + '">' + zd[i].x + '</text>';
            box.querySelector('.mp-os').innerHTML = s + '</svg>';
            box.querySelector('.anim-zm').innerHTML = zd.map(function (z, j) { return '<span' + (j === i ? ' class="swiezy"' : '') + '>D[' + z.x + '] = <b>' + zn(z.z) + '</b></span>'; }).join('') + '<span>ile = <b>' + ile + '</b></span><span>razem = <b>' + razem + '</b></span>';
            box.querySelector('.anim-stan').innerHTML = tekst;
        }
        function reset() {
            var m = {};
            prz.forEach(function (p) { m[p[0]] = (m[p[0]] || 0) + 1; m[p[1]] = (m[p[1]] || 0) - 1; });
            var s = 0;
            zd = Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).map(function (x) { s += m[x]; return { x: x, z: m[x], po: s }; });
            i = -1; ile = 0; razem = 0;
            rysuj('Mierzymy, jak długo trwają co najmniej <b>' + k + '</b> przedziały naraz. W mapie są tylko miejsca, w których coś się zmienia.');
        }
        function krok() {
            if (i >= zd.length - 1) return;
            i++;
            var z = zd[i], pop = i ? zd[i - 1].x : 0, stare = ile, t;
            dl = z.x - pop;
            if (stare >= k) { razem += dl; t = 'Kawałek od ' + pop + ' do ' + z.x + ' miał licznik ' + stare + ', więc doliczam <b>' + dl + '</b>. '; }
            else t = i ? 'Kawałek od ' + pop + ' do ' + z.x + ' miał licznik ' + stare + ' — za mało, nic nie doliczam. ' : 'Pierwsze zdarzenie. ';
            ile += z.z;
            rysuj(t + 'Teraz licznik: ' + stare + ' + ' + naw(z.z) + ' = <b>' + ile + '</b>.' + (i === zd.length - 1 ? ' Koniec, razem <b>' + razem + '</b>.' : ''));
        }
        sterowanie(box, {
            krok: krok, reset: reset, koniec: function () { return i >= zd.length - 1; }, tempo: 2200,
            nowe: function () { prz = zera(4).map(function () { var a = los(0, 17), d = los(2, 9); return [a * 50, Math.min(20, a + d) * 50]; }).sort(function (a, b) { return a[0] - b[0]; }); reset(); },
        });
        reset();
    });

    /* 8 · Przełączniki i granice */
    ramki('w-lampy', function (box) {
        var start = liczby(box), t = start.slice(), n = t.length, l0 = 1, r0 = n, ruchy = 0, zmienione = [];
        function rysuj(tekst) {
            var g = t.concat([0]).map(function (x, i) { return x !== (i ? t[i - 1] : 0) ? 1 : 0; });
            box.querySelector('.pr-tablice').innerHTML = wiersz('lampki', t, 1, function (i) { return (t[i - 1] ? 'swieci ' : '') + (i >= l0 && i <= r0 ? 'zaznacz' : ''); }) +
                wiersz('granice', g, 1, function (i) { return zmienione.indexOf(i) >= 0 ? 'p-l' : g[i - 1] ? 'p-r' : ''; });
            var ile = g.reduce(function (a, b) { return a + b; }, 0);
            box.querySelector('.anim-stan').innerHTML = tekst + (ile ? 'Granic jest <b>' + ile + '</b>, a jeden ruch usuwa najwyżej dwie, więc trzeba jeszcze co najmniej <b>' + ile / 2 + '</b>.' : 'Granic nie ma: <b>wszystko zgaszone</b>' + (ruchy ? ' po ' + ruchy + ' ' + odmiana(ruchy, 'ruchu', 'ruchach', 'ruchach') : '') + '!');
        }
        var odswiez = paraSuwakow(box.querySelector('.lp-l'), box.querySelector('.lp-r'), n, function (l, r) {
            l0 = l; r0 = r; zmienione = [];
            box.querySelector('.lp-l-w').textContent = l;
            box.querySelector('.lp-r-w').textContent = r;
            rysuj('');
        });
        sterowanie(box, {
            przelacz: function () { for (var i = l0 - 1; i < r0; i++) t[i] = 1 - t[i]; ruchy++; zmienione = [l0, r0 + 1]; rysuj('Zmieniły się dwie granice: ' + l0 + ' i ' + (r0 + 1) + '. '); },
            reset: function () { t = start.slice(); ruchy = 0; odswiez(); },
            nowe: function () { t = t.map(function () { return los(0, 1); }); ruchy = 0; odswiez(); },
        });
    });

    /* 9 · Najmniej ruchów: kształt z pasków */
    ramki('w-ruchy', function (box) {
        var start = liczby(box), t = start.slice(), n = t.length, licz = box.querySelector('.kr-liczby');
        function paski() { // każdy poziom dzieli się na spójne kawałki: jeden kawałek = jeden ruch
            var w = [], mx = Math.max.apply(null, t);
            for (var p = 1; p <= mx; p++) for (var i = 0; i < n; i++) if (t[i] >= p && (i === 0 || t[i - 1] < p)) { var j = i; while (j + 1 < n && t[j + 1] >= p) j++; w.push([p, i, j]); }
            return w;
        }
        function rysuj() {
            var w = paski(), mx = Math.max(4, Math.max.apply(null, t)), szer = 560, krok = szer / n, wys = 26, H = mx * wys + 6, D = roznice(t);
            var s = '<svg viewBox="0 0 ' + szer + ' ' + (H + 24) + '" role="img" aria-label="Kształt ' + t.join(', ') + ' ułożony z ' + w.length + ' pasków">';
            w.forEach(function (p, i) { s += '<rect x="' + (p[1] * krok + 3) + '" y="' + (H - p[0] * wys) + '" width="' + ((p[2] - p[1] + 1) * krok - 6) + '" height="' + (wys - 4) + '" rx="6" fill="' + KOLORY[i % KOLORY.length] + '" opacity="0.85"/>'; });
            for (var i = 0; i < n; i++) s += '<text class="kr-i" x="' + (i + 0.5) * krok + '" y="' + (H + 18) + '">' + (i + 1) + '</text>';
            box.querySelector('.ru-rys').innerHTML = s + '</svg>';
            licz.querySelectorAll('b').forEach(function (b, i) { b.textContent = t[i]; });
            box.querySelector('.pr-tablice').innerHTML = wiersz('D', D, 1, function (i) { return D[i - 1] > 0 ? 'p-r' : D[i - 1] < 0 ? 'p-l' : ''; });
            var pl = D.filter(function (x) { return x > 0; });
            box.querySelector('.anim-stan').innerHTML = pl.length ? 'Dodatnie różnice: ' + pl.join(' + ') + (pl.length > 1 ? ' = <b>' + w.length + '</b>' : '') + '. Tyle samo jest kolorowych pasków, czyli ruchów: <b>' + w.length + '</b>.' : 'Same zera, więc nie potrzeba żadnego ruchu.';
        }
        plusMinus(licz, n, function (i, o) { t[i] = Math.max(0, Math.min(7, t[i] + o)); rysuj(); });
        sterowanie(box, { nowe: function () { t = t.map(function () { return los(0, 5); }); rysuj(); }, reset: function () { t = start.slice(); rysuj(); } });
        rysuj();
    });

    /* 10 · Schody od l do r */
    ramki('w-schodki', function (box) {
        var n = Number(box.dataset.n), sk = box.querySelector('.sc-k');
        var odswiez = paraSuwakow(box.querySelector('.sc-l'), box.querySelector('.sc-r'), n, function (l, r) {
            var k = Number(sk.value), E = zera(n + 1), D = zera(n + 1), ile = r - l + 1;
            E[l - 1] += k; E[r] -= k; D[r] -= ile * k;
            var st = sumy(E, n), a = sumy(st.map(function (x, i) { return x + D[i]; }), n), w = function (i) { return i >= l && i <= r ? 'w-zakresie' : ''; };
            box.querySelector('.sc-l-w').textContent = l;
            box.querySelector('.sc-r-w').textContent = r;
            box.querySelector('.sc-k-w').textContent = k;
            box.querySelector('.sl-rys').innerHTML = slupki(a, function (i) { return i >= l && i <= r ? '#5a9e6c' : '#3f5a49'; }, 'Wysokości schodów');
            box.querySelector('.pr-tablice').innerHTML = wiersz('E', E, 1, function (i) { return i === l ? 'p-r' : i === r + 1 ? 'p-l' : ''; }) + wiersz('stopień', st, 1, w) +
                wiersz('D', D, 1, function (i) { return i === r + 1 ? 'p-l' : ''; }) + wiersz('a', a, 1, w);
            box.querySelector('.anim-stan').innerHTML = 'Trzy zapisy: E[' + l + '] += ' + k + ', E[' + (r + 1) + '] −= ' + k + ', D[' + (r + 1) + '] −= ' + (k > 1 ? ile + ' · ' + k + ' = ' : '') + '<b>' + ile * k + '</b>.' +
                (r === n ? ' Pole ' + (n + 1) + ' jest już za tablicą a, więc spadku nie widać.' : ' Na polu ' + (r + 1) + ' wracamy na ziemię.');
        });
        sk.addEventListener('input', odswiez);
    });
})();
