/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — powiadomienia od admina w trakcie rundy

   Admin pisze je w panelu (liga/admin.js), a wyskakują każdemu, kto ma otwartą stronę rundy: światło koguta omiata ekran, czerwona blacha zatrzaskuje się w poprzek,
   a po kilku sekundach zwija się do listwy pod paskiem menu. Listwa wisi, aż ktoś zamknie ją krzyżykiem albo admin wycofa powiadomienie. Kto i kiedy je widzi: strona.js, wygląd: powiadomienia.css.
   Nie zabiera kursora z edytora i przepuszcza kliknięcia (oprócz krzyżyka).

   Dźwięk jest liczony na żywo klockami z pierwsze-100.js. Przeglądarka pozwala na niego dopiero po kliknięciu albo naciśnięciu klawisza na stronie,
   wcześniej powiadomienie pokazuje się w ciszy.
   ══════════════════════════════════════════════════════════════════ */

import { esc } from "/progress-app/baner.js";
import { graj } from "/liga/pierwsze-100.js";

const KROJE = ["900 60px 'Big Shoulders Display'", "600 20px 'Saira Semi Condensed'"];
const ZDERZENIE = 560;                                                         // kiedy połówki blachy trafiają na siebie
const dlugo = tekst => 3200 + Math.min(3800, tekst.length * 26);               // dłuższy tekst wisi na całym ekranie dłużej, zanim zwinie się do listwy

let trwa = null, schodzi = false;
/** Id powiadomienia, które teraz wisi, "-" gdy poprzednie właśnie odjeżdża, albo "". */
export const trwaPowiadomienie = () => trwa ? trwa.id : schodzi ? "-" : "";

/** d = { id, tekst, godz, runda }. poZamknieciu(sam) woła się w chwili zamknięcia; sam = zamknął je ten, kto patrzy (a nie wycofanie albo koniec rundy). */
export async function pokazPowiadomienie(d, poZamknieciu = () => {}){
  if(trwa || schodzi) return;
  const el = document.createElement("div"), $ = s => el.querySelector(s), spokojnie = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const stan = trwa = { id: d.id, el, $, spokojnie, poZamknieciu, glos: 0, cisza(){} };
  el.className = "pw" + (d.tekst.length > 110 ? " dlugie" : "");
  const glowa = `<b aria-hidden="true">Komunikat<time>${esc(d.godz)}</time></b><p aria-hidden="true">${esc(d.tekst)}</p>`;
  el.innerHTML = `<i class="pw-mrok"></i><i class="pw-swiatlo"></i><div class="pw-pas"><i class="pw-pol pw-lewa"></i><i class="pw-pol pw-prawa"></i>${glowa}</div>
    <div class="pw-listwa">${glowa}<button type="button" class="pw-zamknij" aria-label="Zamknij powiadomienie"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><p class="pw-glos" role="status"></p>`;
  const blacha = new Image();
  blacha.src = "/img/liga/hala-jasna.webp";
  await Promise.race([Promise.all([blacha.decode().catch(() => {}), ...KROJE.map(k => document.fonts.load(k, d.tekst).catch(() => {}))]), new Promise(r => setTimeout(r, 2000))]);
  if(trwa !== stan) return;                                                    // wycofane w trakcie wczytywania
  const pasek = document.querySelector(".pasek");
  el.style.setProperty("--gora", Math.max(0, pasek ? pasek.getBoundingClientRect().bottom : 0) + "px");      // zaczyna się równo pod paskiem menu
  document.body.append(el);
  const x = $(".pw-zamknij");
  x.addEventListener("mousedown", e => e.preventDefault());                    // kursor zostaje w edytorze
  x.addEventListener("click", () => zamknijPowiadomienie(true));
  if(spokojnie){ $(".pw-pas").remove(); el.animate([{ opacity: 0 }, { opacity: 1 }], 300); }else zatrzasnij($, dlugo(d.tekst));
  stan.glos = setTimeout(() => { $(".pw-glos").textContent = "Powiadomienie: " + d.tekst; }, 60);      // czytnik ekranu dostaje jedno zdanie
  zagraj(dzwiekAlarmu).then(cisza => { if(trwa === stan) stan.cisza = cisza; else cisza(); });
}
export async function zamknijPowiadomienie(sam = false){
  if(!trwa) return;
  const { el, $, spokojnie, poZamknieciu, glos, cisza } = trwa;
  trwa = null; schodzi = true;
  poZamknieciu(sam);
  clearTimeout(glos);
  cisza();
  if(el.isConnected && !document.hidden){
    if(spokojnie) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "both" }); else schowaj($);
    await new Promise(r => setTimeout(r, spokojnie ? 200 : 280));
  }
  el.remove();
  schodzi = false;
}

