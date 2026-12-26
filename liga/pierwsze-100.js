/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — „Pierwsze 100 pkt”: komunikat dla wszystkich, gdy ktoś jako pierwszy w rundzie zdobędzie 100 punktów za zadanie

   Spada stalowa brama, zamek się obraca, pancerne skrzydła odsłaniają nick. Komunikat wisi CZAS_MS, a po KRZYZYK_MS dostaje krzyżyk.
   Nie przeszkadza w pisaniu: przepuszcza kliknięcia (oprócz krzyżyka) i nie zabiera kursora z edytora. Wygląd: pierwsze-100.css.
   Napis na bramie jest częścią obrazu, dlatego runda ICPC, w której punktów na stronie nie ma, ma osobny obraz „Pierwsze zaliczone”.
   Kto i kiedy go widzi: strona.js, kto był pierwszy: pierwsze100() w konkursy.js.

   Dźwięk jest liczony na żywo (WebAudio), bez plików. Przeglądarka pozwala na niego dopiero po kliknięciu albo naciśnięciu klawisza
   na stronie, więc strona.js woła wcześniej przygotujDzwiek(). Komu dźwięk jest jeszcze zablokowany, ten widzi komunikat w ciszy.
   ══════════════════════════════════════════════════════════════════ */

import { esc } from "/progress-app/baner.js";

const CZAS_MS = 15000, KRZYZYK_MS = 3000, RUCH_MS = 4000;
const SPADA = 260, ZAMEK = 420, OTWIERA = 900, OTWARTA = 1740;               // kolejne chwile animacji i dźwięku
const TELEFON = matchMedia("(max-width:640px)"), KROJ = "'Big Shoulders Display'";
const los = (a, b) => a + Math.random() * (b - a);

/* ─ obrazy ─ */
const obrazy = new Map();
/** Pobiera komplet dla tej szerokości okna. Strona woła to na starcie rundy, żeby potem nic nie doskakiwało w ruchu. */
export function wczytajObrazy(icpc){
  const t = TELEFON.matches ? "-tel" : "";
  return Promise.all([(icpc ? "rama-icpc" : "rama") + t, "lewe" + t, "prawe" + t, "zamek" + t, "dym"].map(n => {
    if(!obrazy.has(n)){ const i = new Image(); i.src = `/img/liga/sto-${n}.webp`; obrazy.set(n, i); }
    return obrazy.get(n).decode().catch(() => {});
  }));
}

