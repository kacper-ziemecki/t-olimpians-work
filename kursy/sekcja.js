/* Sekcja „Ciężko dostępne i high quality kursy” (net.html#kursy).
   Dane: /kursy/kursy.json (pisze je `node kursy/narzedzia.js zapisz`), wygląd: sekcja.css.
   Trzy wersje stylu — ?kursy=1|2|3 w adresie: 1 Pulpit, 2 Plan zajęć, 3 Kasety. */
(function () {
    'use strict';

    var KOLORY = ['#7DC48F', '#6CC2CC', '#AEB3EC', '#D9C463', '#DDA95F', '#E08C9A', '#C79AD8'];
    var POZIOM = { latwe: 'łatwe', srednie: 'średnie', trudne: 'trudne' };
    var MIESIAC = { '09': 'Wrzesień', '10': 'Październik', '11': 'Listopad', '12': 'Grudzień', '01': 'Styczeń', '02': 'Luty' };
    var KLODKA = '<svg class="kh-klodka" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="10.5" rx="3" fill="currentColor"/></svg>';

    var host = document.getElementById('kursy');
    if (!host) return;

    var styl = Number(new URLSearchParams(location.search).get('kursy')) || Number(host.dataset.styl) || 1;
    if (![1, 2, 3].includes(styl)) styl = 1;
    var kursy = [], kurs = null, wybrane = 0;

    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function odmien(n, a, b, c) { var d = n % 10, s = n % 100; return n + ' ' + (n === 1 ? a : d >= 2 && d <= 4 && (s < 12 || s > 14) ? b : c); }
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
    function liczby(gotowe) {
        var w = wszystkie();
        return '<div class="kh-liczby"><span><b>' + (kurs.zajecia.length - 1) + '</b> zajęć + contest</span><span><b>' + w.length + '</b> zadań</span><span><b>' + ile(w, gotowe) + '</b> zaliczonych</span></div>';
    }
    function pasek(a, b) { return '<span class="kh-pasek" aria-hidden="true"><i style="width:' + (b ? Math.round(100 * a / b) : 0) + '%"></i></span>'; }

    // ── 1 · Pulpit: kursy jako trzy duże klawisze, zajęcia jako klawiatura, obok ekran z zadaniami ──
    function pulpit(gotowe) {
        var z = kurs.zajecia[wybrane], n = ile(z.zadania, gotowe);
        return '<div class="kh1-kursy">' + kursy.map(function (k) {
                return k.dostepny
                    ? '<div class="kh1-kurs on"><b>' + esc(k.nazwa) + '</b><small>' + odmien(wszystkie().length, 'zadanie', 'zadania', 'zadań') + ' · otwarty</small></div>'
                    : '<div class="kh1-kurs off">' + KLODKA + '<b>' + esc(k.nazwa) + '</b><small>na razie niedostępny</small></div>';
            }).join('') + '</div>' +
            '<div class="kh1-pulpit">' +
                '<div class="kh1-klawisze" role="tablist" aria-label="Zajęcia">' + kurs.zajecia.map(function (x, i) {
                    var g = ile(x.zadania, gotowe) === x.zadania.length;
                    return '<button type="button" role="tab" class="kh1-k" id="kh1-k' + i + '" aria-controls="kh1-ekran" aria-selected="' + (i === wybrane) + '" tabindex="' + (i === wybrane ? 0 : -1) + '" data-i="' + i + '" style="--c:' + kolor(i) + '">' +
                        '<span class="kh1-k-d">' + esc(x.data) + (g ? ' ✓' : '') + '</span><span class="kh1-k-n">' + esc(x.nazwa) + '</span></button>';
                }).join('') + '</div>' +
                '<div class="kh1-ekran" id="kh1-ekran" role="tabpanel" aria-labelledby="kh1-k' + wybrane + '" style="--c:' + kolor(wybrane) + '">' +
                    '<div class="kh1-e-gora"><span class="kh1-e-nr">' + (nr(wybrane) === '★' ? 'Contest' : 'Zajęcia ' + nr(wybrane)) + ' · ' + esc(z.data) + '</span><span class="kh1-e-ile">' + n + ' / ' + z.zadania.length + '</span></div>' +
                    '<h3>' + esc(z.nazwa) + '</h3><p>' + esc(z.opis) + '</p>' + lista(z, gotowe) +
                '</div>' +
            '</div>';
    }

    // ── 2 · Plan zajęć: oś czasu z miesiącami, zajęcia rozwijane w miejscu ──
    function plan(gotowe) {
        var mies = '';
        return '<div class="kh2-kurs"><div class="kh2-lewa"><div class="kh2-okladka"><h3>' + esc(kurs.nazwa) + '</h3><p>' + esc(kurs.opis) + '</p>' + liczby(gotowe) + '</div>' +
            kursy.filter(function (k) { return !k.dostepny; }).map(function (k) {
                return '<div class="kh2-zamek">' + KLODKA + '<span><b>' + esc(k.nazwa) + '</b><small>Na razie niedostępny</small></span></div>';
            }).join('') + '</div>' +
            '<div class="kh2-os">' + kurs.zajecia.map(function (x, i) {
                var m = x.data.split('.')[1], n = ile(x.zadania, gotowe), h = '';
                if (m !== mies) { mies = m; h = '<div class="kh2-mies">' + MIESIAC[m] + '</div>'; }
                return h + '<details class="kh2-z" data-i="' + i + '"' + (i === wybrane ? ' open' : '') + ' style="--c:' + kolor(i) + '">' +
                    '<summary><span class="kh2-kulka">' + (n === x.zadania.length ? '✓' : nr(i)) + '</span>' +
                    '<span class="kh2-s"><b>' + esc(x.nazwa) + '</b><small>' + esc(x.opis) + '</small></span>' +
                    '<span class="kh2-prawo"><span class="kh2-data">' + esc(x.data) + '</span>' + pasek(n, x.zadania.length) + '<span class="kh2-ile">' + n + '/' + x.zadania.length + '</span></span></summary>' +
                    lista(x, gotowe) + '</details>';
            }).join('') + '</div></div>';
    }

    // ── 3 · Kasety: kurs jako kaseta z okładką, a pod nią karty wszystkich zajęć z widocznymi zadaniami ──
    function kasety(gotowe) {
        return '<div class="kh3-polka">' + kursy.map(function (k) {
                var czlony = k.dostepny ? ['IKOI', 'Średnia 2026/2027'] : k.nazwa.split(' - ');
                return '<div class="kh3-kaseta' + (k.dostepny ? ' on' : ' off') + '">' +
                    '<div class="kh3-naklejka"><b>' + esc(czlony[0]) + '</b><span>' + esc(czlony[1] || '') + '</span></div>' +
                    '<div class="kh3-dol">' + (k.dostepny ? '<span class="kh3-dioda"></span>Dostępny' : KLODKA + 'Na razie niedostępny') + '</div></div>';
            }).join('') + '</div>' +
            '<div class="kh3-gora"><h3>' + esc(kurs.nazwa) + '</h3>' + liczby(gotowe) + '</div>' +
            '<div class="kh-legenda" style="margin-bottom:16px"><span><i style="background:#7DC48F"></i>łatwe</span><span><i style="background:#D9C463"></i>średnie</span><span><i style="background:#E08C9A"></i>trudne</span></div>' +
            '<div class="kh3-karty">' + kurs.zajecia.map(function (x, i) {
                var n = ile(x.zadania, gotowe);
                return '<article class="kh3-karta" style="--c:' + kolor(i) + '"><header><span class="kh3-nr">' + nr(i) + '</span><div><h4>' + esc(x.nazwa) + '</h4><small>' + esc(x.data) + ' · ' + n + ' z ' + x.zadania.length + ' zaliczone</small></div></header>' + lista(x, gotowe) + '</article>';
            }).join('') + '</div>';
    }

    function rysuj() {
        var gotowe = zrobione();
        host.dataset.styl = styl;
        host.innerHTML = naglowek() + [pulpit, plan, kasety][styl - 1](gotowe) +
            '<p class="kh-stopka">Treści i testy napisaliśmy sami na podstawie zadań z kursu. „Szkopuł ↗” prowadzi do oryginału — zobaczysz go, jeśli masz konto w tym kursie.</p>';
    }

    function wybierz(i, fokus) {
        wybrane = (i + kurs.zajecia.length) % kurs.zajecia.length;
        rysuj();
        if (fokus) document.getElementById('kh1-k' + wybrane).focus({ preventScroll: true });
    }
    host.addEventListener('click', function (e) {
        var k = e.target.closest('.kh1-k');
        if (!k) return;
        wybierz(Number(k.dataset.i), true);
        // na telefonie ekran jest pod klawiaturą — pokazujemy go po wyborze zajęć
        var ekran = document.getElementById('kh1-ekran');
        if (ekran.getBoundingClientRect().top > innerHeight * 0.6) ekran.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    host.addEventListener('keydown', function (e) {
        var k = e.target.closest('.kh1-k'), o = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!k || !o) return;
        e.preventDefault();
        wybierz(wybrane + o, true);
    });
    // powrót ze sprawdzarki: odśwież zaliczone zadania
    window.addEventListener('pageshow', function (e) { if (e.persisted && kurs) rysuj(); });

    fetch('/kursy/kursy.json', { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
    }).then(function (d) {
        kursy = d;
        kurs = d.find(function (k) { return k.dostepny; });
        rysuj();
        if (location.hash === '#kursy') host.scrollIntoView();
    }).catch(function () {
        host.innerHTML = naglowek() + '<p class="kh-stopka">Nie udało się wczytać kursów. Odśwież stronę.</p>';
    });
})();
