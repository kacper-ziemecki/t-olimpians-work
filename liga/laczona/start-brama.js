/* Prezentacja na starcie rundy łączonej, wygląd „Brama”: stalowe wrota z odznaką ligi zatrzaskują się i rozsuwają, a zza nich wychodzą po kolei uczestnicy.
   Wrota to dwie połówki, z których każda ma całą planszę ligi (uciętą w połowie), więc napis rozjeżdża się razem z nimi. Opis planu: okno.js. */

import { esc, trojkaHTML } from "/progress-app/baner.js";
import { koniec, wlasnaNazwa, godzina, ileOsob, ileZadan, ileTrwa } from "/liga/konkursy.js";
import { odznaka, kolorLigi, przezCaly, kropkami } from "/liga/laczona/okno.js";

export const klasa = "lz-brama";
const ZAMYKA = 340, OTWIERA = 620;

export function plan({ k, ja, R, d }){
  const naRaz = R.osoba >= 2400 ? 1 : R.osoba >= 1400 ? 2 : 3;          // w wielkiej rundzie po dwie albo trzy osoby, żeby dało się ich zobaczyć
  const sceny = [{ id: "wstep", klasa: "bm-wstep", od: 0, ms: R.intro, html: () => "" }];
  for(const r of R.rozdzialy){
    sceny.push({ id: "liga-" + r.liga.id, klasa: "bm-liga", od: r.od, ms: R.liga, html: () => "" });
    for(let i = 0; i < r.osoby.length; i += naRaz){
      const g = r.osoby.slice(i, i + naRaz);
      sceny.push({ id: "o" + g[0].nr, klasa: "osoba", od: g[0].od, ms: g.length * R.osoba, html: () => trojkaHTML(g.map(o => o.karta), ja) });
    }
  }
  for(let s = Math.ceil((R.koniec - R.final) / 1000); s > 0; s--) sceny.push({ id: "f" + s, klasa: "final", od: Math.max(R.final, R.koniec - s * 1000), ms: 1000, html: () => `<div class="pr-final"><p>Zadania za</p><b>${s}</b></div>` });

  const plansze = [
    { od: 0, html: `<div class="bm-odznaki">${R.rozdzialy.map(r => odznaka(r.liga)).join("")}</div><h2 style="--len:${k.runda.length}">${esc(k.runda)}</h2><p>${ileOsob(R.ile)}, wspólny koniec ${godzina(koniec(k))}</p>` },
    ...R.rozdzialy.map(r => ({ od: r.od, liga: r.liga, html: `${odznaka(r.liga)}<h2 style="--len:${r.liga.nazwa.length}">${r.liga.nazwa}</h2><p>${wlasnaNazwa(r.k) ? `<b>${esc(r.k.nazwa)}</b>` : ""}${kropkami([ileOsob(r.osoby.length), "start " + godzina(r.k.start), r.k.ile ? ileZadan(r.k.ile) : "", ileTrwa(r.k.minuty)])}</p>` })),
    { od: R.final, html: "" }
  ];
  if(!d) return { sceny };

  const wrota = document.createElement("div");
  wrota.className = "bm-wrota";
  wrota.setAttribute("aria-hidden", "true");
  wrota.innerHTML = `<div class="bm-lewe"><div class="bm-plansza"></div><i></i></div><div class="bm-prawe"><div class="bm-plansza"></div><i></i></div>`;
  d.querySelector(".pr-scena").before(wrota);
  let ktora = -1;
  return {
    sceny,
    /* plansza zmienia się, gdy wrota są otwarte, czyli tuż przed następnym zatrzaśnięciem */
    tik(m){
      let i = plansze.length - 1;
      while(i > 0 && m < plansze[i].od - ZAMYKA - 30) i--;
      if(i === ktora) return;
      ktora = i;
      wrota.style.cssText = plansze[i].liga ? kolorLigi(plansze[i].liga) : "";
      wrota.querySelectorAll(".bm-plansza").forEach(p => { p.innerHTML = plansze[i].html; });
    },
    ruchy(){
      const lewe = [[0, 0]], drgania = [[0, "none"]];                   // [ms, jak bardzo otwarte 0–1, przejście]
      const zatrzasnij = t => {
        lewe.push([t - ZAMYKA, 1, "cubic-bezier(.6,0,.95,.5)"], [t, 0]);
        drgania.push([t, "none"], [t + 45, "translate(0,9px)"], [t + 100, "translate(-4px,-6px)"], [t + 160, "translate(3px,3px)"], [t + 230, "none"]);
      };
      const rozsun = t => lewe.push([t - OTWIERA, 0, "cubic-bezier(.7,0,.2,1)"], [t, 1]);
      rozsun(R.intro - ZAMYKA - 60);
      for(const r of R.rozdzialy){ zatrzasnij(r.od); rozsun(r.od + R.liga); }
      zatrzasnij(R.final);
      lewe.push([R.koniec, 0]); drgania.push([R.koniec, "none"]);
      const polowa = (el, strona) => przezCaly(el, lewe.map(([t, o, e]) => [t, { transform: `translateX(${strona * o * 56}%)` }, e]), R.koniec);
      return [polowa(wrota.querySelector(".bm-lewe"), -1), polowa(wrota.querySelector(".bm-prawe"), 1), przezCaly(wrota, drgania.map(([t, transform]) => [t, { transform }]), R.koniec)];
    }
  };
}