/* ─ komunikat ─ */
let trwa = null;
export const trwaPierwsze100 = () => !!trwa;
/** d = { nick, lit (litera zadania), po (czas od początku rundy, np. „4:12”), icpc }; poZamknieciu() woła się, gdy komunikat zniknie. */
export async function pokazPierwsze100(d, poZamknieciu = () => {}){
  if(trwa) return;
  const spokojnie = matchMedia("(prefers-reduced-motion: reduce)").matches, el = document.createElement("div"), $ = s => el.querySelector(s);
  const stan = trwa = { el, $, spokojnie, poZamknieciu, zegary: [], ramka: 0, cisza(){} };
  await Promise.race([Promise.all([wczytajObrazy(d.icpc), document.fonts.load("900 40px " + KROJ, d.nick).catch(() => {})]), new Promise(r => setTimeout(r, 2500))]);
  if(trwa !== stan) return;                                                      // runda skończyła się w trakcie wczytywania
  el.className = d.icpc ? "sto icpc" : "sto";
  el.innerHTML = `<div class="sto-scena" aria-hidden="true"><i class="sto-mrok"></i><i class="sto-luna"></i><div class="sto-drga"><div class="sto-deska"><i class="sto-obraz"></i>
      <div class="sto-otwor"><i class="sto-swit"></i><i class="sto-polmrok"></i><p class="sto-nick"><b>${esc(d.nick)}</b></p><p class="sto-dol"><span>zadanie <b>${esc(d.lit)}</b></span><span>po ${esc(d.po)}</span></p>
        <i class="sto-skrz sto-prawe"></i><i class="sto-skrz sto-lewe"></i><i class="sto-skrz sto-zamek"></i></div></div></div><canvas></canvas></div>
    <button type="button" class="sto-zamknij" aria-label="Zamknij powiadomienie" hidden><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><p class="sto-glos" role="status"></p>`;
  const miara = document.createElement("canvas").getContext("2d");
  miara.font = "900 100px " + KROJ;                                            // z szerokości nicku css liczy krój tak, żeby zawsze mieścił się w jednym wierszu
  el.style.setProperty("--nw", Math.max(1, miara.measureText(d.nick).width / 100).toFixed(3));
  document.body.append(el);
  const krzyzyk = $(".sto-zamknij"), ruchy = animacje($);
  krzyzyk.addEventListener("mousedown", e => e.preventDefault());              // kursor zostaje w edytorze
  krzyzyk.addEventListener("click", zamknijPierwsze100);
  if(spokojnie){
    for(const a of ruchy) a.finish();
    el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
  }else{
    /* dwie prawie niewidoczne klatki z otwartą w połowie bramą: obrazy trafiają do karty graficznej, zanim cokolwiek ruszy */
    const klatka = efekty($);
    for(const a of ruchy){ a.pause(); a.currentTime = 1300; }
    el.style.opacity = ".001";
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    if(trwa !== stan) return;
    el.style.opacity = "";
    for(const a of ruchy){ a.currentTime = 0; a.play(); }
    const od = performance.now();
    stan.ramka = requestAnimationFrame(function rysuj(){ const t = performance.now() - od; klatka(t); if(t < RUCH_MS) stan.ramka = requestAnimationFrame(rysuj); });
  }
  stan.cisza = zagraj();
  stan.zegary = [
    setTimeout(() => { $(".sto-glos").textContent = `${d.icpc ? "Pierwsze zaliczone zadanie" : "Pierwsze 100 punktów"}: ${d.nick}, zadanie ${d.lit}`; }, 60),      // czytnik ekranu dostaje jedno zdanie
    setTimeout(() => { krzyzyk.hidden = false; }, KRZYZYK_MS),
    setTimeout(zamknijPierwsze100, CZAS_MS)
  ];
}
/** Chowa komunikat: skrzydła się zamykają i brama odjeżdża. */
export function zamknijPierwsze100(){
  if(!trwa) return;
  const { el, $, spokojnie, poZamknieciu, zegary, ramka, cisza } = trwa, koniec = () => { el.remove(); poZamknieciu(); };
  trwa = null;
  zegary.forEach(clearTimeout);
  cancelAnimationFrame(ramka);
  cisza();
  if(!el.isConnected || el.style.opacity) return koniec();                     // jeszcze go nie widać
  if(spokojnie){ el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "both" }).onfinish = koniec; return; }
  const ruch = (s, klatki, duration, easing) => $(s).animate(klatki, { duration, easing, fill: "both" });
  $("canvas").remove();
  for(const [s, z] of SKRZYDLA) ruch(s, [{}, { translate: "0" }], 300, "cubic-bezier(.6,0,.8,.4)");
  for(const s of [".sto-luna", ".sto-mrok"]) ruch(s, [{}, { opacity: 0 }], 280, "linear");
  ruch(".sto-deska", [{ transform: "none", opacity: 1 }, { transform: "none", opacity: 1, offset: .5 }, { transform: "scale(.9)", opacity: 0 }], 680, "ease-in").onfinish = koniec;
}

const SKRZYDLA = [[".sto-lewe", -1], [".sto-zamek", -1], [".sto-prawe", 1]];
function animacje($){
  const ruchy = [], ruch = (s, klatki, delay, duration, easing = "linear", fill = "both") => ruchy.push($(s).animate(klatki, { delay, duration, easing, fill }));
  const DOL = "cubic-bezier(.16,1,.3,1)";
  /* wstrząs samego komunikatu: coraz słabsze drgania */
  const wstrzas = (od, sila, ile) => ruch(".sto-drga", Array.from({ length: 11 }, (_, i) => { const q = (1 - i / 10) ** 2 * sila * (i % 2 ? 1 : -1); return { transform: `translate(${q * .6}px,${-q}px) rotate(${q * .025}deg)` }; }), od, ile, "linear", "none");
  ruch(".sto-mrok", [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], 0, RUCH_MS);
  ruch(".sto-deska", [{ transform: "translateY(-22cqh)", opacity: 0 }, { opacity: 1, offset: .5 }, { transform: "none", opacity: 1 }], 0, SPADA, "cubic-bezier(.4,0,.9,.6)");
  wstrzas(SPADA, 8, 300); wstrzas(OTWARTA - 60, 5, 260);
  ruch(".sto-zamek", [{ transform: "rotate(0deg)" }, { transform: "rotate(-7deg)", offset: .14 }, { transform: "rotate(38deg)", offset: .48 }, { transform: "rotate(42deg)", offset: .6 }, { transform: "rotate(94deg)", offset: .9 }, { transform: "rotate(90deg)" }], ZAMEK, 440, "ease-in-out");
  /* skrzydła puszczają o włos, stają i dopiero ruszają */
  for(const [s, z] of SKRZYDLA) ruch(s, [{ translate: "0" }, { translate: z * .7 + "%", offset: .1 }, { translate: z * .7 + "%", offset: .2 }, { translate: `calc(var(--odjazd)*${z})` }], OTWIERA, OTWARTA - OTWIERA, "cubic-bezier(.5,0,.35,1)");
  ruch(".sto-luna", [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .55 }], OTWIERA + 140, 1500, "ease-out");
  ruch(".sto-swit", [{ opacity: .95 }, { opacity: .8, offset: .3 }, { opacity: 0 }], OTWIERA, 860, "ease-in-out");
  ruch(".sto-nick", [{ opacity: 0, transform: "scale(1.16)" }, { opacity: 1, transform: "scale(1.02)", offset: .3 }, { opacity: 1, transform: "none" }], OTWIERA + 380, 900, DOL);
  ruch(".sto-polmrok", [{ opacity: 0 }, { opacity: 1 }], OTWIERA + 320, 420);
  ruch(".sto-dol", [{ opacity: 0, transform: "translateY(40%)" }, { opacity: 1, transform: "none" }], OTWIERA + 800, 360, DOL);
  return ruchy;
}

