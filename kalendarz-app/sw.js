/* Service worker kalendarza lekcji:
   - aplikacja otwiera się też bez internetu (ostatnio zapisana wersja strony),
   - pokazuje powiadomienia push: serwer tylko „budzi” telefon, a treść pobieramy stąd (akcja pushPull),
     ikonę i obrazek z godziną lekcji rysujemy na miejscu (powiadomienia.js).
   Adres backendu przychodzi w parametrze ?api= przy rejestracji (kalendarz.html). */
importScripts('powiadomienia.js');

const CACHE = 'kalendarz-v5';
const ASSETS = ['./kalendarz.html', './manifest.webmanifest', './icons/icon-192.png?v=2', './icons/icon-512.png?v=2', './icons/badge-96.png?v=2',
    './powiadomienia.js', './powiadomienia-ui.js'];
const API = new URL(self.location.href).searchParams.get('api') || '';
const HOME = './kalendarz.html';
const PANEL = './panel.html';

// Pod jakim kluczem trzymamy kopię strony na wypadek braku internetu: kalendarz albo panel nauczyciela.
// Inne adresy w tym folderze przechodzą bez zmian (wcześniej każda strona nadpisywała kopię kalendarza).
function pageKey(url) {
    const p = new URL(url).pathname;
    if (/\/panel(\.html)?$/.test(p)) return PANEL;
    if (/\/kalendarz(\.html)?$/.test(p) || /\/kalendarz-app\/?$/.test(p)) return HOME;
    return null;
}

// Kopia odpowiedzi bez flagi „redirected” (Netlify może przekierować .html na ładny adres,
// a przekierowanej odpowiedzi nie wolno potem podać przy nawigacji).
async function cleanCopy(res) {
    return new Response(await res.blob(), { status: 200, statusText: 'OK', headers: res.headers });
}

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await Promise.all(ASSETS.map(async (url) => {
            try {
                const res = await fetch(url, { cache: 'reload' });
                if (res.ok) await cache.put(url, await cleanCopy(res));
            } catch (e) { /* bez internetu — dociągniemy później */ }
        }));
    })());
    event.waitUntil(Promise.race([kroje(), czekaj(6000)]).catch(() => {}));     // kroje pisma do obrazków na zapas
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.startsWith('kalendarz-') && k !== CACHE).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;           // serwer Google, czcionki itd. — bez zmian
    if (req.mode === 'navigate') {
        const key = pageKey(req.url);
        if (!key) return;
        // Strona: zawsze najpierw sieć (najnowsza wersja), a bez internetu — ostatnia zapisana.
        event.respondWith((async () => {
            try {
                const res = await fetch(req);
                if (res.ok && !res.redirected) {
                    const copy = res.clone();
                    caches.open(CACHE).then((c) => c.put(key, copy));
                }
                return res;
            } catch (e) {
                return (await caches.match(key)) || (await caches.match(HOME)) || Response.error();
            }
        })());
        return;
    }
    if (/\.webmanifest$|\/powiadomienia(-ui)?\.js$/.test(url.pathname)) {
        // Opis aplikacji i skrypty powiadomień: najpierw sieć. Ze starą kopią telefon nie rozpoznawał, że aplikacja jest już zainstalowana.
        event.respondWith(fetch(req).catch(async () => (await caches.match(req)) || Response.error()));
        return;
    }
    if (url.pathname.includes('/icons/')) event.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});

/* ─── powiadomienia ─── */

self.addEventListener('push', (event) => {
    event.waitUntil(onPush(event));
});

async function onPush(event) {
    let items = [];
    let again = null;                       // kolejka już pusta (inny push ją odebrał) — pokażemy ostatnie jeszcze raz, po cichu
    try { if (event.data) items = [event.data.json()]; } catch (e) { /* push bez treści */ }
    if (!items.length && API) {
        try {
            const sub = await self.registration.pushManager.getSubscription();
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 20000);
            const res = await fetch(API, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ action: 'pushPull', endpoint: sub ? sub.endpoint : '' }),
                signal: ctrl.signal
            });
            clearTimeout(timer);
            const json = await res.json();
            if (json && json.ok) {
                items = Array.isArray(json.items) ? json.items : json.n ? [json.n] : [];
                if (!items.length && json.last) again = json.last;
            }
        } catch (e) { /* serwer nie odpowiedział — pokażemy ogólne powiadomienie */ }
    }
    // otwarta aplikacja od razu się odświeża
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    wins.forEach((w) => w.postMessage({ type: 'refresh' }));
    if (again) { await show(again, false); return; }
    if (!items.length) {
        items = [{ title: 'Kalendarz lekcji', body: 'Coś się zmieniło w lekcjach — stuknij, żeby zobaczyć.', url: HOME, tag: 'kal-ogolne' }];
    }
    const aktualne = items.filter((n) => zostalo(n) > 0);                         // telefon był bez internetu: lekcja z przypomnienia już trwa
    await Promise.all((aktualne.length ? aktualne : items.slice(-1)).map((n) => show(n, true)));
}

