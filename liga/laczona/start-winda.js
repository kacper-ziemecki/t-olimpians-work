/* Prezentacja na starcie rundy łączonej, wersja „Winda”: każda liga to piętro, na którym stoi cały jej skład naraz, a reflektor idzie od osoby do osoby.
   Winda jedzie w górę, od najłatwiejszej ligi do najtrudniejszej, na dachu czeka odliczanie. Panel z boku pokazuje piętra. */

import { esc, banerHTML } from "/progress-app/baner.js";
import { koniec, godzina, ileOsob, ileZadan, ileTrwa, napis } from "/liga/konkursy.js";
import { odznaka, kolorLigi, przezCaly, kropkami } from "/liga/laczona/okno.js";

export const klasa = "lz-winda";
const JAZDA = 1300, OBOK = 6;                                          // tylu sąsiadów z każdej strony stoi na piętrze; dalszych i tak nie widać

export function plan({ k, ja, R }){
  const pietra = [
    { od: 0, typ: "hol", html: () => `<div class="wd-tytul"><h2 style="--len:${k.nazwa.length}">${esc(k.nazwa)}</h2><p>${ileOsob(R.ile)}, wspólny koniec ${godzina(koniec(k))}</p></div>` },
    ...R.rozdzialy.map(r => ({ od: r.od, typ: "liga", r, html: () => `<div class="wd-nazwa" aria-hidden="true">${r.liga.nazwa}</div>
      <div class="wd-szyld">${odznaka(r.liga)}<div><h2>${r.liga.nazwa}</h2><p>${kropkami([ileOsob(r.osoby.length), "start " + godzina(r.k.start), r.k.ile ? ileZadan(r.k.ile) : "", ileTrwa(r.k.minuty)])}</p></div></div>
      <ol class="wd-rzad"></ol><div class="wd-podpis"></div>` })),
    { od: R.final, typ: "dach", html: () => `<div class="wd-tytul"><p>Zadania za</p><b data-ile></b></div>` }
  ];
  const stoi = new Map();                                               // nr piętra → { el, ludzie: Map(nr osoby → li), kto }
  let tor = null, przy = -1;
  const ktore = m => { let i = pietra.length - 1; while(i > 0 && m < pietra[i].od - JAZDA * .5) i--; return i; };
  function postaw(i){
    const p = pietra[i], el = document.createElement("section");
    el.className = "wd-pietro wd-" + p.typ;
    el.style.cssText = `--p:${i};${p.r ? kolorLigi(p.r.liga) : ""}`;
    el.innerHTML = p.html() + `<div class="wd-strop"><span>${p.r ? "Poziom " + i : p.typ === "hol" ? "Start" : "Dach"}</span></div>`;
    tor.append(el);
    const s = { el, ludzie: new Map(), kto: -2 };
    stoi.set(i, s);
    if(p.r) skup(s, p.r, -1);
  }
  /** Reflektor na osobie nr n (−1 = zapowiedź, wszyscy w półmroku). */
  function skup(s, r, n){
    if(s.kto === n) return;
    s.kto = n;
    const rzad = s.el.querySelector(".wd-rzad"), ile = r.osoby.length, srodek = n < 0 ? ile - 1 >> 1 : n;
    for(const [j, li] of s.ludzie) if(Math.abs(j - srodek) > OBOK + 1){ li.remove(); s.ludzie.delete(j); }
    for(let j = Math.max(0, srodek - OBOK); j <= Math.min(ile - 1, srodek + OBOK); j++) if(!s.ludzie.has(j)){
      const li = document.createElement("li"), o = r.osoby[j].karta;
      li.style.setProperty("--i", j);
      li.className = o.id === ja ? "ja" : "";
      li.innerHTML = banerHTML(o);
      rzad.append(li);
      s.ludzie.set(j, li);
    }
    for(const [j, li] of s.ludzie){ li.classList.toggle("teraz", j === n); li.classList.toggle("przed", n >= 0 && j < n); li.classList.toggle("po", n >= 0 && j > n); }
    s.el.classList.toggle("gra", n >= 0);
    rzad.style.setProperty("--ile", ile);
    rzad.style.setProperty("--kto", n < 0 ? (ile - 1) / 2 : n);
    // cały skład stoi pośrodku, a gdy się nie mieści, rząd przesuwa się za reflektorem
    const mieszcza = rzad.clientWidth / Math.max(1, rzad.firstElementChild.offsetWidth * 1.12) - 1.1;
    rzad.classList.toggle("dlugi", ile > mieszcza);
    if(n < 0) return;
    const o = r.osoby[n].karta, pod = s.el.querySelector(".wd-podpis");
    pod.innerHTML = `<div>${o.miejsce ? `<i>#${o.miejsce}</i>` : ""}<b>${esc(o.nick)}</b>${o.id === ja ? "<em>Ty</em>" : ""}<span>rating ${o.rating}</span></div>`;
  }
  function jazda(el){
    const Y = n => ({ transform: `translateY(${n * 100}%)` }), l = [[0, Y(0)]];
    pietra.forEach((p, i) => { if(i) l.push([p.od - JAZDA * .5, Y(i - 1), "cubic-bezier(.7,0,.15,1)"], [p.od + JAZDA * .5, Y(i)]); });
    l.push([R.koniec, Y(pietra.length - 1)]);
    return [przezCaly(el, l, R.koniec)];
  }
  return {
    sceny: [{
      id: "winda", klasa: "wd-winda", od: 0, ms: R.koniec,
      html: () => `<nav class="wd-panel" aria-hidden="true">${[...R.rozdzialy].reverse().map(r => `<div data-liga="${r.liga.id}" style="${kolorLigi(r.liga)}">${odznaka(r.liga)}<b>${r.liga.nazwa}</b><small>${godzina(r.k.start)}</small></div>`).join("")}</nav><div class="wd-szyb"><div class="wd-tor"></div></div>`,
      wejdz(scena, m){ tor = scena.querySelector(".wd-tor"); stoi.clear(); przy = -1; return jazda(tor); },
      klatka(scena, m){
        const i = ktore(m);
        if(i !== przy){
          przy = i;
          for(const [n, s] of stoi) if(n < i - 1 || n > i + 1){ s.el.remove(); stoi.delete(n); }
          if(!stoi.has(i)) postaw(i);
          for(const x of scena.querySelectorAll(".wd-panel div")) x.classList.toggle("teraz", !!pietra[i].r && x.dataset.liga === pietra[i].r.liga.id);
        }
        const s = stoi.get(i), r = pietra[i].r;
        if(r){
          skup(s, r, m < r.osoby[0].od ? -1 : Math.min(r.osoby.length - 1, Math.floor((m - r.osoby[0].od) / R.osoba)));
          if(i + 1 < pietra.length && !stoi.has(i + 1) && m > r.od + R.liga * .6) postaw(i + 1);        // następne piętro staje, gdy na tym nic się nie rusza
        }else if(i === 0 && !stoi.has(1) && m > 1200) postaw(1);
        const ile = scena.querySelector("[data-ile]");
        if(ile) napis(ile, String(Math.max(1, Math.ceil((R.koniec - Math.max(m, R.final)) / 1000))));
      }
    }]
  };
}
