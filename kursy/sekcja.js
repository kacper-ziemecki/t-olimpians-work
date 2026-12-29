/* Sekcja „Ciężko dostępne i high quality kursy” (net.html#kursy).
   Dane: /kursy/kursy.json (pisze je `node kursy/narzedzia.js zapisz`), wygląd: sekcja.css.
   Układ: po lewej karta kursu, po prawej oś czasu z rozwijanymi zajęciami.
   Trzy wersje karty do wyboru — ?karta=1|2|3 w adresie: 1 klawisze, 2 miesiące, 3 następne zadanie. */
(function () {
    'use strict';

    var KOLORY = ['#7DC48F', '#6CC2CC', '#AEB3EC', '#D9C463', '#DDA95F', '#E08C9A', '#C79AD8'];
    var POZIOM = { latwe: 'łatwe', srednie: 'średnie', trudne: 'trudne' };
    var MIESIAC = { '09': 'Wrzesień', '10': 'Październik', '11': 'Listopad', '12': 'Grudzień', '01': 'Styczeń', '02': 'Luty' };
    var KLODKA = '<svg class="kh-klodka" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="10.5" rx="3" fill="currentColor"/></svg>';

    var host = document.getElementById('kursy');
    if (!host) return;

    var kursy = [], kurs = null, otwarte = [0];      // otwarte: numery rozwiniętych zajęć
    var wersja = Number(new URLSearchParams(location.search).get('karta')) || 1;

    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    // zadania zaliczone w sprawdzarce (zadania-tematowe-app) w tej przeglądarce
    function zrobione() { try { return new Set(JSON.parse(localStorage.getItem('tolimpians:solved') || '[]')); } catch (e) { return new Set(); } }
    function ile(zadania, z) { return zadania.filter(function (x) { return z.has(x.id); }).length; }
    function kolor(i) { return KOLORY[i % KOLORY.length]; }
    function wszystkie() { return [].concat.apply([], kurs.zajecia.map(function (z) { return z.zadania; })); }
    function nr(i) { return i === kurs.zajecia.length - 1 ? '★' : String(i + 1); }

    function wiersz(z, i, gotowe) {
        var ok = gotowe.has(z.id);
        return '<li class="kh-z' + (ok ? ' ok' : '') + '">' +
            '<a class="kh-z-l" href="/zadania-tematowe-app/zadania.html#' + esc(z.id) + '">' +
                '<span class="kh-z-n" aria-hidden="true">' + (ok ? '✓' : i + 1) + '</span>' +
                '<span class="kh-z-t">' + esc(z.nazwa) + (ok ? '<span class="kh-ukryte"> — zaliczone</span>' : '') + '</span>' +
                '<span class="kh-z-p" data-p="' + esc(z.poziom) + '">' + (POZIOM[z.poziom] || '') + '</span>' +
            '</a>' +
            '<a class="kh-z-o" href="' + esc(z.szkopul) + '" target="_blank" rel="noopener" title="Oryginał na Szkopule — trzeba mieć konto w kursie" aria-label="' + esc(z.nazwa) + ' — oryginał na Szkopule">Szkopuł ↗</a>' +
        '</li>';
    }
    function lista(zaj, gotowe) { return '<ol class="kh-lista">' + zaj.zadania.map(function (z, i) { return wiersz(z, i, gotowe); }).join('') + '</ol>'; }

    function naglowek() {
        return '<div class="kh-glowa">' +
            '<span class="section-label">Kursy</span>' +
            '<h2 id="kursy-tytul">Ciężko dostępne i <span>high quality</span> kursy</h2>' +
            '<p>Całe kursy z zadaniami, które wyślesz i sprawdzisz u nas. Każde ma testy, limit czasu i gotowe rozwiązanie do porównania.</p>' +
        '</div>';
    }
    function pasek(a, b) { return '<span class="kh-pasek" aria-hidden="true"><i style="width:' + (b ? Math.round(100 * a / b) : 0) + '%"></i></span>'; }

    // ── karta kursu ──
    function wynik(n, w) {
        return '<div class="kh2-postep"><span><b>' + n + '</b> z ' + w + ' zaliczonych</span><span>' + Math.round(100 * n / w) + '%</span></div>' + pasek(n, w);
    }
    // 1: grafitowe klawisze zajęć; zielenieją dopiero, gdy zajęcia są zrobione
    function klawisze(gotowe) {
        return '<div class="kh2-klawisze">' + kurs.zajecia.map(function (x, i) {
            var ok = ile(x.zadania, gotowe) === x.zadania.length;
            return '<button type="button" class="kh2-k' + (ok ? ' ok' : '') + '" data-i="' + i + '" title="' + esc(x.nazwa) + '" aria-label="Pokaż zajęcia: ' + esc(x.nazwa) + (ok ? ' (zrobione)' : '') + '">' + nr(i) + '</button>';
        }).join('') + '</div>' + wynik(ile(wszystkie(), gotowe), wszystkie().length);
    }
    // 2: miesiące z liczbą zaliczonych zadań
    function miesiace(gotowe) {
        var m = [];
        kurs.zajecia.forEach(function (x, i) {
            var kod = x.data.split('.')[1], o = m[m.length - 1];
            if (!o || o.kod !== kod) m.push(o = { kod: kod, i: i, zadania: [] });
            o.zadania = o.zadania.concat(x.zadania);
        });
        return '<div class="kh2-miesiace">' + m.map(function (o) {
            var n = ile(o.zadania, gotowe);
            return '<button type="button" class="kh2-m" data-i="' + o.i + '" aria-label="Pokaż zajęcia: ' + MIESIAC[o.kod] + ', zaliczone ' + n + ' z ' + o.zadania.length + '"><span>' + MIESIAC[o.kod] + '</span>' + pasek(n, o.zadania.length) + '<b>' + n + '/' + o.zadania.length + '</b></button>';
        }).join('') + '</div>' + wynik(ile(wszystkie(), gotowe), wszystkie().length);
    }
    // 3: wynik na ekranie i przejście do pierwszego niezaliczonego zadania
    function nastepne(gotowe) {
        var w = wszystkie(), n = ile(w, gotowe), dalej = w.find(function (x) { return !gotowe.has(x.id); });
        return '<div class="kh2-ekran"><div class="kh2-e-w"><b>' + n + '</b><span>z ' + w.length + ' zadań<br>za Tobą</span></div>' +
            '<div class="kh2-e-s" aria-hidden="true">' + kurs.zajecia.map(function (x) {
                return '<i style="--p:' + Math.round(100 * ile(x.zadania, gotowe) / x.zadania.length) + '%"></i>';
            }).join('') + '</div></div>' +
            (dalej ? '<div class="kh2-n"><small>Następne zadanie</small><b>' + esc(dalej.nazwa) + '</b></div>' +
                '<a class="kh2-start" href="/zadania-tematowe-app/zadania.html#' + esc(dalej.id) + '">' + (n ? 'Rozwiązuj dalej' : 'Zacznij kurs') + '</a>'
                : '<div class="kh2-n"><b>Cały kurs zrobiony</b></div>');
    }
    function karta(gotowe) {
        return '<div class="kh2-okladka"><h3>' + esc(kurs.nazwa) + '</h3><p>' + esc(kurs.opis) + '</p>' +
            ({ 2: miesiace, 3: nastepne }[wersja] || klawisze)(gotowe) + '</div>';
    }

    // plan zajęć: oś czasu z miesiącami, zajęcia rozwijane w miejscu
    function plan(gotowe) {
        var mies = '';
        return '<div class="kh2-kurs"><div class="kh2-lewa">' + karta(gotowe) +
            kursy.filter(function (k) { return !k.dostepny; }).map(function (k) {
                return '<div class="kh2-zamek">' + KLODKA + '<span><b>' + esc(k.nazwa) + '</b><small>Na razie niedostępny</small></span></div>';
            }).join('') + '</div>' +
            '<div class="kh2-os">' + kurs.zajecia.map(function (x, i) {
                var m = x.data.split('.')[1], n = ile(x.zadania, gotowe), h = '';
                if (m !== mies) { mies = m; h = '<div class="kh2-mies">' + MIESIAC[m] + '</div>'; }
                return h + '<details class="kh2-z" data-i="' + i + '"' + (otwarte.indexOf(i) >= 0 ? ' open' : '') + ' style="--c:' + kolor(i) + '">' +
                    '<summary><span class="kh2-kulka">' + (n === x.zadania.length ? '✓' : nr(i)) + '</span>' +
                    '<span class="kh2-s"><b>' + esc(x.nazwa) + '</b><small>' + esc(x.opis) + '</small></span>' +
                    '<span class="kh2-prawo"><span class="kh2-data">' + esc(x.data) + '</span>' + pasek(n, x.zadania.length) + '<span class="kh2-ile">' + n + '/' + x.zadania.length + '</span></span></summary>' +
                    lista(x, gotowe) + '</details>';
            }).join('') + '</div></div>';
    }

    function rysuj() {
        var gotowe = zrobione();
        host.innerHTML = naglowek() + plan(gotowe) +
            '<p class="kh-stopka">Treści i testy napisaliśmy sami na podstawie zadań z kursu. „Szkopuł ↗” prowadzi do oryginału — zobaczysz go, jeśli masz konto w tym kursie.</p>';
    }

    // klawisz albo miesiąc na karcie kursu otwiera zajęcia i przewija do nich
    host.addEventListener('click', function (e) {
        var k = e.target.closest('.kh2-okladka button[data-i]');
        if (!k) return;
        var z = host.querySelector('.kh2-z[data-i="' + k.dataset.i + '"]');
        z.open = true;
        z.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        z.querySelector('summary').focus({ preventScroll: true });
    });
    // powrót ze sprawdzarki: odśwież zaliczone zadania
    window.addEventListener('pageshow', function (e) {
        if (!e.persisted || !kurs) return;
        otwarte = [].map.call(host.querySelectorAll('.kh2-z[open]'), function (d) { return Number(d.dataset.i); });
        rysuj();
    });

    // link …#kursy: sekcje wyżej zmieniają wysokość w trakcie wczytywania, więc poprawiaj pozycję, dopóki ktoś sam nie ruszy strony
    function doKursow() {
        var wejscie = performance.getEntriesByType('navigation')[0];
        if (location.hash !== '#kursy' || (wejscie && wejscie.type === 'back_forward')) return;
        var wjazd = host.closest('.reveal');      // bez animacji wjazdu, która przesunęłaby cel
        if (wjazd) { wjazd.style.transition = 'none'; wjazd.classList.add('visible'); }
        var ruch = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
        var ro = new ResizeObserver(function () { host.scrollIntoView({ behavior: 'instant' }); });
        function stop() { ro.disconnect(); ruch.forEach(function (r) { removeEventListener(r, stop); }); }
        ruch.forEach(function (r) { addEventListener(r, stop, { passive: true }); });
        ro.observe(document.body);
        setTimeout(stop, 4000);
    }

    fetch('/kursy/kursy.json', { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
    }).then(function (d) {
        kursy = d;
        kurs = d.find(function (k) { return k.dostepny; });
        rysuj();
        doKursow();
    }).catch(function () {
        host.innerHTML = naglowek() + '<p class="kh-stopka">Nie udało się wczytać kursów. Odśwież stronę.</p>';
    });
})();
