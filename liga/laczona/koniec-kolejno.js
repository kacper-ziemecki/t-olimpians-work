/* Zakończenie rundy łączonej, wersja „Liga po lidze”: każda liga ma swoją zapowiedź, skróconą powtórkę zdobywania punktów i podium, tak jak zwykła runda (zakonczenie.js).
   Na końcu ściana mistrzów: zwycięzcy wszystkich lig obok siebie. */

import { powtorka, tabela, podium } from "/liga/zakonczenie.js";
import { odznaka, kolorLigi, ogranicz } from "/liga/laczona/okno.js";
import { NAPIS_MS, napisKonca, bezPodium, mistrz, punkty, opisLigi } from "/liga/laczona/koniec-wspolne.js";

export const klasa = "lz-kolejno";
export const tempo = lig => ({ wstep: 900, dlugoscKroku: 1100, maks: ogranicz(80000 / lig, 13000, 40000) });
const LIGA_MS = 2400, STOP_MS = 2200, WEJSCIE_MS = 2100, STOI_MS = 3400;

export function plan({ T, ja }){
  const sceny = [napisKonca(T)], odcinki = [];
  let od = NAPIS_MS;
  const dodaj = (id, kl, ms, html, reszta) => { sceny.push({ id, klasa: kl, od, ms, html, ...reszta }); od += ms; };
  for(const t of T.filter(x => x.ludzie.length)){
    const od0 = od, id = t.liga.id, icpc = t.k.punktacja === "icpc", n = t.P.podium.length;
    let rysuj = null;
    dodaj("liga-" + id, "kl-liga", LIGA_MS, () => `<div class="kl-tytul" style="${kolorLigi(t.liga)}">${odznaka(t.liga)}<h2 style="--len:${t.liga.nazwa.length}">${t.liga.nazwa}</h2><p>${opisLigi(t)}</p></div>`);
    dodaj("wyscig-" + id, "wyscig", t.P.stop + STOP_MS, () => tabela(t.zadania, t.ludzie, ja, icpc), { klatkowa: true, wejdz(scena){ rysuj = powtorka(scena, t, t.P); }, klatka(scena, m){ rysuj(m); } });
    dodaj("podium-" + id, n ? "podium" : "kl-puste", n ? (n - 1) * WEJSCIE_MS + STOI_MS : 2400, () => n ? podium(t.P.podium, ja, x => punkty(t.k, x.suma)) : bezPodium(t),
      { wejdz(scena, m){ scena.querySelectorAll(".pb-trojka > li").forEach((x, i, l) => x.style.setProperty("--od", (l.length - 1 - i) * WEJSCIE_MS - m + "ms")); } });
    odcinki.push({ liga: t.liga, od: od0, ms: od - od0 });
  }
  sceny.push({ id: "final", klasa: "kn-final", od, ms: 1e9, html: () => `<div class="kn-sciana" data-n="${T.length}" style="--n:${T.length}">${T.map((t, i) => mistrz(t, ja, i)).join("")}</div>` });
  return { sceny, odcinki, final: od };
}