const czekaj = (ms) => new Promise((r) => setTimeout(r, ms));
/** Ile minut zostało do lekcji z przypomnienia, licząc czas, przez który powiadomienie szło do telefonu. */
function zostalo(n) {
    return n.k === 'n30' && n.d && n.at ? Math.round(n.d.za - (Date.now() - n.at) / 60000) : Infinity;
}

/* Kroje pisma ze strony (Google Fonts) trzymamy w pamięci aplikacji — obrazek powstaje od razu i bez internetu.
   Bierzemy tylko zestawy łacińskie, bo reszta (cyrylica, grecki) nie jest potrzebna. */
const KROJE = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@500&family=JetBrains+Mono:wght@500;600;700&family=Syne:wght@700&display=swap';
let krojeGotowe = null;
function kroje() {
    krojeGotowe = krojeGotowe || (async () => {
        const cache = await caches.open(CACHE);
        const wez = async (url) => {
            const jest = await cache.match(url);
            if (jest) return jest;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Krój pisma: ' + res.status);
            await cache.put(url, res.clone());
            return res;
        };
        const css = await (await wez(KROJE)).text();
        await Promise.all([...css.matchAll(/\/\* (latin|latin-ext) \*\/\s*@font-face\s*{([^}]+)}/g)].map(async ([, , opis]) => {
            const cecha = (nazwa) => (new RegExp(nazwa + ':\\s*([^;]+)').exec(opis) || [])[1];
            const plik = await wez(/url\(([^)]+)\)/.exec(opis)[1]);
            const kroj = new FontFace(cecha('font-family').replace(/['"]/g, ''), await plik.arrayBuffer(),
                { weight: cecha('font-weight'), unicodeRange: cecha('unicode-range') });
            self.fonts.add(await kroj.load());
        }));
    })().catch((e) => { krojeGotowe = null; throw e; });
    return krojeGotowe;
}

/** Ikona i duży obrazek powiadomienia. Gdy coś nie wyjdzie albo trwa za długo, zostaje ikona aplikacji i sam tekst. */
const RYSUJE = 'image' in Notification.prototype && typeof OffscreenCanvas !== 'undefined' && typeof FontFace !== 'undefined';
async function obrazki(n) {
    if (!RYSUJE || !n.k || !n.d || !RYSUNKI.umie(n.k)) return {};
    try {
        await Promise.race([kroje(), czekaj(3500)]).catch(() => {});
        const url = async (plotno) => {
            const blob = await plotno.convertToBlob();
            return new Promise((ok, zle) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = zle; r.readAsDataURL(blob); });
        };
        return { icon: await url(RYSUNKI.ikona(n.k, n.d)), image: await url(RYSUNKI.obraz(n.k, n.d)) };
    } catch (e) {
        console.warn('Obrazek powiadomienia:', e);
        return {};
    }
}

const GUZIKI = { pokaz: 'Pokaż w kalendarzu', termin: 'Zmień termin', nowa: 'Wybierz inny termin', lekcja: 'Pokaż lekcję', dzien: 'Pokaż dzień' };

async function show(n, loud) {
    const min = zostalo(n);
    if (min < n.d?.za - 1) n = min > 0 ? { ...n, title: 'Za ' + min + ' min lekcja', d: { ...n.d, za: min } } : { ...n, title: 'Lekcja o ' + n.d.s.slice(11, 16), k: '' };
    return self.registration.showNotification(n.title || 'Kalendarz lekcji', {
        body: n.body || '',
        tag: n.tag || 'kal-' + Date.now(),
        renotify: loud,
        silent: !loud,
        lang: 'pl',
        icon: 'icons/icon-192.png?v=2',
        badge: 'icons/badge-96.png?v=2',
        actions: (n.b || []).filter((b) => GUZIKI[b]).map((b) => ({ action: b, title: GUZIKI[b] })),
        data: { url: n.url || HOME },
        ...await obrazki(n)
    });
}

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const adres = new URL((event.notification.data && event.notification.data.url) || HOME, self.registration.scope);
    if (event.action === 'termin' || event.action === 'nowa') adres.searchParams.set('zrob', event.action);   // guzik od razu otwiera okno
    const target = adres.href;
    event.waitUntil((async () => {
        const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const w of wins) {
            if (w.url.startsWith(self.registration.scope)) {
                await w.focus();
                w.postMessage({ type: 'open', url: target });
                return;
            }
        }
        await self.clients.openWindow(target);
    })());
});
