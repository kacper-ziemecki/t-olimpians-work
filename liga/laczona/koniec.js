/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — zakończenie rundy łączonej: wyniki i podium wszystkich lig

   Wszystkie ligi kończą w tej samej chwili, więc wszyscy oglądają to samo, od ligi najłatwiejszej do najtrudniejszej. Na końcu jest obraz ze zwycięzcami wszystkich lig (final).
   Tak samo jak zakonczenie.js: „razem” = na żywo i samo się zamyka, „calosc” = na życzenie, „podium” = od razu końcowy obraz.
   Jak to wygląda, decyduje wersja: { klasa, tempo(ile lig), plan({ T, ja, d }) }; T = [{ k, liga, zadania, ludzie, wyniki, P }], a plan z okno.js ma jeszcze final (ms, od kiedy stoi końcowy obraz).
   ══════════════════════════════════════════════════════════════════ */

import { ligaOf } from "/progress-app/baner.js";
import { przygotujFilmy } from "/progress-app/film.js";
import { teraz as zegar } from "/liga/konkursy.js";
import { przygotujTla } from "/liga/tla.js";
import { spokoj } from "/liga/kulisy.js";
import { przebieg } from "/liga/zakonczenie.js";
import { otworzOkno, odtwarzaj, sceny1 } from "/liga/laczona/okno.js";
import * as kolejno from "/liga/laczona/koniec-kolejno.js";
import * as zegarem from "/liga/laczona/koniec-zegar.js";
import * as wieza from "/liga/laczona/koniec-wieza.js";

export const WERSJE = { kolejno, zegar: zegarem, wieza };
const WYBRANA = "kolejno", FINAL_MS = 30000;

const ligi = (dane, W) => dane.map(x => ({ ...x, liga: ligaOf(x.k.liga), P: przebieg(x, W.tempo(dane.length)) }));
/** Dla strona.js: kiedy zaczyna się końcowy obraz i czy w ogóle jest co pokazać. */
export function opisKonca(dane, wersja = WYBRANA){
  const W = WERSJE[wersja], T = ligi(dane, W), ile = f => T.reduce((s, t) => s + f(t), 0);
  return { odPodium: W.plan({ T, ja: "" }).final, kroki: ile(t => t.P.kroki.length), podium: ile(t => t.P.podium.length), ludzie: ile(t => t.ludzie.length) };
}
/** dane = G.dane() z laczona.js, ja = id karty, od = chwila (czas serwera) początku; w podglądzie funkcja. Zwraca { dane(nowe), tik(), zamknij() } jak zakonczenie(). */
export function zakonczenieLaczonej(dane, ja, od, tryb, poZamknieciu, wersja = WYBRANA){
  const W = WERSJE[wersja], k = dane[0].k, start = typeof od === "function" ? od : () => od;
  let T = null, plan = null, slad = "", dod = 0, czeka = false;          // dod = o ile ms przeskoczyliśmy do przodu
  const minelo = () => zegar() - start() + dod, wFinale = () => minelo() >= plan.final;
  const odPoczatku = zegar();
  const d = otworzOkno({ klasa: "fin " + W.klasa, nazwa: k.nazwa, opis: "Zakończenie rundy", minelo, odMuzyki: () => tryb === "razem" ? zegar() - start() : zegar() - odPoczatku, zamkniete: () => poZamknieciu(T.some(t => t.P.kroki.length > 0)),
    guziki: `<button type="button" class="btn-primary" data-fin="calosc" hidden>Podsumowanie rundy</button><button type="button" class="btn-ghost" data-fin="koniec">Pomiń</button>` });
  const calosc = d.querySelector('[data-fin="calosc"]'), pomin = d.querySelector('[data-fin="koniec"]');
  function nowe(x){
    const t = ligi(x, W), s = JSON.stringify(t.map(y => [y.k.id, y.P.kroki, y.P.podium, y.zadania, y.ludzie.map(u => [u.id, u.nick])]));
    if(s === slad) return;                                              // odświeżenie strony bez nowych wyników niczego nie przerysowuje
    const final = plan && wFinale() ? plan.final : null;
    slad = s; T = t; plan = W.plan({ T, ja, d });
    const wlasny = plan.tik;
    plan.tik = m => { if(wlasny) wlasny(m); pilnuj(m); };
    if(final != null) dod += plan.final - final;                        // kto ogląda końcowy obraz, przy nim zostaje
  }
  let filmy = "";
  function pilnuj(m){
    const f = m >= plan.final, o = [...plan.odcinki].reverse().find(x => m >= x.od);
    calosc.hidden = !f || tryb === "razem";
    pomin.textContent = f ? "Zobacz wyniki" : "Pomiń";
    if(!f && o && m < o.od + o.ms) d.ustawLige(o.liga); else if(d.dataset.liga) delete d.dataset.liga;
    // filmiki i animowane tła osób z podium tej ligi i następnej
    const i = o ? T.findIndex(t => t.liga === o.liga) : 0, zaraz = f ? T.flatMap(t => t.P.podium.slice(0, 1)) : T.slice(i, i + 2).flatMap(t => t.P.podium), kto = zaraz.map(x => x.id).join();
    if(kto !== filmy){ filmy = kto; przygotujFilmy(zaraz); przygotujTla(zaraz); }
    if(tryb === "razem" && m >= plan.final + FINAL_MS){
      if(!document.hidden) return d.close();
      tryb = "calosc";                                                  // nikt tego nie widział, więc końcowy obraz poczeka na ekranie
    }
  }
  /** Przeskok do końcowego obrazu; najpierw szykuje się za kulisami. */
  async function doFinalu(maks){
    if(czeka) return;
    czeka = true;
    o.szykuj(plan.sceny.at(-1).id);
    await spokoj(120, maks);
    czeka = false;
    if(!d.open || wFinale()) return;
    if(tryb === "razem") tryb = "calosc";                               // pominięte, więc nie zamknie się samo razem z innymi
    dod += plan.final - minelo();
    o.tik();
  }
  nowe(dane);
  if(tryb === "podium") dod = plan.final - (zegar() - start());
  const o = odtwarzaj(d, plan, minelo);
  d.addEventListener("click", e => {
    const b = e.target.closest("button");
    if(b === pomin){ if(wFinale()) d.close(); else doFinalu(900); }
    if(b === calosc){ dod = -(zegar() - start()); o.tik(); d.focus(); }
  });
  return { dane: x => { const p = plan; nowe(x); if(plan !== p) o.plan(plan); }, tik: () => o.tik(), zamknij: () => { if(d.open) d.close(); } };
}
/** Sceny do próby w poczekalni: prawdziwe karty i wymyślony wynik. */
export function probneSceny(k, l, ja, wersja = WYBRANA){
  const W = WERSJE[wersja], T = l.map(x => {
    const zadania = Array.from({ length: Math.min(12, Math.max(1, x.k.ile || 4)) }, (_, i) => ({ k: "z" + i, nazwa: "", lit: "ABCDEFGHIJKL"[i] })), ludzie = x.karty.slice(0, 6).map((u, i) => ({ ...u, miejsce: i + 1, suma: 0, pola: zadania.map(() => null) }));
    return { k: x.k, liga: x.liga, zadania, ludzie, wyniki: new Map(), P: { ...przebieg({ k: x.k, zadania, ludzie, wyniki: new Map() }, W.tempo(l.length)), podium: ludzie.slice(0, 3).map(u => ({ ...u, suma: 100 })) } };
  });
  return sceny1("fin " + W.klasa, W.plan({ T, ja }));
}