/* ─ ruch ─ */
/** ile = po ilu ms duży pas zwija się do listwy. */
function zatrzasnij($, ile){
  const pas = $(".pw-pas"), ruch = (s, klatki, o) => $(s).animate(klatki, { fill: "both", ...o });
  ruch(".pw-swiatlo", [{ transform: "rotate(-70deg)", opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .7 }, { transform: "rotate(470deg)", opacity: 0 }], { duration: 3000, easing: "cubic-bezier(.3,.2,.6,.9)" });
  ruch(".pw-mrok", [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .92 }, { opacity: 0 }], { duration: ile });
  for(const [s, z] of [[".pw-lewa", -1], [".pw-prawa", 1]]) ruch(s, [{ transform: `translateX(${z * 102}%)`, easing: "cubic-bezier(.6,0,.9,.7)" }, { transform: "none", offset: .55, easing: "ease-out" }, { transform: `translateX(${z * 9}px)`, offset: .72, easing: "ease-in" }, { transform: "none" }], { delay: ZDERZENIE - 260, duration: 470 });
  for(const [s, po] of [[".pw-pas b", 20], [".pw-pas p", 110]]) ruch(s, [{ opacity: 0, transform: "scale(1.22)" }, { opacity: 1, transform: "none" }], { delay: ZDERZENIE + po, duration: 300, easing: "cubic-bezier(.16,1,.3,1)" });
  pas.animate([0, 7, -5, 3, -2, 0].map(y => ({ transform: `translateY(${y}px)` })), { delay: ZDERZENIE, duration: 300 });
  $(".pw-listwa").animate([{ transform: "translateY(-120%)" }, { transform: "none" }], { delay: ile - 60, duration: 340, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
  pas.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${-.55 * (pas.offsetTop + pas.offsetHeight)}px) scaleY(.3)`, opacity: 0 }], { delay: ile - 260, duration: 340, easing: "cubic-bezier(.6,0,.8,.5)", fill: "forwards" }).onfinish = () => pas.remove();
}
function schowaj($){
  for(const s of [".pw-pas", ".pw-swiatlo", ".pw-mrok"]) if($(s)) $(s).animate([{}, { opacity: 0 }], { duration: 220, fill: "forwards" });
  $(".pw-listwa").animate([{}, { transform: "translateY(-125%)" }], { duration: 280, easing: "cubic-bezier(.6,0,.9,.5)", fill: "forwards" });
}

/* ─ dźwięk ─ */
let ac = null, usnij = 0;
async function zagraj(przepis){
  const K = window.AudioContext || window.webkitAudioContext, od = performance.now();
  if(!K || navigator.userActivation && !navigator.userActivation.hasBeenActive) return () => {};
  ac ||= new K();
  await ac.resume().catch(() => {});
  if(ac.state !== "running" || performance.now() - od > 1500) return () => {};              // odblokowany za późno: lepiej cisza niż dźwięk bez powiadomienia
  clearTimeout(usnij);
  usnij = setTimeout(() => ac.suspend().catch(() => {}), 8000);
  return graj(ac, przepis);
}
/** Krótki sygnał dla kogoś, kto siedzi w innej karcie: powiadomienie zobaczy po powrocie. */
export const dzwonek = () => zagraj((F, t) => { for(const [i, f] of [523, 659, 784].entries()) F.ton(t + i * .13, { fala: "triangle", f, d: .5, g: .3, r: .25 }); });
/* dwa zawycia syreny i zderzenie blach */
function dzwiekAlarmu(F, t){
  const u = t + ZDERZENIE / 1000;
  for(const o of [t, t + .95]) for(const [f, f2, g, dol] of [[330, 495, .17, 1500], [333, 499, .1, 900]]) F.ton(o, { fala: "sawtooth", f, f2, df: .42, d: .86, a: .05, trzyma: .55, g, dol, r: .5 });
  F.szum(u - .3, { typ: "lowpass", f: 300, f2: 1300, d: .3, a: .2, g: .22 });
  F.huk(u, .7); F.blacha(u, { f: 122, d: 1.4, g: .27, r: .6 }); F.blacha(u + .015, { f: 171, d: .8, g: .14, r: .5, pan: .3 });
}
