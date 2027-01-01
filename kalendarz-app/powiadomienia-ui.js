/* Powiadomienia na stronie (kalendarz.html i panel.html): karta z prośbą o zgodę i wyłączniki rodzajów powiadomień.
   Ustawienia są osobne dla każdego telefonu — trzyma je skrypt (akcja pushPrefs, pole off). */
const POWIADOMIENIA = (() => {
    const UCZEN = [['Nowa lekcja', '', ['nowa']], ['Zmiana terminu', '', ['zmiana']], ['Odwołana lekcja', '', ['odwolana']], ['Zmiana nauczyciela', '', ['nauczyciel']]];
    const NAUCZYCIEL = [['30 min przed lekcją', '', ['n30']], ['Plan dnia rano', 'o 8:00, w dni z lekcjami', ['nrano']], ['Nowa rezerwacja', '', ['nrez']],
        ['Zmiany w lekcjach', 'przeniesione, odwołane, inny nauczyciel', ['zmiana', 'odwolana', 'nauczyciel']], ['Płatności kartą', '', ['platnosc']]];
    const KLUCZ = 'tol_kal_push_off';
    const iPhone = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const jest = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    const aplikacja = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    document.head.insertAdjacentHTML('beforeend', `<style>
.pow-w { display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 8px 14px; margin-bottom: 8px; border-radius: 14px; background: #232427; cursor: pointer; }
.pow-w > span { flex: 1; min-width: 0; }
.pow-w b { display: block; font-size: 14.5px; line-height: 1.3; font-weight: 600; }
.pow-w small { display: block; font-size: 13px; line-height: 1.35; color: var(--k-ink2, #A6A298); }
.pow-p { flex: none; position: relative; width: 50px; height: 28px; padding: 0; border: 0; border-radius: 9px; background: #141517; box-shadow: inset 0 2px 0 rgba(0, 0, 0, .5); cursor: pointer; }
.pow-p::after { content: ''; position: absolute; top: 2px; left: 2px; width: 24px; height: 22px; border-radius: 7px; background: #6A6D73; box-shadow: inset 0 -3px 0 #4A4D53; transition: left .15s, background .15s; }
.pow-p[aria-checked="true"]::after { left: 24px; background: #5A9E6C; box-shadow: inset 0 -3px 0 #3D744D; }
.pow-p:focus-visible { outline: 2px solid #7DB88C; outline-offset: 2px; }
.pow-t { margin: 0 0 12px; font-size: 14px; line-height: 1.6; color: var(--k-ink2, #A6A298); }
.pow-zasl { position: fixed; inset: 0; z-index: 950; display: flex; align-items: flex-end; justify-content: center; background: rgba(18, 19, 20, .62); opacity: 0; transition: opacity .2s; }
.pow-zasl.jest { opacity: 1; }
.pow-karta { width: min(460px, 100%); max-height: 100%; overflow-y: auto; padding: 22px 20px calc(24px + env(safe-area-inset-bottom)); border-radius: 26px 26px 0 0; background: #2A2B2E; box-shadow: inset 0 1px 0 #3C3E42; color: #E9E5DB; transform: translateY(40px); transition: transform .3s cubic-bezier(.2, .9, .3, 1); }
.pow-zasl.jest .pow-karta { transform: none; }
.pow-karta:focus { outline: 0; }
body:has(.pow-zasl) #toasts { top: calc(20px + env(safe-area-inset-top)); bottom: auto; }
.pow-mini { display: flex; gap: 12px; align-items: center; margin-bottom: 18px; padding: 12px; border-radius: 16px; background: #1D1E20; }
.pow-mini canvas { flex: none; width: 46px; height: 46px; }
.pow-mini b { display: block; font-size: 14.5px; line-height: 1.3; }
.pow-mini small { font-size: 13px; color: #A6A298; }
.pow-karta h2 { margin: 0 0 6px; font: 700 20px/1.25 Syne, sans-serif; }
.pow-karta p { margin: 0 0 18px; font-size: 15px; line-height: 1.5; color: #C9C5BB; }
.pow-rz { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pow-k { height: 50px; padding: 0 8px 6px; border: 0; border-radius: 14px; background: #3D4045; color: #E9E5DB; font: 600 15px/1 "DM Sans", sans-serif; cursor: pointer; box-shadow: inset 0 -6px 0 #26282B, inset 3px 0 0 #303236, inset -3px 0 0 #303236, inset 0 2px 0 #474A50; }
.pow-k.z { background: #5A9E6C; color: #08170D; box-shadow: inset 0 -6px 0 #3D744D, inset 3px 0 0 #4B8A5C, inset -3px 0 0 #4B8A5C, inset 0 2px 0 #6DAE7E; }
.pow-k:active { transform: translateY(3px); }
.pow-k:focus-visible { outline: 2px solid #7DB88C; outline-offset: 2px; }
@media (min-width: 640px) { .pow-zasl { align-items: center; } .pow-karta { border-radius: 22px; padding-bottom: 24px; } }
@media (prefers-reduced-motion: reduce) { .pow-zasl, .pow-karta, .pow-p::after { transition: none; } }
</style>`);

    /* ─── karta z prośbą o zgodę ─── */
    /** przyklad = { k, d, tytul, opis }; wlacz() woła się od razu w kliknięciu (wymaga tego Safari). */
    function zapytaj({ przyklad, tytul, opis, wlacz, nie }) {
        if (document.querySelector('.pow-zasl')) return;
        const el = document.createElement('div');
        el.className = 'pow-zasl';
        el.innerHTML = `<div class="pow-karta" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="powTyt">
            <div class="pow-mini"><div><b>${html(przyklad.tytul)}</b><small>${html(przyklad.opis)}</small></div></div>
            <h2 id="powTyt">${html(tytul)}</h2><p>${html(opis)}</p>
            <div class="pow-rz"><button class="pow-k" type="button" data-nie>Nie teraz</button><button class="pow-k z" type="button" data-tak>Włącz</button></div></div>`;
        document.body.append(el);
        const ikona = () => { const c = RYSUNKI.ikona(przyklad.k, przyklad.d); const m = el.querySelector('.pow-mini'); if (m.querySelector('canvas')) m.querySelector('canvas').remove(); m.prepend(c); };
        ikona();
        document.fonts.load('700 58px "JetBrains Mono"', '17').then(ikona).catch(() => {});
        const wroc = document.activeElement;
        const zamknij = () => { document.removeEventListener('keydown', klawisz, true); el.classList.remove('jest'); setTimeout(() => el.remove(), 200); if (wroc && wroc.focus) wroc.focus({ preventScroll: true }); };
        const odmowa = () => { zamknij(); nie(); };
        const klawisz = (e) => {
            if (e.key === 'Escape') { e.stopPropagation(); odmowa(); }
            if (e.key === 'Tab') { e.preventDefault(); const [a, b] = el.querySelectorAll('button'); (document.activeElement === b || (e.shiftKey && document.activeElement !== a) ? a : document.activeElement === a ? b : e.shiftKey ? b : a).focus(); }
        };
        document.addEventListener('keydown', klawisz, true);
        el.addEventListener('click', (e) => {
            if (e.target.closest('[data-tak]')) { wlacz(); zamknij(); } else if (e.target === el || e.target.closest('[data-nie]')) odmowa();
        });
        requestAnimationFrame(() => { el.classList.add('jest'); el.querySelector('.pow-karta').focus({ preventScroll: true }); });
    }

    /* ─── wyłączniki ─── */
    let off = null, endpoint = '', pytanie = null, zapis = Promise.resolve(), nr = 0;
    try { off = JSON.parse(localStorage.getItem(KLUCZ) || 'null'); } catch (e) { off = null; }
    function zapamietaj(lista) {
        off = Array.isArray(lista) ? lista : [];
        try { localStorage.setItem(KLUCZ, JSON.stringify(off)); } catch (e) { /* tryb prywatny */ }
    }
    const subskrypcja = async () => {
        const reg = await navigator.serviceWorker.getRegistration();
        return reg ? reg.pushManager.getSubscription() : null;
    };
    const tekst = (t) => `<p class="pow-t">${t}</p>`;
    /** Rysuje wyłączniki w el. o = { nauczyciel, api, blad(tekst), wlacz(), nieznany() } */
    function ustawienia(el, o) {
        if (!el) return;
        if (!jest) { el.innerHTML = tekst(iPhone ? 'Powiadomienia działają na iPhonie z systemem 16.4 lub nowszym.' : 'Ta przeglądarka nie obsługuje powiadomień.'); return; }
        if (Notification.permission === 'denied') {
            el.innerHTML = tekst('Powiadomienia są zablokowane w telefonie. Odblokujesz je tak: ' + (iPhone ? 'Ustawienia → Powiadomienia → Kalendarz.' : 'przytrzymaj ikonę Kalendarza → Informacje o aplikacji → Powiadomienia.'));
            return;
        }
        if (Notification.permission !== 'granted') {
            el.innerHTML = tekst('Powiadomienia na tym telefonie są wyłączone.') + '<button class="pow-k z" type="button" style="width:100%">Włącz powiadomienia</button>';
            el.querySelector('button').onclick = o.wlacz;
            return;
        }
        const rodzaje = o.nauczyciel ? NAUCZYCIEL : UCZEN;
        el.innerHTML = rodzaje.map(([b, s], i) => `<label class="pow-w"><span><b>${b}</b>${s ? `<small>${s}</small>` : ''}</span><button class="pow-p" type="button" role="switch" data-i="${i}" aria-label="${b}"></button></label>`).join('');
        const pokaz = () => el.querySelectorAll('.pow-p').forEach((p) => p.setAttribute('aria-checked', String(!rodzaje[p.dataset.i][2].every((k) => (off || []).includes(k)))));
        pokaz();
        el.onclick = (e) => {
            const p = e.target.closest('.pow-p');
            if (!p) return;
            const lista = rodzaje[p.dataset.i][2], przed = off || [], ten = ++nr;
            const wylacz = p.getAttribute('aria-checked') === 'true';
            zapamietaj(wylacz ? [...new Set([...przed, ...lista])] : przed.filter((k) => !lista.includes(k)));
            pokaz();
            const teraz = off;
            zapis = zapis.then(async () => {
                if (ten !== nr) return;                                    // w międzyczasie ktoś stuknął kolejny — wyślemy ostatni stan
                try {
                    if (!endpoint) { const s = await subskrypcja(); endpoint = s ? s.endpoint : ''; }
                    await o.api('pushPrefs', { endpoint, off: teraz });
                } catch (err) {
                    if (ten !== nr) return;
                    zapamietaj(przed);
                    if (el.isConnected) pokaz();
                    o.blad(err.code === 'PUSH' ? 'Powiadomienia jeszcze się włączają. Spróbuj za chwilę.' : 'Nie zapisano ustawienia. ' + err.message);
                    if (err.code === 'PUSH' && o.nieznany) o.nieznany();
                }
            });
        };
        // ustawienia z serwera: raz na otwarcie strony (ten sam telefon mógł zmienić je w innym oknie)
        pytanie = pytanie || (async () => {
            const s = await subskrypcja();
            if (!s) return;
            endpoint = s.endpoint;
            const ten = nr;
            const r = await o.api('pushPrefs', { endpoint });
            if (ten === nr) zapamietaj(r.off);
        })().catch((e) => { pytanie = null; if (e.code === 'PUSH' && o.nieznany) o.nieznany(); });
        pytanie.then(() => { if (el.isConnected) pokaz(); });
    }
    return { zapytaj, ustawienia, zapamietaj, jest, aplikacja };
})();
