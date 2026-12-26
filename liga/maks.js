/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — „Runda wymaksowana”: gratulacje dla kogoś, kto ma komplet punktów za wszystkie zwykłe zadania rundy

   Okno na cały ekran, widzi je tylko ta osoba. Po jego zamknięciu strona.js odsłania zadania dodatkowe, które admin dodał w konkursie.
   Tu jest to, co wspólne: teksty, guzik, klawiatura, iskry i para, dźwięk. Scena z animacją jest w osobnym pliku (maks-rozdzielnia.js), wczytywanym dopiero wtedy, gdy jest potrzebna.

   Ktoś może akurat pisać w edytorze, dlatego guzik działa dopiero po animacji: przypadkowy Enter albo spacja niczego nie zamkną.
   Gdyby scena się nie wczytała, zadania dodatkowe i tak się pokażą.
   ══════════════════════════════════════════════════════════════════ */

import { graj } from "/liga/pierwsze-100.js";

const PION = matchMedia("(max-aspect-ratio:4/5)"), SPOKOJNIE = matchMedia("(prefers-reduced-motion: reduce)");
export const los = (a, b) => a + Math.random() * (b - a);

/* ─ teksty ─ */
const DODATKOWE = n => n === 1 ? "Czeka jeszcze zadanie dodatkowe." : n < 5 ? `Czekają jeszcze ${n} zadania dodatkowe.` : `Czeka jeszcze ${n} zadań dodatkowych.`;
function teksty({ litery, dodatkowe, po, icpc }){
  const n = litery.length, co = n === 1 ? `za zadanie ${litery[0]}` : `za każde z ${n} zadań`;
  return {
    zdanie: icpc ? (n === 1 ? `Gratulacje! Zadanie ${litery[0]} zaliczone w ${po}.` : `Gratulacje! Każde z ${n} zadań zaliczone w ${po}.`) : `Gratulacje! 100 punktów ${co} w ${po}.`,
    dalej: DODATKOWE(dodatkowe.length), guzik: dodatkowe.length === 1 ? "Pokaż zadanie" : "Pokaż zadania"
  };
}

/* ─ okno ─ */
let trwa = null;
export const trwaMaks = () => !!trwa;
const obraz = u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); };

/** d = { litery, dodatkowe (litery zadań), po (czas od początku rundy, np. „1:12:43”), icpc }; poZamknieciu() woła się raz, gdy ktoś zamknie okno. */
export async function pokazMaks(d, poZamknieciu = () => {}){
  if(trwa) return;
  const stan = trwa = { el: null, gotowe: false, zegary: [], ramka: 0, cisza(){}, poZamknieciu };
  try{
    const S = (await import("/liga/maks-rozdzielnia.js")).default, tel = PION.matches, spokojnie = SPOKOJNIE.matches, el = document.createElement("dialog"), $ = s => el.querySelector(s);
    d = { ...d, ...teksty(d), tel };
    await Promise.race([Promise.all([...S.obrazy(tel), "/img/liga/sto-dym.webp"].map(obraz).concat(document.fonts.load("900 40px 'Big Shoulders Display'"))), new Promise(r => setTimeout(r, 3000))]);
    if(trwa !== stan) return;                                                    // runda skończyła się w trakcie wczytywania
    el.className = "mx mx-" + S.klasa;
    el.tabIndex = -1;
    el.setAttribute("aria-labelledby", "mx-tytul");
    el.setAttribute("aria-describedby", "mx-opis");
    el.innerHTML = S.html(d, `<h2 id="mx-tytul"><span>Runda</span> <span>wymaksowana</span></h2><div id="mx-opis"><p>${d.zdanie}</p><p>${d.dalej}</p></div>`, `<button type="button" class="btn-primary mx-dalej" disabled>${d.guzik}</button>`) + `<canvas aria-hidden="true"></canvas>`;
    document.body.append(el);
    stan.el = el;
    const guzik = $(".mx-dalej"), ruchy = [];
    el.addEventListener("cancel", e => { e.preventDefault(); if(stan.gotowe) schowaj(true); });
    el.addEventListener("close", () => { if(trwa === stan) schowaj(true); });    // przeglądarka potrafi zamknąć okno sama przy drugim Escape
    guzik.addEventListener("click", () => schowaj(true));
    el.showModal();
    el.focus();
    const ruch = (co, klatki, od, ile, tempo = "linear", fill = "both") => { const a = (typeof co === "string" ? $(co) : co).animate(klatki, { delay: od, duration: ile, easing: tempo, fill }); ruchy.push(a); return a; };
    const ms = S.ruch(ruch, $, d), wstan = () => { stan.gotowe = true; guzik.disabled = false; guzik.focus({ preventScroll: true }); };
    if(spokojnie){
      for(const a of ruchy) a.finish();
      el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      stan.zegary = [setTimeout(wstan, 400)];
    }else{
      /* dwie prawie niewidoczne klatki ze środka animacji: obrazy trafiają do karty graficznej, zanim cokolwiek ruszy */
      const cz = czastki($("canvas"));
      for(const a of ruchy){ a.pause(); a.currentTime = ms * .6; }
      el.style.opacity = ".001";
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      if(trwa !== stan || stan.znika) return;
      el.style.opacity = "";
      for(const a of ruchy){ a.currentTime = 0; a.play(); }
      const od = performance.now(), zdarzenia = S.czastki ? S.czastki(cz, $, d) : [];
      stan.ramka = requestAnimationFrame(function rysuj(){
        const t = performance.now() - od;
        while(zdarzenia.length && zdarzenia[0][0] <= t) zdarzenia.shift()[1](t);
        if(cz.klatka(t) || zdarzenia.length) stan.ramka = requestAnimationFrame(rysuj);
      });
      stan.zegary = [setTimeout(wstan, ms)];
      dzwiek(stan, S, d);
    }
  }catch(e){
    console.error("Gratulacje:", e);
    if(trwa === stan) schowaj(true);
  }
}
/** Zamyka okno bez odsłaniania zadań (na przykład gdy runda się skończyła). */
export function zamknijMaks(){ if(trwa) schowaj(false); }
function schowaj(dalej){
  if(trwa.znika) return;
  const { el, zegary, ramka, cisza, ac, poZamknieciu } = trwa;
  trwa.znika = true;                                                             // trwaMaks() jest prawdą aż do końca, żeby strona nie otworzyła w tym czasie drugiego okna
  zegary.forEach(clearTimeout);
  cancelAnimationFrame(ramka);
  cisza();
  if(ac) setTimeout(() => ac.close().catch(() => {}), 500);
  const koniec = () => { trwa = null; if(el){ el.close(); el.remove(); } if(dalej) poZamknieciu(); };
  if(!el || !el.open || document.hidden) return koniec();
  el.inert = true;
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-in", fill: "both" }).onfinish = koniec;
}
/* Po odświeżeniu strony, zanim ktoś kliknie, przeglądarka nie pozwala na dźwięk: wtedy okno jest ciche. */
function dzwiek(stan, S, d){
  const K = window.AudioContext || window.webkitAudioContext;
  if(!K || !navigator.userActivation?.hasBeenActive) return;
  const ac = stan.ac = new K();
  if(ac.state === "running") stan.cisza = graj(ac, (F, t) => S.dzwiek(F, t, d));
  else ac.resume().then(() => { if(trwa === stan) stan.cisza = graj(ac, (F, t) => S.dzwiek(F, t, d)); }).catch(() => {});
}

