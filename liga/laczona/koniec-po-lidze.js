/* Zakończenie rundy łączonej, wygląd „Liga po lidze”: każda liga ma swoją zapowiedź, skróconą powtórkę zdobywania punktów i podium, tak jak zwykła runda (zakonczenie.js).
   Na końcu ściana mistrzów: zwycięzcy wszystkich lig obok siebie. */

import { powtorka, tabela, podium } from "/liga/zakonczenie.js";
import { odznaka, kolorLigi, ogranicz, kropkami } from "/liga/laczona/okno.js";
import { esc, banerHTML } from "/progress-app/baner.js";
import { wlasnaNazwa, ileZadan, ileOsob } from "/liga/konkursy.js";

export const klasa = "lz-kolejno";
export const tempo = lig => ({ wstep: 900, dlugoscKroku: 1100, maks: ogranicz(80000 / lig, 13000, 40000) });
const LIGA_MS = 2400, STOP_MS = 2200, WEJSCIE_MS = 2100, STOI_MS = 3400;

const punkty = (k, x) => k.punktacja === "icpc" ? ileZadan(x) : x + " pkt";
const NAPIS_MS = 2600;
const napisKonca = T => ({ id: "napis", klasa: "napis", od: 0, ms: NAPIS_MS, html: () => `<div class="fin-napis kn-napis"><div>${T.map(t => odznaka(t.liga)).join("")}</div><h2>Runda została zakończona</h2></div>` });
/** Zamiast podium, gdy w lidze nikt nie ma punktów. */
const bezPodium = t => `<div class="fin-napis"><h2>${t.liga.nazwa}: nikt nie zdobył punktów</h2></div>`;
/** Tabliczka ligi do końcowego obrazu: zwycięzca na banerze, a pod nim drugie i trzecie miejsce. */
function mistrz(t, ja, i){
  const [p, ...r] = t.P.podium;
  return `<section class="kn-mistrz${p ? "" : " pusty"}" style="${kolorLigi(t.liga)};--i:${i}">${odznaka(t.liga)}<h3>${t.liga.nazwa}</h3>${p ? `<div class="kn-baner${p.id === ja ? " ja" : ""}">${banerHTML(p)}</div>
    <p class="kn-1"><b>${esc(p.nick)}</b><span>${punkty(t.k, p.suma)}</span></p><ol>${r.map(x => `<li${x.id === ja ? ' class="ja"' : ""}><i>${x.miejsce}</i><b>${esc(x.nick)}</b><span>${punkty(t.k, x.suma)}</span></li>`).join("")}</ol>`
    : `<p class="kn-brak">${t.ludzie.length ? "Nikt nie zdobył punktów" : "Nikt nie wystartował"}</p>`}</section>`;
}
const opisLigi = t => kropkami([ileOsob(t.ludzie.length), ileZadan(t.zadania.length)]);

export function plan({ T, ja }){
  const sceny = [napisKonca(T)], odcinki = [];
  let od = NAPIS_MS;
  const dodaj = (id, kl, ms, html, reszta) => { sceny.push({ id, klasa: kl, od, ms, html, ...reszta }); od += ms; };
  for(const t of T.filter(x => x.ludzie.length)){
    const od0 = od, id = t.liga.id, icpc = t.k.punktacja === "icpc", n = t.P.podium.length;
    let rysuj = null;
    dodaj("liga-" + id, "kl-liga", LIGA_MS, () => `<div class="kl-tytul" style="${kolorLigi(t.liga)}">${odznaka(t.liga)}<h2 style="--len:${t.liga.nazwa.length}">${t.liga.nazwa}</h2><p>${wlasnaNazwa(t.k) ? `<b>${esc(t.k.nazwa)}</b>` : ""}${opisLigi(t)}</p></div>`);
    dodaj("wyscig-" + id, "wyscig", t.P.stop + STOP_MS, () => tabela(t.zadania, t.ludzie, ja, icpc), { klatkowa: true, wejdz(scena){ rysuj = powtorka(scena, t, t.P); }, klatka(scena, m){ rysuj(m); } });
    dodaj("podium-" + id, n ? "podium" : "kl-puste", n ? (n - 1) * WEJSCIE_MS + STOI_MS : 2400, () => n ? podium(t.P.podium, ja, x => punkty(t.k, x.suma)) : bezPodium(t),
      { wejdz(scena, m){ scena.querySelectorAll(".pb-trojka > li").forEach((x, i, l) => x.style.setProperty("--od", (l.length - 1 - i) * WEJSCIE_MS - m + "ms")); } });
    odcinki.push({ liga: t.liga, od: od0, ms: od - od0 });
  }
  sceny.push({ id: "final", klasa: "kn-final", od, ms: 1e9, html: () => `<div class="kn-sciana" data-n="${T.length}" style="--n:${T.length}">${T.map((t, i) => mistrz(t, ja, i)).join("")}</div>` });
  return { sceny, odcinki, final: od };
}
