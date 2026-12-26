/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — „Pierwszy submit”: komunikat dla wszystkich, gdy ktoś jako pierwszy w konkursie wyśle rozwiązanie

   Z dołu wyjeżdża obudowa, spada na nią wielki klawisz Enter i wystukuje nick. Komunikat wisi CZAS_MS, a po KRZYZYK_MS dostaje krzyżyk.
   Nie przeszkadza w pisaniu: przepuszcza kliknięcia (oprócz krzyżyka) i nie zabiera kursora z edytora. Wygląd: .ps-… w strona.css.
   Kto i kiedy go widzi: strona.js, zapis w bazie: zapiszPierwszy() w konkursy.js. Komunikat nie zna wyniku zgłoszenia.

   Dźwięk jest liczony na żywo (WebAudio), bez plików. Przeglądarka pozwala na niego dopiero po kliknięciu albo naciśnięciu klawisza
   na stronie, więc strona.js woła wcześniej przygotujDzwiek(). Komu dźwięk jest jeszcze zablokowany, ten widzi komunikat w ciszy.
   ══════════════════════════════════════════════════════════════════ */

import { esc } from "/progress-app/baner.js";

const CZAS_MS = 15000, KRZYZYK_MS = 3000, ZJAZD_MS = 400;
const LADUJE = 600, WCISK = 860, PUSC = 1010, PISZE = 1000, LITERA = 48;       // kolejne chwile animacji i dźwięku

/* kształt klawisza Enter z klawiatury ISO: szeroki górny rząd, węższy dolny */
const KSZTALT = "M14 0H146a14 14 0 0 1 14 14V176a14 14 0 0 1-14 14H52a14 14 0 0 1-14-14V104a10 10 0 0 0-10-10H14A14 14 0 0 1 0 80V14A14 14 0 0 1 14 0Z";
const ruch = (el, klatki, delay, duration, easing = "linear", fill = "both") => el.animate(klatki, { delay, duration, easing, fill });

