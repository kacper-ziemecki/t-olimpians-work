/* Wspólne klocki interaktywnych ramek w lekcjach z roadmapy (algorytmy/<temat>.js): rysowanie tablic, kafelki, suwaki, przyciski. */
window.Ramki = (function () {
    'use strict';
    var KOLORY = ['#9ccfae', '#d5b493', '#b9aee0', '#86c5d8', '#d79aa8', '#cbbf74', '#8fb0e6', '#c9d6a3', '#e0a878', '#a8a8b8', '#7fd1b0', '#d8a0d0'];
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

    /* Suwaki n i q: n · q kontra n + q. slowa: { petla, szybko, kto } */
    function tempo(box, slowa) {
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
            box.querySelector('.kafle').innerHTML = kafel(slowa.petla + ': do n · q = ' + grupy(n * q), czas(n * q), '#d09090') + kafel(slowa.szybko + ': n + q = ' + grupy(n + q), czas(n + q), '#9ccfae', true);
            var razy = Math.round(n * q / (n + q));
            box.querySelector('.anim-stan').innerHTML = razy < 20 ? slowa.malo :
                slowa.kto + ' robi około <b>' + grupy(razy) + '</b> razy mniej kroków.' + (n * q <= 1e8 ? ' Obie wersje zmieszczą się w sekundzie, ale pętla już się męczy.' : ' Pętla nie zdąży w limicie 1 sekundy.');
        }
        sn.addEventListener('input', rysuj); sq.addEventListener('input', rysuj);
        rysuj();
    }

    return { KOLORY: KOLORY, odmiana: odmiana, los: los, grupy: grupy, zn: zn, naw: naw, prefiksy: prefiksy, liczby: liczby, ramki: ramki, wiersz: wiersz, kafel: kafel, sterowanie: sterowanie, paraSuwakow: paraSuwakow, tempo: tempo };
})();