/* ─ iskry i para na płótnie nad sceną; miejsca w pikselach okna ─ */
const ZAR = [[255, 74, 20], [255, 142, 58], [255, 214, 160], [255, 246, 232]];      // od ciemnej czerwieni po biały żar
function czastki(c){
  const g = c.getContext("2d"), ge = Math.min(1.5, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, dym = new Image(), dymy = [], iskry = [];
  dym.src = "/img/liga/sto-dym.webp";
  c.width = W * ge; c.height = H * ge; g.scale(ge, ge);
  let bylo = 0;
  return {
    W, H,
    /** Środek elementu w pikselach okna; fx, fy = ułamek szerokości i wysokości */
    gdzie(el, fx = .5, fy = .5){ const r = el.getBoundingClientRect(); return { x: r.left + r.width * fx, y: r.top + r.height * fy, w: r.width, h: r.height }; },
    kleb(x, y, vx, vy, r, rosnie, z, a){ dymy.push({ x, y, vx, vy, r, rosnie, z, c: z, a, k: Math.floor(los(0, 4)), o: los(0, 6.3), vo: los(-.25, .25) }); },
    iskra(x, y, vx, vy, z, gr = 1.2){ iskry.push({ x, y, vx, vy, z, c: z, gr }); },
    klatka(t){
      const dt = Math.min(.05, (t - bylo) / 1000), N = dym.naturalWidth / 2; bylo = t;
      g.clearRect(0, 0, W, H);
      for(const s of dymy){
        const h = 1 - 2.2 * dt; s.vx *= h; s.vy *= h; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.rosnie * dt * s.z / s.c; s.o += s.vo * dt; s.z -= dt;
        if(s.z <= 0 || !N) continue;
        const u = 1 - s.z / s.c;
        g.save(); g.globalAlpha = s.a * Math.min(1, u * 9) * (1 - u) ** 1.5; g.translate(s.x, s.y); g.rotate(s.o); g.drawImage(dym, (s.k & 1) * N, (s.k >> 1) * N, N, N, -s.r, -s.r, s.r * 2, s.r * 2); g.restore();
      }
      g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
      for(const s of iskry){
        const h = 1 - .9 * dt; s.vy += 1500 * dt; s.vx *= h; s.vy *= h; s.x += s.vx * dt; s.y += s.vy * dt; s.z -= dt;
        if(s.z <= 0) continue;
        const q = s.z / s.c, f = Math.min(2.999, q * 3.1), i = f | 0, kol = ZAR[i].map((a, n) => a + (ZAR[i + 1][n] - a) * (f - i) | 0), dl = .016 + .02 * q, w = s.gr * (.4 + .5 * q);
        for(const [gr, a] of [[w * 4.5, .1], [w, 1]]){ g.strokeStyle = `rgba(${kol},${a * Math.min(1, q * 2.4)})`; g.lineWidth = gr; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * dl, s.y - s.vy * dl); g.stroke(); }
      }
      g.restore();
      for(const l of [dymy, iskry]) for(let i = l.length; i--;) if(l[i].z <= 0) l.splice(i, 1);
      return dymy.length + iskry.length > 0;
    }
  };
}
/** Wstrząs: coraz słabsze drgania. */
export const drgania = (sila, ile = 11) => Array.from({ length: ile }, (_, i) => { const q = (1 - i / (ile - 1)) ** 2 * sila * (i % 2 ? 1 : -1); return { transform: `translate(${q * .6}px,${-q}px) rotate(${q * .02}deg)` }; });
