/* Zakończenie rundy łączonej, wersja „Wspólny zegar”: wszystkie ligi zdobywają punkty jednocześnie, na jednym zegarze. Liga, która startowała później, czeka zgaszona do swojej godziny.
   Potem podium każdej ligi, a na końcu zestawienie: zwycięzca i pełne wyniki każdej ligi. */

import { esc } from "/progress-app/baner.js";
import { poczatek, koniec, godzina, napis } from "/liga/konkursy.js";
import { odznaka, kolorLigi, ogranicz } from "/liga/laczona/okno.js";
import { NAPIS_MS, napisKonca, bezPodium, mistrz, punkty, stopnie, wiersze } from "/liga/laczona/koniec-wspolne.js";

export const klasa = "lz-zegar";
export const tempo = () => ({});
const WJAZD_MS = 1300, KROK_MS = 620, MAKS_MS = 55000, RUCH_MS = 900, STOP_MS = 5000, PODIUM_MS = 6000;
const gladko = x => { x = ogranicz(x); return x * x * (3 - 2 * x); };

/** Wspólna oś czasu: zdarzenia wszystkich lig po kolei. Zwraca { zd: [{ t, l, j }], krok, stop }; j = nr kroku w tej lidze, −1 = jej start. */
function os(L){
  const zd = L.flatMap((t, l) => [{ t: poczatek(t.k), l, j: -1 }, ...t.P.kroki.map((x, j) => ({ t: poczatek(t.k) + x.t, l, j }))]).sort((a, b) => a.t - b.t || a.j - b.j), krok = Math.min(KROK_MS, MAKS_MS / zd.length);
  zd.forEach((z, i) => { z.ms = WJAZD_MS + i * krok; });
  return { zd, krok, stop: WJAZD_MS + zd.length * krok };
}
export function plan({ T, ja }){
  const L = T.filter(t => t.ludzie.length), O = os(L), odKiedy = Math.min(...L.map(t => poczatek(t.k))), doKiedy = L.length ? koniec(L[0].k) : 0;
  const sceny = [napisKonca(T)], odcinki = [];
  let od = NAPIS_MS;
  if(L.length){
    sceny.push({ id: "zegar", klasa: "zg-wyscig", od, ms: O.stop + STOP_MS, klatkowa: true, ...wyscig(L, O, odKiedy, doKiedy, ja) });
    od += O.stop + STOP_MS;
  }
  for(const t of L){
    const ms = t.P.podium.length ? PODIUM_MS : 2400;
    sceny.push({ id: "podium-" + t.liga.id, klasa: t.P.podium.length ? "zg-podium" : "kl-puste", od, ms, html: () => t.P.podium.length ? `<div class="zg-pod" style="${kolorLigi(t.liga)}"><div class="zg-tlo">${odznaka(t.liga)}<h2>${t.liga.nazwa}</h2></div>${stopnie(t, ja)}</div>` : bezPodium(t) });
    odcinki.push({ liga: t.liga, od, ms });
    od += ms;
  }
  sceny.push({ id: "final", klasa: "kn-final", od, ms: 1e9, html: () => `<div class="kn-sciana kn-pelna" data-n="${T.length}" style="--n:${T.length}">${T.map((t, i) => mistrz(t, ja, i, 1).replace("<ol></ol>", `<ol class="kn-lista">${wiersze({ ...t, ludzie: t.ludzie.slice(1) }, ja)}</ol>`)).join("")}</div>` });
  return { sceny, odcinki, final: od };
}

