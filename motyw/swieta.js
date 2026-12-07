/* Świąteczna dekoracja strony głównej (wersja „klawiszowa”): czapka Mikołaja złożona jak z klawiszy
   na rogu klawiatury w sekcji powitalnej, zaspy rosnące na obudowie, gałce i klawiszach oraz kwadratowe
   płatki śniegu padające wokół klawiatury (dalsze osiadają na jej górnej krawędzi i topnieją).

   Pokazuje się sama od 1 grudnia do 6 stycznia. Podgląd poza tym czasem: ?swieta=1, wyłączenie: ?swieta=0.
   Płatki rysuje osobny wątek (Worker z OffscreenCanvas), tak jak kropki na materialy.html: wątek główny
   nie budzi się w każdej klatce ekranu, więc strona się nie tnie. Przy „ogranicz ruch” w systemie płatków
   nie ma, a zaspy od razu mają pełną wysokość.

   Wpięcie w index.html przed </body>: <script src="./motyw/swieta.js" defer></script> */
(function () {
  'use strict';

  const dzis = new Date(), miesiac = dzis.getMonth(), dzien = dzis.getDate();
  let wymus = null;
  try { wymus = new URLSearchParams(location.search).get('swieta'); } catch (e) {}
  const sezon = miesiac === 11 || (miesiac === 0 && dzien <= 6);
  if (wymus === '0' || (wymus !== '1' && !sezon)) return;

  const pad = document.querySelector('.hero .pad'), hero = document.querySelector('.hero');
  if (!pad || !hero || pad.querySelector('.czapka')) return;

  /* ---------- płatki śniegu ---------- */

  /* Cały silnik w jednej funkcji, bez odwołań na zewnątrz: jej tekst trafia do Workera.
     Ruch zależy od czasu, nie od liczby klatek, więc przy 60 i przy 165 Hz płatki lecą tak samo. */
  function silnikSniegu(canvas, planuj) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, D = 1, o = null, platki = [], przeszkody = [], zakres = null;
    let ostatni = 0, dziala = false, czeka = false, czas = 0;

    function nowy(p, gdziekolwiek) {
      p.z = Math.pow(Math.random(), 1.5);                    // głębia: więcej dalekich (małych, wolnych) niż bliskich
      p.r = (o.rozmiar[0] + (o.rozmiar[1] - o.rozmiar[0]) * p.z) * (0.85 + Math.random() * 0.3);
      p.v = o.predkosc[0] + (o.predkosc[1] - o.predkosc[0]) * p.z;
      p.alfa = o.alfa[0] + (o.alfa[1] - o.alfa[0]) * p.z;
      const x1 = zakres ? zakres[0] : 0, x2 = zakres ? zakres[1] : W;
      p.bx = x1 + Math.random() * (x2 - x1);
      p.y = gdziekolwiek ? Math.random() * H : -p.r * 3 - Math.random() * 40;
      p.faza = Math.random() * Math.PI * 2; p.w = 0.45 + Math.random() * 0.75;
      p.amp = o.kolysanie * (0.45 + p.z);
      p.kat = Math.random() * Math.PI * 2; p.spin = (Math.random() - 0.5) * 1.4;
      p.lad = 0;
      p.przod = p.z > o.przod;                               // bliskie przelatują przed klawiaturą, dalsze na niej osiadają
      return p;
    }
    const xPlatka = (p) => (p.lad > 0 ? p.ladX : p.bx + p.amp * Math.sin(p.w * czas + p.faza));
    function dopasuj() {
      const szer = zakres ? zakres[1] - zakres[0] : W;
      const n = Math.max(0, Math.round(szer * H * o.gestosc));
      while (platki.length < n) platki.push(nowy({}, true));
      if (platki.length > n) platki.length = n;
    }
    function krok(dt) {
      czas += dt;
      for (const p of platki) {
        if (p.lad > 0) { p.lad -= dt; if (p.lad <= 0) nowy(p, false); continue; }
        const yPrzed = p.y;
        p.y += p.v * dt;
        p.kat += p.spin * dt;
        if (!p.przod) {
          const x = xPlatka(p);
          for (const b of przeszkody) {
            if (x > b.x1 && x < b.x2 && yPrzed <= b.y && p.y >= b.y) { p.y = b.y; p.ladX = x; p.lad = o.topnienie; break; }
          }
          if (p.lad > 0) continue;
        }
        if (p.y > H + p.r * 4 + 10) nowy(p, false);
      }
    }
    function rysuj() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = o.kolor;
      const x1 = zakres ? zakres[0] : 0, x2 = zakres ? zakres[1] : W;
      for (const p of platki) {
        const x = xPlatka(p);
        let a = p.alfa;
        if (p.lad > 0) a *= p.lad / o.topnienie;             // osiadły płatek topnieje
        const brzeg = Math.min(x - x1, x2 - x);              // przy brzegach pasa płatki łagodnie znikają
        if (brzeg < 60) a *= Math.max(0, brzeg / 60);
        if (a < 0.02) continue;
        const c = Math.cos(p.kat) * D, s = Math.sin(p.kat) * D;
        ctx.globalAlpha = a;
        ctx.setTransform(c, s, -s, c, x * D, p.y * D);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-p.r, -p.r, 2 * p.r, 2 * p.r, p.r * 0.42); else ctx.rect(-p.r, -p.r, 2 * p.r, 2 * p.r);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function klatka(teraz) {
      czeka = false;
      if (!dziala) return;
      czeka = true;
      planuj(klatka);
      const dt = ostatni ? Math.min(0.05, (teraz - ostatni) / 1000) : 0;
      ostatni = teraz;
      krok(dt);
      rysuj();
    }
    return {
      wiadomosc(m) {
        if (m.opcje) o = m.opcje;
        if (m.w) {
          const sx = W ? m.w / W : 1, sy = H ? m.h / H : 1;
          W = m.w; H = m.h; D = m.d;
          canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
          for (const p of platki) { p.bx *= sx; p.y *= sy; if (p.lad > 0) p.ladX *= sx; }
          dopasuj();
          rysuj();
        }
        if (m.zakres) {
          zakres = m.zakres;
          for (const p of platki) if (p.bx < zakres[0] || p.bx > zakres[1]) nowy(p, true);
          if (H) dopasuj();
        }
        if (m.przeszkody) przeszkody = m.przeszkody;
        if ('graj' in m) {
          dziala = m.graj; ostatni = 0;
          if (dziala && !czeka) { czeka = true; planuj(klatka); }
        }
      },
    };
  }

  // uruchamia silnik w Workerze (albo na wątku głównym, gdy przeglądarka nie ma OffscreenCanvas);
  // pauza, gdy karta jest w tle albo płótno jest poza ekranem
  function uruchomSnieg(canvas, opcje) {
    const nic = { wyslij() {} };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { canvas.remove(); return nic; }
    let wyslij;
    try {
      if (!canvas.transferControlToOffscreen || typeof Worker !== 'function') throw new Error('bez OffscreenCanvas');
      const kod = 'const silnikSniegu = ' + silnikSniegu.toString() + ';\n'
        + 'const planuj = self.requestAnimationFrame ? (f) => requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);\n'
        + 'let s = null;\n'
        + 'onmessage = (e) => { const m = e.data; if (m.canvas) s = silnikSniegu(m.canvas, planuj); s.wiadomosc(m); };';
      const worker = new Worker(URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })));
      const off = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: off, opcje }, [off]);
      wyslij = (m) => worker.postMessage(m);
    } catch (e) {
      try {
        const s = silnikSniegu(canvas, (f) => requestAnimationFrame(f));
        s.wiadomosc({ opcje });
        wyslij = (m) => s.wiadomosc(m);
      } catch (e2) { canvas.remove(); return nic; }
    }
    let widac = true;
    const graj = () => wyslij({ graj: widac && !document.hidden });
    const rozmiar = () => {
      const r = canvas.getBoundingClientRect();
      wyslij({ w: Math.max(1, Math.round(r.width)), h: Math.max(1, Math.round(r.height)), d: Math.min(2, window.devicePixelRatio || 1) });
    };
    rozmiar();
    if ('ResizeObserver' in window) new ResizeObserver(rozmiar).observe(canvas); else addEventListener('resize', rozmiar);
    document.addEventListener('visibilitychange', graj);
    if ('IntersectionObserver' in window) new IntersectionObserver((w) => { widac = w[w.length - 1].isIntersecting; graj(); }).observe(canvas);
    graj();
    return { wyslij };
  }

  /* ---------- zaspy ---------- */

  const f = (v) => Math.round(v * 10) / 10;

  // pseudolosowość z ziarnem: zaspy wyglądają tak samo po każdym odświeżeniu
  function losowe(ziarno) {
    let s = ziarno >>> 0 || 1;
    return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; };
  }

  // zaspa na płaskiej krawędzi: garby u góry, płaski spód z kilkoma zwisającymi grudkami
  function zaspa(szer, wys, ziarno) {
    const los = losowe(ziarno), n = Math.max(4, Math.round(szer / 11)), pkt = [];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * szer, e = Math.pow(Math.max(0, Math.sin(Math.PI * i / n)), 0.55);
      pkt.push([x, wys - wys * e * (0.62 + 0.38 * los())]);
    }
    let d = 'M0 ' + wys;
    for (let i = 1; i <= n; i++) {
      const [x0, y0] = pkt[i - 1], [x1, y1] = pkt[i];
      d += 'Q' + f(x0) + ' ' + f(y0) + ' ' + f((x0 + x1) / 2) + ' ' + f((y0 + y1) / 2);
    }
    d += 'L' + f(szer) + ' ' + wys;
    const grudki = [];
    for (let x = szer * (0.18 + 0.2 * los()); x < szer - 12; x += 26 + 40 * los()) grudki.push([x, 1.6 + 2.2 * los()]);
    for (let i = grudki.length - 1; i >= 0; i--) {
      const [x, r] = grudki[i];
      d += 'L' + f(x + r) + ' ' + wys + 'A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(x - r) + ' ' + wys;
    }
    d += 'Z';
    const h = wys + 6;
    return `<svg viewBox="0 0 ${f(szer)} ${h}" width="${f(szer)}" height="${h}"><path d="${d}" fill="#C9C1B1" transform="translate(0 2.4)"/><path d="${d}" fill="#F4F1EA"/></svg>`;
  }

  // śnieg na okrągłej gałce: czapeczka po górnym łuku
  function zaspaGalki(R, grub, ziarno) {
    const los = losowe(ziarno), a0 = Math.PI * 1.13, a1 = Math.PI * 1.87, n = 12, pkt = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, e = Math.pow(Math.max(0, Math.sin(Math.PI * i / n)), 0.6), rr = R + grub * e * (0.6 + 0.4 * los());
      pkt.push([R + Math.cos(a) * rr, R + Math.sin(a) * rr]);
    }
    let d = 'M' + f(pkt[0][0]) + ' ' + f(pkt[0][1]);
    for (let i = 1; i <= n; i++) {
      const [x0, y0] = pkt[i - 1], [x1, y1] = pkt[i];
      d += 'Q' + f(x0) + ' ' + f(y0) + ' ' + f((x0 + x1) / 2) + ' ' + f((y0 + y1) / 2);
    }
    d += 'L' + f(pkt[n][0]) + ' ' + f(pkt[n][1]);
    const rw = R - 2.5;
    d += 'L' + f(R + Math.cos(a1) * rw) + ' ' + f(R + Math.sin(a1) * rw) + 'A' + f(rw) + ' ' + f(rw) + ' 0 0 0 ' + f(R + Math.cos(a0) * rw) + ' ' + f(R + Math.sin(a0) * rw) + 'Z';
    const s = f(2 * R);
    return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" overflow="visible"><path d="${d}" fill="#C9C1B1" transform="translate(0 2.2)"/><path d="${d}" fill="#F4F1EA"/></svg>`;
  }

  /* ---------- czapka, style i start ---------- */

  // czapka: --cz-x/--cz-y to środek ronda (w % szerokości klawiatury od jej lewego górnego rogu), --cz-w to jej szerokość;
  // na telefonach (do 639 px) klawiatura sięga prawie do krawędzi ekranu, więc czapka jest tam odrobinę mniejsza
  // i bardziej w lewo, zamiast zwężać klawiaturę (napisy na klawiszach mają na wąskich ekranach mało miejsca)
  const css = `
.pad{position:relative}
.czapka{--cz-w:28%;--cz-x:90.5%;--cz-y:3.9%;position:absolute;left:0;top:0;z-index:3;width:var(--cz-w);
 margin:calc(var(--cz-y) - var(--cz-w) * 1.1) 0 0 calc(var(--cz-x) - var(--cz-w) / 2);
 transform:rotate(23deg);transform-origin:50% 84.62%;pointer-events:none}
.czapka svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 8px 8px rgba(0,0,0,.5))}
.hero{position:relative;overflow-x:clip}
.snieg{position:absolute;left:0;top:-100px;width:100%;height:calc(100% + 100px);z-index:4;pointer-events:none;
 -webkit-mask-image:linear-gradient(#000 74%,transparent);mask-image:linear-gradient(#000 74%,transparent)}
.mk{position:relative}
.zaspa{position:absolute;z-index:2;pointer-events:none;transform-origin:50% 100%;animation:zaspa-rosnie 7s cubic-bezier(.25,.6,.3,1) both}
.zaspa svg{display:block;overflow:visible}
.knob .zaspa{inset:0;transform-origin:50% 50%;animation-name:zaspa-galka}
@keyframes zaspa-rosnie{from{transform:scaleY(.05)}to{transform:scaleY(1)}}
@keyframes zaspa-galka{from{transform:scale(.9);opacity:0}to{transform:scale(1);opacity:1}}
@media(max-width:959px){.hero-pic{padding-top:clamp(40px,calc(27vw - 34px),130px)}}
@media(max-width:639px){.czapka{--cz-w:26%;--cz-x:88.5%}}
`;
  const stozek = 'M44 214Q30 214 35.4 201.1L103.4 37.1Q108 26 111.8 37.4L165.6 200.7Q170 214 156 214Z';
  const czapka = `
<div class="czapka" aria-hidden="true"><svg viewBox="0 0 200 260">
 <defs><clipPath id="czapka-stozek"><path d="${stozek}"/></clipPath><clipPath id="czapka-pompon"><circle cx="108" cy="25" r="19"/></clipPath></defs>
 <path d="${stozek}" fill="#7A251F" transform="translate(0 8)"/>
 <path d="${stozek}" fill="#C4463D"/>
 <g clip-path="url(#czapka-stozek)">
  <path d="M108 20L196 232H126Z" fill="#A3372F"/>
  <path d="M23.4 222.1L109 15.6L116.4 18.7L30.8 225.1Z" fill="#D35E53"/>
 </g>
 <rect x="14" y="196" width="172" height="48" rx="14" fill="#A9A293"/>
 <rect x="14" y="196" width="172" height="36" rx="14" fill="#C3BCAD"/>
 <rect x="21" y="196" width="158" height="36" rx="11" fill="#DCD6C8"/>
 <rect x="30" y="197" width="140" height="3" rx="1.5" fill="#E7E2D6"/>
 <circle cx="108" cy="25" r="19" fill="#A9A293"/>
 <circle cx="108" cy="18" r="19" fill="#DCD6C8" clip-path="url(#czapka-pompon)"/>
 <circle cx="108" cy="25" r="18" fill="none" stroke="#C3BCAD" stroke-width="2"/>
</svg></div>`;

  document.head.insertAdjacentHTML('beforeend', '<style id="swieta-styl">' + css + '</style>');
  pad.insertAdjacentHTML('beforeend', czapka);

  // zaspy: na obudowie (do czapki), na górnym rzędzie klawiszy, na Enterze i na gałce; rosną po kolei
  const zaspy = [];
  function dodaj(gdzie, styl, buduj, opoznienie) {
    const el = document.createElement('span');
    el.className = 'zaspa'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = styl + ';animation-delay:' + opoznienie + 's';
    gdzie.appendChild(el);
    zaspy.push({ el, buduj });
  }
  const klawisze = [...pad.querySelectorAll('.pad-in > .mk')];
  dodaj(pad, 'left:22px;top:-15px', () => zaspa(Math.round(pad.offsetWidth * 0.66), 17, 7), 0);
  klawisze.slice(0, 3).forEach((k, i) => dodaj(k, 'left:9px;top:-10px', () => zaspa(k.offsetWidth - 18, 12, 11 + i * 17), 0.6 + i * 0.4));
  const enter = pad.querySelector('.mk-enter');
  if (enter) dodaj(enter, 'left:9px;top:-10px', () => zaspa(enter.offsetWidth - 18, 12, 91), 1.4);
  const galka = pad.querySelector('.knob');
  if (galka) dodaj(galka, '', () => zaspaGalki(galka.offsetWidth / 2, 7, 5), 1);
  const rysujZaspy = () => zaspy.forEach((z) => { z.el.innerHTML = z.buduj(); });
  rysujZaspy();

  // płatki: padają w pasie wokół klawiatury, dalsze osiadają na jej górnej krawędzi
  const plotno = document.createElement('canvas');
  plotno.className = 'snieg'; plotno.setAttribute('aria-hidden', 'true');
  hero.prepend(plotno);
  const snieg = uruchomSnieg(plotno, {
    kolor: '#F2EEE6', gestosc: 1 / 7000, rozmiar: [1.3, 3.1], predkosc: [26, 58], alfa: [0.4, 0.95],
    kolysanie: 10, przod: 0.74, topnienie: 1.6,
  });
  function obszar() {
    const rc = plotno.getBoundingClientRect(), rp = pad.getBoundingClientRect();
    if (!rc.width) return;
    const x1 = Math.max(0, rp.left - rc.left - 110), x2 = Math.min(rc.width, rp.right - rc.left + 110);
    snieg.wyslij({ zakres: [x1, x2], przeszkody: [{ x1: rp.left - rc.left + 14, x2: rp.right - rc.left - 10, y: rp.top - rc.top - 4 }] });
  }
  obszar();
  addEventListener('resize', obszar);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => { obszar(); rysujZaspy(); });
    ro.observe(pad); ro.observe(hero);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { obszar(); rysujZaspy(); });
})();
