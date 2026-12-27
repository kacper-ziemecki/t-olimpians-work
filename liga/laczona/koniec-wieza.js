/* Zakończenie rundy łączonej, wersja „Wieża”: każda liga to piętro z pełnymi wynikami po lewej i podium po prawej. Kamera wjeżdża od najłatwiejszej ligi do najtrudniejszej,
   a na końcu odjeżdża i widać całą wieżę: na każdym piętrze pierwsza trójka. Bez powtórki zdobywania punktów, więc jest najkrótsza. */

import { esc, banerHTML } from "/progress-app/baner.js";
import { odznaka, kolorLigi, przezCaly, ogranicz } from "/liga/laczona/okno.js";
import { NAPIS_MS, napisKonca, opisLigi, punkty, stopnie, wiersze } from "/liga/laczona/koniec-wspolne.js";

export const klasa = "lz-wieza";
export const tempo = () => ({});
const JAZDA = 1200;

export function plan({ T, ja }){
  const L = T.filter(t => t.ludzie.length), pietra = [];
  let od = NAPIS_MS;
  for(const t of L){ const ms = 8600 + ogranicz((t.ludzie.length - 8) * 220, 0, 6000); pietra.push({ t, od, ms }); od += ms; }
  const final = od, stoi = new Map();
  let tor = null, przy = -1;
  function postaw(i, m){
    const { t, od: o, ms } = pietra[i], el = document.createElement("section");
    el.className = "wz-pietro";
    el.style.cssText = `--p:${i};--od:${Math.round(o - m)}ms;--ms:${ms}ms;${kolorLigi(t.liga)}`;
    el.innerHTML = `<div class="wz-nazwa" aria-hidden="true">${t.liga.nazwa}</div><div class="wz-lewa"><header>${odznaka(t.liga)}<div><h2>${t.liga.nazwa}</h2><p>${opisLigi(t)}</p></div></header><div class="wz-okno"><ol class="wz-lista">${wiersze(t, ja)}</ol></div></div>
      <div class="wz-prawa">${t.P.podium.length ? stopnie(t, ja) : `<p class="kn-brak">Nikt nie zdobył punktów</p>`}</div><div class="wd-strop"></div>`;
    tor.append(el);
    stoi.set(i, el);
    // gdy wszyscy się nie mieszczą, lista przejeżdża do końca i wraca
    const okno = el.querySelector(".wz-okno"), lista = okno.firstChild;
    lista.style.setProperty("--luz", Math.min(0, okno.clientHeight - lista.scrollHeight) + "px");
  }
  const sceny = [napisKonca(T)];
  if(L.length) sceny.push({
    id: "wieza", klasa: "wz-wieza", od: NAPIS_MS, ms: final - NAPIS_MS,
    html: () => `<div class="wd-szyb"><div class="wd-tor"></div></div>`,
    wejdz(scena){
      tor = scena.querySelector(".wd-tor"); stoi.clear(); przy = -1;
      const Y = n => ({ transform: `translateY(${n * 100}%)` }), l = [[0, Y(0)]];
      pietra.forEach((p, i) => { if(i) l.push([p.od - JAZDA * .5, Y(i - 1), "cubic-bezier(.7,0,.15,1)"], [p.od + JAZDA * .5, Y(i)]); });
      l.push([final, Y(pietra.length - 1)]);
      return [przezCaly(tor, l, final)];
    },
    klatka(scena, ms){
      const m = ms + NAPIS_MS;
      let i = pietra.length - 1;
      while(i > 0 && m < pietra[i].od - JAZDA * .5) i--;
      if(i !== przy){
        przy = i;
        for(const [n, el] of stoi) if(n < i - 1 || n > i){ el.remove(); stoi.delete(n); }
        if(!stoi.has(i)) postaw(i, m);
      }
      if(i + 1 < pietra.length && !stoi.has(i + 1) && m > pietra[i + 1].od - 2200) postaw(i + 1, m);
      if(i > 0 && stoi.has(i - 1) && m > pietra[i].od + JAZDA){ stoi.get(i - 1).remove(); stoi.delete(i - 1); }
    }
  });
  sceny.push({ id: "final", klasa: "wz-final", od: final, ms: 1e9, html: () => `<div class="wz-calosc" data-n="${T.length}" style="--n:${T.length}">${[...T].reverse().map((t, i) => `<section style="${kolorLigi(t.liga)};--i:${i}"><header>${odznaka(t.liga)}<h3>${t.liga.nazwa}</h3></header>
      ${t.P.podium.length ? `<ol>${t.P.podium.map(x => `<li${x.id === ja ? ' class="ja"' : ""}><div class="wz-szer">${banerHTML({ ...x, ramka: "" })}</div><p><i>${x.miejsce}</i><b>${esc(x.nick)}</b><span>${punkty(t.k, x.suma)}</span></p></li>`).join("")}</ol>` : `<p class="kn-brak">${t.ludzie.length ? "Nikt nie zdobył punktów" : "Nikt nie wystartował"}</p>`}</section>`).join("")}</div>` });
  return { sceny, odcinki: pietra.map(p => ({ liga: p.t.liga, od: p.od, ms: p.ms })), final };
}