function wyscig(L, O, odKiedy, doKiedy, ja){
  const dl = Math.max(1, doKiedy - odKiedy), proc = t => ((t - odKiedy) / dl * 100).toFixed(2) + "%";
  let S = null;
  const kolor = (k, p) => k.punktacja === "icpc" ? (p.ok ? "hsl(138 40% 46%)" : "hsl(4 45% 42%)") : `hsl(${4 + p.p * 1.34} 40% 46%)`;
  return {
    html: () => `<div class="zg-zegar"><i><s></s>${L.map(t => `<u style="${kolorLigi(t.liga)};left:${proc(poczatek(t.k))}">${odznaka(t.liga)}</u>`).join("")}</i><b>${godzina(odKiedy)}</b></div>
      <div class="zg-kolumny" data-n="${L.length}" style="--n:${L.length}">${L.map(t => `<section class="zg-liga czeka" style="${kolorLigi(t.liga)};--z:${t.zadania.length}"><header>${odznaka(t.liga)}<h3>${t.liga.nazwa}</h3><small>start ${godzina(t.k.start)}</small></header>
        <div class="zg-okno"><div class="zg-lista">${t.ludzie.map(u => `<div class="zg-w${u.id === ja ? " ja" : ""}" data-id="${esc(u.id)}"><i></i><b>${esc(u.nick)}</b><em class="zg-z">${t.zadania.map(() => "<s></s>").join("")}</em><output>0</output></div>`).join("")}</div></div></section>`).join("")}</div>`,
    wejdz(scena){
      S = { czas: scena.querySelector(".zg-zegar b"), pasek: scena.querySelector(".zg-zegar i > s"), ligi: [...scena.querySelectorAll(".zg-liga")].map((el, l) => {
        const okno = el.querySelector(".zg-okno"), x = { el, lista: okno.firstChild, H: okno.clientHeight, stan: -2, w: new Map([...el.querySelectorAll(".zg-w")].map(w => [w.dataset.id, { el: w, lp: w.querySelector("i"), pola: w.querySelectorAll(".zg-z s"), suma: w.querySelector("output") }])),
          kroki: O.zd.filter(z => z.l === l && z.j >= 0).map(z => z.ms), rusza: O.zd.find(z => z.l === l && z.j < 0).ms };
        x.h = ogranicz(x.H / Math.max(1, x.w.size), 30, 72);
        x.lista.style.setProperty("--h", x.h + "px");
        new ResizeObserver((_, o) => { if(!okno.isConnected) return o.disconnect(); x.H = okno.clientHeight; x.h = ogranicz(x.H / Math.max(1, x.w.size), 30, 72); x.lista.style.setProperty("--h", x.h + "px"); }).observe(okno);
        return x;
      }) };
    },
    klatka(scena, m){
      // zegar: między zdarzeniami płynie równo, po ostatnim dobiega do końca
      let i = -1;
      while(i + 1 < O.zd.length && O.zd[i + 1].ms <= m) i++;
      const t0 = i < 0 ? odKiedy : O.zd[i].t, t1 = i + 1 < O.zd.length ? O.zd[i + 1].t : doKiedy, u = i < 0 ? 0 : ogranicz((m - O.zd[i].ms) / (i + 1 < O.zd.length ? O.krok : 1200)), t = t0 + (t1 - t0) * u;
      napis(S.czas, godzina(t));
      S.pasek.style.transform = `scaleX(${((t - odKiedy) / dl).toFixed(4)})`;
      S.ligi.forEach((x, l) => rysujLige(x, L[l], m));
    }
  };
  function rysujLige(x, d, m){
    const czeka = m < x.rusza;
    if(x.czeka !== czeka){ x.czeka = czeka; x.el.classList.toggle("czeka", czeka); }
    let j = -1;
    while(j + 1 < x.kroki.length && x.kroki[j + 1] <= m) j++;
    const u = j < 0 ? 1 : ogranicz((m - x.kroki[j]) / Math.min(RUCH_MS, Math.max(60, (x.kroki[j + 1] ?? Infinity) - x.kroki[j]))), A = d.P.tablice[Math.max(0, j)], B = d.P.tablice[j + 1], kto = j < 0 ? null : d.P.kroki[j];
    if(x.stan !== j){
      x.stan = j;
      for(const [id, w] of x.w){
        const b = B.get(id);
        b.pola.forEach((p, n) => { const c = p ? kolor(d.k, p) : ""; if(w.pola[n].k !== c){ w.pola[n].k = c; w.pola[n].style.background = c; } });
        w.el.classList.toggle("teraz", !!kto && kto.id === id);
        napis(w.lp, b.suma ? String(b.lp + 1) : "");
      }
    }
    if(kto && u >= 1 && m - x.kroki[j] > 1500) x.w.get(kto.id).el.classList.remove("teraz");
    const r = gladko((u - .3) / .7), ile = x.w.size, luz = Math.max(0, ile * x.h - x.H);
    for(const [id, w] of x.w){
      const a = A.get(id), b = B.get(id);
      napis(w.suma, String(Math.round(a.suma + (b.suma - a.suma) * gladko(u / .5))));
      const y = (a.lp + (b.lp - a.lp) * r) * x.h, tr = `translateY(${y.toFixed(1)}px)`;
      if(w.tr !== tr){ w.tr = tr; w.el.style.transform = tr; }
    }
    // długa lista: okno idzie za tym, kto zdobywa punkty, a po końcu przejeżdża całą listę w dół i wraca
    const cel = lp => ogranicz((lp + .5) * x.h - x.H / 2, 0, luz), poKoncu = (m - O.stop - 300) / (STOP_MS - 900);
    let kam = !luz ? 0 : kto ? cel(A.get(kto.id).lp) + (cel(B.get(kto.id).lp) - cel(A.get(kto.id).lp)) * r : 0;
    if(luz && poKoncu > 0) kam = poKoncu < .15 ? kam * (1 - poKoncu / .15) : luz * gladko(1 - Math.abs(ogranicz((poKoncu - .15) / .85) * 2 - 1));
    x.kam = x.kam == null || poKoncu > 0 ? kam : x.kam + (kam - x.kam) * .16;
    x.lista.style.transform = `translateY(${(-x.kam).toFixed(1)}px)`;
  }
}
