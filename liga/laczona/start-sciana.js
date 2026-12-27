/* Prezentacja na starcie rundy łączonej, wersja „Ściana”: kamera jedzie wzdłuż stalowej ściany, na której wiszą banery wszystkich uczestników.
   Przed każdą ligą jest filar z jej odznaką, a na końcu ściany odliczanie. Całość to jedna długa scena: przesuwa się tor (.sc-tor), a na nim stoją tylko panele w pobliżu kamery. */

import { esc, banerHTML } from "/progress-app/baner.js";
import { koniec, godzina, ileOsob, ileZadan, ileTrwa, napis } from "/liga/konkursy.js";
import { odznaka, kolorLigi, przezCaly, kropkami } from "/liga/laczona/okno.js";

export const klasa = "lz-sciana";

export function plan({ k, ja, R }){
  /* panele od lewej; szer w szerokościach banera z odstępem (--u), od = kiedy kamera przy nim staje */
  const panele = [{ typ: "tytul", szer: 2.5, od: 0, html: () => `<div class="sc-odznaki">${R.rozdzialy.map(r => odznaka(r.liga)).join("")}</div><h2 style="--len:${k.nazwa.length}">${esc(k.nazwa)}</h2><p>${ileOsob(R.ile)}, wspólny koniec ${godzina(koniec(k))}</p>` }];
  for(const r of R.rozdzialy){
    panele.push({ typ: "filar", szer: 2, od: r.od, liga: r.liga, html: () => `${odznaka(r.liga)}<div><h2 style="--len:${r.liga.nazwa.length}">${r.liga.nazwa}</h2><p>${kropkami([ileOsob(r.osoby.length), "start " + godzina(r.k.start), r.k.ile ? ileZadan(r.k.ile) : "", ileTrwa(r.k.minuty)])}</p></div>` });
    for(const o of r.osoby) panele.push({ typ: "osoba", szer: 1, od: o.od, liga: r.liga, html: () => `<i class="sc-lampa"></i><div class="sc-baner${o.karta.id === ja ? " ja" : ""}">${banerHTML(o.karta)}</div>${o.karta.miejsce || o.karta.id === ja ? `<b class="sc-nr">${o.karta.miejsce ? "#" + o.karta.miejsce : ""}${o.karta.id === ja ? "<em>Ty</em>" : ""}</b>` : ""}` });
  }
  panele.push({ typ: "meta", szer: 2.5, od: R.final, html: () => `<p>Zadania za</p><b data-ile></b>` });
  let x = 0;
  for(const p of panele){ p.x = x + p.szer / 2; x += p.szer; }

  const stoi = new Map();                                               // nr panelu → element na torze
  let tor = null, przy = -1;
  const ktory = m => { let i = panele.length - 1; while(i > 0 && m < panele[i].od) i--; return i; };
  function postaw(i){
    const p = panele[i], el = document.createElement("section");
    el.className = "sc-panel sc-" + p.typ;
    el.style.cssText = `--x:${p.x - p.szer / 2};--s:${p.szer};${p.liga ? kolorLigi(p.liga) : ""}`;
    el.innerHTML = p.html();
    tor.append(el);
    stoi.set(i, el);
  }
  function ustaw(i){
    for(const [n, el] of stoi) if(n < i - 3 || n > i + 3){ el.remove(); stoi.delete(n); }
    for(let n = Math.max(0, i - 2); n <= Math.min(panele.length - 1, i + 3); n++) if(!stoi.has(n)) postaw(n);
    for(const [n, el] of stoi) el.classList.toggle("teraz", n === i);
    przy = i;
  }
  /* tor staje przy każdym panelu; w drodze kamera lekko skręca, żeby było widać głębię */
  function jazda(t, kam){
    const tory = [], skret = [];
    let przyjazd = 0;
    panele.forEach((p, i) => {
      const X = { transform: `translateX(calc(var(--u)*${-p.x}))` }, n = panele[i + 1];
      tory.push([przyjazd, X]);
      if(!n) return tory.push([R.koniec, X]);
      const droga = Math.min(1300, (n.od - p.od) * .5, ((panele[i + 2] || { od: R.koniec }).od - n.od) * .5), rusza = n.od - droga * .6;
      przyjazd = n.od + droga * .4;
      tory.push([rusza, X, "cubic-bezier(.65,0,.2,1)"]);
      skret.push([rusza, { transform: "none" }, "ease-in-out"], [rusza + droga * .42, { transform: `translateZ(-60px) rotateY(${Math.min(16, 7 * (p.szer + n.szer))}deg)` }, "ease-in-out"], [rusza + droga * .98, { transform: "none" }]);
    });
    return [przezCaly(t, tory, R.koniec), przezCaly(kam, [[0, { transform: "none" }], ...skret, [R.koniec, { transform: "none" }]], R.koniec)];
  }
  return {
    sceny: [{
      id: "sciana", klasa: "sc-sciana", od: 0, ms: R.koniec,
      html: () => `<div class="sc-kamera"><div class="sc-tor"></div></div><i class="sc-podloga"></i>`,
      wejdz(scena, m){ tor = scena.querySelector(".sc-tor"); stoi.clear(); ustaw(ktory(m)); return jazda(tor, scena.querySelector(".sc-kamera")); },
      klatka(scena, m){
        const i = ktory(m);
        if(i !== przy) ustaw(i);
        const el = stoi.get(panele.length - 1);
        if(el) napis(el.querySelector("[data-ile]"), String(Math.max(1, Math.ceil((R.koniec - Math.max(m, R.final)) / 1000))));
      }
    }]
  };
}