let trwa = null;
/** d = { nick, lit (litera zadania), po (czas od początku konkursu, np. „4:12”) }; poZamknieciu() woła się, gdy komunikat zniknie. */
export function pokazPierwszy(d, poZamknieciu = () => {}){
  zamknijPierwszy(true);
  const spokojnie = matchMedia("(prefers-reduced-motion: reduce)").matches, litery = [...d.nick], el = document.createElement("div");
  el.className = "ps";
  el.innerHTML = `<div class="ps-obudowa${litery.length > 15 ? " dlugi" : ""}">
    <div class="ps-gniazdo" aria-hidden="true"><svg viewBox="-8 -8 176 222"><g class="ps-spada">
      <path d="${KSZTALT}" transform="translate(0 20)" fill="#121314" opacity=".7"/><path d="${KSZTALT}" transform="translate(0 15)" fill="var(--k-c3)"/>
      <g class="ps-czapka"><path d="${KSZTALT}" fill="var(--k-c2)"/><path d="${KSZTALT}" transform="translate(9 4) scale(.888 .905)" fill="var(--k-c1)"/>
        <path d="M118 46v44H70m16-17L68 90l18 17" transform="translate(2 22)" fill="none" stroke="var(--k-ci)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><text x="22" y="46" fill="var(--k-ci)">Enter</text></g></g></svg></div>
    <div class="ps-tekst" aria-hidden="true"><b>Pierwszy submit</b><p><span></span><i></i></p><small>zadanie <kbd>${esc(d.lit)}</kbd><span>po ${esc(d.po)}</span></small></div>
    <button type="button" class="ps-zamknij" aria-label="Zamknij powiadomienie" hidden><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
  </div><p class="ps-glos" role="status"></p>`;
  document.body.append(el);
  const $ = s => el.querySelector(s), obudowa = $(".ps-obudowa"), nick = $(".ps-tekst p span"), krzyzyk = $(".ps-zamknij");
  const zegary = [
    setTimeout(() => { $(".ps-glos").textContent = `Pierwszy submit: ${d.nick}, zadanie ${d.lit}`; }, 60),      // czytnik ekranu dostaje jedno zdanie
    setTimeout(() => { krzyzyk.hidden = false; }, KRZYZYK_MS),
    setTimeout(() => zamknijPierwszy(), CZAS_MS)
  ];
  krzyzyk.addEventListener("mousedown", e => e.preventDefault());             // kursor zostaje w edytorze
  krzyzyk.addEventListener("click", () => zamknijPierwszy());
  if(spokojnie){
    nick.textContent = d.nick;
    ruch(obudowa, [{ opacity: 0 }, { opacity: 1 }], 0, 300);
  }else{
    ruch(obudowa, [{ transform: "translateY(130%)" }, { transform: "none" }], 0, 380, "cubic-bezier(.16,1,.3,1)");
    ruch($(".ps-spada"), [{ transform: "translateY(-1100px) rotate(-14deg)" }, { transform: "none" }], 180, LADUJE - 180, "cubic-bezier(.5,0,.95,.6)");
    ruch(obudowa, [{ transform: "none" }, { transform: "translateY(13px) rotate(-.7deg)", offset: .25 }, { transform: "translateY(-4px)", offset: .6 }, { transform: "none" }], LADUJE, 260, "ease-out", "forwards");
    ruch($(".ps-czapka"), [{ transform: "none" }, { transform: "translateY(12px)" }], WCISK, 70, "ease-in", "forwards");
    ruch($(".ps-czapka"), [{ transform: "translateY(12px)" }, { transform: "none" }], PUSC, 90, "ease-out", "forwards");
    ruch($(".ps-tekst b"), [{ opacity: 0, transform: "translateX(-26px)" }, { opacity: 1, transform: "none" }], WCISK + 40, 260, "cubic-bezier(.16,1,.3,1)");
    ruch($(".ps-tekst p"), [{ opacity: 0 }, { opacity: 1 }], WCISK + 40, 120);
    ruch($(".ps-tekst small"), [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], PISZE + litery.length * LITERA + 60, 220, "cubic-bezier(.16,1,.3,1)");
    litery.forEach((_, i) => zegary.push(setTimeout(() => { nick.textContent = litery.slice(0, i + 1).join(""); }, PISZE + i * LITERA)));
  }
  trwa = { el, obudowa, zegary, spokojnie, poZamknieciu, cisza: zagraj(litery.length) };
}
/** Chowa komunikat; odRazu = bez animacji. */
export function zamknijPierwszy(odRazu){
  if(!trwa) return;
  const { el, obudowa, zegary, spokojnie, cisza, poZamknieciu } = trwa, koniec = () => { el.remove(); poZamknieciu(); };
  trwa = null;
  zegary.forEach(clearTimeout);
  cisza();
  if(odRazu) return koniec();
  ruch(obudowa, spokojnie ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none" }, { transform: "translateY(140%)" }], 0, ZJAZD_MS, "cubic-bezier(.6,0,.9,.4)").onfinish = koniec;
}

/* ═══ DŹWIĘK: stuk mechanicznej klawiatury i dwa jasne tony ═══ */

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
function zagraj(ile){
  if(!ac || ac.state !== "running") return () => {};
  const g = ac.createGain(), kom = ac.createDynamicsCompressor(), koniec = ac.createWaveShaper(), c = ac;
  g.gain.value = 1.15;
  kom.threshold.value = -12; kom.ratio.value = 5; kom.attack.value = .003; kom.release.value = .18;
  koniec.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 1023 * 2 - 1) * 1.25) * .69);      // zaokrągla szczyty, żeby nic nie trzeszczało
  g.connect(kom).connect(koniec).connect(c.destination);
  efekt(klocki(c, g), c.currentTime + .02, ile);
  return () => { g.gain.setTargetAtTime(0, c.currentTime, .03); };
}
function klocki(c, wyj){
  const sr = c.sampleRate, szumy = c.createBuffer(1, sr * 2, sr), poglos = c.createConvolver(), ir = c.createBuffer(2, sr * 1.9, sr), poglosG = c.createGain();
  const s = szumy.getChannelData(0);
  for(let i = 0; i < s.length; i++) s[i] = Math.random() * 2 - 1;
  for(let u = 0; u < 2; u++){ const d = ir.getChannelData(u); for(let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  poglos.buffer = ir; poglosG.gain.value = .55;
  poglos.connect(poglosG).connect(wyj);
  /* koniec toru: głośność g narasta przez a i gaśnie do końca d; pan = strona, r = porcja pogłosu */
  function tor(t, { d, g, a = .003, pan = 0, r = 0 }){
    const v = c.createGain(), p = c.createStereoPanner();
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(g, t + a);
    v.gain.exponentialRampToValueAtTime(.0001, t + d);
    v.gain.linearRampToValueAtTime(0, t + d + .01);
    p.pan.value = pan;
    v.connect(p).connect(wyj);
    if(r){ const x = c.createGain(); x.gain.value = r; p.connect(x).connect(poglos); }
    return v;
  }
  return {
    ton(t, o){
      const x = c.createOscillator();
      x.frequency.setValueAtTime(o.f, t);
      if(o.f2) x.frequency.exponentialRampToValueAtTime(o.f2, t + (o.df || o.d));
      x.connect(tor(t, o));
      x.start(t); x.stop(t + o.d + .05);
    },
    szum(t, o){
      const x = c.createBufferSource(), f = c.createBiquadFilter();
      x.buffer = szumy; x.loop = true;
      f.type = o.typ || "bandpass"; f.Q.value = o.q || 1;
      f.frequency.setValueAtTime(o.f, t);
      if(o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
      x.connect(f).connect(tor(t, o));
      x.start(t, Math.random()); x.stop(t + o.d + .05);
    }
  };
}
function efekt({ ton, szum }, t, ile){
  /* jeden klawisz: trzask i puste pudełko pod spodem */
  const stuk = (kiedy, sila, wys = 1, pan = 0) => {
    szum(kiedy, { f: 2600 * wys, d: .022, g: .55 * sila, q: .9, pan });
    szum(kiedy + .004, { typ: "lowpass", f: 1300 * wys, f2: 300, d: .07, g: .7 * sila, pan });
    ton(kiedy + .002, { f: 330 * wys, f2: 205 * wys, df: .05, d: .11, g: .34 * sila, pan });
  };
  const l = t + LADUJE / 1000, w = t + WCISK / 1000 + .05;
  szum(t + .2, { f: 1800, f2: 500, d: .4, a: .34, g: .3, q: 2 });
  stuk(l, .9, .62);                                                          // Enter spada na obudowę
  ton(l, { f: 120, f2: 44, df: .16, d: .5, g: .6 });
  szum(l, { typ: "lowpass", f: 260, f2: 60, d: .24, g: .5 });
  stuk(l + .15, .3, .8);
  stuk(w, 1.1, .8);                                                          // wciska się i puszcza
  ton(w, { f: 150, f2: 62, df: .08, d: .22, g: .55 });
  stuk(t + PUSC / 1000 + .03, .55, 1.25);
  for(let i = 0; i < ile; i++) stuk(t + (PISZE + i * LITERA) / 1000 + .02, .62 + Math.random() * .28, 1 + Math.random() * .5, (i / ile - .5) * .7);
  const k = t + (PISZE + ile * LITERA) / 1000 + .06;                          // dwa jasne tony jak z drewnianych sztabek
  for(const [kiedy, f, g, d, r, pan] of [[k, 659.3, .4, 1.3, .45, -.15], [k + .13, 987.8, .42, 1.9, .5, .15]])
    for(const [krotnosc, gg, dd] of [[1, 1, .5], [3.93, .28, .16], [9.2, .08, .07]]) ton(kiedy, { f: f * krotnosc, d: d * dd, g: g * gg, a: .002, r, pan });
}
