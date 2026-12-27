/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — prezentacja na starcie rundy łączonej

   Pokazują się wszyscy uczestnicy ze wszystkich lig: ligi od najłatwiejszej do najtrudniejszej, a w lidze od najniższego ratingu do najwyższego.
   Leci osobno na starcie każdej ligi, bo ligi startują o różnych godzinach. Długość (k.prez) ustala admin, więc im więcej osób, tym krócej każda jest na ekranie.
   Kolejne części, wspólne dla wszystkich wersji: wstęp → dla każdej ligi zapowiedź i jej uczestnicy → odliczanie do odsłonięcia zadań.
   Jak to wygląda, decyduje wersja: { klasa, plan(p) }; p = { k, ligi, ja, R, d }, a plan jest opisany w okno.js.
   ══════════════════════════════════════════════════════════════════ */

import { przygotujFilmy } from "/progress-app/film.js";
import { teraz, tempoLaczonej, LACZONA } from "/liga/konkursy.js";
import { przygotujTla } from "/liga/tla.js";
import { otworzOkno, odtwarzaj, sceny1 } from "/liga/laczona/okno.js";
import * as brama from "/liga/laczona/start-brama.js";
import * as sciana from "/liga/laczona/start-sciana.js";
import * as winda from "/liga/laczona/start-winda.js";

export const WERSJE = { brama, sciana, winda };
const WYBRANA = "brama";

/** Kto kiedy jest na ekranie: { osoba, liga, intro, ile, final, koniec, rozdzialy: [{ k, liga, od, osoby: [{ karta, od, nr }], ms }] }; czasy w ms od początku. */
export function rozklad(k, ligi){
  const ile = ligi.reduce((s, l) => s + l.karty.length, 0), t = tempoLaczonej(k.prez, ile, ligi.length);
  let od = LACZONA.intro, nr = 0;
  const rozdzialy = ligi.map(l => {
    const poczatek = od, osoby = [...l.karty].reverse().map((karta, i) => ({ karta, nr: ++nr, od: poczatek + t.liga + i * t.osoba }));      // ranking() daje karty od najwyższego ratingu
    od += t.liga + osoby.length * t.osoba;
    return { ...l, od: poczatek, ms: od - poczatek, osoby };
  });
  return { ...t, intro: LACZONA.intro, ile, final: od, koniec: k.prez, rozdzialy };
}

/** ligi = [{ k, liga, karty }] z laczona.js, ja = id karty ucznia. Zwraca { tik(), zamknij() }, tak jak prezentacja() w prezentacja.js. */
export function prezentacjaLaczona(k, ligi, ja, wersja = WYBRANA){
  const W = WERSJE[wersja], R = rozklad(k, ligi), minelo = () => teraz() - k.start, wszyscy = R.rozdzialy.flatMap(r => r.osoby.map(o => ({ ...o, r })));
  const d = otworzOkno({ klasa: W.klasa, nazwa: k.nazwa, opis: "Prezentacja uczestników", minelo });
  const plan = W.plan({ k, ligi, ja, R, d });
  plan.odcinki = R.rozdzialy;
  let pobrane = -1, kto = -2;
  const wlasny = plan.tik;
  plan.tik = m => {
    let i = -1;
    while(i + 1 < wszyscy.length && wszyscy[i + 1].od <= m) i++;
    if(i !== pobrane){                                                  // filmiki i animowane tła tej osoby i kilku następnych
      pobrane = i;
      const zaraz = wszyscy.slice(Math.max(0, i), Math.max(0, i) + 5).map(o => o.karta);
      przygotujFilmy(zaraz); przygotujTla(zaraz);
    }
    const r = [...R.rozdzialy].reverse().find(x => m >= x.od), numer = r && m < R.final && m >= r.od + R.liga ? wszyscy[i].nr : 0;
    if(r && (numer !== kto || d.dataset.liga !== r.liga.id)){ kto = numer; d.ustawLige(r.liga, numer ? numer + " / " + R.ile : ""); }
    if(wlasny) wlasny(m);
  };
  return { tik: odtwarzaj(d, plan, minelo).tik, zamknij(){ if(d.open) d.close(); } };
}
/** Sceny do próby w poczekalni. */
export const probneSceny = (k, ligi, ja, wersja = WYBRANA) => sceny1(WERSJE[wersja].klasa, WERSJE[wersja].plan({ k, ligi, ja, R: rozklad(k, ligi), d: null }));
