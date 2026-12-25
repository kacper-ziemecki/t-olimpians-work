/* T-Olimpians — działanie wspólnego navbara (HTML: motyw/navbar-wstaw.js, wygląd: motyw/navbar.css).
   Burger na telefonie i przełącznik trybu focus. Klasę focus-mode na <html> zakłada też krótki skrypt w <head>,
   zanim strona się narysuje. Tryb jest wspólny dla wszystkich stron (localStorage). */
(() => {
  const pasek = document.querySelector('.tn');
  if (!pasek) return;
  const root = document.documentElement;

  /* ── menu na telefonie ── */
  const burger = pasek.querySelector('.tn-burger'), linki = pasek.querySelector('.tn-linki');
  const otwarte = () => pasek.classList.contains('open');
  const zamknij = () => { pasek.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', String(pasek.classList.toggle('open'))));
  linki.addEventListener('click', e => { if (e.target.closest('a')) zamknij(); });
  /* zamyka też dotknięcie poza paskiem i Esc; pusty touchstart włącza :active na iPhonie (klawisze się wciskają) */
  document.addEventListener('click', e => { if (otwarte() && !pasek.contains(e.target)) zamknij(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && otwarte()) { zamknij(); burger.focus(); } });
  document.addEventListener('touchstart', () => {}, { passive: true });

  /* ── tryb focus ── */
  const KLUCZ = 'tolimpians_focus_mode', przelacznik = pasek.querySelector('.tn-focus');
  const wlaczony = () => root.classList.contains('focus-mode');
  const ustaw = tak => { root.classList.toggle('focus-mode', tak); przelacznik.setAttribute('aria-checked', String(tak)); };
  const zapisany = () => { try { return localStorage.getItem(KLUCZ) === '1'; } catch (e) { return wlaczony(); } };
  let koniec;
  przelacznik.addEventListener('click', () => {
    const tak = !wlaczony();
    root.classList.add('focus-anim');
    clearTimeout(koniec);
    koniec = setTimeout(() => root.classList.remove('focus-anim'), 900);
    if (document.startViewTransition && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t = document.startViewTransition(() => ustaw(tak));
      t.ready.catch(() => {});
      t.finished.catch(() => {});
      /* przejście może utknąć (np. karta w tle), wtedy i tak ustawiamy docelowy stan */
      setTimeout(() => { if (wlaczony() !== tak) { t.skipTransition(); ustaw(tak); } }, 400);
    } else ustaw(tak);
    try { localStorage.setItem(KLUCZ, tak ? '1' : '0'); } catch (e) {}
  });
  ustaw(zapisany());
  /* powrót przyciskiem „wstecz” i zmiana w drugiej karcie */
  addEventListener('pageshow', e => { if (e.persisted) { zamknij(); ustaw(zapisany()); } });
  addEventListener('storage', e => { if (e.key === KLUCZ) ustaw(zapisany()); });
})();