/* ─ iskry z zamka i para spod skrzydeł; zwraca funkcję rysującą chwilę t ─ */
function efekty($){
  const c = $("canvas"), g = c.getContext("2d"), gestosc = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, dym = obrazy.get("dym"), N = dym.naturalWidth / 2;
  c.width = W * gestosc; c.height = H * gestosc; g.scale(gestosc, gestosc);
  const D = $(".sto-deska"), O = $(".sto-otwor"), r = { x: D.offsetLeft, y: D.offsetTop, w: D.offsetWidth, h: D.offsetHeight }, o = { x: r.x + O.offsetLeft, y: r.y + O.offsetTop, w: O.offsetWidth, h: O.offsetHeight };
  const m = r.w / 980, dno = r.y + r.h * .98, iskry = [], dymy = [];
  const kleb = (x, y, vx, vy, r0, rosnie, z, a) => dymy.push({ x, y, vx: vx * m, vy: vy * m, r: r0 * m, rosnie: rosnie * m, z, c: z, a, k: Math.floor(los(0, 4)), o: los(0, 6.3), vo: los(-.25, .25) });
  const zdarzenia = [
    [SPADA, () => { for(let i = 0; i < 14; i++) kleb(r.x + r.w * (i % 2 ? los(.9, 1) : los(0, .1)), r.y + r.h * los(.7, 1), (i % 2 ? 1 : -1) * los(60, 260), los(-20, 20), los(36, 60), los(80, 140), los(.7, 1.4), .3); }],
    [560, () => { for(let i = 0; i < 26; i++){ const z = los(.25, .7); iskry.push({ x: o.x + o.w / 2 + los(-20, 20) * m, y: o.y + o.h * los(.35, .65), vx: los(-420, 420) * m, vy: los(-420, 120) * m, z, c: z, gr: los(.8, 1.7) }); } }]
  ];
  /* od białego żaru przez pomarańcz do ciemnej czerwieni */
  const ZAR = [[255, 74, 20], [255, 142, 58], [255, 214, 160], [255, 246, 232]];
  g.globalAlpha = .001; if(N) g.drawImage(dym, 0, 0);                          // rozgrzewka razem z resztą obrazów
  let bylo = 0, para = 0;
  return t => {
    const dt = Math.min(.05, (t - bylo) / 1000); bylo = t;
    while(zdarzenia.length && zdarzenia[0][0] <= t) zdarzenia.shift()[1]();
    if(t > OTWIERA && t < OTWIERA + 980) for(para += dt; para > .024; para -= .024){
      const q = (t - OTWIERA) / 980, s = Math.min(1, q * 1.4) * .47;
      for(const z of [-1, 1]) kleb(o.x + o.w * (.5 + z * s * los(.7, 1)), o.y + o.h * (Math.random() < .5 ? los(.86, 1) : los(0, .12)), z * los(20, 260), los(-90, 40), los(20, 46), los(70, 150), los(.7, 1.7), .42 * (1 - q * .7));
    }
    g.clearRect(0, 0, W, H);
    for(const s of dymy){
      const h = 1 - 2.2 * dt; s.vx *= h; s.vy *= h; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.rosnie * dt * s.z / s.c; s.o += s.vo * dt; s.z -= dt;
      if(s.z <= 0 || !N) continue;
      const u = 1 - s.z / s.c;
      g.save(); g.globalAlpha = s.a * Math.min(1, u * 9) * (1 - u) ** 1.5; g.translate(s.x, s.y); g.rotate(s.o); g.drawImage(dym, (s.k & 1) * N, (s.k >> 1) * N, N, N, -s.r, -s.r, s.r * 2, s.r * 2); g.restore();
    }
    g.save(); g.globalAlpha = 1; g.globalCompositeOperation = "lighter"; g.lineCap = "round";
    for(const s of iskry){
      const h = 1 - .9 * dt; s.vy += 1500 * dt; s.vx *= h; s.vy *= h; s.x += s.vx * dt; s.y += s.vy * dt; s.z -= dt;
      if(s.y > dno && s.vy > 0){ s.vy *= -.32; s.vx *= .6; s.y = dno; }
      if(s.z <= 0) continue;
      const q = s.z / s.c, f = Math.min(2.999, q * 3.1), i = f | 0, kol = ZAR[i].map((a, n) => a + (ZAR[i + 1][n] - a) * (f - i) | 0), dl = .016 + .02 * q, w = s.gr * (.4 + .5 * q);
      for(const [gr, a] of [[w * 4.5, .1], [w, 1]]){ g.strokeStyle = `rgba(${kol},${a * Math.min(1, q * 2.4)})`; g.lineWidth = gr; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * dl, s.y - s.vy * dl); g.stroke(); }      // szeroka słaba kreska pod spodem = blask
    }
    g.restore();
    for(const l of [dymy, iskry]) for(let i = l.length; i--;) if(l[i].z <= 0) l.splice(i, 1);
    if(t >= RUCH_MS) g.clearRect(0, 0, W, H);
  };
}

