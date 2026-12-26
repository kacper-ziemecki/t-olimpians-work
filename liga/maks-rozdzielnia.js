/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — scena okna „Runda wymaksowana” (maks.js): rozdzielnia

   Za każde zwykłe zadanie zapala się lampa, opada wajcha, tablica klapkowa układa napis „RUNDA WYMAKSOWANA”,
   a na końcu odsuwają się zaślepki z lamp zadań dodatkowych. Wygląd: maks.css, obrazki: img/liga/maks-*.webp.
   ══════════════════════════════════════════════════════════════════ */

import { los, drgania } from "/liga/maks.js";

const G = "/img/liga/", OD = 480, KLATEK = 14;                                    // OD = pierwsza lampa (ms), KLATEK = klatki ruchu wajchy na obrazku
const krok = n => Math.max(80, Math.min(320, 1700 / n)), wajcha = d => OD + d.litery.length * krok(d.litery.length) + 240, trzask = d => wajcha(d) + 330;
const lampa = (l, dod) => `<li class="${dod ? "rz-dod" : ""}"><i class="rz-0"></i><i class="rz-on"></i>${dod ? `<i class="rz-3"></i>` : ""}<b>${l}</b></li>`;

/* ─ tablica klapkowa: 17 klapek w rzędzie, na telefonie dwa rzędy po 11 ─ */
const ZNAKI = " RUNDAWYMKSO", KLAPA = 62;                                         // kolejność liter na maks-klapki.webp; czas jednego przewrotu (ms)
const napis = d => d.tel ? "   RUNDA   WYMAKSOWANA" : "RUNDA WYMAKSOWANA", kolumna = (d, i) => i % (d.tel ? 11 : 17);
const start = (d, i) => 110 + kolumna(d, i) * (d.tel ? 30 : 22), ile = (d, i) => 4 + Math.round(kolumna(d, i) * (d.tel ? .75 : .5)) + (i % 3 === 1);
const miejsce = z => ZNAKI.indexOf(z) / (ZNAKI.length - 1) * 100 + "%", obrot = a => ({ transform: `perspective(260px) rotateX(${a}deg)` });
function klapki(ruch, pole, T, d){
  [...pole.children].forEach((k, i) => {
    const n = ile(d, i), od = T + start(d, i), razem = n * KLAPA, cel = napis(d)[i], l = [" ", ...Array.from({ length: n - 1 }, () => ZNAKI[Math.floor(los(1, ZNAKI.length))]), cel];
    const litery = plus => [...Array.from({ length: n }, (_, j) => ({ offset: j / n, backgroundPositionX: miejsce(l[j + plus]), easing: "steps(1,end)" })), { offset: 1, backgroundPositionX: miejsce(cel) }];
    const przewroty = (katy, tempo) => Array.from({ length: n }, (_, j) => katy.map(([o, kat], m) => ({ offset: (j + o) / n, ...obrot(kat), easing: tempo[m] }))).flat();
    const [stoi, lezy, gora, dol] = k.children;                                   // z tyłu stoi już następna litera, leży jeszcze poprzednia, a między nimi przewraca się klapka
    ruch(stoi, litery(1), od, razem); ruch(lezy, litery(0), od, razem); ruch(gora, litery(0), od, razem); ruch(dol, litery(1), od, razem);
    ruch(gora, przewroty([[0, 0], [.5, -90], [1, -90]], ["ease-in", "linear", "linear"]), od, razem);
    ruch(dol, przewroty([[0, 90], [.5, 90], [1, 0]], ["linear", "ease-out", "linear"]), od, razem);
  });
}
function terkot(F, T, d){
  const stuki = [...napis(d)].flatMap((_, i) => Array.from({ length: ile(d, i) }, (_, j) => [start(d, i) + (j + 1) * KLAPA, kolumna(d, i) / (d.tel ? 10 : 16) - .5]));
  stuki.sort((a, b) => a[0] - b[0]).forEach(([ms, pan], i) => {
    if(i % 2 === 0) F.szum(T + ms / 1000, { typ: "bandpass", f: los(1700, 3100), q: 2.4, d: .035, g: .13, r: .12, pan });
    if(i % 5 === 0) F.ton(T + ms / 1000, { f: los(170, 230), d: .03, g: .1, pan });
  });
}

