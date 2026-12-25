/* T-Olimpians — menu pod „Algorytmy” w pasku (wszystkie strony z tym linkiem).
   Klik w „Algorytmy” otwiera trzy wybory: Finalista-Laureat OIJ, Finalista-Laureat OI, Kompendium/zasoby.
   Na komputerze panel stoi pod paskiem, w menu pod burgerem rozwija się pod linkiem.
   Bez JS (i z Ctrl / środkowym przyciskiem) „Algorytmy” dalej prowadzi do net.html.
   Panel jest w shadow DOM, bo każda strona ma własne style linków w pasku. */
(() => {
  const link = [...document.querySelectorAll('.nav-links a, .links a, .pasek-linki a')].find(a => a.textContent.trim() === 'Algorytmy');
  if (!link) return;
  const pasek = link.closest('.navbar, .nav-in, .pasek') || link.parentElement;

  const naNet = /\/net(\.html)?$/.test(location.pathname);
  const adres = id => (naNet ? '' : '/net.html') + '#' + id;
  const WYBORY = [
    { id: 'finalista-oij', kl: 'oij', nazwa: 'Finalista-Laureat OIJ', opis: 'Olimpiada Informatyczna Juniorów' },
    { id: 'finalista-oi', kl: 'oi', nazwa: 'Finalista-Laureat OI', opis: 'Olimpiada Informatyczna' },
    { id: 'kompendium', kl: 'komp', nazwa: 'Kompendium/zasoby', opis: 'Teoria, platformy, książki, konkursy' },
  ];
  const KSIAZKA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.2C10 4.7 7 4.2 3.5 4.5v13.6c3.5-.3 6.5.2 8.5 1.7 2-1.5 5-2 8.5-1.7V4.5C17 4.2 14 4.7 12 6.2zM12 6.2v13.6"/></svg>';

  /* ── wygląd samego linku i strzałki (w zwykłym DOM strony) ── */
  const styl = document.createElement('style');
  styl.textContent = `
    .ma-strz{display:inline-block;width:7px;height:7px;margin:0 1px 3px 8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);transition:transform .16s;vertical-align:middle;flex:none}
    .ma-otwarte .ma-strz{transform:translateY(3px) rotate(225deg)}
    .ma-pasek .ma-otwarte:not(.active-page):not([aria-current]){--t:#94A895!important;--w:#7E927F!important;--b:#697C6A!important;--l:#A5B7A6!important;color:#18201A!important}
    .ma-pasek .links .ma-otwarte{background:#94A895!important;box-shadow:inset 0 -4px 0 #697C6A,inset 4px 0 0 #7E927F,inset -4px 0 0 #7E927F,inset 0 2px 0 #A5B7A6,0 1px 0 #121314!important;transform:translateY(2px)}
    .ma-pasek .nav-links.open .ma-otwarte:not(.active-page){color:#A5B7A6!important}
    .ma-burger .ma-strz{float:right;margin:7px 4px 0 8px}
    .ma-burger .pasek-linki .ma-strz{margin:0 4px 3px auto}
    .nav.open .links,.pasek.otwarty .pasek-linki{max-height:calc(100dvh - 104px);overflow-y:auto}
    @media (prefers-reduced-motion:reduce){.ma-strz{transition:none}}`;
  document.head.append(styl);

  const STYL = `
    :host{all:initial;display:none;box-sizing:border-box;font-family:'DM Sans',system-ui,sans-serif;color:#E9E5DB}
    :host([otwarte]){display:block}
    :host([uklad=pasek]){position:absolute;z-index:60}
    :host([uklad=burger]){position:static;width:100%}
    *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
    a{color:inherit;text-decoration:none}
    .lista{background:#2A2B2E;border-radius:18px;box-shadow:inset 0 1px 0 #38393D,0 5px 0 #141517,0 34px 44px -20px rgba(0,0,0,.85)}
    :host([uklad=pasek]) .lista{animation:w .16s ease-out}
    @keyframes w{from{opacity:0;transform:translateY(-8px)}}
    .oij{--t:#94A895;--w:#7E927F;--b:#697C6A;--l:#A5B7A6;--i:#18201A;--dno:#859786;--c1:#5E715F;--c:.7;--m:url(/img/logos/wyniki/oij-maska.png);--ci:url(/img/logos/wyniki/oij-cienie.png);--to:url(/img/logos/wyniki/oij-tony.png)}
    .oi{--t:#5A9E6C;--w:#4B8A5C;--b:#3D744D;--l:#6DAE7E;--i:#08170D;--dno:#518E61;--c1:#3D744D;--c:.6;--m:url(/img/logos/wyniki/oi-maska.png);--ci:url(/img/logos/wyniki/oi-cienie.png);--to:url(/img/logos/wyniki/oi-tony.png)}
    .komp{--t:#DCD6C8;--w:#C3BCAD;--b:#A9A293;--l:#E7E2D6;--i:#2A2723;--dno:#CBC4B5}
    a:focus-visible{outline:2px solid #E9E5DB;outline-offset:2px}
    /* znak olimpiady „tłoczony”, jak .focus-znak w motyw/klawiatura.css */
    .znak{position:relative;flex:none;display:grid;place-items:center;background:var(--dno);box-shadow:inset 0 2px 0 rgba(0,0,0,.16),0 1px 0 rgba(255,255,255,.1)}
    .znak i{position:absolute;inset:11%;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
    .znak i:first-child{background:var(--b);transform:translateY(1px)}
    .znak i:last-child{background:var(--l)}
    .znak i:last-child::before,.znak i:last-child::after{content:"";position:absolute;inset:0}
    .znak i:last-child::before{background:var(--c1);opacity:var(--c);-webkit-mask:var(--ci) center/contain no-repeat;mask:var(--ci) center/contain no-repeat}
    .znak i:last-child::after{background:#fff;opacity:.45;-webkit-mask:var(--to) center/contain no-repeat;mask:var(--to) center/contain no-repeat}
    .znak svg{width:58%;fill:none;stroke:#6F685B;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}

    /* lista: znak, nazwa, krótki opis */
    .lista{padding:9px;width:360px}
    .lista ul{margin:0;padding:0;list-style:none;border-radius:12px;background:#202123;box-shadow:inset 0 3px 0 rgba(0,0,0,.35);overflow:hidden}
    .lista li+li{border-top:1px solid #303236}
    .lista a{display:flex;align-items:center;gap:14px;padding:13px 14px;transition:background-color .12s}
    .lista a:hover{background:#303236}
    .lista a:active{background:#26282B}
    .lista a:focus-visible{outline-offset:-3px;border-radius:12px}
    .lista .znak{width:46px;height:46px;border-radius:12px;background:var(--t);box-shadow:inset 0 2px 0 var(--l),0 3px 0 var(--b),0 5px 0 #121314}
    .lista .n{display:block;font:700 16px/1.25 'DM Sans',system-ui,sans-serif}
    .lista .o{display:block;margin-top:3px;font-size:13px;line-height:1.4;color:#A6A298}
    .lista .s{flex:none;width:8px;height:8px;margin-left:auto;border-right:2px solid #A6A298;border-top:2px solid #A6A298;transform:rotate(45deg);transition:transform .15s,border-color .15s}
    .lista a:hover .s{transform:translateX(3px) rotate(45deg);border-color:#E9E5DB}
    :host([uklad=burger]) .lista{width:auto;margin:2px 14px 12px;padding:0;background:none;box-shadow:none}
    :host([uklad=burger]) .lista a{gap:12px;padding:12px 10px}
    :host([uklad=burger]) .lista .n{font-size:15px}
    :host([uklad=burger]) .lista .o{font-size:12.5px}
    :host([uklad=burger]) .lista .s{display:none}

    @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

  const znak = w => `<span class="znak ${w.kl}" aria-hidden="true">${w.kl === 'komp' ? KSIAZKA : '<i></i><i></i>'}</span>`;
  const panel = document.createElement('menu-algorytmy');
  panel.id = 'menuAlgorytmy';
  const cien = panel.attachShadow({ mode: 'open' });
  cien.innerHTML = `<style>${STYL}</style><div class="lista"><ul>${WYBORY.map(w => `<li><a href="${adres(w.id)}">${znak(w)}<span><span class="n">${w.nazwa}</span><span class="o">${w.opis}</span></span><span class="s"></span></a></li>`).join('')}</ul></div>`;
  link.after(panel);
  link.insertAdjacentHTML('beforeend', '<span class="ma-strz" aria-hidden="true"></span>');
  link.setAttribute('role', 'button');
  link.setAttribute('aria-expanded', 'false');
  link.setAttribute('aria-controls', panel.id);
  pasek.classList.add('ma-pasek');

  const burger = pasek.querySelector('.hamburger, .burger, .pasek-burger');
  const podBurgerem = () => !!link.closest('.nav-links.open, .nav.open, .pasek.otwarty');
  const otwarte = () => panel.hasAttribute('otwarte');

  /* panel jest w środku paska, ale ustawiamy go względem okna: środek pod „Algorytmy” */
  function ustaw() {
    if (panel.getAttribute('uklad') !== 'pasek') return;
    const p = pasek.getBoundingClientRect(), a = link.getBoundingClientRect(), okno = document.documentElement.clientWidth;
    panel.style.left = panel.style.top = '0px';
    const r = panel.getBoundingClientRect();   // gdzie wypada (0, 0) przodka z position
    const x = Math.max(12, Math.min(a.left + a.width / 2 - r.width / 2, okno - r.width - 12));
    panel.style.left = x - r.left + 'px';
    panel.style.top = p.bottom + 14 - r.top + 'px';
  }
  function otworz() {
    const b = podBurgerem();
    panel.setAttribute('uklad', b ? 'burger' : 'pasek');
    pasek.classList.toggle('ma-burger', b);
    panel.removeAttribute('style');
    panel.setAttribute('otwarte', '');
    link.setAttribute('aria-expanded', 'true');
    link.classList.add('ma-otwarte');
    document.querySelector('#navHint.on .nav-hint-x')?.click();   // podpowiedź na stronie głównej wisi w tym samym miejscu
    ustaw();
  }
  function zamknij() {
    panel.removeAttribute('otwarte');
    link.setAttribute('aria-expanded', 'false');
    link.classList.remove('ma-otwarte');
  }

  /* faza przechwytywania: strony zamykają całe menu pod burgerem po kliknięciu dowolnego linku */
  document.addEventListener('click', e => {
    if (link.contains(e.target)) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); e.stopPropagation();
      otwarte() ? zamknij() : otworz();
    } else if (otwarte() && e.target !== panel) zamknij();
  }, true);
  link.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!otwarte()) otworz(); else if (e.key === ' ') return zamknij();
      if (e.key === 'ArrowDown') cien.querySelector('a').focus();
    }
  });
  panel.addEventListener('keydown', e => {
    const kier = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!kier) return;
    e.preventDefault();
    const l = [...cien.querySelectorAll('a')], i = l.indexOf(cien.activeElement);
    l[(i + kier + l.length) % l.length].focus();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && otwarte()) { e.stopPropagation(); zamknij(); link.focus(); }
  }, true);
  /* Tab poza ostatni wybór zamyka panel */
  panel.addEventListener('focusout', e => { if (e.relatedTarget && e.relatedTarget !== panel && e.relatedTarget !== link && !podBurgerem()) zamknij(); });

  cien.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (podBurgerem()) burger?.click();
    zamknij();
    if (!naNet) return;
    e.preventDefault();
    const cel = document.getElementById(a.hash.slice(1));
    const lista = cel.querySelector('.oe-rozwin');
    if (lista) lista.open = true;   // sekcje OIJ / OI są na start zwinięte
    history.pushState(null, '', a.hash);
    cel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  /* zmiana szerokości okna potrafi zamienić pasek na burger i odwrotnie */
  let szer = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== szer) { szer = innerWidth; zamknij(); } });
  addEventListener('pageshow', e => { if (e.persisted) zamknij(); });

  /* strzałka w menu pod burgerem stoi przy prawej krawędzi także przed otwarciem panelu */
  burger?.addEventListener('click', () => setTimeout(() => { pasek.classList.toggle('ma-burger', podBurgerem()); if (!podBurgerem()) zamknij(); }));
})();