/* ═══ DŹWIĘK: zamek, siłowniki i głęboki akord światła ═══ */

let ac = null;
const GESTY = ["pointerup", "keydown", "click"];
function obudz(){
  const K = window.AudioContext || window.webkitAudioContext;
  if(!K) return;
  ac ||= new K();
  if(ac.state !== "running") ac.resume().catch(() => {});
}
/** Od teraz pierwsze kliknięcie albo klawisz na stronie odblokuje dźwięk (na iPhonie system potrafi go potem zatrzymać, więc słuchamy dalej). */
export function przygotujDzwiek(){ for(const g of GESTY) addEventListener(g, obudz, { capture: true, passive: true }); }
/** Komunikat już był albo go nie będzie: karta dźwiękowa może odpocząć. */
export function odlozDzwiek(){
  for(const g of GESTY) removeEventListener(g, obudz, { capture: true });
  if(ac) ac.close().catch(() => {});
  ac = null;
}

/** Gra cały efekt; zwraca funkcję, która go szybko wycisza. Bez zgody przeglądarki milczy, zamiast odezwać się za późno. */
function zagraj(){ return ac && ac.state === "running" ? graj(ac, efekt) : () => {}; }
/** Gra przepis(F, chwila) na karcie dźwiękowej c, F = klocki niżej (korzysta z tego też maks.js). Zwraca funkcję wyciszającą. */
export function graj(c, przepis){
  const g = c.createGain(), kom = c.createDynamicsCompressor(), koniec = c.createWaveShaper();
  g.gain.value = .8;
  kom.threshold.value = -14; kom.ratio.value = 5; kom.attack.value = .002; kom.release.value = .2;
  koniec.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 1023 * 2 - 1) * 1.3) * .55);      // zaokrągla szczyty, żeby nic nie trzeszczało
  g.connect(kom).connect(koniec).connect(c.destination);
  przepis(klocki(c, g), c.currentTime + .02);
  return () => { g.gain.setTargetAtTime(0, c.currentTime, .06); };
}
function klocki(c, wyj){
  const sr = c.sampleRate, szumy = c.createBuffer(1, sr * 2, sr), poglos = c.createConvolver(), ir = c.createBuffer(2, sr * 2.4, sr), poglosG = c.createGain(), s = szumy.getChannelData(0);
  for(let i = 0; i < s.length; i++) s[i] = Math.random() * 2 - 1;
  for(let u = 0; u < 2; u++){                                                  // pogłos hali: ogon coraz cichszy i ciemniejszy
    const d = ir.getChannelData(u);
    for(let i = 0, p = 0; i < d.length; i++){ const q = i / d.length; p += (Math.random() * 2 - 1 - p) * (.75 - .6 * q); d[i] = p * (1 - q) ** 3.4; }
  }
  poglos.buffer = ir; poglosG.gain.value = .5;
  poglos.connect(poglosG).connect(wyj);
  /* koniec toru: głośność g narasta przez a, trzyma i gaśnie do końca d; pan = strona, r = porcja pogłosu */
  function tor(t, { d, g, a = .003, pan = 0, r = 0, trzyma = 0 }){
    const v = c.createGain(), p = c.createStereoPanner();
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(g, t + a);
    if(trzyma) v.gain.setValueAtTime(g, t + trzyma);
    v.gain.exponentialRampToValueAtTime(.0001, t + d);
    v.gain.linearRampToValueAtTime(0, t + d + .01);
    p.pan.value = pan;
    v.connect(p).connect(wyj);
    if(r){ const x = c.createGain(); x.gain.value = r; p.connect(x).connect(poglos); }
    return v;
  }
  const filtr = (typ, f, q) => { const x = c.createBiquadFilter(); x.type = typ; x.frequency.value = f; x.Q.value = q; return x; };
  const F = {
    ton(t, o){
      const x = c.createOscillator();
      x.type = o.fala || "sine";
      x.frequency.setValueAtTime(o.f, t);
      if(o.f2) x.frequency.exponentialRampToValueAtTime(o.f2, t + (o.df || o.d));
      let w = x;
      if(o.dol){ const f = filtr("lowpass", o.dol, .7); if(o.dol2){ f.frequency.setValueAtTime(o.dol, t); f.frequency.linearRampToValueAtTime(o.dol2, t + .8); } w = x.connect(f); }
      w.connect(tor(t, o));
      x.start(t); x.stop(t + o.d + .05);
    },
    szum(t, o){
      const x = c.createBufferSource(), f = filtr(o.typ || "bandpass", o.f, o.q || 1);
      x.buffer = szumy; x.loop = true;
      f.frequency.setValueAtTime(o.f, t);
      if(o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
      x.connect(f).connect(tor(t, o));
      x.start(t, Math.random()); x.stop(t + o.d + .05);
    },
    /* uderzona blacha: kilka niezgodnych tonów, wyższe gasną szybciej */
    blacha(t, { f, g, d, ile = 8, r, pan = 0 }){
      [1, 1.51, 2.13, 2.62, 3.41, 4.27, 5.43, 6.79].slice(0, ile).forEach((x, i) => F.ton(t, { f: f * x * los(.994, 1.006), d: d / (1 + i * .55), g: g / (1 + i * .42), a: .0015, r, pan }));
      F.szum(t, { f: f * 9, d: .035, g: g * 1.1, q: .6, pan, r: r * .5 });
    },
    huk(t, g){
      F.ton(t, { f: 118, f2: 34, df: .2, d: .95, g: .85 * g, r: .1 });
      F.szum(t, { typ: "lowpass", f: 1500, f2: 70, d: .42, g: .75 * g, r: .35 });
      F.szum(t, { typ: "highpass", f: 2600, d: .05, g: .28 * g });
    }
  };
  return F;
}
function efekt(F, t){
  const o = t + OTWIERA / 1000 + .08, k = t + OTWARTA / 1000 - .02;
  F.huk(t + .25, .5); F.blacha(t + .25, { f: 128, d: .7, g: .22, r: .45 });
  for(let i = 0; i < 6; i++) F.blacha(t + .47 + i * .058, { f: 640 + i * 26, d: .07, g: .075, ile: 4, r: .3, pan: i % 2 ? .15 : -.15 });      // zapadka zamka
  F.blacha(t + .86, { f: 176, d: .42, g: .24, r: .45 }); F.ton(t + .86, { f: 96, f2: 48, d: .3, g: .5 });
  F.szum(o - .06, { typ: "highpass", f: 3800, f2: 1900, d: 1, a: .02, g: .15, r: .4 });                                     // syk siłowników
  F.ton(o - .02, { fala: "sawtooth", f: 46, f2: 62, d: .84, a: .06, trzyma: .55, g: .26, dol: 210, r: .3 });
  F.szum(o, { typ: "lowpass", f: 420, d: .82, a: .1, trzyma: .5, g: .3, r: .3 });
  F.huk(k, .42); F.blacha(k, { f: 108, d: .9, g: .2, r: .55 });
  for(const [f, g] of [[73.4, .2], [110, .14], [146.8, .1], [220, .05]]) F.ton(o + .3, { fala: "sawtooth", f, d: 2.6, a: .35, trzyma: .9, g, dol: 180, dol2: 950, r: .5 });
}