export default {
  klasa: "rozdzielnia",
  obrazy: tel => ["maks-lampa-0", "maks-lampa-1", "maks-lampa-2", "maks-lampa-3", "maks-wajcha", "maks-klapki", tel ? "maks-tablica-tel" : "maks-tablica", "hala-sciana"].map(n => G + n + ".webp"),
  html(d, tekst, guzik){
    const n = d.litery.length + d.dodatkowe.length;
    return `<i class="rz-tlo" aria-hidden="true"></i><i class="rz-luna" aria-hidden="true"></i><div class="rz-calosc" style="--rz:${n <= 8 ? n : Math.ceil(n / 2)};--rzt:${n > 10 ? 7 : n > 5 ? Math.ceil(n / 2) : n}">
      <div class="rz-tablica" aria-hidden="true"><div class="rz-klapki">${[...napis(d)].map(() => `<span><i></i><i class="rz-d"></i><i></i><i class="rz-d"></i></span>`).join("")}</div><i class="rz-cien"></i><i class="rz-rama"></i></div><i class="rz-dzw" aria-hidden="true"></i>
      <ol class="rz-lampy" aria-hidden="true">${d.litery.map(l => lampa(l)).join("")}${d.dodatkowe.map(l => lampa(l, true)).join("")}</ol><div class="rz-tekst">${tekst}${guzik}</div></div>`;
  },
  /** Ustawia cały ruch, zwraca czas (ms), po którym można zamknąć okno. T = chwila, w której zaskakuje wajcha. */
  ruch(ruch, $, d){
    const s = krok(d.litery.length), W = wajcha(d), T = trzask(d), Z = [...$(".rz-lampy").children], mig = [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: .25, offset: .3 }, { opacity: 1, offset: .55 }, { opacity: 1 }];
    ruch(".rz-tlo", [{ opacity: 0 }, { opacity: 1 }], 0, 260);
    ruch(".rz-calosc", [{ opacity: 0, translate: "0 26px" }, { opacity: 1, translate: "0 0" }], 60, 420, "cubic-bezier(.2,.7,.3,1)");
    Z.slice(0, d.litery.length).forEach((li, i) => { ruch(li.querySelector(".rz-on"), mig, OD + i * s, 240); ruch(li.querySelector("b"), [{ color: "#77797e" }, { color: "#fff" }], OD + i * s, 120); });
    ruch(".rz-dzw", Array.from({ length: KLATEK }, (_, i) => ({ backgroundPositionX: i / (KLATEK - 1) * 100 + "%", offset: i / (KLATEK - 1), easing: "steps(1,end)" })), W, T - W, "cubic-bezier(.7,0,.9,.6)");
    ruch(".rz-calosc", drgania(12, 13), T, 460, "linear", "none");
    klapki(ruch, $(".rz-klapki"), T, d);
    ruch(".rz-cien", [{ opacity: 1 }, { opacity: .1, offset: .12 }, { opacity: .8, offset: .3 }, { opacity: 0, offset: .55 }, { opacity: 0 }], T + 40, 520);
    ruch(".rz-luna", mig, T + 40, 620);
    Z.slice(d.litery.length).forEach((li, i) => {
      const t = T + 620 + i * 170;
      ruch(li.querySelector(".rz-3"), [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(78% 0 0 0)" }], t, 300, "cubic-bezier(.5,0,.3,1)");
      ruch(li.querySelector(".rz-on"), mig, t + 180, 320); ruch(li.querySelector("b"), [{ opacity: 0 }, { opacity: 1 }], t + 220, 120);
    });
    ruch("#mx-opis", [{ opacity: 0 }, { opacity: 1 }], T + 520, 400);
    const K = T + 900 + d.dodatkowe.length * 170;
    ruch(".mx-dalej", [{ opacity: 0 }, { opacity: 1 }], K, 300);
    return K + 260;
  },
  czastki(c, $, d){                                                               // iskry spod styków, w które wpada wajcha
    return [[trzask(d), () => { for(const x of [.26, .74]){ const p = c.gdzie($(".rz-dzw"), x, .74), m = p.h / 420; for(let i = 0; i < 22; i++) c.iskra(p.x, p.y, los(-460, 460) * m, los(-620, -40) * m, los(.25, .8), los(.9, 1.8)); for(let i = 0; i < 5; i++) c.kleb(p.x, p.y, los(-40, 40), los(-90, -20), 14 * m, 60 * m, los(.6, 1.2), .3); } }]];
  },
  dzwiek(F, t, d){
    const s = krok(d.litery.length) / 1000, W = t + wajcha(d) / 1000, T = t + trzask(d) / 1000;
    d.litery.forEach((_, i) => { const c = t + OD / 1000 + i * s; F.blacha(c, { f: 420, d: .07, g: .11, ile: 4, r: .35 }); F.ton(c + .01, { fala: "square", f: 100, d: .22, a: .01, g: .035, dol: 900, r: .2 }); F.ton(c + .02, { f: 392 + i * 24, d: .3, a: .02, g: .025, r: .4 }); });
    F.szum(W, { typ: "bandpass", f: 700, f2: 300, d: .32, a: .1, g: .1, r: .2 });
    F.huk(T, .8); F.blacha(T, { f: 118, d: 1, g: .3, r: .6 }); F.szum(T, { typ: "highpass", f: 5200, d: .18, g: .22, r: .3 });
    terkot(F, T, d);
    F.ton(T + .05, { fala: "sawtooth", f: 50, d: 2.6, a: .04, trzyma: 1.6, g: .1, dol: 420, r: .2 }); F.ton(T + .05, { fala: "sawtooth", f: 100, d: 2.6, a: .04, trzyma: 1.6, g: .06, dol: 700, r: .2 });
    d.dodatkowe.forEach((_, i) => { const c = T + .62 + i * .17; F.szum(c, { typ: "bandpass", f: 1400, f2: 600, d: .28, a: .02, g: .12, r: .3 }); F.blacha(c + .27, { f: 230, d: .3, g: .14, r: .4 }); });
    for(const [f, g] of [[61.7, .2], [92.5, .14], [123.5, .1], [185, .06]]) F.ton(T + .25, { fala: "sawtooth", f, d: 2.8, a: .3, trzyma: 1, g, dol: 170, dol2: 900, r: .5 });
  }
};
