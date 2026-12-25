'use strict';
/*
 * Wspólne części generatorów sekcji „Algorytmy i struktury danych na finalistę / laureata …” na net.html:
 *   zadania-oij/algorytmy-etapy.js — sekcje OIJ,
 *   tagi-oi/algorytmy-etapy.js     — sekcje OI.
 * Są tu szablony HTML (nagłówek sekcji, lista tematów, treść okienka, samo okienko #oeOkno ze skryptem),
 * polska odmiana po liczbie i sprawdzanie linków. Dzięki temu wszystkie sekcje mają identyczny format.
 * Style .oe-* są ręcznie w net.html (sekcja „OIJ: ALGORYTMY NA FINALISTĘ / LAUREATA”).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const NET = path.join(ROOT, 'net.html');
const czytajJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ETAP = ['', 'I', 'II', 'III'];
function rzymska(n) {
    let s = '';
    for (const [w, z] of [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= w) { s += z; n -= w; }
    return s;
}

/* ── odmiana po liczbie ── */
const forma = (n, [jeden, kilka, wiele]) => (n === 1 ? jeden
    : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? kilka : wiele);
const liczbaTematow = (n) => `${n} ${forma(n, ['temat', 'tematy', 'tematów'])}`;
const liczbaZadan = (n) => `${n} ${forma(n, ['zadanie', 'zadania', 'zadań'])}`;
const wymien = (lista) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} i ${lista[lista.length - 1]}` : lista[0] || '');
/* Polska odmiana w tekstach: {{temat|tematy|tematów}} → forma dla liczby stojącej tuż przed nawiasem,
   a gdy przed nawiasem nie ma liczby — dla liczby z parametru (np. wielkiej liczby w polu paska). */
function odmien(tekst, liczba, bledy) {
    return tekst
        .replace(/(\d+)(\s+)\{\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}\}/g, (_, n, sp, a, b, c) => n + sp + forma(Number(n), [a, b, c]))
        .replace(/\{\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}\}/g, (cale, a, b, c) => {
            if (!Number.isFinite(liczba)) { bledy.push(`odmiana bez liczby: ${cale}`); return c; }
            return forma(liczba, [a, b, c]);
        });
}

/* Dopisuje do kluczy tematy, bez których dany temat nie działa (wymaga: klucz → [klucze]). */
function domknij(klucze, wymaga) {
    const wynik = new Set(klucze);
    const stos = [...wynik];
    while (stos.length) for (const w of wymaga[stos.pop()] || []) if (!wynik.has(w)) { wynik.add(w); stos.push(w); }
    return [...wynik];
}

/* ── linki: lekcje (/c++_logika/plik.html#kotwica, /algorytmy/plik.html#kotwica) i kompendium (#temat=kategoria/temat) muszą istnieć ── */
const tdxSlug = (s) => String(s || '')
    .replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (c) => 'acelnoszzACELNOSZZ'['ąćęłńóśźżĄĆĘŁŃÓŚŹŻ'.indexOf(c)])
    .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
let kompendium = null; // "kategoria/temat" -> czy temat ma treść
const kotwiceLekcji = new Map(); // plik -> Set(id)
function sprawdzLink(url, gdzie, bledy) {
    if (!kompendium) {
        kompendium = new Map();
        for (const c of czytajJson(path.join(ROOT, 'network-data.json'))) {
            for (const t of c.topics) {
                const nazwa = typeof t === 'string' ? t : t.name;
                const tresc = typeof t !== 'string' && (t.sections || []).some((s) => (s.links || []).length + (s.tasks || []).length + (s.videos || []).length > 0);
                kompendium.set(`${tdxSlug(c.cat)}/${tdxSlug(nazwa)}`, !!tresc);
            }
        }
    }
    let m;
    if ((m = url.match(/^\/((?:c\+\+_logika|algorytmy)\/[\w-]+\.html)#([\w-]+)$/))) {
        if (!kotwiceLekcji.has(m[1])) {
            const p = path.join(ROOT, m[1]);
            kotwiceLekcji.set(m[1], fs.existsSync(p) ? new Set([...fs.readFileSync(p, 'utf8').matchAll(/\bid="([^"]+)"/g)].map((x) => x[1])) : null);
        }
        const ids = kotwiceLekcji.get(m[1]);
        if (!ids) bledy.push(`${gdzie}: nie ma lekcji ${m[1]}`);
        else if (!ids.has(m[2])) bledy.push(`${gdzie}: w lekcji ${m[1]} nie ma kotwicy #${m[2]}`);
    } else if ((m = url.match(/^#temat=([a-z0-9-]+\/[a-z0-9-]+)$/))) {
        if (!kompendium.has(m[1])) bledy.push(`${gdzie}: nie ma tematu kompendium ${m[1]}`);
        else if (!kompendium.get(m[1])) bledy.push(`${gdzie}: temat kompendium ${m[1]} jest pusty`);
    } else if (!/^https:\/\//.test(url)) {
        bledy.push(`${gdzie}: nieobsługiwany adres „${url}”`);
    }
}

/* ── treść okienka ── */
/* Zagadnienia pomocnicze: każde ma nazwę (link do innego tematu z tych list, do lekcji albo kompendium)
   i od razu pod nią wyjaśnienie. adresTematu(klucz) → "#oe-…", gdy temat ma swoją kartę, inaczej null. */
function pomocniczeHtml(t, { istnieje, adresTematu, bledy }) {
    if (!t.pomocnicze || !t.pomocnicze.length) return '';
    const wpisy = t.pomocnicze.map((p) => {
        const opis = p.opis ? `<span class="oe-pomoc-opis">${esc(p.opis)}</span>` : '';
        if (p.temat && !istnieje(p.temat)) bledy.push(`${t.klucz}: pomocniczy temat „${p.temat}” nie istnieje`);
        if (p.link) sprawdzLink(p.link, `${t.klucz} → „${p.nazwa}”`, bledy);
        const adres = p.temat && adresTematu(p.temat);
        let nazwa;
        if (adres) nazwa = `<a class="oe-chip oe-chip-temat" href="${esc(adres)}" title="Otwórz ten temat">${esc(p.nazwa)}</a>`;
        else if (p.link) nazwa = `<a class="oe-chip oe-chip-link" href="${esc(p.link)}">${esc(p.nazwa)}</a>`;
        else nazwa = `<span class="oe-chip">${esc(p.nazwa)}</span>`;
        return `<li>${nazwa}${opis}</li>`;
    });
    return `<div class="oe-blok"><div class="oe-etykieta">Pomaga zrozumieć</div><ul class="oe-pomoc">${wpisy.join('')}</ul></div>`;
}

function linkiHtml(t, bledy) {
    const linki = (t.linki || []).map((l) => {
        sprawdzLink(l.url, `${t.klucz} → link „${l.nazwa}”`, bledy);
        const [rodzaj, ...reszta] = l.nazwa.split(': ');
        const tekst = reszta.length ? `<small>${esc(rodzaj)}</small>${esc(reszta.join(': '))}` : esc(l.nazwa);
        return `<a class="oe-link" href="${esc(l.url)}"${/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : ''}>${tekst}<span aria-hidden="true">→</span></a>`;
    });
    return linki.length ? `<div class="oe-blok"><div class="oe-etykieta">Gdzie się tego nauczyć</div><div class="oe-linki">${linki.join('')}</div></div>` : '';
}

const pigulka = (n, opis, tytul) => `<span class="tdx-stat"${tytul ? ` title="${esc(tytul)}"` : ''}><b>${n}</b> ${esc(opis)}</span>`;

/* Zadanie na liście w okienku: nazwa + krótki opis zawodów, w dymku pełny opis. */
function zadanieHtml({ nazwa, opis, tytul, url, proba }) {
    const tresc = `<span class="oe-z-nazwa">${esc(nazwa)}</span><small>${esc(opis)}</small>`;
    const klasa = `oe-zad${proba ? ' oe-zad-proba' : ''}`;
    return url
        ? `<li><a class="${klasa}" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(tytul)} — otwórz na Szkopule">${tresc}</a></li>`
        : `<li><span class="${klasa}" title="${esc(tytul)}">${tresc}</span></li>`;
}

/* Części treści okienka; zadania to gotowe wpisy <li>. W okienku są wszystkie zadania naraz — jest tam dość miejsca. */
const czesciTresci = ({ opis, pomocnicze, etykieta, zadania, linki }) => [
    `<p class="oe-opis">${opis}</p>`,
    pomocnicze,
    `<div class="oe-blok"><div class="oe-etykieta">${etykieta} <small>${zadania.length}</small></div><ul class="oe-zadania">${zadania.join('')}</ul></div>`,
    linki,
];

/* ── lista tematów ── */
/* Wiersz tematu (przycisk otwiera okienko). id = "oe-" + klucz w adresie net.html#oe-<klucz>, który otwiera okienko.
   szczegoly: { kat, meta, tresc } — treść okienka ukryta przy wierszu; bez niej okienko bierze treść z pliku sekcji. */
function wierszHtml({ klucz, nazwa, dodatek, krotka, ile, tytulIle, maks, szczegoly }) {
    const pasek = Math.max(0.06, ile / maks).toFixed(3);
    const ukryte = szczegoly ? `
                        <div class="oe-szczegoly" hidden data-kat="${esc(szczegoly.kat)}">
                            <div class="oe-sz-meta">${szczegoly.meta}</div>
                            <div class="oe-sz-tresc">
                                ${szczegoly.tresc.join('\n                                ')}
                            </div>
                        </div>` : '';
    return `<li id="oe-${esc(klucz)}"${dodatek ? ' class="oe-dodatek"' : ''}>
                        <button type="button" class="oe-wpis" data-oe="${esc(klucz)}" aria-haspopup="dialog">
                            <span class="oe-wpis-nazwa">${esc(nazwa)}</span>${krotka}
                            <span class="oe-wpis-ile" title="${esc(tytulIle)}"><span class="oe-wpis-pasek" style="--w:${pasek}"></span><b>${ile}</b></span>
                        </button>${ukryte}
                    </li>`;
}

/* grupy: [{ nazwa, wiersze: [html] }] — puste grupy są pomijane, ale zostawiają pusty wiersz w pliku */
const katalogHtml = (grupy) => grupy.map((g) => (g.wiersze.length ? `<details class="oe-kat reveal" open>
                <summary class="oe-kat-gora"><span class="oe-kat-nazwa">${esc(g.nazwa)}</span><span class="oe-kat-ile">${liczbaTematow(g.wiersze.length)}</span><span class="oe-kat-przelacz" aria-hidden="true"></span></summary>
                <ul class="oe-wpisy">
                    ${g.wiersze.join('\n                    ')}
                </ul>
            </details>` : '')).join('\n            ');

/* Sekcja startuje zwinięta: widać nagłówek, pasek z liczbami i przycisk; wstęp, legenda i lista tematów są
   w <details class="oe-rozwin">. Rozwija ją klik w przycisk, link do sekcji (np. #finalista-oij, zakładka u góry)
   albo link do tematu (#oe-klucz) — skrypt okienka niżej.
   okienka: { kat, plik } — gdy treść okienek nie leży przy wierszach, tylko w pliku JSON (skrypt pobiera go sam). */
function sekcjaHtml({ id, rodzaj, etykieta, tytul, pasek, ile, wstep, legenda, katalog, okienka }) {
    const dane = okienka ? ` data-oe-kat="${esc(okienka.kat)}" data-oe-plik="${esc(okienka.plik)}"` : '';
    return `<div id="${id}" class="oe-sekcja oe-${rodzaj}"${dane}>
        <div class="section-header reveal">
            <span class="section-label">${esc(etykieta)}</span>
            <h2>${tytul}</h2>
        </div>
        <div class="oe-pasek reveal">
            ${pasek.map((p) => `<div class="oe-pasek-pole"><b>${p.liczba}</b><span>${p.opis}</span></div>`).join('\n            ')}
        </div>
        <details class="oe-rozwin">
        <summary class="oe-rozwin-btn"><span class="oe-rozwin-co"><span class="oe-gdy-zwiniete">Pokaż tematy i zadania</span><span class="oe-gdy-rozwiniete">Schowaj tematy i zadania</span></span><span class="oe-rozwin-ile">${liczbaTematow(ile)}</span><span class="oe-rozwin-strz" aria-hidden="true"></span></summary>
        <div class="oe-rozwin-tresc">
        <div class="section-header oe-wstep">
            ${wstep.map((p) => `<p>${p}</p>`).join('\n            ')}
        </div>
        <p class="oe-legenda"><span class="oe-legenda-klik">Kliknij temat</span>, żeby otworzyć jego okienko. ${legenda}</p>
        <div class="oe-katalog">
            ${katalog}
        </div>
        </div>
        </details>
    </div>`;
}

const metodaHtml = (tytul, akapity) => `<details class="oe-metoda reveal">
        <summary>${esc(tytul)}</summary>
        ${akapity.map((p) => `<p>${p}</p>`).join('\n        ')}
    </details>`;

/* ── okienko tematu: jedno na wszystkie sekcje (OIJ i OI) ──
   Treść bierze z ukrytego .oe-szczegoly przy wierszu albo z pliku JSON sekcji (data-oe-plik):
   { zadania: { id: "<li>…</li>" }, tematy: { klucz: { meta, tresc } } }, gdzie {{id}} w treści to miejsce na zadanie. */
const okno = `<div id="oeOkno" class="topic-detail-overlay oe-okno">
        <div class="oe-modal" role="dialog" aria-modal="true" aria-labelledby="oeOknoTytul">
            <div class="topic-detail-header">
                <div class="topic-detail-headertext">
                    <span class="topic-detail-cat" id="oeOknoKat"></span>
                    <h3 class="topic-detail-title" id="oeOknoTytul"></h3>
                    <div class="tdx-headmeta" id="oeOknoMeta"></div>
                </div>
                <button type="button" class="topic-detail-close" data-oe-zamknij aria-label="Zamknij">✕</button>
            </div>
            <div class="topic-detail-body" id="oeOknoTresc"></div>
            <div class="oe-nawigacja">
                <button type="button" class="oe-nav" data-oe-krok="-1"><span aria-hidden="true">←</span><span class="oe-nav-nazwa"></span></button>
                <span class="oe-nav-ktory" id="oeOknoKtory"></span>
                <button type="button" class="oe-nav oe-nav-dalej" data-oe-krok="1"><span class="oe-nav-nazwa"></span><span aria-hidden="true">→</span></button>
            </div>
        </div>
    </div>
    <script>
    (function () {
        var okno = document.getElementById('oeOkno');
        if (!okno) return;
        var modal = okno.querySelector('.oe-modal');
        var tresc = document.getElementById('oeOknoTresc');
        var obecny = null, skad = null, pliki = {};
        var wpis = function (klucz) { return document.querySelector('.oe-wpis[data-oe="' + klucz + '"]'); };
        var lista = function (b) { return Array.prototype.slice.call(b.closest('.oe-sekcja').querySelectorAll('.oe-wpis')); };
        function blokuj(tak) {
            var b = document.body;
            if (tak) { var p = innerWidth - document.documentElement.clientWidth; if (p > 0) b.style.paddingRight = p + 'px'; b.classList.add('modal-open'); }
            else { b.classList.remove('modal-open'); b.style.paddingRight = ''; }
        }
        /* plik z treścią okienek sekcji pobieramy raz; po błędzie następna próba pobiera go od nowa */
        function pobierz(plik) {
            if (!pliki[plik]) {
                pliki[plik] = fetch(plik).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
                pliki[plik].catch(function () { delete pliki[plik]; });
            }
            return pliki[plik];
        }
        function wstaw(kat, meta, html) {
            document.getElementById('oeOknoKat').textContent = kat;
            document.getElementById('oeOknoMeta').innerHTML = meta;
            tresc.innerHTML = html;
        }
        function pokazTresc(b, sekcja) {
            var sz = b.parentElement.querySelector('.oe-szczegoly');
            if (sz) { wstaw(sz.dataset.kat, sz.querySelector('.oe-sz-meta').innerHTML, sz.querySelector('.oe-sz-tresc').innerHTML); return; }
            var kat = sekcja.dataset.oeKat + ' · ' + b.closest('.oe-kat').querySelector('.oe-kat-nazwa').textContent;
            wstaw(kat, '', '<p class="oe-opis" role="status">Wczytuję temat…</p>');
            pobierz(sekcja.dataset.oePlik).then(function (d) {
                if (obecny !== b) return;
                var t = d.tematy[b.dataset.oe];
                wstaw(kat, t.meta, t.tresc.replace(/\\{\\{([^{}]+)\\}\\}/g, function (_, id) { return d.zadania[id]; }));
            }).catch(function () {
                if (obecny === b) wstaw(kat, '', '<p class="oe-opis" role="alert">Nie udało się wczytać tego tematu. Sprawdź połączenie z internetem.</p><div class="oe-linki"><button type="button" class="oe-link" data-oe-ponow>Spróbuj ponownie<span aria-hidden="true">↻</span></button></div>');
            });
        }
        function otworz(klucz, zFocusem) {
            var b = wpis(klucz);
            if (!b) return false;
            var li = b.parentElement, sekcja = b.closest('.oe-sekcja');
            if (!okno.classList.contains('visible')) { skad = zFocusem || document.activeElement; blokuj(true); }
            obecny = b;
            modal.className = 'oe-modal ' + (sekcja.classList.contains('oe-laureat') ? 'oe-laureat' : 'oe-finalista') + (li.classList.contains('oe-dodatek') ? ' oe-dodatek' : '');
            document.getElementById('oeOknoTytul').textContent = b.querySelector('.oe-wpis-nazwa').textContent;
            pokazTresc(b, sekcja);
            var l = lista(b), i = l.indexOf(b);
            [-1, 1].forEach(function (k) {
                var n = l[i + k], btn = modal.querySelector('[data-oe-krok="' + k + '"]');
                btn.hidden = !n;
                if (n) btn.querySelector('.oe-nav-nazwa').textContent = n.querySelector('.oe-wpis-nazwa').textContent;
            });
            document.getElementById('oeOknoKtory').textContent = (i + 1) + ' / ' + l.length;
            okno.classList.add('visible');
            modal.scrollTop = 0;
            history.replaceState(null, '', '#oe-' + klucz);
            modal.querySelector('[data-oe-zamknij]').focus({ preventScroll: true });
            return true;
        }
        function zamknij() {
            if (!okno.classList.contains('visible')) return;
            okno.classList.remove('visible');
            blokuj(false);
            if (/^#oe-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
            if (skad && skad.focus) skad.focus({ preventScroll: true });
            obecny = null;
        }
        document.addEventListener('click', function (e) {
            var b = e.target.closest('.oe-wpis');
            if (b) { otworz(b.dataset.oe, b); return; }
            if (!okno.classList.contains('visible')) return;
            if (e.target === okno || e.target.closest('[data-oe-zamknij]')) { zamknij(); return; }
            if (obecny && e.target.closest('[data-oe-ponow]')) { otworz(obecny.dataset.oe); return; }
            var k = e.target.closest('[data-oe-krok]');
            if (k && obecny) { var l = lista(obecny), n = l[l.indexOf(obecny) + Number(k.dataset.oeKrok)]; if (n) otworz(n.dataset.oe); return; }
            var a = e.target.closest('#oeOkno a[href^="#"]');
            if (!a) return;
            var h = a.getAttribute('href');
            if (/^#oe-/.test(h)) { e.preventDefault(); otworz(h.slice(4)); }
            else zamknij(); /* np. #temat=… — otworzy się okno kompendium */
        });
        document.addEventListener('keydown', function (e) {
            if (!okno.classList.contains('visible')) return;
            if (e.key === 'Escape') { e.stopImmediatePropagation(); zamknij(); }
            else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) {
                var btn = modal.querySelector('[data-oe-krok="' + (e.key === 'ArrowLeft' ? -1 : 1) + '"]');
                if (!btn.hidden) btn.click();
            } else if (e.key === 'Tab') {
                var f = Array.prototype.filter.call(modal.querySelectorAll('a[href], button'), function (x) { return !x.hidden && x.offsetParent; });
                if (!f.length) return;
                if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
                else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
            }
        }, true);
        /* zwinięte sekcje: rozwiń, gdy ktoś idzie do sekcji (link #finalista-oij / #laureat-oi, zakładka u góry
           strony) albo do tematu w niej (#oe-klucz) */
        var SEKCJA = /(finalista|laureat)-oij?\\b/;
        function rozwin(el) { var s = el && el.closest('.oe-sekcja'), d = s && s.querySelector('.oe-rozwin'); if (d) d.open = true; }
        document.addEventListener('click', function (e) {
            var a = e.target.closest('a[href^="#"], [onclick*="scrollToSection"]');
            var cel = a && (a.getAttribute('href') || a.getAttribute('onclick') || '').match(SEKCJA);
            if (cel) rozwin(document.getElementById(cel[0]));
        }, true);
        function zAdresu() {
            var m = location.hash.match(/^#oe-([\\w-]+)$/);
            if (!m || !wpis(m[1])) return;
            var kat = wpis(m[1]).closest('.oe-kat');
            if (kat) kat.open = true;
            rozwin(wpis(m[1]));
            otworz(m[1]);
        }
        window.addEventListener('hashchange', zAdresu);
        function start() {
            /* na telefonie kategorie startują zwinięte, jak w kompendium — inaczej lista ma kilka ekranów */
            if (matchMedia('(max-width: 640px)').matches) {
                Array.prototype.forEach.call(document.querySelectorAll('.oe-kat'), function (d) { d.open = false; });
            }
            /* rozwinięcie sekcji od razu pobiera treść jej okienek, żeby klik w temat nie czekał */
            Array.prototype.forEach.call(document.querySelectorAll('.oe-sekcja[data-oe-plik] .oe-rozwin'), function (d) {
                d.addEventListener('toggle', function () { if (d.open) pobierz(d.closest('.oe-sekcja').dataset.oePlik).catch(function () {}); });
            });
            var s = location.hash.slice(1).match(SEKCJA);
            if (s && s[0] === location.hash.slice(1)) rozwin(document.getElementById(s[0]));
            zAdresu();
        }
        /* część sekcji leży w pliku niżej niż ten skrypt, więc czekamy na całą stronę */
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
        else start();
    })();
    </script>`;

/* Podmienia w net.html blok między <!-- ZNACZNIK:START … --> i <!-- ZNACZNIK:END -->. */
function wstawDoStrony(znacznik, html) {
    const net = fs.readFileSync(NET, 'utf8');
    const re = new RegExp(`<!-- ${znacznik}:START[\\s\\S]*?<!-- ${znacznik}:END -->`);
    if (!re.test(net)) {
        console.error(`Brak znaczników <!-- ${znacznik}:START … ${znacznik}:END --> w net.html`);
        process.exit(1);
    }
    fs.writeFileSync(NET, net.replace(re, () => html));
}

module.exports = {
    ROOT, czytajJson, esc, ETAP, rzymska, forma, liczbaTematow, liczbaZadan, wymien, odmien, domknij,
    pomocniczeHtml, linkiHtml, pigulka, zadanieHtml, czesciTresci, wierszHtml, katalogHtml, sekcjaHtml, metodaHtml, okno, wstawDoStrony,
};
